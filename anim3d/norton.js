// Episodio: el Emperador Norton (San Francisco, 1859-1880). Decorados uno al lado del otro en x:
// CALLE (0: San Francisco con tranvía a caballo, gente, el cajón y el cartel de decretos), DIARIO (40: redacción
// del Evening Bulletin con la imprenta), BAHÍA (80: muelle con bolsas de arroz, la isla y Oakland, el puente),
// RESTAURANTE (120: mostrador, mozo, comensales) y FUNERAL (160: calle con multitud y la carroza fúnebre).
// Tiempos de out/norton/timing.json (python -m anim3d.narrar norton).
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, painting, windowPic, lamp, hills } from '/lib/decor.js';
import { rng } from '/lib/kit.js';

const k = await setup('norton');
const { scene, c, at, END, sfx, tag, BIG, camera } = k;
scene.add(camera);                                      // para los objetos "en primer plano" (diario y billete)
const SX = 0, DX = 40, BX = 80, RX = 120, FX = 160;
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001) * (o.userData.s0 || 1)); };
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);

// ---------- tiempos (palabras) ----------
const hombT = at('hombre', 0), emp1T = at('emperador', 0), estT = at('estados', 0), ciuT = at('ciudad', 0), jueT = at('juego', 0);
const B1 = at('pero', c[1]) - 0.05;                       // la calle sigue hasta que el comerciante entra en escena ("Pero todo empieza...")
const joshT = B1 + 0.2, comT = at('comerciante', B1), perT = at('perdio', B1), fortT = at('fortuna', B1), arrozT = at('arroz', B1);
const entraT = at('entra', c[2]), cartaT = at('carta', c[2]), declT = at('declara', c[2]), emp2T = at('emperador', c[2]), diar2T = at('diario', at('emperador', c[2])), publT = at('publica', c[2]);
const paseaT = at('pasea', c[3]), unifT = at('uniforme', c[3]), charT = at('charreteras', c[3]), sombT = at('sombrero', c[3]), plumT = at('plumas', c[3]), sableT = at('sable', c[3]);
const decrT = at('decreta', c[4]), congT = at('congreso', c[4]), nadieT = at('nadie', c[4]), peroT = at('pero', c[4]), firmT = at('firmando', c[4]);
const billT = at('billetes', c[5]), caraT = at('cara', c[5]), restT = at('restaurantes', c[5]), acepT = at('aceptan', c[5]);
const poliT = at('policia', c[6]), arrT = at('arresta', c[6]), genteT = at('gente', c[6]), indT = at('indigna', c[6]), jefeT = at('jefe', c[6]), sueltaT = at('suelta', c[6]), perdT = at('perdon', c[6]);
const saluT = at('saludan', c[7]), deT = at('desde', c[7]), saludaT = at('saluda', c[1]), nadie2T = at('nadie', c[9]);
const puenT = at('puente', c[8]), oakT = at('oakland', c[8]), sfT = at('francisco', c[8]), islaT = at('isla', c[8]);
const consT = at('construye', c[9]), hastaT = at('hasta', c[9]), treT = at('treinta', c[9]), abreT = at('abre', c[9]), mismaT = at('misma', c[9]);
const muereT = at('muere', c[10]), ochT = muereT + 0.6, diezT = at('diez', c[10]), despT = at('despedirlo', c[10]);
const impT = at('imperio', c[11]), pero2T = at('pero', c[11]), ciu2T = at('ciudad', c[11]);

// ---------- piezas propias ----------
function cvTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const shade = (hex, f) => '#' + new THREE.Color(hex).multiplyScalar(f).getHexString();
/** Barba de Norton: mentón y patillas, por debajo de la boca (no la tapa). */
function addBeard(tn, color = 0x6b5440) {
  const m = flat(color);
  const chin = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 22, 16), m), 0.02); chin.scale.set(1.2, 0.66, 0.85); chin.position.set(0, -0.3, 0.05); tn.head.add(chin);
  for (const s of [-1, 1]) { const sb = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), m), 0.014); sb.scale.set(0.62, 1.35, 0.95); sb.position.set(s * 0.258, -0.13, 0.02); tn.head.add(sb); }
}
/** Uniforme del emperador: charreteras con flecos, sable a la cintura, plumas y escarapela en el sombrero. */
function addUniform(tn) {
  const body = tn.root.children[0], gold = flat(0xf2c240);
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * 0.2, 1.035, 0); g.rotation.z = -s * 0.32; body.add(g);
    const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.035, 20), gold), 0.012); g.add(d);
    for (let i = 0; i < 9; i++) { const a = -PI * 0.1 + i * PI * 0.15, f = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.075, 6), gold); f.position.set(s * Math.cos(a) * 0.085, -0.045, Math.sin(a) * 0.085); g.add(f); }
  }
  const sab = new THREE.Group(); sab.position.set(-0.215, 0.66, 0.08); sab.rotation.set(0.45, 0, -0.18); body.add(sab);
  const sc = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.014, 0.66, 8), flat(0x2b2f3a)), 0.01); sc.position.y = -0.33; sab.add(sc);
  const tip = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), gold), 0.006); tip.position.y = -0.66; sab.add(tip);
  const guard = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 14, PI), gold), 0.006); guard.position.y = 0.05; guard.rotation.y = PI / 2; sab.add(guard);
  const grip = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 8), flat(0xf3ecd8)), 0.006); grip.position.y = 0.06; sab.add(grip);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), gold); pom.position.y = 0.12; sab.add(pom);
  for (const [col, x, z, rz, h] of [[0xd63c3c, 0.06, -0.02, -0.45, 0.26], [0xffffff, -0.02, -0.05, 0.15, 0.3], [0xf6e7c1, 0.02, 0.02, -0.1, 0.22]]) {
    const p = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), flat(col)), 0.01); p.scale.set(0.8, h / 0.1, 0.55); p.position.set(x + Math.sin(-rz) * h * 0.5, 0.52 + h * 0.45, z); p.rotation.z = rz; tn.head.add(p);
  }
  const ros = outlined(new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), basic(0xd63c3c)), 0.01); ros.position.set(0.0, 0.24, 0.212); tn.head.add(ros);
  const rc = new THREE.Mesh(new THREE.CircleGeometry(0.02, 10), basic(0xffd23a)); rc.position.set(0.0, 0.24, 0.215); tn.head.add(rc);
  return sab;
}
/** Falda larga para las señoras. */
function addDress(tn, color) {
  const body = tn.root.children[0];
  const d = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.4, 0.66, 22), flat(color)), 0.02); d.position.y = 0.43; body.add(d);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.02, 6, 26), basic(0xffffff)); r.rotation.x = PI / 2; r.position.y = 0.16; body.add(r);
}
/** Caballo de caricatura (mira a +x con face = 0; pose con face para girarlo). */
function makeHorse(color = 0x9a6638, mane = 0x3a2418, plume = null) {
  const root = new THREE.Group(); scene.add(root);
  const m = flat(color), dk = flat(mane);
  const body = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 16), m), 0.024); body.scale.set(1.65, 0.85, 0.74); body.position.y = 1.0; root.add(body);
  const neck = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.62, 14), m), 0.02); neck.position.set(0.5, 1.3, 0); neck.rotation.z = -0.62; root.add(neck);
  const head = new THREE.Group(); head.position.set(0.74, 1.58, 0); root.add(head);
  const sk = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12), m), 0.02); sk.scale.set(1.55, 0.9, 0.85); sk.rotation.z = -0.55; sk.position.set(0.1, -0.05, 0); head.add(sk);
  const nose = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), flat(new THREE.Color(color).multiplyScalar(0.8).getHex())), 0.014); nose.position.set(0.26, -0.17, 0); head.add(nose);
  for (const s of [-1, 1]) {
    const ear = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 8), m), 0.01); ear.position.set(-0.04, 0.13, s * 0.07); ear.rotation.x = s * 0.25; head.add(ear);
    const ew = new THREE.Mesh(new THREE.CircleGeometry(0.038, 14), basic(0xffffff)); ew.position.set(0.06, 0.02, s * 0.118); ew.rotation.y = s > 0 ? 0.35 : PI - 0.35; head.add(ew);
    const ep = new THREE.Mesh(new THREE.CircleGeometry(0.02, 10), INK); ep.position.set(0.07, 0.015, s * 0.122); ep.rotation.y = ew.rotation.y; head.add(ep);
    const er = new THREE.Mesh(new THREE.RingGeometry(0.036, 0.046, 16), INK); er.position.copy(ew.position); er.position.z += s * 0.001; er.rotation.y = ew.rotation.y; head.add(er);
  }
  for (let i = 0; i < 5; i++) { const mn = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), dk), 0.01); mn.position.set(0.28 + i * 0.09, 1.25 + i * 0.1, 0); root.add(mn); }
  if (plume !== null) { const pl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(plume)), 0.01); pl.scale.set(0.8, 2.2, 0.8); pl.position.set(-0.02, 0.3, 0); head.add(pl); }
  const tail = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.5, 10), dk), 0.012); tail.position.set(-0.62, 0.9, 0); tail.rotation.z = -0.5; root.add(tail);
  const legs = [[0.36, 1], [0.36, -1], [-0.36, 1], [-0.36, -1]].map(([x, s]) => {
    const g = new THREE.Group(); g.position.set(x, 0.86, s * 0.15); root.add(g);
    const l = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.78, 10), m), 0.012); l.position.y = -0.39; g.add(l);
    const h = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.066, 0.07, 10), flat(0x2b2118)), 0.01); h.position.y = -0.79; g.add(h);
    return g;
  });
  return {
    root, head,
    pose({ x = 0, z = 0, face = 0, phase = 0, walk = 0, t = 0 }) {
      root.position.set(x, 0.012 * Math.abs(Math.sin(phase * 2 * PI)) * walk, z); root.rotation.y = face;
      legs.forEach((g, i) => { g.rotation.z = (i === 0 || i === 3 ? 1 : -1) * 0.42 * Math.sin(phase * 2 * PI) * walk; });
      head.rotation.z = 0.08 * Math.sin(t * 2.3) + 0.06 * Math.sin(phase * 4 * PI) * walk; tail.rotation.x = 0.35 * Math.sin(t * 3.1);
    },
  };
}
const smallSign = (text, w, h, o) => k.sign(text, w, h, o);
/** Fachada victoriana de San Francisco (madera, ventanas altas, cornisa con ménsulas, local con cartel). */
function sfFront(x0, x1, hgt, z, { wall = '#e9c3a8', trim = '#ffffff', sign = '', signBg = '#1e1428', signFg = '#ffd23a', seed = 1, heads = false } = {}) {
  const w = x1 - x0;
  block(scene, new THREE.Color(wall).getHex(), x0, x1, 0, hgt, z - 0.03, z - 1.2, 0.02);
  const pic = picture(scene, w, hgt, (x0 + x1) / 2, hgt / 2, z, (g, W, H) => {
    const r = rng(seed), px = W / w;
    g.fillStyle = wall; g.fillRect(0, 0, W, H);
    g.strokeStyle = shade(wall, 0.88); g.lineWidth = 2; for (let y = 0; y < H; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const corH = 0.32 * px; g.fillStyle = shade(wall, 0.7); g.fillRect(0, 0, W, corH);
    g.fillStyle = trim; for (let x = 10; x < W; x += 34) g.fillRect(x, corH * 0.55, 14, corH * 0.5);
    g.strokeStyle = INK_S; g.lineWidth = 5; g.beginPath(); g.moveTo(0, corH); g.lineTo(W, corH); g.stroke();
    const shopH = 1.65 * px, floors = Math.max(1, Math.round((hgt - 1.65 - 0.32) / 1.15)), fh = (H - corH - shopH) / floors, cols = Math.max(2, Math.round(w / 0.75)), cw = W / cols;
    for (let j = 0; j < floors; j++) for (let i = 0; i < cols; i++) {
      const cx = i * cw + cw / 2, ww = cw * 0.44, wh = fh * 0.62, y = corH + j * fh + fh * 0.22;
      g.fillStyle = trim; g.fillRect(cx - ww / 2 - 7, y - 7, ww + 14, wh + 14);
      g.beginPath(); g.moveTo(cx - ww / 2 - 12, y - 8); g.lineTo(cx, y - 26); g.lineTo(cx + ww / 2 + 12, y - 8); g.fill();
      const lit = r() < 0.35; g.fillStyle = lit ? '#ffe9a3' : '#6f93bd'; g.fillRect(cx - ww / 2, y, ww, wh);
      if (heads && r() < 0.75) {                       // gente asomada (funeral)
        g.fillStyle = ['#f6d2ae', '#e8b98f', '#f1c9a0'][Math.floor(r() * 3)]; g.beginPath(); g.arc(cx, y + wh * 0.62, ww * 0.26, 0, 7); g.fill();
        g.strokeStyle = INK_S; g.lineWidth = 3; g.stroke();
        g.fillStyle = r() < 0.5 ? '#2b2118' : '#4a3222'; g.fillRect(cx - ww * 0.3, y + wh * 0.3, ww * 0.6, wh * 0.12);
      }
      g.strokeStyle = INK_S; g.lineWidth = 4; g.strokeRect(cx - ww / 2, y, ww, wh); g.beginPath(); g.moveTo(cx - ww / 2, y + wh * 0.45); g.lineTo(cx + ww / 2, y + wh * 0.45); g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(cx - ww / 2 - 10, y + wh + 8); g.lineTo(cx + ww / 2 + 10, y + wh + 8); g.stroke();
    }
    const sy = H - shopH; g.fillStyle = shade(wall, 0.8); g.fillRect(0, sy, W, shopH);
    g.fillStyle = '#3c4660'; g.fillRect(W * 0.08, sy + shopH * 0.38, W * 0.52, shopH * 0.5); g.fillStyle = '#ffe9a3'; g.fillRect(W * 0.1, sy + shopH * 0.4, W * 0.48, shopH * 0.2);
    g.fillStyle = '#7a4b2a'; g.fillRect(W * 0.7, sy + shopH * 0.3, W * 0.18, shopH * 0.7);
    g.strokeStyle = INK_S; g.lineWidth = 5; g.strokeRect(W * 0.08, sy + shopH * 0.38, W * 0.52, shopH * 0.5); g.strokeRect(W * 0.7, sy + shopH * 0.3, W * 0.18, shopH * 0.7);
    if (sign) { g.fillStyle = signBg; g.fillRect(W * 0.06, sy + shopH * 0.06, W * 0.88, shopH * 0.24); g.fillStyle = signFg; g.font = `800 ${Math.min(shopH * 0.19, W * 0.8 / (sign.length * 0.68))}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, W / 2, sy + shopH * 0.185); }
    g.strokeStyle = INK_S; g.lineWidth = 10; g.strokeRect(0, 0, W, H);
  }, 512);
  block(scene, new THREE.Color(wall).multiplyScalar(0.65).getHex(), x0 - 0.05, x1 + 0.05, hgt - 0.12, hgt + 0.06, z + 0.16, z - 0.05, 0.016);
  return pic;
}
const INK_S = '#1e1428';
function seaTex(seed, rx, ry) {
  const t = cvTex(256, 256, (g, W) => {
    g.fillStyle = '#3f9bd8'; g.fillRect(0, 0, W, W); g.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const x = (i * 97 + seed * 31) % W, y = (i * 53 + seed * 17) % W;
      g.strokeStyle = i % 3 ? '#6fb9ee' : '#e7f6ff'; g.lineWidth = i % 3 ? 7 : 5;
      for (const dx of [-W, 0, W]) { g.beginPath(); g.arc(x + dx, y, 16, 0.15 * PI, 0.85 * PI); g.stroke(); }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
const seas = [];
/** Billete del Imperio de Norton I, con su retrato en un óvalo. */
const drawBill = (val) => (g, W, H) => {
  g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#3f7f5a'; g.lineWidth = 14; g.strokeRect(10, 10, W - 20, H - 20); g.lineWidth = 3; g.strokeRect(24, 24, W - 48, H - 48);
  for (let i = 0; i < 18; i++) { g.strokeStyle = '#a8cfa8'; g.lineWidth = 2; g.beginPath(); g.arc(W * 0.78, H * 0.55, 18 + i * 3, 0, 7); g.stroke(); }
  // retrato
  const cx = W * 0.3, cy = H * 0.55, rx = H * 0.3, ry = H * 0.34;
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fillStyle = '#cfe3cf'; g.fill(); g.clip();
  g.fillStyle = '#2a4a9e'; g.beginPath(); g.ellipse(cx, cy + ry * 0.95, rx * 0.95, ry * 0.55, 0, 0, 7); g.fill();
  g.fillStyle = '#f2c240'; g.fillRect(cx - rx * 0.85, cy + ry * 0.48, rx * 0.4, ry * 0.12); g.fillRect(cx + rx * 0.45, cy + ry * 0.48, rx * 0.4, ry * 0.12);
  g.fillStyle = '#6b5440'; g.beginPath(); g.ellipse(cx, cy + ry * 0.22, rx * 0.42, ry * 0.3, 0, 0, 7); g.fill();
  g.fillStyle = '#f6d2ae'; g.beginPath(); g.arc(cx, cy - ry * 0.05, rx * 0.36, 0, 7); g.fill();
  g.fillStyle = '#6b5440'; g.beginPath(); g.ellipse(cx, cy + ry * 0.18, rx * 0.3, ry * 0.16, 0, 0, PI); g.fill();
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(cx - rx * 0.13, cy - ry * 0.08, rx * 0.05, 0, 7); g.arc(cx + rx * 0.13, cy - ry * 0.08, rx * 0.05, 0, 7); g.fill();
  g.fillStyle = '#4a3a2e'; g.fillRect(cx - rx * 0.33, cy - ry * 0.72, rx * 0.66, ry * 0.42); g.fillRect(cx - rx * 0.5, cy - ry * 0.34, rx, ry * 0.07);
  g.fillStyle = '#d63c3c'; g.beginPath(); g.ellipse(cx + rx * 0.2, cy - ry * 0.85, rx * 0.08, ry * 0.2, 0.4, 0, 7); g.fill();
  g.restore(); g.strokeStyle = '#3f7f5a'; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke();
  g.fillStyle = '#2f5f44'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 26px Montserrat'; g.fillText('IMPERIAL GOVERNMENT', W * 0.5, H * 0.14);
  g.font = '800 34px Montserrat'; g.fillText('NORTON I', W * 0.72, H * 0.36);
  g.font = '800 72px Montserrat'; g.fillText(val, W * 0.74, H * 0.62);
  g.font = '600 22px Montserrat'; g.fillText('SAN FRANCISCO', W * 0.72, H * 0.84);
};

// =====================================================================================
// CALLE (x = 0): adoquines, vereda de madera, fachadas victorianas, colinas con casas, tranvía a caballo
// =====================================================================================
surface(scene, tex.cobble({ base: '#cfc3a6', line: '#a99c7e' }, 14, 3), 40, 2.6, SX, 0.003, 0.1, true);
surface(scene, tex.planks({ base: '#b98a55', line: '#8a5f33', n: 8 }, 20, 1), 40, 1.0, SX, 0.006, -1.7, true);
surface(scene, tex.planks({ base: '#c49862', line: '#93683c', n: 8 }, 20, 2), 40, 3.4, SX, 0.006, 3.1, true);
block(scene, 0x8a6a48, SX - 20, SX + 20, 0, 0.06, 1.42, 1.36, 0.008); block(scene, 0x8a6a48, SX - 20, SX + 20, 0, 0.06, -1.2, -1.24, 0.008);
for (const zr of [-0.62, -0.08]) k.plane(scene, 0x5a5f6a, 40, 0.06, SX, 0.008, zr, true);
const fronts = [[-11, -8.2, 4.4, '#e9c3a8', 'HOTEL'], [-8.2, -5.6, 3.9, '#bcd7c0', 'SALOON'], [-5.6, -2.9, 4.6, '#f3e2bd', 'BANCO'], [-2.9, -0.2, 4.2, '#d9c7e6', 'ALMACÉN'],
  [-0.2, 2.6, 4.7, '#f1c9a0', 'SASTRERÍA'], [2.6, 5.4, 4.0, '#c9dcef', 'TABACOS'], [5.4, 8.2, 4.5, '#f3d0d0', 'HOTEL'], [8.2, 11, 3.9, '#e3e7c3', 'CAFÉ']];
fronts.forEach(([a, b, h, col, s], i) => sfFront(SX + a, SX + b, h, -2.2, { wall: col, sign: s, seed: i + 3 }));
{ // colinas con casitas detrás de la calle
  hills(scene, SX, -16, [[-12, 9, 0x8fbf6a], [-2, 11, 0x7fb25e], [9, 9.5, 0x96c872], [16, 7, 0x86b866]]);
  picture(scene, 34, 6, SX, 3.2, -15.5, (g, W, H) => {
    const r = rng(5);
    for (let i = 0; i < 70; i++) {
      const x = r() * W, yb = H * (0.35 + 0.6 * r()) + 40 * Math.sin(x / W * 6), w = 26 + r() * 22, h = 30 + r() * 26;
      g.fillStyle = ['#f3e2bd', '#e9c3a8', '#d9c7e6', '#c9dcef', '#ffffff', '#f3d0d0'][i % 6]; g.fillRect(x, yb - h, w, h);
      g.fillStyle = ['#8a3a2a', '#6d7890', '#7a4b2a'][i % 3]; g.beginPath(); g.moveTo(x - 4, yb - h); g.lineTo(x + w / 2, yb - h - 16); g.lineTo(x + w + 4, yb - h); g.fill();
      g.strokeStyle = INK_S; g.lineWidth = 3; g.strokeRect(x, yb - h, w, h); g.fillStyle = '#6f93bd'; g.fillRect(x + w * 0.3, yb - h * 0.7, w * 0.35, h * 0.3);
    }
  }, 1024).material.depthWrite = false;
}
k.cloud(SX - 3.5, 7.2, -14, 1.4); k.cloud(SX + 2.8, 8.5, -14, 1.1); k.cloud(SX - 0.4, 10, -14, 0.9); k.cloud(SX + 6.5, 7.6, -14, 1.2); k.cloud(SX - 7.5, 8.6, -14, 1);
k.birds([[SX, 5.6, 0], [SX, 6.3, 6], [SX, 5.2, 10]], -9);
for (const x of [-6.2, -1.6, 3.2, 7.6]) lamp(scene, SX + x, -1.45);
for (const x of [-4.2, 5.6]) k.tree(SX + x, -1.6, { h: 2.2, leaf: 0x5fae4d });
const crate = new THREE.Group(); scene.add(crate);
block(crate, 0xb08a60, -0.36, 0.36, 0, 0.42, 0.3, -0.3, 0.016);
picture(crate, 0.7, 0.4, 0, 0.21, 0.305, (g, W, H) => { g.fillStyle = '#b08a60'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7a4b2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke(); g.strokeRect(4, 4, W - 8, H - 8); });
crate.position.set(SX, 0, 1.9);
// cartel de decretos
const board = new THREE.Group(); board.position.set(SX + 2.55, 0, 1.35); scene.add(board);
block(board, 0x7a4b2a, -0.04, 0.04, 0, 1.05, -0.08, -0.16, 0.012);
block(board, 0x9a6638, -0.5, 0.5, 1.05, 1.95, 0.0, -0.06, 0.016);
const decreePic = picture(board, 0.82, 0.74, 0, 1.5, 0.012, (g, W, H) => {
  g.fillStyle = '#f6efd8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  g.fillStyle = '#7a2f3e'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 46px Montserrat'; g.fillText('DECRETO', W / 2, H * 0.17);
  g.fillStyle = '#1e1428'; g.font = '800 30px Montserrat'; g.fillText('SE DISUELVE', W / 2, H * 0.4); g.fillText('EL CONGRESO', W / 2, H * 0.55);
  g.font = '600 24px Montserrat'; g.fillText('NORTON I', W * 0.62, H * 0.8);
  g.strokeStyle = '#1e1428'; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.3, H * 0.88); g.bezierCurveTo(W * 0.45, H * 0.72, W * 0.6, H * 0.98, W * 0.88, H * 0.86); g.stroke();
  g.fillStyle = '#d63c3c'; g.beginPath(); g.arc(W * 0.2, H * 0.8, 26, 0, 7); g.fill();
}, 384);
// tranvía tirado por caballos sobre los rieles
const tram = new THREE.Group(); scene.add(tram);
{
  block(tram, 0xc8443a, -1.25, 1.25, 0.42, 1.0, 0.5, -0.5, 0.02);
  block(tram, 0xf3e2bd, -1.25, 1.25, 1.0, 1.62, 0.48, -0.48, 0.02);
  picture(tram, 2.4, 0.58, 0, 1.31, 0.485, (g, W, H) => { g.fillStyle = '#f3e2bd'; g.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { g.fillStyle = '#7fb0dd'; g.fillRect(14 + i * (W - 28) / 6, 10, (W - 28) / 6 - 14, H - 20); g.strokeStyle = INK_S; g.lineWidth = 5; g.strokeRect(14 + i * (W - 28) / 6, 10, (W - 28) / 6 - 14, H - 20); } }, 512);
  picture(tram, 2.4, 0.5, 0, 0.71, 0.505, (g, W, H) => { g.fillStyle = '#c8443a'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd23a'; g.font = '800 64px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MARKET ST.', W / 2, H / 2 + 4); }, 512);
  block(tram, 0x6b3a22, -1.4, 1.4, 1.62, 1.72, 0.55, -0.55, 0.02);
  block(tram, 0x8a4f2e, -0.9, 0.9, 1.72, 1.84, 0.3, -0.3, 0.016);
  block(tram, 0x7a4b2a, -1.6, 1.6, 0.36, 0.44, 0.45, -0.45, 0.014);
  for (const x of [-0.8, 0.8]) k.wheel(tram, x, 0.24, 0.52, 0.22);
}
const tramHorse = makeHorse(0x9a6638, 0x3a2418);
const tramWheels = tram.children.filter(o => o.isGroup);

// =====================================================================================
// DIARIO (x = 40): redacción del Daily Evening Bulletin con la imprenta
// =====================================================================================
surface(scene, tex.bricks({ base: '#c98a6a', mortar: '#a56d52', rows: 10, cols: 5 }, 8, 3), 22, 6, DX, 3, -2.2);
surface(scene, tex.planks({ base: '#a8723f', line: '#7a4b2a' }, 10, 6), 22, 12, DX, 0.002, 2, true);
block(scene, 0x6b3a22, DX - 11, DX + 11, 0, 0.18, -2.05, -2.2, 0.01);
{ const s = k.sign('DAILY EVENING BULLETIN', 2.9, 0.42, { bg: '#7a2f3e', fg: '#ffe9a3' }); s.position.set(DX + 0.5, 2.85, -2.15); scene.add(s); }
windowPic(scene, 1.0, 1.4, DX - 1.8, 1.9, -2.17, { curtain: '#3f7f5a' });
picture(scene, 0.55, 0.7, DX - 0.45, 1.85, -2.17, (g, W, H) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#d63c3c'; g.fillRect(0, 0, W, H * 0.25);
  g.fillStyle = '#ffffff'; g.font = '800 34px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SEPT.', W / 2, H * 0.13);
  g.fillStyle = '#1e1428'; g.font = '800 120px Montserrat'; g.fillText('17', W / 2, H * 0.55); g.font = '800 40px Montserrat'; g.fillText('1859', W / 2, H * 0.86);
  g.strokeStyle = '#1e1428'; g.lineWidth = 10; g.strokeRect(0, 0, W, H);
}, 256);
const clock = new THREE.Group(); clock.position.set(DX + 2.15, 2.25, -2.16); scene.add(clock);
{ clock.add(new THREE.Mesh(new THREE.CircleGeometry(0.27, 28), INK)); const f = new THREE.Mesh(new THREE.CircleGeometry(0.23, 28), basic(0xfff6e0)); f.position.z = 0.003; clock.add(f); }
const handM = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 0.19), INK); handM.geometry.translate(0, 0.08, 0); handM.position.z = 0.006; clock.add(handM);
const handH = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.13), INK); handH.geometry.translate(0, 0.05, 0); handH.position.z = 0.007; clock.add(handH);
// escritorio del editor
block(scene, 0x6b3a22, DX + 0.15, DX + 1.35, 0, 0.74, -0.35, -0.95); block(scene, 0x8a4f2e, DX + 0.1, DX + 1.4, 0.74, 0.8, -0.3, -1.0);
for (const [x, z, h] of [[DX + 0.35, -0.6, 0.12], [DX + 1.15, -0.75, 0.2]]) block(scene, 0xf6f0e0, x - 0.14, x + 0.14, 0.8, 0.8 + h, z + 0.1, z - 0.1, 0.01);
{ const ink = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.07, 12), flat(0x23262d)), 0.01); ink.position.set(DX + 0.85, 0.84, -0.5); scene.add(ink);
  const q = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.28, 6), flat(0xffffff)); q.position.set(DX + 0.87, 0.98, -0.5); q.rotation.z = -0.35; scene.add(q); }
const hangLamp = new THREE.Group(); hangLamp.position.set(DX + 0.75, 3.6, -0.6); scene.add(hangLamp);
{ const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 6), INK); rod.position.y = -0.4; hangLamp.add(rod);
  const sh = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 18, 1, true), flat(0x3f7f5a, { side: THREE.DoubleSide })), 0.012); sh.position.y = -0.86; hangLamp.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), basic(0xffe9a3)); bulb.position.y = -0.95; hangLamp.add(bulb); }
// imprenta
const press = new THREE.Group(); press.position.set(DX + 2.7, 0, -1.15); scene.add(press);
block(press, 0x3a4a3f, -0.6, 0.6, 0, 0.45, 0.4, -0.4, 0.02);
for (const s of [-1, 1]) block(press, 0x2f3d34, s * 0.55 - 0.07, s * 0.55 + 0.07, 0.45, 1.55, 0.3, -0.3, 0.018);
block(press, 0x2f3d34, -0.62, 0.62, 1.5, 1.62, 0.32, -0.32, 0.018);
const roller = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.0, 20), flat(0x8a8f99)), 0.016); roller.rotation.z = PI / 2; roller.position.set(0, 1.02, 0); press.add(roller);
const rollMark = new THREE.Mesh(new THREE.BoxGeometry(1.01, 0.05, 0.05), flat(0x2b2f3a)); rollMark.position.set(0, 0.19, 0); roller.add(rollMark);
const fly = new THREE.Group(); fly.position.set(0.72, 0.95, 0.42); press.add(fly);
{ const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 28), flat(0xb5404f)); fly.add(rim); for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.04, 0.03), flat(0xb5404f)); sp.rotation.z = i * PI / 4; fly.add(sp); }
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), flat(0xffd23a)); fly.add(hub);
  const crankH = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 8), flat(0xffd23a)), 0.008); crankH.rotation.x = PI / 2; crankH.position.set(0.32, 0, 0.1); fly.add(crankH); fly.userData.handle = crankH; }
const tray = new THREE.Group(); tray.position.set(DX + 2.7, 0, -0.55); scene.add(tray);
block(tray, 0x7a4b2a, -0.42, 0.42, 0.6, 0.66, 0.35, -0.2, 0.012);
const sheets = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), basic(0xfaf6ea)); m.rotation.x = -PI / 2; scene.add(m); m.visible = false;
  const l = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.04), INK); l.position.set(0, 0.1, 0.002); m.add(l); return m; });
const pile = [];
for (let i = 0; i < 6; i++) pile.push(block(scene, 0xf6f0e0, DX + 3.55 - 0.25, DX + 3.55 + 0.25, i * 0.07, i * 0.07 + 0.07, 0.05, -0.35, 0.008));
const letter = picture(scene, 0.2, 0.26, 0, 0, 0, (g, W, H) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6a6a7a'; g.lineWidth = 4; for (let y = 30; y < H - 20; y += 22) { g.beginPath(); g.moveTo(16, y); g.lineTo(W - 16 - (y % 3) * 10, y); g.stroke(); } g.strokeStyle = INK_S; g.lineWidth = 8; g.strokeRect(0, 0, W, H); }, 128);
// el diario impreso que vuela a la cámara (va pegado a la cámara)
const paperBig = picture(camera, 0.4, 0.5, 0, -0.04, -1.3, (g, W, H) => {
  g.fillStyle = '#f6f0dc'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1e1428'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 30px Montserrat'; g.fillText('DAILY EVENING', W / 2, H * 0.07); g.fillText('BULLETIN', W / 2, H * 0.13);
  g.fillRect(20, H * 0.17, W - 40, 5); g.font = '600 16px Montserrat'; g.fillText('SAN FRANCISCO · 17 DE SEPTIEMBRE DE 1859', W / 2, H * 0.2); g.fillRect(20, H * 0.225, W - 40, 3);
  g.font = '800 54px Montserrat'; g.fillText('NORTON I', W / 2, H * 0.31); g.font = '800 34px Montserrat'; g.fillText('EMPERADOR DE', W / 2, H * 0.39); g.fillText('LOS EE.UU.', W / 2, H * 0.45);
  // grabado: el hombre de galera
  g.fillStyle = '#d9d2bc'; g.fillRect(W * 0.08, H * 0.5, W * 0.4, H * 0.42); g.strokeRect(W * 0.08, H * 0.5, W * 0.4, H * 0.42);
  g.fillStyle = '#1e1428'; g.beginPath(); g.arc(W * 0.28, H * 0.66, 34, 0, 7); g.fill(); g.fillRect(W * 0.28 - 28, H * 0.53, 56, 40); g.fillRect(W * 0.28 - 40, H * 0.6, 80, 8);
  g.beginPath(); g.ellipse(W * 0.28, H * 0.88, 66, 50, 0, PI, 0); g.fill();
  g.fillStyle = '#9a947e'; for (let i = 0; i < 12; i++) g.fillRect(W * 0.53, H * (0.52 + i * 0.033), W * (0.38 - (i % 4 === 3 ? 0.12 : 0)), 7);
  g.strokeStyle = '#1e1428'; g.lineWidth = 8; g.strokeRect(0, 0, W, H);
}, 512);
paperBig.renderOrder = 20; paperBig.material.depthTest = false; paperBig.visible = false;

// =====================================================================================
// BAHÍA (x = 80): muelle con bolsas de arroz, barco, la bahía, la isla (Goat Island) y Oakland al fondo
// =====================================================================================
const BRX = BX + 3.0, ISZ = -15;
{ const map = seaTex(1, 22, 26); seas.push(map); surface(scene, map, 70, 80, BX, -0.3, -36, true); }
surface(scene, tex.planks({ base: '#b98a55', line: '#7a4b2a', n: 8 }, 6, 4), 12, 6, BX, 0.004, 2.2, true);
block(scene, 0x7a4b2a, BX - 6, BX + 6, -0.45, 0.0, -0.8, -0.95, 0.014);
for (let x = -5.5; x <= 5.5; x += 1.1) block(scene, 0x5f3b1f, BX + x - 0.07, BX + x + 0.07, -0.5, 0.35, -0.82, -0.96, 0.012);
for (let x = -5.5; x <= 5.5; x += 2.2) for (const z of [-0.88]) { const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 10), flat(0x3a3f4d)), 0.01); b.position.set(BX + x + 0.55, 0.08, z + 0.3); scene.add(b); }
// almacenes de la costa de San Francisco, a la izquierda
for (const [x, z, w, h, col] of [[-7.5, -2.5, 2.2, 2.4, 0xc98a6a], [-9.8, -4.5, 2.4, 3.0, 0xe9c3a8], [-7.2, -6.5, 2.0, 2.2, 0xbcd7c0], [-10, -8, 2.2, 2.6, 0xd9c7e6]]) {
  block(scene, col, BX + x - w / 2, BX + x + w / 2, -0.3, h, z + 0.9, z - 0.9, 0.02);
  const roof = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.62, 0.7, 4), flat(0x8a3a2a)), 0.02); roof.rotation.y = PI / 4; roof.scale.z = 0.7; roof.position.set(BX + x, h + 0.35, z); scene.add(roof);
}
{ const g = new THREE.Group(); g.position.set(BX - 6, -0.3, -1.4); scene.add(g); block(g, 0x7a4b2a, -0.2, 3.6, 0, 0.3, 1.2, -1.2, 0.014); }
// barco a vela amarrado
const ship = new THREE.Group(); ship.position.set(BX - 2.6, -0.28, -3.2); ship.scale.setScalar(0.95); scene.add(ship);
{
  const hull = new THREE.Shape([[-1.6, -0.15], [1.45, -0.15], [2.05, 0.66], [1.55, 0.6], [-1.45, 0.6], [-1.75, 0.8], [-1.78, 0.6]].map(p => new THREE.Vector2(...p)));
  const hg = new THREE.ExtrudeGeometry(hull, { depth: 0.8, bevelEnabled: false }); hg.translate(0, 0, -0.4);
  ship.add(outlined(new THREE.Mesh(hg, flat(0x6b3a22)), 0.025));
  block(ship, 0xd9a441, -1.5, 1.45, 0.42, 0.5, 0.41, 0.405, 0.006);
  for (const [mx, hm] of [[-0.6, 2.6], [0.7, 2.9]]) {
    const m = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, hm, 8), flat(0x7a4b2a)), 0.012); m.position.set(mx, 0.6 + hm / 2, 0); ship.add(m);
    block(ship, 0xf6f0e0, mx - 0.5, mx + 0.5, 1.0, 1.75, 0.06, 0.02, 0.018); block(ship, 0xf6f0e0, mx - 0.38, mx + 0.38, 1.9, 2.55, 0.06, 0.02, 0.018);
  }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), basic(0x2a4a9e)); fl.position.set(0.95, 3.4, 0); ship.add(fl);
  const fs = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.08), basic(0xd63c3c)); fs.position.set(0.95, 3.4, 0.002); ship.add(fs);
}
// bolsas de arroz apiladas (las de arriba se caen)
const SACK = [[0, 0.16, 0], [0.5, 0.16, 0.02], [1.0, 0.16, -0.02], [0.25, 0.44, 0], [0.75, 0.44, 0.01], [0.5, 0.72, 0]];
const sacks = SACK.map(([x, y, z], i) => {
  const g = new THREE.Group(); scene.add(g);
  const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), flat(i % 2 ? 0xe8d3a0 : 0xdcc48c)), 0.018); m.scale.set(1.25, 0.72, 0.85); g.add(m);
  const knot = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), flat(0xb08a60)), 0.008); knot.position.set(0.24, 0.02, 0); g.add(knot);
  if (i < 3) { const lb = k.sign('ARROZ', 0.3, 0.12, { bg: '#f6efd8', fg: '#7a2f3e' }); lb.position.set(0, 0, 0.172); g.add(lb); }
  g.userData.p0 = V(BX + 1.3 + x, y, 0.15 + z); return g;
});
const chart = new THREE.Group(); chart.position.set(BX + 2.65, 0, -0.5); scene.add(chart);
block(chart, 0x7a4b2a, -0.035, 0.035, 0, 1.4, 0.03, -0.03, 0.012);
picture(chart, 0.8, 0.6, 0, 1.55, 0.04, (g, W, H) => {
  g.fillStyle = '#f6efd8'; g.fillRect(0, 0, W, H); g.strokeStyle = INK_S; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  g.fillStyle = '#1e1428'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('ARROZ', W / 2, 52);
  g.lineWidth = 4; g.beginPath(); g.moveTo(40, 70); g.lineTo(40, H - 30); g.lineTo(W - 30, H - 30); g.stroke();
}, 256);
const chartLine = new THREE.Group(); chartLine.position.set(BX + 2.65, 0, -0.45); scene.add(chartLine);
const CHART = [[-0.27, 1.68], [-0.15, 1.71], [-0.05, 1.66], [0.05, 1.52], [0.14, 1.42], [0.24, 1.33]];
const chartSegs = CHART.slice(1).map((p, i) => { const a = CHART[i], m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(p[0] - a[0], p[1] - a[1]) + 0.02, 0.03), basic(0xd63c3c));
  m.position.set((a[0] + p[0]) / 2, (a[1] + p[1]) / 2, 0); m.rotation.z = Math.atan2(p[1] - a[1], p[0] - a[0]); chartLine.add(m); return m; });
// la isla (Goat Island, hoy Yerba Buena) y la costa de Oakland
const island = new THREE.Group(); island.position.set(BRX, -0.3, ISZ); scene.add(island);
{ const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18, 0, PI * 2, 0, PI / 2), flat(0x7fb25e)), 0.03); m.scale.set(2.8, 1.35, 2.2); island.add(m);
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 3.0, 0.12, 30), flat(0xecd59b)); sand.scale.z = 2.3 / 2.95 * 1.0; sand.position.y = 0.03; island.add(sand);
  for (const [x, z, h] of [[-1.2, 0.3, 1.0], [0.6, -0.5, 1.2], [1.5, 0.4, 0.9], [-0.3, 0.9, 0.9], [0.2, -1.2, 1.0]]) { const tr = k.tree(BRX + x, ISZ + z, { pine: true, h, leaf: 0x3f8f5a }); tr.position.y = 0.6; tr.scale.setScalar(0.7); } }
{
  block(scene, 0x9ad17a, BX - 25, BX + 25, -0.3, 0.05, -30, -40, 0.03);
  hills(scene, BX, -41, [[-10, 6, 0x86c56c], [0, 8, 0x7bb574], [12, 6.5, 0x96c872], [22, 5, 0x86c56c]]);
  const r = rng(9);
  for (let i = 0; i < 18; i++) { const x = BX - 12 + i * 1.5 + r() * 0.6, h = 0.6 + r() * 0.9; block(scene, [0xf3e2bd, 0xe9c3a8, 0xc9dcef, 0xffffff][i % 4], x - 0.35, x + 0.35, 0.05, 0.05 + h, -30.5, -31.3, 0.02); }
}
k.cloud(BX - 2, 7.5, -28, 1.6); k.cloud(BX + 4, 9.2, -28, 1.2); k.cloud(BX + 9, 7, -28, 1.4); k.cloud(BX - 7, 9, -28, 1.1);
k.birds([[BX, 4.5, 2], [BX + 2, 5.4, 8], [BX + 3, 4.1, 12]], -10);
// línea punteada del decreto: Oakland -> isla -> San Francisco
const islandH = z => { const u = (z - ISZ) / 2.2; return Math.abs(u) < 1 ? -0.3 + 1.35 * Math.sqrt(1 - u * u) : -0.3; };
const DASHES = Array.from({ length: 40 }, (_, i) => {
  const z = -30 + i * 0.74, m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.4), basic(0xffd23a));
  const o = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.46), new THREE.MeshBasicMaterial({ color: 0x1e1428, side: THREE.BackSide })); m.add(o);
  m.position.set(BRX, Math.max(-0.2, islandH(z) + 0.05), z); m.visible = false; scene.add(m); return m;
});
// el puente de 1936: tramo colgante (San Francisco -> isla) y tramo de vigas (isla -> Oakland)
const bridge = { towers: [], deck: [], cables: [], truss: [] };
const GRAY = 0xb9c2cc, DECKY = 0.9;
{
  const d1 = block(scene, 0x8a939e, BRX - 0.3, BRX + 0.3, DECKY - 0.08, DECKY + 0.06, -0.9, -12.9, 0.02); d1.geometry.translate(0, 0, -6.0); d1.position.z += 6.0; bridge.deck.push(d1);
  const d2 = block(scene, 0x8a939e, BRX - 0.3, BRX + 0.3, DECKY - 0.08, DECKY + 0.06, -17.0, -30, 0.02); d2.geometry.translate(0, 0, -6.5); d2.position.z += 6.5; bridge.deck.push(d2);
  for (const tz of [-4.4, -9.6]) {
    const g = new THREE.Group(); g.position.set(BRX, -0.3, tz); scene.add(g);
    for (const s of [-1, 1]) block(g, GRAY, s * 0.34 - 0.07, s * 0.34 + 0.07, 0, 3.6, 0.08, -0.08, 0.016);
    for (const y of [1.5, 2.5, 3.45]) block(g, GRAY, -0.34, 0.34, y, y + 0.12, 0.06, -0.06, 0.012);
    bridge.towers.push(g);
  }
  const topY = 3.3 - 0.3 + 0.2;
  const cablePts = (zs) => zs.map(([z, y]) => V(0, y, z));
  for (const s of [-1, 1]) {
    const pts = [];
    const span = (z0, y0, z1, y1, sag) => { for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(V(BRX + s * 0.34, lerp(y0, y1, u) - sag * 4 * u * (1 - u), lerp(z0, z1, u))); } };
    span(-0.9, DECKY + 0.15, -4.4, topY, 0.4); span(-4.4, topY, -9.6, topY, 1.9); span(-9.6, topY, -12.9, DECKY + 0.15, 0.35);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.03, 6), flat(GRAY)); scene.add(tube); bridge.cables.push(tube);
    for (let i = 2; i < pts.length - 2; i += 2) { const p = pts[i]; if (p.y - DECKY < 0.15) continue; const h = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, p.y - DECKY, 4), INK); h.position.set(p.x, (p.y + DECKY) / 2, p.z); scene.add(h); bridge.cables.push(h); }
  }
  for (let z = -17.2; z > -29.6; z -= 1.25) {          // tramo de vigas (cantiléver), triángulos de acero
    const g = new THREE.Group(); g.position.set(BRX, DECKY, z); scene.add(g);
    for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.85), flat(GRAY)); a.position.set(s * 0.3, 0.3, -0.31); a.rotation.x = 0.75; g.add(a);
      const b = a.clone(); b.position.z = -0.94; b.rotation.x = -0.75; g.add(b); const top = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.25), flat(GRAY)); top.position.set(s * 0.3, 0.6, -0.62); g.add(top); }
    bridge.truss.push(g);
  }
}

// =====================================================================================
// RESTAURANTE (x = 120): empapelado, mostrador con botellas, mesas con mantel, un comensal y el mozo
// =====================================================================================
surface(scene, tex.stripes({ a: '#f3d9b0', b: '#e7c28f', dot: '#c98a5a' }, 14, 4), 26, 8, RX, 4, -2.2);
surface(scene, tex.planks({ base: '#7a3f2a', line: '#4f2618' }, 26, 1), 26, 1.1, RX, 0.55, -2.19); k.plane(scene, INK, 26, 0.07, RX, 1.12, -2.18);
surface(scene, tex.tiles({ base: '#efe7d6', line: '#8a7a66', n: 4 }, 12, 6), 26, 12, RX, 0.002, 2, true);
{ const s = k.sign('RESTAURANTE', 2.2, 0.45, { bg: '#1e1428', fg: '#ffd23a' }); s.position.set(RX + 1.6, 2.95, -2.15); scene.add(s); }
windowPic(scene, 1.0, 1.3, RX - 1.55, 2.05, -2.17, { curtain: '#a83246' }); painting(scene, 0.7, 0.55, RX - 0.25, 2.25, -2.17, 4);
picture(scene, 0.7, 0.85, RX - 2.8, 1.85, -2.17, (g, W, H) => { g.fillStyle = '#2f3d34'; g.fillRect(0, 0, W, H); g.strokeStyle = '#b08a60'; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#ffffff'; g.font = '800 40px Montserrat'; g.textAlign = 'center'; g.fillText('MENÚ', W / 2, 60); g.strokeStyle = '#e8e2d0'; g.lineWidth = 4; for (let y = 95; y < H - 30; y += 30) { g.beginPath(); g.moveTo(34, y); g.lineTo(W - 34 - (y % 4) * 6, y); g.stroke(); } }, 256);
// mostrador
block(scene, 0x6b3a22, RX + 0.85, RX + 3.2, 0, 1.0, -0.2, -0.75); block(scene, 0x9a5a33, RX + 0.8, RX + 3.25, 1.0, 1.06, -0.15, -0.8);
picture(scene, 2.3, 0.8, RX + 2.025, 0.5, -0.195, (g, W, H) => { g.fillStyle = '#6b3a22'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9a441'; g.lineWidth = 6; for (let i = 0; i < 4; i++) g.strokeRect(14 + i * W / 4, 14, W / 4 - 28, H - 28); }, 512);
block(scene, 0x7a4b2a, RX + 0.9, RX + 3.2, 1.55, 1.6, -1.95, -2.18); block(scene, 0x7a4b2a, RX + 0.9, RX + 3.2, 2.05, 2.1, -1.95, -2.18);
{ const r = rng(4); for (const y of [1.6, 2.1]) for (let x = RX + 1.0; x < RX + 3.1; x += 0.2) { const h = 0.18 + r() * 0.12, b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, h, 10), flat([0x3f8f5a, 0x8a2f3f, 0xd9a441, 0x5a3a8a][Math.floor(r() * 4)])), 0.01); b.position.set(x, y + h / 2, -2.05); scene.add(b); } }
const lamps2 = [RX - 1.4, RX + 1.9].map(x => { const g = new THREE.Group(); g.position.set(x, 3.7, -0.5); scene.add(g);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), INK); rod.position.y = -0.35; g.add(rod);
  const gl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), basic(0xffe9a3)), 0.014); gl.position.y = -0.82; g.add(gl); return g; });
// mesa con mantel
const TBX = RX - 1.1, TBZ = -0.95;
{ const top = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 24), flat(0xffffff)), 0.014); top.position.set(TBX, 0.76, TBZ); scene.add(top);
  const cloth = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.3, 24, 1, true), flat(0xd8463c, { side: THREE.DoubleSide })), 0.012); cloth.position.set(TBX, 0.62, TBZ); scene.add(cloth);
  block(scene, 0x6b3a22, TBX - 0.04, TBX + 0.04, 0, 0.6, TBZ + 0.04, TBZ - 0.04, 0.01);
  for (const s of [-1, 1]) { const pl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.025, 18), flat(0xffffff)), 0.008); pl.position.set(TBX + s * 0.25, 0.8, TBZ + 0.05); scene.add(pl);
    const fd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), flat(0xc9783a)), 0.008); fd.scale.y = 0.5; fd.position.set(TBX + s * 0.25, 0.83, TBZ + 0.05); scene.add(fd); }
  for (const s of [-1, 1]) block(scene, 0x8a4f2e, TBX + s * 0.75 - 0.2, TBX + s * 0.75 + 0.2, 0.42, 0.48, TBZ + 0.2, TBZ - 0.2, 0.012); }
const plate = new THREE.Group(); scene.add(plate);
{ const pl = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.03, 18), flat(0xffffff)), 0.008); plate.add(pl);
  const fd = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), flat(0xc9783a)), 0.01); fd.scale.y = 0.55; fd.position.y = 0.04; plate.add(fd);
  const gr = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), flat(0x4f9a4a)), 0.006); gr.position.set(0.06, 0.07, 0.03); plate.add(gr); }
const steam = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(m); return m; });
const bills = ['50¢', '$5', '$10'].map(v => { const m = picture(scene, 0.34, 0.17, 0, 0, 0, drawBill(v), 512); m.material.side = THREE.DoubleSide; return m; });
const billBig = picture(camera, 0.44, 0.22, 0, -0.05, -1.25, drawBill('50¢'), 768); billBig.renderOrder = 20; billBig.material.depthTest = false; billBig.visible = false;

// =====================================================================================
// FUNERAL (x = 160): calle con gente en las veredas y en las ventanas; la carroza fúnebre
// =====================================================================================
surface(scene, tex.cobble({ base: '#c9bfa6', line: '#a3977b' }, 14, 3), 40, 2.6, FX, 0.003, 0.1, true);
surface(scene, tex.planks({ base: '#a88058', line: '#7a5a38', n: 8 }, 20, 1), 40, 1.2, FX, 0.006, -1.8, true);
surface(scene, tex.planks({ base: '#b38a5f', line: '#86643f', n: 8 }, 20, 2), 40, 3.4, FX, 0.006, 3.1, true);
block(scene, 0x8a6a48, FX - 20, FX + 20, 0, 0.06, 1.42, 1.36, 0.008); block(scene, 0x8a6a48, FX - 20, FX + 20, 0, 0.06, -1.2, -1.24, 0.008);
[[-10, -7.2, 4.6, '#d9c7e6'], [-7.2, -4.4, 4.2, '#e9c3a8'], [-4.4, -1.6, 4.8, '#c9dcef'], [-1.6, 1.4, 4.4, '#f3e2bd'], [1.4, 4.2, 4.9, '#bcd7c0'], [4.2, 7, 4.2, '#f1c9a0'], [7, 10, 4.6, '#e3e7c3']]
  .forEach(([a, b, h, col], i) => sfFront(FX + a, FX + b, h, -2.4, { wall: col, seed: 20 + i, heads: true, sign: ['', 'HOTEL', '', 'TEATRO', '', 'CAFÉ', ''][i] }));
hills(scene, FX, -16, [[-10, 9, 0x8fbf6a], [2, 11, 0x7fb25e], [12, 8, 0x96c872]]);
k.cloud(FX - 3, 8, -14, 1.3); k.cloud(FX + 3.5, 9, -14, 1.1); k.cloud(FX + 7, 7.4, -14, 1.2); k.cloud(FX - 7, 8.6, -14, 1);
k.birds([[FX, 5.8, 1], [FX, 6.6, 7]], -9);
for (const x of [-5.6, 5.0]) lamp(scene, FX + x, -1.5);
// carroza fúnebre
const hearse = new THREE.Group(); scene.add(hearse);
{
  block(hearse, 0x1e1e26, -1.0, 1.0, 0.45, 0.6, 0.45, -0.45, 0.02);
  for (const [x0, x1] of [[-1.0, -0.94], [0.94, 1.0]]) for (const zz of [0.42, -0.42]) block(hearse, 0x23232c, x0, x1, 0.6, 1.5, zz + 0.03, zz - 0.03, 0.012);
  const glass = picture(hearse, 1.88, 0.9, 0, 1.05, 0.44, (g, W, H) => {
    g.fillStyle = 'rgba(200,225,240,0.55)'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7a3f2a'; g.fillRect(W * 0.1, H * 0.58, W * 0.8, H * 0.3); g.strokeStyle = INK_S; g.lineWidth = 6; g.strokeRect(W * 0.1, H * 0.58, W * 0.8, H * 0.3);
    g.fillStyle = '#d9a441'; for (const x of [0.25, 0.5, 0.75]) { g.beginPath(); g.arc(W * x, H * 0.73, 8, 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { g.fillStyle = ['#ffffff', '#f3a9bb', '#ffe14a'][i % 3]; g.beginPath(); g.arc(W * (0.3 + i * 0.065), H * 0.54, 14, 0, 7); g.fill(); g.strokeStyle = INK_S; g.lineWidth = 3; g.stroke(); }
    g.strokeStyle = '#ffffff'; g.globalAlpha = 0.7; g.lineWidth = 10; g.beginPath(); g.moveTo(W * 0.15, H * 0.1); g.lineTo(W * 0.3, H * 0.45); g.moveTo(W * 0.62, H * 0.08); g.lineTo(W * 0.72, H * 0.3); g.stroke(); g.globalAlpha = 1;
  }, 512);
  glass.material.depthWrite = false;
  block(hearse, 0x1e1e26, -1.1, 1.1, 1.5, 1.62, 0.52, -0.52, 0.02);
  for (const x of [-0.95, 0.95]) for (const zz of [0.4, -0.4]) { const pl = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), flat(0x1e1e26)), 0.01); pl.scale.y = 2.0; pl.position.set(x, 1.8, zz); hearse.add(pl); }
  block(hearse, 0x23232c, -1.45, -0.95, 0.6, 0.95, 0.35, -0.35, 0.016);       // pescante
  for (const x of [-0.65, 0.65]) k.wheel(hearse, x, 0.32, 0.48, 0.3);
}
const hearseWheels = hearse.children.filter(o => o.isGroup);
const hearseHorse = makeHorse(0x2b2730, 0x15141a, 0x1e1e26);
// nube del final
const cloudN = new THREE.Group(); scene.add(cloudN);
for (const [x, y, z, r] of [[-0.55, 0, 0, 0.36], [0, 0.08, 0.05, 0.46], [0.55, 0, 0, 0.38], [-0.25, -0.12, 0.25, 0.3], [0.3, -0.12, 0.25, 0.32], [0.95, -0.1, -0.05, 0.25], [-0.95, -0.1, -0.05, 0.26]]) {
  const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), flat(0xffffff)), 0.02); m.scale.y = 0.7; m.position.set(x, y, z); cloudN.add(m);
}

// ---------- personajes ----------
const NORTON_U = { shirt: 0x2a4a9e, hair: 0x6b5440, hat: { type: 'top', color: 0x4a3a2e, band: 0xd9a441 }, detail: ['buttons', 'belt', 'collar'], trim: 0xf2c240 };
const norton = makeToon(NORTON_U); scene.add(norton.root); addBeard(norton); addUniform(norton);
const merchant = makeToon({ shirt: 0x3a3f4d, hair: 0x6b5440, hat: { type: 'top', color: 0x1e1e26, band: 0x6a2a3a }, detail: ['collar', 'tie', 'buttons'] }); scene.add(merchant.root); addBeard(merchant);
const editor = makeToon({ shirt: 0xf3ecd8, hair: 0x2b2118, detail: ['collar', 'tie'], trim: 0xffffff, mustache: true }); scene.add(editor.root);
{ const visor = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 8, 0, PI, 0, PI / 2), flat(0x3fa05a, { transparent: true, opacity: 0.9 })), 0.01); visor.scale.set(1.25, 0.25, 1.1); visor.rotation.x = -0.15; visor.position.set(0, 0.2, 0.08); editor.head.add(visor); }
const printer = makeToon({ shirt: 0x8fb0d0, hair: 0xc8642a, hat: { type: 'boater', color: 0x9a6638, band: 0x3a2418 }, detail: ['apron'], trim: 0x5a5f6a }); scene.add(printer.root);
const lady = makeToon({ shirt: 0xb5404f, hair: 0x8a5a2a, hat: { type: 'boater', color: 0xf3e2bd, band: 0xd63c3c }, detail: ['collar'], trim: 0xffffff }); scene.add(lady.root); addDress(lady, 0xb5404f);
const gentA = makeToon({ shirt: 0x3f8f5a, hair: 0x2b2118, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['collar', 'tie', 'buttons'], mustache: true }); scene.add(gentA.root);
const gentB = makeToon({ shirt: 0x8a5a2a, hair: 0xc98a3a, hat: { type: 'fedora', color: 0x5a4a3a }, detail: ['buttons', 'belt'] }); scene.add(gentB.root);
const boy = makeToon({ shirt: 0x3b82c4, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0x8a5a2a }, detail: ['stripes'] }); scene.add(boy.root);
const POLICE = { shirt: 0x1f2d5a, hair: 0x2b2118, hat: { type: 'kepi', color: 0x15193a }, detail: ['buttons', 'belt', 'badge'] };
const barbier = makeToon({ ...POLICE, hair: 0x4a3222, mustache: true }); scene.add(barbier.root);
const crowley = makeToon({ ...POLICE, hair: 0x9a9aa0, mustache: true, detail: ['buttons', 'belt', 'badge', 'collar'], trim: 0xf2c240 }); scene.add(crowley.root);
const cop2 = makeToon({ ...POLICE, hair: 0xc98a3a }); scene.add(cop2.root);
const waiter = makeToon({ shirt: 0xffffff, hair: 0x2b2118, detail: ['apron', 'tie'], trim: 0xf6f0e0, mustache: true }); scene.add(waiter.root);
const diner1 = makeToon({ shirt: 0x8a2f3f, hair: 0x6b4a2a, hat: { type: 'bowler', color: 0x2b2118 }, detail: ['collar', 'tie'] }); scene.add(diner1.root);
const diner2 = makeToon({ shirt: 0x5a3a8a, hair: 0xd8a040, hat: { type: 'boater', color: 0xf3e2bd, band: 0x5a3a8a }, detail: ['collar'] }); scene.add(diner2.root); addDress(diner2, 0x5a3a8a);
const driver = makeToon({ shirt: 0x1e1e26, hair: 0x2b2118, hat: { type: 'top', color: 0x15141a }, detail: ['buttons'] }); scene.add(driver.root);
// gente de la calle
const WALK = [
  { toon: { shirt: 0x6a8f3a, hair: 0x8a5a2a, hat: { type: 'bowler', color: 0x4a3222 }, detail: ['collar'] }, cx: SX, z: -1.62, speed: 0.55, off: 2, dir: 1, span: 22 },
  { toon: { shirt: 0xc98a3a, hair: 0x2b2118, hat: { type: 'top', color: 0x2b2f3a } , detail: ['tie'] }, cx: SX, z: -1.75, speed: 0.6, off: 9, dir: -1, span: 22 },
  { toon: { shirt: 0x8a3a5a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf3e2bd, band: 0x8a3a5a } }, cx: SX, z: -1.58, speed: 0.5, off: 15, dir: 1, span: 22, dress: 0x8a3a5a },
  { toon: { shirt: 0x3f6ea8, hair: 0xc8642a, hat: { type: 'fedora', color: 0x5a4a3a }, detail: ['buttons'] }, cx: SX, z: -1.7, speed: 0.65, off: 5, dir: -1, span: 22 },
];
WALK.forEach(w => { const t = k.walker(w); if (w.dress) addDress(t, w.dress); });
// multitud del funeral: dos filas atrás y algunos adelante, a los costados
const MOURN = [];
const MPAL = [[0x2b2f3a, 0x1e1e26, 'top'], [0x3a3f4d, 0x2b2118, 'bowler'], [0x5a4a3a, 0x3a2a20, 'fedora'], [0x6a2a3a, 0xf3e2bd, 'boater'], [0x2f4a3a, 0x1e1e26, 'bowler'], [0x4a3a5a, 0x2b2f3a, 'top']];
{
  const r = rng(31); let i = 0;
  for (const [z, xs, row] of [[-1.35, [-4.2, -3.4, -2.6, -1.8, -1.0, -0.2, 0.6, 1.4, 2.2, 3.0, 3.8], 0], [-1.95, [-3.8, -3.0, -2.2, -1.4, -0.6, 0.2, 1.0, 1.8, 2.6, 3.4], 1], [1.75, [-2.9, -2.1, 2.1, 2.9], 2]]) {
    for (const x of xs) {
      const p = MPAL[i % MPAL.length], dress = p[2] === 'boater';
      const tn = makeToon({ shirt: p[0], hair: [0x2b2118, 0x6b4a2a, 0xc98a3a, 0x9a9aa0][i % 4], hat: { type: p[2], color: p[1], band: 0x15171c }, detail: dress ? ['collar'] : ['collar', 'buttons'], mustache: !dress && r() < 0.4 });
      scene.add(tn.root); if (dress) addDress(tn, p[0]);
      MOURN.push({ tn, x: FX + x + (r() - 0.5) * 0.12, z: z + (r() - 0.5) * 0.1, row, k: i * 0.7, y: row === 1 ? 0.0 : 0 }); i++;
    }
  }
}
const tears = [0, 1, 2, 3].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), flat(0x7cc4f0)), 0.008); m.scale.y = 1.5; m.visible = false; scene.add(m); return m; });

// ---------- partículas ----------
const sparks = [0, 1, 2, 3, 4].map(() => k.glyph('✦', '#fff1a8', 0.3));
const qMarks = [0, 1, 2].map(() => k.glyph('?', '#ffd23a', 0.45));
const bangs = [0, 1, 2, 3].map(() => k.glyph('!', '#ff5a4a', 0.42));
const bangY = k.glyph('!', '#ffd23a', 0.5), okMark = k.glyph('✓', '#59c36a', 0.5);
const coins = [0, 1, 2, 3, 4].map(() => k.glyph('$', '#59c36a', 0.26));
const sweat = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const decrees = Array.from({ length: 6 }, () => { const m = k.sign('DECRETO', 0.34, 0.24, { bg: '#f6efd8', fg: '#7a2f3e' }); m.visible = false; scene.add(m); return m; });
const quill = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.3, 6), flat(0xffffff)); scene.add(quill);
const dust = k.puffs(5), dust2 = k.puffs(4), dust3 = k.puffs(5), splash = k.puffs(5);

// ---------- posar ----------
const head = { n: V(0, 0, 0), m: V(0, 0, 0), ed: V(0, 0, 0), ga: V(0, 0, 0), la: V(0, 0, 0), ba: V(0, 0, 0), cr: V(0, 0, 0), wa: V(0, 0, 0), sky: V(0, 0, 0) };
const TV = V(0, 0, 0), above = (v, h = 0.4) => () => TV.copy(v).setY(v.y + h), toCam = v => V(v.x, v.y, 2.6);
const P = (tn, p, t, kk) => { tn.root.visible = true; tn.pose(alive({ blink: blinkAt(t, kk), ...p }, t, kk)); };
const hide = (...ts) => ts.forEach(x => { x.root.visible = false; });
const inStreet = t => (t < B1) || (t >= c[3] && t < c[5]) || (t >= c[6] && t < c[8]);

function poseStreet(t) {
  const on = inStreet(t);
  // tranvía que pasa y vuelve a pasar
  const u = ((t * 1.15 + 9) % 34), tx = SX - 17 + u;
  tram.position.set(tx, 0, -0.35); tram.visible = on; tramHorse.root.visible = on;
  tramWheels.forEach(w => { w.rotation.z = -u / 0.22; });
  tramHorse.pose({ x: tx + 2.55, z: -0.35, face: 0, phase: u / 1.1, walk: 1, t });
  crate.visible = on && t < B1; board.visible = on && t >= c[3] - 0.01 && t < c[5]; if (board.visible) S(board, t < c[4] ? 1 : 1);
  if (!on) { hide(lady, gentA, gentB, boy, barbier, crowley, cop2); return; }
  const NX = SX;
  // ---------------- frase 1: el emperador en su cajón y la gente que le sigue el juego ----------------
  if (t < B1) {
    const shout = win(t, -0.6, ciuT, 0.2);
    P(norton, { x: NX, y: 0.42 + hop(t, emp1T, 0.14), z: 1.9, face: 0.12 * Math.sin(t * 0.9), squash: settle(t, emp1T + 0.4) * breathe(t),
      look: t < ciuT ? V(NX, 2.0, 5) : V(NX + 1.2, 1.4, 3.5), ...moodAt(t, [[0, 'happy'], [estT - 0.3, 'surprised'], [ciuT - 0.2, 'happy']]),
      handR: V(NX + 0.32, 0.42 + 1.85 + 0.06 * Math.sin(t * 6), 2.05), wR: shout, handL: V(NX - 0.22, 0.42 + 0.72, 2.05), wL: 0.8 }, t, 0);
    norton.head.getWorldPosition(head.n);
    const bow = win(t, ciuT + 0.15, B1 + 0.5, 0.25);
    const crowd = [[lady, -1.0, 1.4, 0.45, 'surprised', 1], [gentA, 1.0, 1.45, -0.45, 'surprised', 2], [gentB, -1.75, 0.95, 0.5, 'neutral', 3], [boy, 1.75, 0.95, -0.5, 'surprised', 4]];
    for (const [tn, x, z, f, m0, kk] of crowd) {
      const p = { x, z, face: f, look: t < ciuT ? head.n : toCam(head.n), squash: breathe(t, kk) * settle(t, ciuT + 0.3 + kk * 0.1), y: hop(t, jueT + kk * 0.08, 0.1),
        ...moodAt(t, [[0, m0], [hombT + 0.2 * kk, 'surprised'], [ciuT + 0.2, 'happy']]), lean: 0.42 * bow * (kk % 2 ? 1 : 0.6) };
      if (tn === gentA || tn === boy) { p.handR = V(x + 0.1, 1.68, z + 0.25); p.wR = bow; }    // saludo militar
      if (tn === lady) { p.crouch = 0.35 * bow; p.handL = V(x - 0.35, 0.75, z + 0.2); p.handR = V(x + 0.35, 0.75, z + 0.2); p.wL = p.wR = bow; }
      P(tn, p, t, kk);
    }
    lady.head.getWorldPosition(head.la); gentA.head.getWorldPosition(head.ga);
    hide(crowley);
    for (const [tn, sd, kk] of [[barbier, -1, 3], [cop2, 1, 6]]) {              // la policía llega y lo saluda (gancho: "Hasta la policía lo saluda")
      const t0 = c[1] - 0.35, t1 = c[1] + 0.5, X = SX + sd * 1.0;
      if (t < t0) { hide(tn); continue; }
      let q;
      if (t < t1 + 0.1) q = { ...go(t, t0, t1, SX + sd * 5.4, X, 0.5), z: 2.9 };
      else q = { x: X, z: 2.9, face: lerp(sd < 0 ? PI / 2 : -PI / 2, -sd * 0.4, prog(t, t1, t1 + 0.3)), squash: settle(t, t1) * breathe(t, kk), look: toCam(head.n), mood: 'happy', y: hop(t, saludaT - 0.05, 0.12),
        handR: V(X + 0.1, 1.68, 3.15), wR: win(t, t1 + 0.1, B1 + 0.4, 0.15) };
      P(tn, q, t, kk);
    }
    qMarks.forEach((m, i) => { const hd = [head.la, head.ga, boy.head.getWorldPosition(tmp3).clone()][i]; k.glyphAt(m, hd, 0.05, 0.55, popIn(t, hombT + 0.3 + i * 0.25, ciuT), 0.15 * Math.sin(t * 5 + i)); });
    sparks.forEach((m, i) => { const s = popIn(t, jueT - 0.3, B1) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, head.n, [-0.55, 0.55, -0.45, 0.5, 0][i], [0.25, 0.3, -0.25, -0.2, 0.62][i], s, t * 1.5 + i); });
    return;
  }
  qMarks.forEach(m => { m.visible = false; });
  // ---------------- frases 4-5: pasea con uniforme y firma decretos ----------------
  if (t < c[5]) {
    let p;
    const W0 = c[3] + 0.05, W1 = unifT - 0.05, X1 = SX + 0.5;
    if (t < W1 + 0.1) p = { ...go(t, W0, W1, SX - 1.0, X1, 0.5), z: 1.85 };
    else if (t < c[4]) {
      const pr = win(t, unifT, sombT - 0.1, 0.2);
      p = { x: X1, z: 1.85, face: lerp(PI / 2, 0.25 + 0.1 * Math.sin(t * 1.2), prog(t, W1, W1 + 0.35)), squash: settle(t, W1) * breathe(t), look: V(X1, 1.5, 5),
        ...moodAt(t, [[0, 'happy'], [charT, 'sly'], [sombT, 'happy'], [sableT, 'sly']]), y: hop(t, charT, 0.08) + hop(t, sombT, 0.1) };
      p.handL = V(X1 - 0.26, 0.75, 1.95); p.wL = 0.9 * pr;                                     // mano en la cintura, pose de emperador
      if (t >= sombT - 0.1 && t < sableT - 0.1) { p.handR = V(X1 + 0.12, 1.92, 2.0); p.wR = win(t, sombT - 0.1, sableT - 0.1, 0.15); }  // se toca el sombrero
      if (t >= sableT - 0.15) { p.handL = V(X1 - 0.26, 0.68, 2.06); p.wL = 1; p.handR = talk(t, X1, 1.85, 1); p.wR = 0.6; }
    } else {
      const X2 = SX + 1.6, s0 = c[4] + 0.05, s1 = c[4] + 0.75;
      if (t < s1 + 0.1) p = { ...go(t, s0, s1, X1, X2, 0.46), z: lerp(1.85, 1.7, lin(t, s0, s1)) };
      else {
        const point = win(t, s1, nadieT, 0.2), write = win(t, peroT - 0.1, c[5] + 0.5, 0.2);
        p = { x: X2, z: 1.7, face: lerp(PI / 2, 0.35, prog(t, s1, s1 + 0.3)), squash: settle(t, s1) * breathe(t), look: t < nadieT ? V(board.position.x, 1.5, 2.2) : t < peroT ? V(SX + 3.6, 1.4, 2.6) : V(X2, 1.4, 5),
          ...moodAt(t, [[0, 'happy'], [congT, 'sly'], [nadieT + 0.3, 'surprised'], [peroT, 'happy']]) };
        if (point > 0.01) { p.handR = V(X2 + 0.55, 1.45, 1.6); p.wR = point; }
        if (write > 0.01) { p.handR = V(X2 + 0.3 + 0.05 * Math.sin(t * 14), 1.12 + 0.03 * Math.sin(t * 11), 2.0); p.wR = write; p.handL = V(X2 + 0.15, 1.05, 2.05); p.wL = write; }
        p.y = hop(t, congT, 0.1);
      }
    }
    P(norton, p, t, 0); norton.head.getWorldPosition(head.n);
    // vecino que lee el cartel y se encoge de hombros
    if (t >= nadieT - 0.6) {
      const a0 = nadieT - 0.6, a1 = nadieT + 0.05, b0 = peroT, b1 = c[5] + 0.3, GX = SX + 3.55;
      let q;
      if (t < a1 + 0.1) q = { ...go(t, a0, a1, SX + 5.2, GX, 0.46), z: 1.55 };
      else if (t < b0) { const shrug = win(t, a1 + 0.35, b0, 0.15); q = { x: GX, z: 1.55, face: lerp(-PI / 2, -0.35, prog(t, a1, a1 + 0.3)), squash: settle(t, a1) * breathe(t, 2), look: t < a1 + 0.5 ? V(board.position.x, 1.5, 1.4) : V(GX, 1.4, 4),
        ...moodAt(t, [[0, 'neutral'], [a1 + 0.35, 'sly']]), handL: V(GX - 0.42, 1.12, 1.8), handR: V(GX + 0.42, 1.12, 1.8), wL: shrug, wR: shrug, y: hop(t, a1 + 0.35, 0.08) }; }
      else q = { ...go(t, b0, b1, GX, SX + 6.0, 0.46), z: 1.55, mood: 'happy' };
      P(gentA, q, t, 2); gentA.head.getWorldPosition(head.ga);
    } else hide(gentA);
    hide(lady, gentB, boy, barbier, crowley, cop2);
    quill.visible = t >= peroT - 0.1 && t < c[5];
    if (quill.visible) { norton.hand(1, tmp); quill.position.copy(tmp).add(tmp2.set(0.03, 0.12, 0.02)); quill.rotation.set(0, 0, -0.5 + 0.15 * Math.sin(t * 14)); }
    decrees.forEach((m, i) => {
      const t0 = firmT - 0.3 + i * 0.22, s = t >= t0 && t < c[5] ? back(lin(t, t0, t0 + 0.3)) : 0;
      m.visible = s > 0.01; if (!m.visible) return;
      const a = -0.9 + i * 0.36, u = lin(t, t0, t0 + 0.4);
      m.position.set(head.n.x + 0.15 + lerp(0.1, 0.95 * Math.sin(a), u), lerp(1.2, head.n.y + 0.35 + 0.55 * Math.cos(a) + 0.04 * Math.sin(t * 4 + i), u), 1.75 + 0.02 * i);
      m.scale.setScalar(s); m.rotation.z = 0.25 * Math.sin(t * 3 + i) - a * 0.3;
    });
    sparks.forEach((m, i) => { const s = t > congT && t < nadieT ? popIn(t, congT, nadieT) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) : 0; k.glyphAt(m, tmp3.set(board.position.x, 1.5, board.position.z), [-0.55, 0.55, -0.5, 0.5, 0][i], [0.4, 0.42, -0.35, -0.3, 0.55][i], s, t * 1.5 + i); });
    k.glyphAt(qMarks[0], head.ga, 0.05, 0.55, popIn(t, nadieT + 0.1, peroT), 0.15 * Math.sin(t * 5));
    dust(t, c[4] + 0.05, SX + 0.4, 1.85, -1);
    return;
  }
  decrees.forEach(m => { m.visible = false; }); quill.visible = false;
  // ---------------- frases 7-8: el arresto, la gente indignada, el perdón y los saludos ----------------
  {
    let p; const NA = SX - 0.6, N0 = c[6] + 0.05, N1 = c[6] + 1.6;
    const pull = lin(t, arrT + 0.3, genteT + 0.2), NB = lerp(NA, SX - 1.3, pull);
    if (t < N1 + 0.1) p = { ...go(t, N0, N1, SX + 1.6, NA, 0.46), z: 1.9 };
    else if (t < c[7]) {
      p = { x: t < arrT + 0.3 ? NA : NB, z: 1.9, face: lerp(-PI / 2, -0.35, prog(t, N1, N1 + 0.3)), squash: settle(t, N1) * breathe(t), look: t < arrT ? toCam(head.ba) : t < sueltaT ? toCam(head.ba) : toCam(head.cr),
        walk: win(t, arrT + 0.3, genteT + 0.2, 0.1) * 0.6, phase: pull * 1.5, ...moodAt(t, [[0, 'neutral'], [arrT, 'surprised'], [genteT, 'worried'], [sueltaT, 'surprised'], [perdT, 'happy']]),
        y: hop(t, arrT, 0.12) + hop(t, perdT, 0.14) };
      if (t >= perdT) { p.handR = V(p.x + 0.15, 1.85, 2.1); p.wR = win(t, perdT, c[7], 0.15); }
    } else {
      const M0 = c[7] + 0.1, M1 = saluT + 0.6;
      if (t < M1 + 0.1) p = { ...go(t, M0, M1, SX - 1.3, SX + 2.4, 0.5), z: lerp(1.9, 2.15, lin(t, M0, M0 + 0.5)) };
      else p = { x: SX + 2.4, z: 2.15, face: lerp(PI / 2, -0.3, prog(t, M1, M1 + 0.3)), squash: settle(t, M1) * breathe(t), look: V(SX + 1.0, 1.4, 1.4), mood: 'happy' };
      p.mood = 'happy'; p.mood2 = 'happy'; p.mix = 1;
      p.handR = V(p.x + 0.12, 1.88, p.z + 0.15); p.wR = win(t, saluT - 0.6, END, 0.2);           // se toca el sombrero, devolviendo el saludo
    }
    P(norton, p, t, 0); norton.head.getWorldPosition(head.n);
    // Barbier: llega, lo agarra del hombro, lo suelta y se aparta
    {
      const B0 = c[6] + 0.3, B1 = poliT + 0.2, BX0 = SX - 3.2;
      let q; const BA = SX - 1.3, back2 = prog(t, sueltaT, sueltaT + 0.5);
      if (t < B1 + 0.1) q = { ...go(t, B0, B1, BX0, BA, 0.46), z: 1.9 };
      else if (t < c[7]) {
        const bx = lerp(t < arrT + 0.3 ? BA : lerp(BA, SX - 2.0, pull), SX - 2.1, back2), bz = lerp(1.9, 1.05, back2);
        q = { x: bx, z: bz, face: lerp(PI / 2, 0.4, prog(t, B1, B1 + 0.3)), squash: settle(t, B1) * breathe(t, 3), look: t < genteT ? head.n : t < jefeT ? V(SX + 2, 1.5, 1.5) : head.cr,
          walk: win(t, arrT + 0.3, genteT + 0.2, 0.1) * 0.6 + win(t, sueltaT, sueltaT + 0.5, 0.1) * 0.6, phase: pull * 1.5 + back2 * 1.2,
          ...moodAt(t, [[0, 'neutral'], [arrT, 'sly'], [indT, 'worried'], [sueltaT, 'surprised'], [perdT, 'worried']]) };
        if (t >= arrT - 0.15 && t < sueltaT) { norton.hand(0, tmp); q.handR = V(head.n.x - 0.1, head.n.y - 0.42, 1.95); q.wR = win(t, arrT - 0.15, sueltaT, 0.12); }
      } else { q = { x: SX - 2.1, z: 1.05, face: 0.45, squash: breathe(t, 3), look: head.n, mood: 'happy', handR: V(SX - 2.0, 1.7, 1.3), wR: win(t, saluT - 0.5, END, 0.2) }; }
      P(barbier, q, t, 3); barbier.head.getWorldPosition(head.ba);
    }
    // Crowley, el jefe de policía
    if (t >= jefeT - 0.5) {
      const C0 = jefeT - 0.5, C1 = sueltaT - 0.1, CX = SX - 2.9;
      let q;
      if (t < C1 + 0.1) q = { ...go(t, C0, C1, SX - 5.6, CX, 0.5), z: 1.85 };
      else {
        const bow = win(t, perdT - 0.35, c[7] + 0.2, 0.2);
        q = { x: CX, z: 1.85, face: lerp(PI / 2, 0.5, prog(t, C1, C1 + 0.3)), squash: settle(t, C1) * breathe(t, 4), look: t < c[7] ? head.n : V(head.n.x, 1.5, 2.4), lean: 0.34 * bow,
          ...moodAt(t, [[0, 'worried'], [c[7], 'happy']]), handL: V(CX + 0.05, 1.0, 2.1), wL: bow };
        if (t >= c[7]) { q.handR = V(CX + 0.12, 1.7, 2.0); q.wR = win(t, c[7] + 0.4, END, 0.2); }
      }
      P(crowley, q, t, 4); crowley.head.getWorldPosition(head.cr);
    } else hide(crowley);
    // otro policía que saluda cuando pasa el emperador
    if (t >= c[7]) { P(cop2, { x: SX + 0.35, z: 1.0, face: lerp(0.5, -0.4, prog(t, saluT - 0.4, saluT + 0.4)), look: head.n, squash: breathe(t, 6), mood: 'happy', y: hop(t, saluT - 0.2, 0.1),
      handR: V(SX + 0.45, 1.68, 1.2), wR: win(t, saluT - 0.5, END, 0.2) }, t, 6); } else hide(cop2);
    // la gente que se indigna (y después festeja)
    const CR = [[lady, SX + 1.0, 1.05, 1], [gentA, SX + 1.8, 0.95, 2], [gentB, SX + 2.6, 1.1, 3], [boy, SX + 3.4, 1.0, 4]];
    CR.forEach(([tn, x, z, kk], i) => {
      const angry = t >= genteT - 0.2 && t < perdT, cheer = t >= perdT;
      const shake = 0.12 * Math.abs(Math.sin(t * 9 + i));
      const q = { x, z, face: -0.35, look: t < arrT ? V(x, 1.4, 4) : head.n, squash: breathe(t, kk), y: hop(t, indT + i * 0.1, 0.12) + hop(t, perdT + i * 0.08, 0.12),
        ...moodAt(t, [[0, 'neutral'], [arrT + 0.2, 'surprised'], [genteT, 'angry'], [perdT, 'happy']]) };
      if (angry) { q.handR = V(x + 0.15, 1.6 + shake, z + 0.25); q.wR = win(t, genteT - 0.2, perdT, 0.15); }
      if (cheer) { q.handL = V(x - 0.2, 1.75 + 0.1 * Math.sin(t * 8 + i), z + 0.2); q.handR = V(x + 0.2, 1.75 + 0.1 * Math.sin(t * 8 + i + 1), z + 0.2); q.wL = q.wR = win(t, perdT, END, 0.2); }
      P(tn, q, t, kk);
      const hd = tn.head.getWorldPosition(tmp3);
      k.glyphAt(bangs[i], hd, 0.08, 0.55, angry ? popIn(t, genteT + i * 0.12, perdT) : 0, 0.2 * Math.sin(t * 9 + i));
    });
    k.glyphAt(bangY, head.n, 0, 0.6, popIn(t, arrT, arrT + 1.0), 0.15 * Math.sin(t * 8));
    sparks.forEach((m, i) => { const s = t >= perdT ? popIn(t, perdT + 0.1, END + 2) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) : 0; k.glyphAt(m, head.n, [-0.5, 0.5, -0.45, 0.45, 0][i], [0.25, 0.3, -0.25, -0.2, 0.62][i], s * (t < c[7] ? 1 : 0), t * 1.5 + i); });
    sweat.forEach((m, i) => { const on2 = t > indT && t < sueltaT, u2 = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on2; if (!on2) return; m.position.set(head.ba.x + s * (0.3 + 0.25 * u2), head.ba.y + 0.22 + 0.3 * u2 - 0.6 * u2 * u2, head.ba.z + 0.3); m.scale.set(1 - u2, 1.4 * (1 - u2), 1 - u2); });
    dust2(t, c[6] + 0.1, SX - 4.0, 1.9, -1);
  }
}

function poseDiario(t) {
  const on = t >= c[2] && t < c[3];
  clock.rotation.z = 0; handM.rotation.z = -t * 1.2; handH.rotation.z = -t * 0.1;
  hangLamp.rotation.z = 0.05 * Math.sin(t * 1.4);
  const run = on && t >= diar2T - 0.4;
  roller.rotation.x = run ? -(t - diar2T) * 9 : 0; fly.rotation.z = run ? -(t - diar2T) * 4.5 : 0;
  sheets.forEach((m, i) => { const u = run ? ((t - diar2T) * 1.6 + i / 4) % 1 : -1; m.visible = run && u >= 0; if (!m.visible) return; m.position.set(DX + 2.7 + 0.85 * u, 0.67 + 0.08 * Math.sin(u * PI), -0.95 + 0.85 * u); m.rotation.z = 0.3 * u; });
  pile.forEach((b, i) => { S(b, i < 2 ? 1 : (run ? back(lin(t, diar2T + i * 0.12, diar2T + 0.25 + i * 0.12)) : 0)); });
  if (!on) { hide(editor, printer); letter.visible = false; paperBig.visible = false; return; }
  // el comerciante entra con la carta
  const MX0 = DX - 2.2, MX1 = DX - 0.35, E0 = c[2] + 0.05, E1 = cartaT - 0.15;
  let p;
  if (t < E1 + 0.1) p = { ...go(t, E0, E1, MX0, MX1, 0.46), z: 0.45 };
  else {
    const give = win(t, cartaT - 0.1, declT + 0.2, 0.2);
    p = { x: MX1, z: 0.45, face: lerp(PI / 2, 0.5, prog(t, E1, E1 + 0.3)), squash: settle(t, E1) * breathe(t), look: t < emp2T ? head.ed : V(MX1, 1.6, 4),
      ...moodAt(t, [[0, 'neutral'], [declT, 'sly'], [emp2T, 'happy']]), y: hop(t, emp2T + 0.05, 0.1),
      handR: V(MX1 + 0.5, 1.12, 0.05), wR: give };
    if (t >= emp2T) { p.handL = V(MX1 - 0.15, 1.75, 0.6); p.wL = win(t, emp2T, c[3], 0.15); }
  }
  P(merchant, p, t, 0); merchant.head.getWorldPosition(head.m);
  // el editor: recibe la carta, la lee, se sorprende y la manda a imprimir
  const EX = DX + 0.75, EZ = -1.2;
  const read = win(t, cartaT + 0.3, diar2T + 0.2, 0.2);
  const q = { x: EX, z: EZ, face: lerp(-0.2, -0.5, read), squash: breathe(t, 2) * settle(t, emp2T + 0.3), y: hop(t, emp2T, 0.18) + hop(t, publT, 0.1),
    look: t < cartaT + 0.3 ? head.m : t < emp2T ? tmp2.set(EX - 0.05, 1.1, EZ + 0.5) : t < diar2T ? toCam(head.m) : V(DX + 2.7, 1.1, -1.0),
    ...moodAt(t, [[0, 'neutral'], [cartaT + 0.4, 'neutral'], [emp2T, 'surprised'], [diar2T, 'happy']]) };
  if (read > 0.01 && t < diar2T) { q.handL = V(EX - 0.18, 1.1, EZ + 0.38); q.handR = V(EX + 0.12, 1.1, EZ + 0.38); q.wL = q.wR = read; }
  else if (t >= diar2T) { q.handR = V(EX + 0.55, 1.45, EZ + 0.1); q.wR = win(t, diar2T, c[3], 0.15); q.handL = talk(t, EX, EZ, -1); q.wL = 0.6; }
  else { q.handL = talk(t, EX, EZ, -1); q.wL = 0.4; }
  P(editor, q, t, 2); editor.head.getWorldPosition(head.ed);
  // la carta: en la mano del comerciante y después en las del editor
  letter.visible = t >= E0 && t < diar2T;
  if (letter.visible) {
    if (t < cartaT + 0.25) { merchant.hand(1, letter.position); letter.position.y += 0.1; letter.position.z += 0.04; letter.rotation.set(0, 0.3, 0.1 * Math.sin(t * 4)); }
    else { editor.hand(0, tmp); editor.hand(1, tmp2); letter.position.copy(tmp).lerp(tmp2, 0.5); letter.position.y += 0.14; letter.position.z += 0.04; letter.rotation.set(-0.1, 0, 0.04 * Math.sin(t * 3)); }
  }
  // el de la imprenta da vueltas a la manivela
  const PXX = DX + 3.75, PZ = -1.05;
  const hh = fly.userData.handle.getWorldPosition(tmp3);
  P(printer, { x: PXX, z: PZ, face: -0.55, squash: breathe(t, 5), look: t < publT ? toCam(head.ed) : V(PXX, 1.4, 3), ...moodAt(t, [[0, 'neutral'], [diar2T, 'effort'], [publT + 0.3, 'happy']]),
    handR: run ? hh.clone() : V(PXX - 0.3, 1.0, PZ + 0.2), wR: run ? 1 : 0.4, handL: V(PXX - 0.32, 0.95, PZ + 0.1), wL: 0.5, y: hop(t, publT, 0.1) }, t, 5);
  k.glyphAt(bangY, head.ed, 0, 0.62, popIn(t, emp2T, diar2T), 0.15 * Math.sin(t * 8));
  // el diario que vuela hacia la cámara
  const ps = popIn(t, publT - 0.05, c[3] + 0.1, 0.35); paperBig.visible = ps > 0.01;
  if (paperBig.visible) { paperBig.scale.setScalar(ps * 0.78); paperBig.rotation.z = (1 - ps) * 2.5 + 0.04 * Math.sin(t * 3); }
  dust3(t, c[2] + 0.06, MX0 + 0.2, 0.45, -1);
}

function poseBahia(t) {
  const on = (t >= B1 && t < c[2]) || (t >= c[8] && t < c[10]);
  ship.position.y = -0.28 + 0.04 * Math.sin(t * 1.5); ship.rotation.z = 0.025 * Math.sin(t * 1.2); ship.rotation.x = 0.015 * Math.sin(t * 1.7);
  // bolsas: en la frase 2 las de arriba se caen
  sacks.forEach((g, i) => {
    const p0 = g.userData.p0; g.position.copy(p0); g.rotation.set(0, 0, 0);
    if (t >= B1 && t < c[2] && i >= 3) {
      const u = prog(t, arrozT - 0.15 + (i - 3) * 0.1, arrozT + 0.35 + (i - 3) * 0.1), dir = i === 4 ? 1 : -1;
      g.position.x += dir * (0.75 + 0.15 * i) * u; g.position.y = lerp(p0.y, 0.16, u) + 0.25 * Math.sin(PI * u); g.position.z += 0.35 * u * (i - 3.5);
      g.rotation.z = -dir * 1.6 * u; g.scale.setScalar(1);
    }
    g.visible = t < c[8] ? t >= B1 : true;
  });
  const fall = (t >= B1 && t < c[2]) ? prog(t, fortT - 0.1, arrozT + 0.4) : 0;
  chartSegs.forEach((m, i) => { m.visible = t < c[2] ? (fall * 5 > i) : true; });
  for (const d of DASHES) d.visible = false;
  if (!on) return;
  if (t < c[2]) {
    // ---- el comerciante pierde su fortuna ----
    const MXX = BX + 0.5;
    const p = { x: MXX, z: 1.0, face: 0.25 + 0.08 * Math.sin(t * 1.3), squash: breathe(t) * settle(t, arrozT + 0.4, 0.15), look: t < perT ? V(MXX, 1.5, 4) : t < arrozT ? V(BX + 1.8, 0.6, 0.3) : V(MXX, 1.4, 4),
      ...moodAt(t, [[0, 'happy'], [perT, 'surprised'], [fortT + 0.3, 'worried'], [arrozT + 0.3, 'surprised'], [arrozT + 0.7, 'worried']]), y: hop(t, perT, 0.12) + hop(t, arrozT + 0.25, 0.16) };
    if (t < perT) { p.handL = V(MXX - 0.24, 0.8, 1.1); p.wL = 0.8; p.handR = talk(t, MXX, 1.0, 1); p.wR = 0.6; }
    else { const grab = win(t, perT, c[2] + 0.3, 0.2); p.handL = V(MXX - 0.24, 1.6, 1.25); p.handR = V(MXX + 0.24, 1.6, 1.25); p.wL = p.wR = grab; }
    P(merchant, p, t, 0); merchant.head.getWorldPosition(head.m);
    coins.forEach((m, i) => { const u = lin(t, fortT - 0.2 + i * 0.16, fortT + 0.9 + i * 0.16); tmp3.set(MXX + 0.1, 0.9, 1.15); k.glyphAt(m, tmp3, (0.3 + 0.9 * u) * (i % 2 ? 1 : 0.6) + 0.1 * i, 0.3 + 1.3 * u, u > 0 && u < 1 ? back(u * 3) * (1 - prog(u, 0.7, 1)) : 0, t * 3 + i); });
    sweat.forEach((m, i) => { const on2 = t > fortT + 0.3, u2 = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on2; if (!on2) return; m.position.set(head.m.x + s * (0.3 + 0.25 * u2), head.m.y + 0.22 + 0.3 * u2 - 0.6 * u2 * u2, head.m.z + 0.3); m.scale.set(1 - u2, 1.4 * (1 - u2), 1 - u2); });
    dust(t, arrozT + 0.25, BX + 1.0, 0.4, -1, 0.1); dust2(t, arrozT + 0.35, BX + 2.4, 0.4, 1, 0.1);
    for (const tb of [bridge.towers, bridge.deck, bridge.cables, bridge.truss]) tb.forEach(o => { o.visible = false; });
    hide(norton);
    return;
  }
  coins.forEach(m => { m.visible = false; });
  // ---- el decreto del puente y el puente de 1936 ----
  const NX = BX + 0.7, NZ = 1.35;
  if (t < hastaT + 0.3) {
    const point = win(t, puenT - 0.3, consT, 0.25), shrug = win(t, consT + 0.1, hastaT + 0.5, 0.15);
    const p = { x: NX, z: NZ, face: lerp(-0.2, 0.35, point) * (1 - shrug) + 0.1 * shrug, squash: breathe(t) * settle(t, puenT, 0.12), look: t < puenT ? V(NX, 1.5, 4) : t < consT ? V(BRX, 1.0, -12) : V(NX, 1.4, 4),
      ...moodAt(t, [[0, 'happy'], [puenT, 'sly'], [islaT, 'happy'], [consT, 'worried']]), y: hop(t, puenT, 0.1) + hop(t, islaT, 0.08) };
    if (point > 0.01) { p.handR = V(NX + 0.4, 1.75, NZ - 0.45); p.wR = point; p.handL = V(NX - 0.26, 0.75, NZ + 0.1); p.wL = 0.8 * point; }
    if (shrug > 0.01) { p.handL = V(NX - 0.42, 1.12, NZ + 0.2); p.handR = V(NX + 0.42, 1.12, NZ + 0.2); p.wL = p.wR = shrug; }
    P(norton, p, t, 0); norton.head.getWorldPosition(head.n);
    sweat.forEach((m, i) => { const on2 = t > consT + 0.1 && t < hastaT + 0.3, u2 = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = on2; if (!on2) return; m.position.set(head.n.x + s * (0.3 + 0.25 * u2), head.n.y + 0.22 + 0.3 * u2 - 0.6 * u2 * u2, head.n.z + 0.3); m.scale.set(1 - u2, 1.4 * (1 - u2), 1 - u2); });
  } else { hide(norton); sweat.forEach(m => { m.visible = false; }); }
  // la línea punteada, de San Francisco a la isla y de la isla a Oakland
  const dashU = prog(t, puenT, islaT + 0.3);
  DASHES.forEach((d, i) => { const j = DASHES.length - 1 - i, s = t < hastaT ? back(lin(dashU * DASHES.length - j, 0, 1)) : 1 - prog(t, treT - 0.2, abreT + 0.4); d.visible = s > 0.01; d.scale.set(1, 1, Math.max(s, 0.001)); d.position.y = Math.max(-0.2, islandH(d.position.z) + 0.05) + 0.03 * Math.sin(t * 3 + i); });
  // el puente aparece en mil novecientos treinta y seis
  const b0 = treT - 0.1;
  bridge.towers.forEach((g, i) => { const s = back(lin(t, b0 + i * 0.25, b0 + 0.45 + i * 0.25)); g.visible = s > 0.01; g.scale.set(1, Math.max(s, 0.001), 1); });
  bridge.deck.forEach((d, i) => { const s = prog(t, b0 + 0.3 + i * 0.5, b0 + 1.1 + i * 0.5); d.visible = s > 0.01; d.scale.set(1, 1, Math.max(s, 0.001)); });
  bridge.cables.forEach(cb => { cb.visible = t >= b0 + 0.9; });
  bridge.truss.forEach((g, i) => { const s = back(lin(t, b0 + 1.0 + i * 0.07, b0 + 1.3 + i * 0.07)); g.visible = s > 0.01; g.scale.setScalar(Math.max(s, 0.001)); });
  splash(t, b0 + 0.05, BRX, -4.4, -1, -0.2); dust3(t, b0 + 0.3, BRX, -9.6, 1, -0.2);
  sparks.forEach((m, i) => { const s = t >= abreT ? popIn(t, abreT, END + 1) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)) : 0; k.glyphAt(m, tmp3.set(BRX, 2.4, -7), [-0.9, 0.9, -0.7, 0.8, 0][i] * 1.6, [0.6, 1.0, -0.5, -0.3, 1.5][i], s * 2.2, t * 1.5 + i); });
}

function poseRest(t) {
  const on = t >= c[5] && t < c[6];
  lamps2.forEach((g, i) => { g.rotation.z = 0.04 * Math.sin(t * 1.3 + i); });
  steam.forEach((m, i) => { const u = (t * 0.6 + i / 3) % 1; m.visible = on && t >= acepT - 0.2; m.position.set(plate.position.x + 0.05 * Math.sin(u * 7 + i), plate.position.y + 0.1 + 0.45 * u, plate.position.z); m.scale.setScalar(0.5 + 1.2 * u); m.material.opacity = 0.8 * (1 - u); });
  if (!on) { hide(waiter, diner1, diner2); bills.forEach(b => { b.visible = false; }); billBig.visible = false; plate.visible = false; return; }
  const NX = RX + 0.35, NZ = 0.35;
  const fan = win(t, c[5] + 0.3, restT + 0.1, 0.2), give = win(t, restT - 0.1, acepT + 0.2, 0.2);
  const p = { x: NX, z: NZ, face: 0.3 + 0.05 * Math.sin(t * 1.1) + 0.25 * give, squash: breathe(t) * settle(t, billT, 0.1), look: t < restT ? V(NX, 1.5, 4) : t < acepT + 0.2 ? head.wa : V(NX, 1.45, 4),
    ...moodAt(t, [[0, 'happy'], [billT, 'sly'], [caraT, 'happy'], [restT, 'neutral'], [acepT, 'happy']]), y: hop(t, billT, 0.1) + hop(t, acepT + 0.1, 0.12) };
  if (fan > 0.01) { p.handR = V(NX + 0.32, 1.42, NZ + 0.3); p.wR = fan; }
  if (give > 0.01) { p.handR = V(NX + 0.62, 1.18, NZ - 0.4); p.wR = give; }
  p.handL = V(NX - 0.24, 0.75, NZ + 0.12); p.wL = 0.8;
  P(norton, p, t, 0); norton.head.getWorldPosition(head.n);
  // mozo detrás del mostrador
  const WX = RX + 1.55, WZ = -1.2, take = win(t, restT + 0.2, acepT + 0.1, 0.2);
  const q = { x: WX, z: WZ, face: -0.35, squash: breathe(t, 2), look: t < restT ? V(WX - 0.3, 1.0, -0.4) : t < acepT ? (bills[0].visible ? bills[0].position.clone() : head.n) : toCam(head.n),
    ...moodAt(t, [[0, 'neutral'], [restT + 0.3, 'surprised'], [acepT - 0.1, 'happy']]), y: hop(t, acepT, 0.12) };
  if (t < restT) { q.handR = V(WX + 0.1 + 0.12 * Math.sin(t * 6), 1.08, WZ + 0.42); q.wR = 0.9; q.handL = V(WX - 0.15, 1.08, WZ + 0.4); q.wL = 0.9; }      // seca un vaso
  else { q.handL = V(WX - 0.5, 1.2, WZ + 0.75); q.wL = take; if (t >= acepT) { q.handR = V(WX - 0.3, 1.12, WZ + 0.65); q.wR = win(t, acepT, c[6], 0.15); q.handL = V(WX - 0.1, 1.55, WZ + 0.35); q.wL = win(t, acepT - 0.1, c[6], 0.15); } }
  P(waiter, q, t, 2); waiter.head.getWorldPosition(head.wa);
  // comensales
  P(diner1, { x: TBX + 0.72, z: TBZ - 0.1, y: -0.12, crouch: 0.7, face: -0.75, squash: breathe(t, 3), look: t < restT ? V(TBX, 0.9, TBZ) : head.n, mood: t > acepT ? 'happy' : 'neutral',
    handR: V(TBX + 0.42 + 0.03 * Math.sin(t * 5), 0.86 + 0.25 * Math.max(0, Math.sin(t * 3)), TBZ + 0.2), wR: 0.9 }, t, 3);
  P(diner2, { x: TBX - 0.72, z: TBZ - 0.1, y: -0.12, crouch: 0.7, face: 0.75, squash: breathe(t, 4), look: t < caraT ? V(TBX, 0.9, TBZ) : head.n, ...moodAt(t, [[0, 'neutral'], [caraT + 0.3, 'surprised'], [acepT + 0.2, 'happy']]),
    handL: V(TBX - 0.42, 0.88, TBZ + 0.2), wL: 0.8 }, t, 4);
  // billetes: abanico en la mano, uno grande en primer plano, uno para el mozo
  norton.hand(1, tmp);
  bills.forEach((b, i) => {
    const s = t < restT + 0.2 ? fan : (i === 0 ? 1 : 1 - prog(t, restT, restT + 0.2));
    b.visible = s > 0.01 && t < c[6]; if (!b.visible) return;
    b.scale.setScalar(Math.max(s, 0.001));
    if (i === 0 && t >= restT + 0.2) {
      waiter.hand(0, tmp2); const u = prog(t, restT + 0.2, acepT - 0.2);
      b.position.copy(tmp).lerp(tmp2, u); b.position.y += 0.08; b.rotation.set(0, -0.3, 0.15 * Math.sin(t * 6));
      if (t >= acepT) { waiter.hand(0, tmp2); b.position.copy(tmp2); b.position.y += 0.1; b.rotation.set(0, -0.2, 0.2 * Math.sin(t * 8)); }
    } else { b.position.set(tmp.x + 0.02 + (i - 1) * 0.05, tmp.y + 0.1 + Math.abs(i - 1) * -0.01, tmp.z + 0.03 + i * 0.006); b.rotation.set(0, 0, (i - 1) * 0.35 + 0.05 * Math.sin(t * 4)); }
  });
  const bs = popIn(t, caraT - 0.25, restT, 0.3); billBig.visible = bs > 0.01;
  if (billBig.visible) { billBig.scale.setScalar(bs * 0.68); billBig.position.x = 0.075; billBig.rotation.z = (1 - bs) * -2 + 0.05 * Math.sin(t * 3); billBig.position.y = -0.17 + 0.01 * Math.sin(t * 2.5); }
  plate.visible = t >= acepT + 0.2; if (plate.visible) { plate.position.set(RX + 1.05, 1.07, -0.45); plate.scale.setScalar(back(lin(t, acepT + 0.2, acepT + 0.45))); }
  k.glyphAt(okMark, head.wa, 0, 0.62, popIn(t, acepT, c[6] + 0.2), 0.1 * Math.sin(t * 6));
  k.glyphAt(qMarks[1], diner2.head.getWorldPosition(tmp3), 0.05, 0.55, popIn(t, caraT + 0.3, acepT), 0.15 * Math.sin(t * 5));
  coins.forEach((m, i) => { const u = lin(t, billT + i * 0.15, billT + 0.8 + i * 0.15); k.glyphAt(m, tmp, (i - 2) * 0.12, 0.2 + 0.5 * u, u > 0 && u < 1 && i < 3 ? back(u * 3) * (1 - prog(u, 0.7, 1)) : 0, t * 2 + i); });
}

function poseFuneral(t) {
  const on = t >= c[10];
  // la carroza avanza despacio de derecha a izquierda
  const hx = FX + lerp(7.5, -5.0, lin(t, c[10] - 0.3, END + 0.5));
  hearse.position.set(hx, 0, 0.15); hearse.rotation.y = 0; hearse.visible = on; hearseHorse.root.visible = on;
  hearseWheels.forEach(w => { w.rotation.z = (hx - FX) / 0.3; });
  hearseHorse.pose({ x: hx - 2.05, z: 0.15, face: PI, phase: (FX + 7.5 - hx) / 1.1, walk: 1, t });
  if (!on) { MOURN.forEach(m => { m.tn.root.visible = false; }); hide(driver); tears.forEach(m => { m.visible = false; }); cloudN.visible = false; return; }
  P(driver, { x: hx - 1.2, y: 0.5, z: 0.15, crouch: 0.8, face: -0.9, squash: breathe(t, 8), look: V(hx - 3, 1.5, 2), mood: 'worried', handL: V(hx - 1.5, 1.4, 0.35), handR: V(hx - 1.5, 1.4, 0.0), wL: 1, wR: 1 }, t, 8);
  const fin = t >= c[11], up = V(FX, 4.0, -0.6);
  MOURN.forEach((m, i) => {
    const hp = V(hx, 1.2, 0.15), look = fin ? up : (m.row === 2 ? V(m.x + (m.x < FX ? 0.8 : -0.8), 1.3, 3) : hp);
    const cheer = fin ? win(t, ciu2T - 0.3 + (i % 5) * 0.06, END + 1, 0.2) : 0;
    const q = { x: m.x, z: m.z, y: m.y, face: m.row === 2 ? (m.x < FX ? 0.5 : -0.5) : 0.2 * Math.sin(i * 1.7), squash: breathe(t, m.k), look,
      ...(fin ? moodAt(t, [[0, 'worried'], [c[11] + 0.3 + (i % 4) * 0.1, 'surprised'], [pero2T + (i % 3) * 0.1, 'happy']]) : { mood: 'worried' }),
      handR: V(m.x + 0.06, 1.0, m.z + 0.24), wR: (1 - cheer) * 0.9, y2: 0 };
    if (cheer > 0.01) { q.handL = V(m.x - 0.22, 1.8 + 0.08 * Math.sin(t * 8 + i), m.z + 0.15); q.handR = V(m.x + 0.22, 1.8 + 0.08 * Math.sin(t * 8 + i + 1), m.z + 0.15); q.wL = q.wR = cheer; q.y = hop(t, ciu2T + (i % 4) * 0.1, 0.12); }
    P(m.tn, q, t, m.k);
  });
  // lágrimas en la fila de adelante
  tears.forEach((d, i) => {
    const m = MOURN[MOURN.length - 4 + i], u = (t * 0.9 + i * 0.37) % 1, show = !fin || t < c[11] + 0.4;
    d.visible = show; if (!show) return;
    m.tn.head.getWorldPosition(tmp3); d.position.set(tmp3.x + (i % 2 ? 0.1 : -0.1), tmp3.y - 0.02 - 0.5 * u, tmp3.z + 0.28); d.scale.set(1 - 0.6 * u, 1.5 * (1 - 0.6 * u), 1 - 0.6 * u);
  });
  // final: el emperador saluda desde una nube
  cloudN.visible = fin;
  if (fin) {
    const rise = back(lin(t, c[11], c[11] + 0.6));
    cloudN.position.set(FX, lerp(5.5, 3.0, rise) + 0.06 * Math.sin(t * 2), -0.6); cloudN.scale.setScalar(1);
    const wave = win(t, c[11] + 0.3, END + 1, 0.2);
    P(norton, { x: FX, y: cloudN.position.y + 0.08, z: -0.6, face: 0.15 * Math.sin(t * 1.4), squash: breathe(t), look: V(FX, 3.6, 5), ...moodAt(t, [[0, 'happy'], [impT, 'sly'], [pero2T, 'happy']]),
      handR: V(FX + 0.42 + 0.1 * Math.sin(t * 9), cloudN.position.y + 1.95, -0.4), wR: wave, handL: V(FX - 0.25, cloudN.position.y + 0.75, -0.4), wL: 0.8, y2: 0 }, t, 0);
    norton.head.getWorldPosition(head.n);
    sparks.forEach((m, i) => { const s = popIn(t, c[11] + 0.4, END + 2) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.6)); k.glyphAt(m, head.n, [-0.6, 0.6, -0.75, 0.75, 0][i], [0.3, 0.35, -0.4, -0.35, 0.7][i], s, t * 1.5 + i); });
  }
}

// ---------- cámara ----------
k.shots([
  // CALLE: el emperador en su cajón
  { t: 0, pos: [SX + 0.2, 2.2, 6.2], look: [SX + 0.1, 1.8, 1.9] },
  { t: emp1T - 0.1, pos: [SX, 2.0, 4.6], look: [SX, 1.85, 1.9] },
  { t: ciuT - 0.15, pos: [SX + 0.2, 2.3, 8.0], look: [SX + 0.2, 1.3, 1.0] },
  { t: c[1] - 0.1, pos: [SX + 0.1, 2.3, 9.4], look: [SX + 0.1, 1.4, 0.6] },
  { t: saludaT - 0.15, pos: [SX - 1.0, 1.8, 6.4], look: [SX - 1.0, 1.4, 1.5] },
  // BAHÍA: el comerciante arruinado
  { t: B1, pos: [BX + 1.15, 2.0, 7.2], look: [BX + 1.15, 1.1, 0.4], cut: true },
  { t: comT - 0.25, pos: [BX + 0.7, 1.75, 4.8], look: [BX + 0.6, 1.4, 1.0] },
  { t: perT - 0.1, pos: [BX + 0.3, 1.6, 3.4], look: [BX + 0.25, 1.5, 1.0] },
  { t: fortT + 0.4, pos: [BX + 0.7, 2.0, 5.0], look: [BX + 0.8, 1.5, 0.6] },
  { t: arrozT - 0.25, pos: [BX + 1.45, 1.8, 5.9], look: [BX + 1.45, 0.95, 0.3] },
  // DIARIO
  { t: c[2], pos: [DX, 2.0, 6.6], look: [DX, 1.25, -0.5], cut: true },
  { t: cartaT - 0.2, pos: [DX + 0.15, 1.55, 3.7], look: [DX + 0.2, 1.2, -0.3] },
  { t: declT - 0.1, pos: [DX + 0.7, 1.6, 2.6], look: [DX + 0.75, 1.5, -1.0] },
  { t: emp2T + 0.4, pos: [DX - 0.3, 1.7, 2.9], look: [DX - 0.35, 1.55, 0.4] },
  { t: diar2T - 0.2, pos: [DX + 2.9, 2.0, 5.2], look: [DX + 3.0, 1.15, -0.8] },
  // CALLE: el uniforme
  { t: c[3], pos: [SX - 1.2, 1.7, 6.4], look: [SX - 1.2, 1.2, 1.6], cut: true },
  { t: unifT - 0.1, pos: [SX + 0.4, 1.65, 6.0], look: [SX + 0.45, 1.2, 1.7], glide: true },
  { t: unifT + 0.25, pos: [SX + 0.55, 1.35, 3.7], look: [SX + 0.5, 1.05, 1.8] },
  { t: charT - 0.1, pos: [SX + 1.3, 1.55, 4.3], look: [SX + 0.55, 1.25, 1.85] },
  { t: sombT - 0.1, pos: [SX + 0.45, 2.1, 3.5], look: [SX + 0.5, 1.95, 1.8] },
  { t: sableT - 0.1, pos: [SX + 0.05, 1.0, 3.4], look: [SX + 0.35, 0.8, 1.8] },
  // CALLE: los decretos
  { t: c[4], pos: [SX + 2.2, 1.9, 7.6], look: [SX + 2.3, 1.3, 1.4] },
  { t: congT - 0.1, pos: [SX + 2.0, 1.65, 4.9], look: [SX + 1.95, 1.45, 1.4] },
  { t: nadieT - 0.1, pos: [SX + 3.0, 1.65, 4.8], look: [SX + 3.1, 1.3, 1.4] },
  { t: peroT - 0.1, pos: [SX + 1.75, 1.95, 4.9], look: [SX + 1.8, 1.75, 1.6] },
  // RESTAURANTE
  { t: c[5], pos: [RX + 0.2, 2.0, 6.8], look: [RX + 0.4, 1.25, -0.5], cut: true },
  { t: billT - 0.1, pos: [RX + 0.45, 1.5, 2.7], look: [RX + 0.55, 1.35, 0.3] },
  { t: caraT - 0.3, pos: [RX + 0.55, 1.75, 3.4], look: [RX + 0.6, 1.62, 0.2] },
  { t: restT - 0.1, pos: [RX + 0.6, 1.65, 4.6], look: [RX + 0.65, 1.3, -0.4] },
  { t: acepT - 0.1, pos: [RX + 0.9, 1.55, 4.3], look: [RX + 0.9, 1.35, -0.6] },
  // CALLE: el arresto
  { t: c[6], pos: [SX - 0.1, 2.2, 8.8], look: [SX - 0.1, 1.25, 1.2], cut: true },
  { t: poliT - 0.2, pos: [SX - 0.95, 1.7, 5.0], look: [SX - 0.95, 1.35, 1.8] },
  { t: genteT - 0.15, pos: [SX + 0.6, 1.9, 9.2], look: [SX + 0.6, 1.4, 1.0] },
  { t: jefeT - 0.1, pos: [SX - 2.3, 1.7, 5.0], look: [SX - 2.3, 1.35, 1.8] },
  { t: perdT - 0.2, pos: [SX - 2.15, 1.8, 6.0], look: [SX - 2.1, 1.3, 1.6] },
  { t: c[7], pos: [SX - 0.8, 1.9, 8.0], look: [SX - 0.8, 1.35, 1.4] },
  { t: saluT - 0.2, pos: [SX + 1.4, 1.85, 6.0], look: [SX + 1.4, 1.35, 1.5], glide: true },
  { t: saluT + 0.05, pos: [SX + 0.9, 1.6, 3.6], look: [SX + 0.6, 1.45, 1.2] },
  // BAHÍA: el puente
  { t: c[8], pos: [BX + 0.3, 1.75, 4.8], look: [BX + 0.6, 1.35, 0.9], cut: true },
  { t: puenT - 0.15, pos: [BX + 1.6, 4.5, 5.0], look: [BRX, 0.6, -14] },
  { t: islaT - 0.4, pos: [BX + 0.4, 2.6, -2.5], look: [BRX, 0.4, -15] },
  { t: consT - 0.1, pos: [BX + 0.55, 1.75, 4.8], look: [BX + 0.7, 1.4, 1.2] },
  { t: hastaT, pos: [BX - 4.5, 4.2, 6.0], look: [BRX, 1.0, -12] },
  { t: abreT + 0.1, pos: [BX - 0.6, 2.4, 2.0], look: [BRX, 1.4, -12], glide: true },
  { t: c[10] - 0.05, pos: [BX + 0.2, 2.0, -0.5], look: [BRX, 1.6, -12], glide: true },
  // FUNERAL
  { t: c[10], pos: [FX + 0.5, 2.9, 10.5], look: [FX + 0.5, 1.3, -0.5], cut: true },
  { t: ochT - 0.15, pos: [FX - 2.3, 1.65, 4.4], look: [FX - 2.4, 1.35, 1.4] },
  { t: diezT - 0.15, pos: [FX + 0.2, 3.4, 11.5], look: [FX + 0.2, 1.5, -1.2] },
  { t: despT - 0.1, pos: [FX + 2.5, 1.65, 4.4], look: [FX + 2.5, 1.4, 1.7] },
  { t: c[11], pos: [FX, 3.8, 6.6], look: [FX, 3.9, -0.6] },
  { t: pero2T - 0.1, pos: [FX, 2.7, 11.5], look: [FX, 3.0, -0.6] },
]);

// ---------- carteles ----------
const nTop = above(head.n, 0.45);
tag({ text: '1859', big: true, off: [540, 230], from: 0, to: ciuT - 0.2 });
tag({ text: 'Emperador', big: true, off: [540, 330], from: emp1T, to: ciuT - 0.2 });
tag({ text: 'de EE.UU.', big: true, off: [540, 430], from: estT, to: ciuT - 0.2 });
tag({ text: '¡Le siguen', big: true, off: [540, 330], from: ciuT, to: c[1] });
tag({ text: 'el juego!', big: true, off: [540, 430], from: ciuT + 0.3, to: c[1] });
tag({ text: 'La policía', big: true, off: [540, 330], from: c[1] + 0.05, to: B1 });
tag({ text: 'lo saluda', big: true, off: [540, 430], from: saludaT - 0.1, to: B1 });
tag({ text: 'Joshua Norton', at: above(head.m), off: [160, -320], from: joshT, to: perT - 0.15 });
tag({ text: '¡Ruina!', big: true, off: BIG, from: fortT, to: arrozT - 0.3 });
tag({ text: 'Arroz', at: () => tmp3.set(BX + 1.75, 0.75, 0.2), off: [-120, -280], from: arrozT - 0.2, to: c[2] });
tag({ text: 'Daily Evening Bulletin', at: () => tmp3.set(DX + 0.5, 2.85, -2.1), off: [0, 200], from: c[2] + 0.3, to: cartaT - 0.25 });
tag({ text: '17-9-1859', big: true, off: BIG, from: cartaT, to: emp2T - 0.05 });
tag({ text: 'Norton I', big: true, off: BIG, from: emp2T, to: publT - 0.1 });
tag({ text: 'Uniforme azul', at: () => tmp3.set(SX + 0.5, 0.95, 1.9), off: [-230, 160], from: unifT, to: charT - 0.1 });
tag({ text: 'Charreteras', at: () => tmp3.set(SX + 0.7, 1.08, 1.85), off: [200, -260], from: charT, to: sombT - 0.1 });
tag({ text: 'Plumas', at: () => tmp3.set(SX + 0.55, 2.2, 1.8), off: [-220, -200], from: plumT - 0.2, to: sableT - 0.1 });
tag({ text: 'Sable', at: () => tmp3.set(SX + 0.3, 0.45, 2.0), off: [230, -200], from: sableT, to: c[4] });
tag({ text: '¡Adiós,', big: true, off: [540, 330], from: congT, to: nadieT - 0.05 });
tag({ text: 'Congreso!', big: true, off: [540, 430], from: congT + 0.2, to: nadieT - 0.05 });
tag({ text: 'Nadie le', big: true, off: [540, 330], from: nadieT, to: peroT - 0.1 });
tag({ text: 'hace caso', big: true, off: [540, 430], from: nadieT + 0.2, to: peroT - 0.1 });
tag({ text: 'Más decretos', big: true, off: BIG, from: firmT, to: c[5] });
tag({ text: 'De 50¢ a $10', big: true, off: BIG, from: billT, to: caraT - 0.3 });
tag({ text: 'Con su cara', big: true, off: BIG, from: caraT, to: restT - 0.1 });
tag({ text: 'El mozo', at: above(head.wa), off: [150, -300], from: restT + 0.1, to: acepT - 0.1 });
tag({ text: '¡Aceptado!', big: true, off: BIG, from: acepT, to: c[6] });
tag({ text: '1867', big: true, off: BIG, from: c[6] + 0.05, to: poliT - 0.1 });
tag({ text: 'Policía Armand Barbier', at: above(head.ba), off: [-60, -330], from: poliT, to: genteT - 0.2 });
tag({ text: '¡Indignación!', big: true, off: BIG, from: indT, to: jefeT - 0.1 });
tag({ text: 'Jefe Patrick Crowley', at: above(head.cr), off: [130, -330], from: jefeT + 0.3, to: perdT - 0.2 });
tag({ text: '¡Perdón!', big: true, off: BIG, from: perdT, to: c[7] });
tag({ text: '¡Saludo!', big: true, off: BIG, from: saluT, to: c[8] });
tag({ text: '1872', big: true, off: BIG, from: c[8] + 0.05, to: puenT + 0.2 });
tag({ text: 'San Francisco', at: () => tmp3.set(BX - 2.0, 1.0, 0.0), off: [-60, 260], from: puenT, to: islaT - 0.4 });
tag({ text: 'Oakland', at: () => tmp3.set(BRX, 0.8, -31), off: [0, -230], from: oakT, to: consT - 0.1 });
tag({ text: 'Goat Island (hoy Yerba Buena)', at: () => tmp3.set(BRX, 1.1, ISZ), off: [-80, -260], from: islaT - 0.3, to: consT - 0.1 });
tag({ text: 'Nadie lo', big: true, off: [540, 330], from: consT - 0.1, to: hastaT });
tag({ text: 'construye', big: true, off: [540, 430], from: consT + 0.1, to: hastaT });
tag({ text: '1936', big: true, off: BIG, from: treT, to: c[10] });
tag({ text: 'Bay Bridge', at: () => tmp3.set(BRX, 3.4, -4.4), off: [-200, -200], from: abreT + 0.2, to: c[10] });
tag({ text: '1880', big: true, off: BIG, from: muereT, to: diezT - 0.1 });
tag({ text: '10.000 personas', big: true, off: BIG, from: diezT, to: c[11] });
tag({ text: 'Sin imperio', big: true, off: [540, 330], from: impT - 0.1, to: pero2T - 0.1 });
tag({ text: 'Con toda', big: true, off: [540, 330], from: pero2T, to: END + 1 });
tag({ text: 'una ciudad', big: true, off: [540, 430], from: ciu2T - 0.1, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5);
sfx(emp1T, 'riser_to', 1); sfx(emp1T, 'boom', 0.45);
sfx(arrozT + 0.25, 'thud', 0.8);
sfx(cartaT + 0.15, 'tap', 0.6);
sfx(emp2T, 'riser_to', 1); sfx(emp2T, 'boom', 0.45);
sfx(diar2T, 'roll', 0.5);
sfx(congT, 'tap', 0.6);
sfx(caraT, 'riser_to', 1); sfx(caraT, 'boom', 0.4);
sfx(acepT, 'tap', 0.6);
sfx(arrT, 'thud', 0.6);
sfx(perdT, 'pop', 0.6);
sfx(deT, 'riser_to', 1); sfx(deT, 'boom', 0.45);
sfx(nadie2T, 'riser_to', 1); sfx(nadie2T, 'boom', 0.45); sfx(treT + 0.05, 'boom', 0.55); sfx(treT + 0.1, 'splash', 0.5);
sfx(diezT, 'boom', 0.35);
sfx(c[11] + 0.1, 'puff', 0.6);

// ---------- cuadro ----------
k.follow(t => (t >= B1 && t < c[3]) ? (t >= c[2] ? head.ed : head.m) : head.n);
k.run(t => {
  merchant.root.visible = false;
  poseStreet(t); poseDiario(t); poseBahia(t); poseRest(t); poseFuneral(t);
  if (inStreet(t)) poseStreet(t);                   // segunda pasada: ya se conocen las cabezas para mirarse
  if (t >= c[2] && t < c[3]) poseDiario(t);
  if (t >= c[5] && t < c[6]) poseRest(t);
  if (t >= c[10] && t < c[11]) hide(norton);
  for (const m of seas) m.offset.set(t * 0.012, t * 0.02);
});
