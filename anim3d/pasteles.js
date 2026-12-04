// Episodio: la Guerra de los Pasteles (México-Francia, 1838-1839). Siete decorados puestos lado a lado en x:
// PASTELERÍA (0), DESPACHO DEL REY (40), BAHÍA CON LA FLOTA (80), FORTALEZA SAN JUAN DE ULÚA (120), VERACRUZ (160),
// ENTIERRO DE LA PIERNA (200) y TRATADO (240). Tiempos de out/pasteles/timing.json.
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined, basic, INK } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, painting, windowPic, lamp, hills } from '/lib/decor.js';

const k = await setup('pasteles');
const { scene, c, at, END, sfx, tag, BIG, plane, sign, glyph, glyphAt, wheel } = k;
const SH = 0, OF = 40, BY = 80, FT = 120, VZ = 160, FN = 200, TR = 240;

// ---------- tiempos ----------
const sesT = at('sesenta', 0), flotaT = at('flota', 0), pastT = at('pasteles', c[1]), bloqT = at('bloqueado', c[1]);
const sacqT = at('saquean', c[2]), tacuT = at('tacubaya', c[2]);
const indemT = at('indemnizacion', c[3]), autT = at('autoridades', c[3]), pagT = at('pagan', c[3]);
const reyT = at('rey', c[4]), sumaT = at('suma', c[4]), exigeT = at('exige', c[4]), seisT = at('seiscientos', c[4]);
const raroT = at('raro', c[5]), excT = at('excusa', c[5]), deudT = at('deudas', c[5]), impT = at('impuestos', c[5]);
const bloq2T = at('bloquea', c[6]), golfoT = at('golfo', c[6]);
const yT = at('y', c[7]), bombT = at('bombardean', c[7]), uluaT = at('ulua', c[7]);
const rindeT = at('rinde', c[8]);
const santaT = at('santa', c[9]), balaT = at('bala', c[9]), piernaT = at('pierna', c[9]);
const ampT = at('amputan', c[10]), enterT = at('enterrar', c[10]), honT = at('honores', c[10]);
const britT = at('bretana', c[11]), mediaT = at('media', c[11]), aceptaT = at('acepta', c[11]), pagarT = at('pagar', c[11]);
const revT = at('revuelta', c[12]);
const T_FUN = enterT - 0.7;                                   // corte al entierro

// ---------- helpers ----------
const tmp = V(0, 0, 0), tmp2 = V(0, 0, 0), tmp3 = V(0, 0, 0);
const Pz = (toon, o, t, kk) => {
  toon.root.visible = true;
  if (o.handL === undefined && !o.walk) { o.handL = talk(t, o.x, o.z || 0, -1, kk); o.wL = 0.85; }
  if (o.handR === undefined && !o.walk) { o.handR = talk(t, o.x, o.z || 0, 1, kk + 1); o.wR = 0.85; }
  toon.pose(alive({ blink: blinkAt(t, 0.4 + kk * 0.7), ...o }, t, kk));
};
const hide = (...ts) => ts.forEach(t => { t.root.visible = false; });
const S = (o, s) => { o.visible = s > 0.01; o.scale.setScalar(Math.max(s, 0.001)); };
const baseM = col => new THREE.MeshBasicMaterial({ color: col });

// =====================================================================================
// Piezas: mar, barcos, banderas, cañones, pasteles, patas
// =====================================================================================
const seaTex = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#3d8fd1'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8cc9f2'; g.lineWidth = 5; g.lineCap = 'round';
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2 ? 32 : 0), y = j * 32 + 12; g.beginPath(); g.arc(x, y, 12, PI * 1.1, PI * 1.9); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(10, 12); return t;
})();
function sea(x, y = -0.02, zFront = 4) { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, zFront + 60), new THREE.MeshBasicMaterial({ map: seaTex })); m.rotation.x = -PI / 2; m.position.set(x, y, zFront - (zFront + 60) / 2); scene.add(m); return m; }

function flag(parent, x, y, z, cols, w = 0.7, h = 0.45, dot = false) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.05, h + 0.05), INK); bg.position.set(w / 2, 0, -0.004); g.add(bg);
  cols.forEach((col, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w / cols.length, h), baseM(col)); p.position.set(w / cols.length * (i + 0.5), 0, 0); g.add(p); });
  if (dot) { const d = new THREE.Mesh(new THREE.CircleGeometry(h * 0.2, 14), baseM(0x8a5a2a)); d.position.set(w / 2, 0, 0.003); g.add(d); }
  return g;
}
function cannon(parent, x, y, z, dir = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.x = dir; parent.add(g);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.95, 14), flat(0x3a3f4d)), 0.02); b.rotation.z = PI / 2; b.position.set(0.1, 0.22, 0); g.add(b);
  const mz = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.07, 14), flat(0x23262d)), 0.015); mz.rotation.z = PI / 2; mz.position.set(0.6, 0.22, 0); g.add(mz);
  block(g, 0x7a4b2a, -0.35, 0.3, 0, 0.14, 0.14, -0.14, 0.014);
  for (const zz of [-0.15, 0.15]) { const w = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 16), flat(0x5a3a1f)), 0.014); w.rotation.x = PI / 2; w.position.set(-0.05, 0.17, zz); g.add(w); }
  return g;
}
// barco de guerra caricaturesco: casco con cara de enojado, tres mástiles, bandera francesa y cañones
function makeShip() {
  const g = new THREE.Group(); scene.add(g);
  const sh = new THREE.Shape(); sh.moveTo(-1.7, 0.7); sh.lineTo(-1.35, 0); sh.lineTo(1.45, 0); sh.lineTo(2.05, 0.85); sh.lineTo(-1.7, 0.7);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false }); geo.translate(0, 0, -0.45);
  g.add(outlined(new THREE.Mesh(geo, flat(0x8a5a33)), 0.03));
  block(g, 0xe0b040, -1.55, 1.9, 0.36, 0.44, 0.46, 0.5, 0.008);
  [[1.0, -0.45], [1.5, 0.45]].forEach(([ex, rot]) => {
    const rim = new THREE.Mesh(new THREE.CircleGeometry(0.155, 20), INK); rim.position.set(ex, 0.55, 0.512); g.add(rim);
    const e = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), baseM(0xffffff)); e.position.set(ex, 0.55, 0.514); g.add(e);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), INK); pu.position.set(ex + 0.03, 0.53, 0.517); g.add(pu);
    const br = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.06), INK); br.position.set(ex, 0.74, 0.516); br.rotation.z = rot; g.add(br);
  });
  const muzzles = [];
  for (const px of [-1.0, -0.35, 0.3]) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), INK); p.position.set(px, 0.2, 0.512); g.add(p);
    const bar = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.22, 10), flat(0x3a3f4d)), 0.012); bar.rotation.x = PI / 2; bar.position.set(px, 0.2, 0.62); g.add(bar);
    muzzles.push(V(px, 0.2, 0.75));
  }
  [[-0.9, 3.0], [0.15, 3.5], [1.1, 2.9]].forEach(([mx, h]) => {
    block(g, 0x6b4a2a, mx - 0.04, mx + 0.04, 0.6, h, 0.04, -0.04, 0.01);
    block(g, 0xf7f3e6, mx - 0.52, mx + 0.52, 0.95, 1.85, 0.14, 0.07, 0.012);
    block(g, 0xf7f3e6, mx - 0.4, mx + 0.4, 1.95, h - 0.35, 0.14, 0.07, 0.012);
    [0x3b5fc4, 0xffffff, 0xd63c3c].forEach((col, i) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.2), baseM(col)); f.position.set(mx + 0.1 + i * 0.1, h - 0.12, 0.01); g.add(f); });
  });
  const foam = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
  foam.rotation.x = -PI / 2; foam.scale.set(2.2, 0.75, 1); foam.position.set(0.2, 0.03, 0); g.add(foam);
  return { g, muzzles };
}
const ships = Array.from({ length: 8 }, makeShip);
// pasteles: un pastel de dos pisos con cereza
function makeCake(col = 0xf6a5b8) {
  const g = new THREE.Group(); scene.add(g);
  const a = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.1, 18), flat(0xf3dcaa)), 0.012); a.position.y = 0.05; g.add(a);
  const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.09, 18), flat(col)), 0.012); b.position.y = 0.145; g.add(b);
  const ch = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0xd63c3c)), 0.008); ch.position.y = 0.22; g.add(ch);
  return g;
}
function makeLeg() {                                            // la pierna de Santa Anna: pantalón y bota (dibujo, sin nada de sangre)
  const g = new THREE.Group(); scene.add(g);
  const p = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.5, 12), flat(0xd8c9a0)), 0.014); p.position.y = 0.3; g.add(p);
  const bt = outlined(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.11), flat(0x2b2118)), 0.014); bt.position.set(0.04, 0.0, 0); g.add(bt);
  return g;
}

// =====================================================================================
// PASTELERÍA (x = 0): ventanal al mar con los barcos, mostrador, estantes, todo revuelto
// =====================================================================================
const wallT = tex.stripes({ a: '#f8dfe3', b: '#f1cfd6', dot: '#e7a9b8', n: 6 }, 1.3, 1);
const wallS = (w, h, x, y) => surface(scene, wallT, w, h, x, y, -2.2);
wallS(3.0, 4.2, -2.6, 2.1); wallS(3.0, 4.2, 2.6, 2.1); wallS(4.0, 0.45, 0, 0.225); wallS(4.0, 1.2, 0, 3.6);
surface(scene, tex.planks({ base: '#c08a54', line: '#8f5f33', seed: 9 }, 10, 7), 44, 30, SH, 0.001, 0, true);
surface(scene, tex.tiles({ base: '#f6e9e0', line: '#e4c8cf', n: 4 }, 6, 3), 8, 3, SH, 0.002, -1.0, true);
block(scene, 0x8a5a33, -2.0, -1.5, 0.45, 3.4, -2.15, -2.3, 0.02); block(scene, 0x8a5a33, 1.5, 2.0, 0.45, 3.4, -2.15, -2.3, 0.02);
block(scene, 0x8a5a33, -2.0, 2.0, 3.0, 3.4, -2.15, -2.3, 0.02); block(scene, 0x8a5a33, -2.0, 2.0, 0.4, 0.5, -2.1, -2.3, 0.02);
// cartel de la pastelería sobre el ventanal
const pasSign = sign('PÂTISSERIE', 2.5, 0.5, { bg: '#e87b95', fg: '#ffffff' }); pasSign.position.set(0, 3.9, -2.15); scene.add(pasSign);
// la plata del mar detrás del ventanal
sea(SH, 0.25, -2.3); hills(scene, SH + 5, -26, [[-6, 6, 0x9ad17a], [4, 5, 0x86c56c]]);
k.cloud(-2.5, 4.5, -18, 1.5); k.cloud(3.5, 5.2, -18, 1.2); k.cloud(0.5, 6.3, -18, 1);
k.birds([[0, 4.6, 0], [0, 5.4, 6]], -14);
// mostrador (a la izquierda) con vitrina y estantes con pasteles
block(scene, 0xb5654a, -2.2, -0.95, 0, 0.9, 0.1, -0.7, 0.022); block(scene, 0xf4efe3, -2.28, -0.87, 0.9, 0.98, 0.18, -0.78, 0.018);
block(scene, 0xcfeaf7, -2.0, -1.1, 0.98, 1.3, -0.05, -0.62, 0.012);
for (const y of [1.6, 2.3]) block(scene, 0x7a4b2a, -2.9, -1.6, y, y + 0.06, -1.95, -2.2, 0.014);
const shelfCakes = [[-2.7, 1.66], [-2.3, 1.66], [-1.9, 1.66], [-2.5, 2.36], [-2.1, 2.36]].map(([x, y]) => { const m = makeCake(); m.position.set(x, y, -2.05); return m; });
const counterCakes = [[-1.9, 1.0, -0.2], [-1.5, 1.0, -0.4]].map(([x, y, z]) => { const m = makeCake(0xb8d8f6); m.position.set(x, y + 0.3, z); return m; });
const sack = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), flat(0xf4efe3)), 0.02); sack.scale.set(1, 0.8, 1); sack.position.set(1.9, 0.24, -1.2); scene.add(sack);
// el desastre: mesa dada vuelta, silla caída, pasteles aplastados y harina
block(scene, 0x9a6638, 1.3, 2.3, 0, 0.12, 0.2, -0.5, 0.016); [[1.4, 0.2], [2.2, 0.2], [1.4, -0.4], [2.2, -0.4]].forEach(([x, z]) => block(scene, 0x7a4b2a, x - 0.05, x + 0.05, 0.12, 0.7, z + 0.05, z - 0.05, 0.012));
const mess = [[-0.7, 0.2, 0.55], [0.6, 0.15, 0.9], [-1.2, 0.3, 1.0], [0.9, 0.15, 0.3], [1.5, 0.9, 0.85], [-0.2, 0.8, 1.4]].map(([x, r, z]) => { const m = makeCake(); m.position.set(x, 0.0, z); m.rotation.set(r * 2, r * 5, r * 3); m.scale.setScalar(0.9); return m; });
for (const [x, z, s] of [[-0.3, 0.4, 1], [0.8, 0.6, 1.3], [-1.0, 0.9, 0.9]]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.5 * s, 22), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })); f.rotation.x = -PI / 2; f.position.set(x, 0.01, z); f.scale.y = 0.6; scene.add(f); }
// pasteles que vuelan durante el saqueo (después quedan tirados)
const flyers = Array.from({ length: 8 }, (_, i) => { const m = makeCake([0xf6a5b8, 0xb8d8f6, 0xf7e08a][i % 3]); m.visible = false; m.userData = { t0: sacqT - 0.1 + 0.34 * i, sx: [3.2, -2.5, 2.6, -3.0, 3.0, -2.2, 2.4, -3.2][i], ex: [0.9, -0.8, 1.4, -1.5, 0.3, -0.2, 1.0, 0.7][i], ez: [0.9, 1.3, 1.1, 0.7, 1.4, 0.5, 1.2, 1.0][i], sy: 1.6 + 0.2 * (i % 3) }; return m; });
const toque = (() => { const g = new THREE.Group(); const a = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.22, 20), flat(0xffffff)), 0.014); a.position.y = 0.3; g.add(a);
  const b = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 12), flat(0xffffff)), 0.016); b.scale.y = 0.62; b.position.y = 0.5; g.add(b); return g; })();
const paperClaim = sign('60.000', 0.5, 0.34, { bg: '#fff6c8' }); paperClaim.visible = false; scene.add(paperClaim);

// =====================================================================================
// DESPACHO DEL REY (x = 40)
// =====================================================================================
surface(scene, tex.stripes({ a: '#34478f', b: '#2c3d7c', dot: '#e0b040', n: 6 }, 20, 5.5), 44, 12, OF, 6, -2.0);
surface(scene, tex.planks({ base: '#7a4b2a', line: '#4f2f18', seed: 5 }, 10, 7), 44, 30, OF, 0.001, 0, true);
{ const rug = new THREE.Mesh(new THREE.CircleGeometry(2.8, 40), new THREE.MeshLambertMaterial({ color: 0x8f2433 })); rug.rotation.x = -PI / 2; rug.scale.y = 0.45; rug.position.set(OF, 0.004, 0.4); rug.receiveShadow = true; scene.add(rug); }
block(scene, 0x7a4b2a, OF - 3.4, OF + 3.4, 0, 1.2, -1.95, -2.05, 0.02); block(scene, 0xe0b040, OF - 3.4, OF + 3.4, 1.2, 1.28, -1.9, -2.08, 0.012);
windowPic(scene, 1.1, 1.6, OF - 2.1, 2.9, -1.98); painting(scene, 0.9, 0.7, OF - 0.1, 3.2, -1.98, 1); painting(scene, 0.7, 0.9, OF + 1.5, 3.0, -1.98, 2);
const fr = flag(scene, OF + 2.9, 3.4, -1.9, [0x3b5fc4, 0xffffff, 0xd63c3c], 0.9, 0.6); block(scene, 0x4a3222, OF + 2.86, OF + 2.92, 0, 3.8, -1.9, -1.96, 0.01);
block(scene, 0xe0b040, OF + 0.35 - 0.4, OF + 0.35 + 0.4, 0, 0.8, -1.35, -1.85, 0.02); block(scene, 0xe0b040, OF + 0.35 - 0.5, OF + 0.35 + 0.5, 0.8, 2.2, -1.75, -1.85, 0.02);   // trono
block(scene, 0x8f2433, OF + 0.35 - 0.4, OF + 0.35 + 0.4, 0.85, 2.1, -1.72, -1.74, 0.01);
block(scene, 0x7a4b2a, OF - 1.5, OF + 1.7, 0, 0.7, 0.55, -0.15, 0.022); block(scene, 0x9a6638, OF - 1.6, OF + 1.8, 0.7, 0.78, 0.65, -0.25, 0.02);
const crown = (() => { const g = new THREE.Group(); const b = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 16), flat(0xffd23a)), 0.012); b.position.y = 0.3; g.add(b);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, p = outlined(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 6), flat(0xffd23a)), 0.008); p.position.set(Math.sin(a) * 0.19, 0.43, Math.cos(a) * 0.19); g.add(p); } return g; })();
const cards = [
  { s: sign('PASTELERO', 0.34, 0.26, { bg: '#fff6c8' }), x: OF - 0.85, big: 0.9 },
  { s: sign('DEUDAS', 0.62, 0.4, { bg: '#ffd9c8' }), x: OF - 0.2, big: 1 },
  { s: sign('IMPUESTOS', 0.78, 0.4, { bg: '#d8e6ff' }), x: OF + 0.7, big: 1 }];
cards.forEach(cd => { cd.s.position.set(cd.x, 0.9, 0.45); cd.s.rotation.x = -0.9; cd.s.visible = false; scene.add(cd.s); });
const claimCake = makeCake(); claimCake.visible = false; claimCake.scale.setScalar(0.6); scene.add(claimCake);
const coinBag = (() => { const g = new THREE.Group(); scene.add(g); block(g, 0x9a6638, -0.19, 0.19, 0, 0.26, 0.06, -0.06, 0.016); const m = glyph('$', '#ffd23a', 0.2); m.visible = true; m.material.depthTest = true; m.position.set(0, 0.13, 0.07); m.renderOrder = 0; g.add(m); return g; })();
const crates = [[OF + 2.1, 0, -0.4], [OF + 2.8, 0, -0.5], [OF + 2.4, 0.55, -0.45]].map(([x, y, z]) => { const g = new THREE.Group(); scene.add(g); block(g, 0xc8943f, x - 0.32, x + 0.32, y, y + 0.55, z + 0.3, z - 0.3, 0.02); block(g, 0x8a5a2a, x - 0.34, x + 0.34, y + 0.24, y + 0.3, z + 0.31, z - 0.31, 0.01); return g; });
const quillList = sign('RECLAMOS', 0.8, 0.6, { bg: '#f3ecd6' }); scene.add(quillList);

// =====================================================================================
// BAHÍA (x = 80): cubierta de un barco con vista a la flota y al fuerte
// =====================================================================================
sea(BY); hills(scene, BY + 4, -30, [[-8, 7, 0x9ad17a], [6, 6, 0x86c56c]]);
k.cloud(BY - 3, 6.0, -16, 1.3); k.cloud(BY + 3, 7.0, -16, 1.1); k.cloud(BY + 0.5, 8.2, -16, 0.9); k.birds([[BY, 5.4, 0], [BY, 6.2, 7]], -12);
block(scene, 0x8a5a33, BY - 3.6, BY + 3.6, 0, 0.35, 3.4, -1.3, 0.03);
surface(scene, tex.planks({ base: '#d6a566', line: '#9b6c36', seed: 3 }, 8, 5), 7.2, 4.7, BY, 0.352, 1.05, true);
for (let i = -6; i <= 6; i++) block(scene, 0x6b4a2a, BY + i * 0.55 - 0.04, BY + i * 0.55 + 0.04, 0.35, 1.2, -1.15, -1.25, 0.01);
block(scene, 0x6b4a2a, BY - 3.6, BY + 3.6, 1.2, 1.3, -1.1, -1.3, 0.014);
block(scene, 0x6b4a2a, BY + 2.4, BY + 2.65, 0.35, 5.2, -0.3, -0.55, 0.02);                 // mástil
block(scene, 0xf7f3e6, BY + 1.7, BY + 3.35, 2.6, 4.6, -0.6, -0.68, 0.014);                 // vela detrás
const mainFlag = flag(scene, BY + 2.65, 4.9, -0.45, [0x3b5fc4, 0xffffff, 0xd63c3c], 0.7, 0.45);
const deckCannon = cannon(scene, BY + 0.9, 0.35, -0.55, 1);
{ const w = new THREE.Group(); w.position.set(BY - 2.6, 0.35, -0.5); scene.add(w); block(w, 0x6b4a2a, -0.05, 0.05, 0, 0.7, 0.05, -0.05, 0.01); const r = outlined(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 20), flat(0x7a4b2a)), 0.012); r.position.y = 0.95; w.add(r); }
const barrel = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 14), flat(0x8a5a33)), 0.014); barrel.position.set(BY - 2.9, 0.6, 0.6); scene.add(barrel);
const farFort = new THREE.Group(); farFort.position.set(BY + 7.5, 0, -22); farFort.scale.setScalar(0.5); scene.add(farFort);

// =====================================================================================
// FORTALEZA (x = 120): parapeto, torre con la bandera mexicana, mar con la flota al fondo
// =====================================================================================
function makeFort(parent, withCannons) {
  const f = new THREE.Group(); parent.add(f);
  block(f, 0xcfc3a8, -3.8, 3.8, 0, 0.75, -0.5, -0.72, 0.025);
  for (let i = -5; i <= 5; i++) block(f, 0xdcd0b6, i * 0.7 - 0.22, i * 0.7 + 0.22, 0.75, 1.0, -0.5, -0.72, 0.02);
  surface(f, tex.bricks({ base: '#d8ccae', mortar: '#a89a7a', rows: 3, cols: 9 }, 1, 1), 7.6, 0.75, 0, 0.375, -0.495);
  block(f, 0xc2b594, 0.9, 2.5, 0, 3.2, -2.0, -3.2, 0.03);
  for (let i = 0; i < 4; i++) block(f, 0xd2c6a8, 0.9 + i * 0.42, 1.2 + i * 0.42, 3.2, 3.5, -2.0, -3.2, 0.02);
  surface(f, tex.bricks({ base: '#d2c5a4', mortar: '#a2926f', rows: 8, cols: 4 }, 1, 1), 1.6, 3.2, 1.7, 1.6, -1.995);
  block(f, 0x3a2a1a, 1.4, 2.0, 0, 1.1, -1.99, -2.02, 0.01);
  block(f, 0x4a3222, 2.0, 2.07, 3.5, 4.8, -2.5, -2.56, 0.01);
  const fl = flag(f, 2.07, 4.5, -2.53, [0x2f8f4f, 0xffffff, 0xd63c3c], 0.9, 0.58, true);
  return { f, fl, cs: [] };
}
sea(FT); surface(scene, tex.cobble({ base: '#c9bfa6', line: '#a89a7a' }, 8, 5), 16, 7, FT, 0.001, 0.4, true);
hills(scene, FT + 4, -30, [[-8, 7, 0x9ad17a], [6, 6, 0x86c56c]]);
k.cloud(FT - 3, 6.0, -16, 1.3); k.cloud(FT + 3, 7.0, -16, 1.1); k.birds([[FT, 5.4, 3]], -12);
const fort = makeFort(scene, false); fort.f.position.x = FT;
const farFortB = makeFort(farFort, false);
const wflag = (() => { const g = new THREE.Group(); scene.add(g); block(g, 0x6b4a2a, -0.02, 0.02, 0, 1.0, 0.02, -0.02, 0.008); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), baseM(0xffffff)); w.position.set(0.27, 0.82, 0); g.add(w); const bd = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.37), INK); bd.position.set(0.27, 0.82, -0.004); g.add(bd); return g; })();

// =====================================================================================
// VERACRUZ (x = 160): casas coloniales, playa, palmeras, sacos de arena
// =====================================================================================
surface(scene, tex.cobble({ base: '#ecd9a8', line: '#d3be8a' }, 8, 5), 44, 30, VZ, 0, 0, true);
const colors = [['#f6d38a', '#3f6ea8'], ['#e9a08a', '#4f8f6b'], ['#a8d4e6', '#a8504a'], ['#f3e2bd', '#3f8f6b'], ['#e3cfe6', '#c8443a']];
[-6.4, -4.2, -2.0, 0.2, 2.4, 4.6, 6.8].forEach((x0, i) => facade(scene, VZ + x0, VZ + x0 + 2.2, 3.2 + (i % 3) * 0.3, -4.5, { wall: colors[i % 5][0], shutter: colors[i % 5][1], awning: i % 2 ? '#c8443a' : '#3f6ea8', seed: 20 + i }));
block(scene, 0xe9e1cc, VZ + 3.2, VZ + 4.7, 0, 5.2, -3.5, -4.4, 0.03); block(scene, 0xd9cfb4, VZ + 3.05, VZ + 4.85, 5.2, 5.5, -3.4, -4.5, 0.02);        // campanario
const palm = (x, z, h = 3) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); block(g, 0x9a6b3a, -0.09, 0.09, 0, h, 0.09, -0.09, 0.016);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, l = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), flat(0x3f9a4a)), 0.02); l.scale.set(1.2, 0.18, 0.4); l.position.set(Math.cos(a) * 0.55, h + 0.05, Math.sin(a) * 0.3); l.rotation.y = -a; l.rotation.z = -0.3 * Math.cos(a); g.add(l); } k.tree; return g; };
const palms = [palm(VZ - 4.3, -3.2, 3.3), palm(VZ + 4.2, -3.0, 2.8), palm(VZ - 6.2, -3.6, 3.6)];
const sandbags = [[-1.4, 0], [-1.0, 0], [-0.6, 0], [-1.2, 0.2], [-0.8, 0.2]].map(([x, y]) => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), flat(0xc9a56a)), 0.014); m.scale.set(1.4, 0.7, 1); m.position.set(VZ + 2.4 + x, 0.14 + y, -0.8); scene.add(m); return m; });
const vzCannon = cannon(scene, VZ + 2.0, 0, -1.2, -1);
const ball = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), flat(0x23262d)), 0.014); ball.visible = false; scene.add(ball);
const sword = (() => { const g = new THREE.Group(); scene.add(g); block(g, 0xe9edf5, -0.015, 0.015, 0, 0.6, 0.012, -0.012, 0.006); block(g, 0xe0b040, -0.08, 0.08, -0.03, 0, 0.02, -0.02, 0.006); return g; })();
const crutch = (() => { const g = new THREE.Group(); scene.add(g); block(g, 0x8a5a33, -0.025, 0.025, 0, 1.12, 0.025, -0.025, 0.01); block(g, 0x8a5a33, -0.11, 0.11, 1.1, 1.17, 0.03, -0.03, 0.01); return g; })();
const leg = makeLeg(); leg.visible = false;

// =====================================================================================
// ENTIERRO (x = 200)
// =====================================================================================
surface(scene, tex.grass({}, 14, 10), 44, 30, FN, 0.001, 0, true);
hills(scene, FN + 1, -12, [[-4, 4.5, 0x8fc78a], [3, 5.2, 0x7fba7a], [9, 4.6, 0x8fc78a]]);
k.cloud(FN - 2.6, 6.0, -11, 1.1); k.cloud(FN + 3.2, 7.2, -11, 0.9); k.birds([[FN, 5.6, 2]], -8);
[-5.2, -3.7, -0.4, 2.8, 4.4].forEach((x, i) => { const g = new THREE.Group(); g.position.set(FN + x, 0, -2.4 - (i % 2)); scene.add(g); block(g, 0xb8bcc6, -0.3, 0.3, 0, 0.9, 0.08, -0.08, 0.016); block(g, 0xb8bcc6, -0.22, 0.22, 0.9, 1.0, 0.08, -0.08, 0.012); });
k.tree(FN - 4.5, -3.8, { h: 3.2, leaf: 0x4f9a5a }); k.tree(FN + 4.6, -3.6, { h: 3.0, leaf: 0x4f9a5a }); k.tree(FN - 2.0, -4.6, { h: 2.6 });
block(scene, 0x8a8f99, FN - 6.5, FN + 6.5, 0, 0.7, -5.2, -5.5, 0.02);
{ const hole = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), baseM(0x2a1f18)); hole.rotation.x = -PI / 2; hole.position.set(FN, 0.006, 0.4); hole.scale.y = 0.45; scene.add(hole); }
const coffin = (() => { const g = new THREE.Group(); g.position.set(FN, 0, 0.4); scene.add(g); block(g, 0x7a4b2a, -0.55, 0.55, 0.28, 0.5, 0.17, -0.17, 0.02); block(g, 0xe0b040, -0.57, 0.57, 0.46, 0.5, 0.19, -0.19, 0.012);
  block(g, 0x5a3a1f, -0.6, -0.5, 0, 0.28, 0.14, -0.14, 0.012); block(g, 0x5a3a1f, 0.5, 0.6, 0, 0.28, 0.14, -0.14, 0.012);
  const fg = flag(g, -0.2, 0.52, 0.18, [0x2f8f4f, 0xffffff, 0xd63c3c], 0.5, 0.3, true); fg.rotation.x = -PI / 2 + 0.2; fg.position.set(-0.28, 0.505, 0.14); return g; })();
const bugleSmoke = k.puffs(4);

// =====================================================================================
// TRATADO (x = 240)
// =====================================================================================
surface(scene, tex.stripes({ a: '#dfe8f5', b: '#d2dff0', dot: '#a9bedb', n: 6 }, 20, 5.5), 44, 12, TR, 6, -2.1);
surface(scene, tex.tiles({ base: '#efe3c8', line: '#b9a47a', n: 4 }, 14, 10), 44, 30, TR, 0.001, 0, true);
block(scene, 0x7a4b2a, TR - 4, TR + 4, 0, 1.15, -2.05, -2.15, 0.02);
windowPic(scene, 1.1, 1.6, TR - 2.0, 2.9, -2.08); windowPic(scene, 1.1, 1.6, TR + 2.0, 2.9, -2.08);
flag(scene, TR - 0.3, 3.6, -2.0, [0x3b5fc4, 0xffffff, 0xd63c3c], 0.7, 0.45); flag(scene, TR + 0.45, 3.6, -2.0, [0x2f8f4f, 0xffffff, 0xd63c3c], 0.7, 0.45, true);
{ const g = flag(scene, TR - 0.75, 3.0, -2.0, [0xd63c3c], 0.4, 0.3); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.07), baseM(0xffffff)); w.position.set(0.2, 0, 0.004); g.add(w); const w2 = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.3), baseM(0xffffff)); w2.position.set(0.2, 0, 0.004); g.add(w2); }
block(scene, 0x3f8f5a, TR - 1.5, TR + 1.5, 0.75, 0.85, 0.9, -0.1, 0.02); block(scene, 0x7a4b2a, TR - 1.4, TR - 1.25, 0, 0.75, 0.8, 0.0, 0.014); block(scene, 0x7a4b2a, TR + 1.25, TR + 1.4, 0, 0.75, 0.8, 0.0, 0.014);
const treaty = sign('TRATADO', 0.7, 0.5, { bg: '#fff6c8' }); treaty.position.set(TR, 0.88, 0.3); treaty.rotation.x = -PI / 2 + 0.2; scene.add(treaty);
const trBag = coinBag.clone();  scene.add(trBag);

// =====================================================================================
// Personajes
// =====================================================================================
const chef = makeToon({ shirt: 0xffffff, hair: 0x3a2a1a, mustache: true, detail: ['apron', 'buttons'], trim: 0xe9d9b8 }); scene.add(chef.root); chef.head.add(toque);
const official = makeToon({ shirt: 0x4a5a3a, hair: 0x23262d, hat: { type: 'top', color: 0x23262d, band: 0xd63c3c }, mustache: true, detail: ['collar', 'buttons', 'belt'], trim: 0xf4f1e8 }); scene.add(official.root);
const rioters = [
  makeToon({ shirt: 0xb5654a, hair: 0x23262d, detail: ['stripes'] }), makeToon({ shirt: 0x6a8fd0, hair: 0xc98a3a, mustache: true, detail: ['collar'] }),
  makeToon({ shirt: 0xd9b23a, hair: 0x6b4a2a, hat: { type: 'boater', color: 0xf0d78a, band: 0x3f6ea8 }, detail: ['belt'] })];
rioters.forEach(r => scene.add(r.root));
const king = makeToon({ shirt: 0x2b3f8f, hair: 0xdcdcdc, detail: ['buttons', 'collar', 'belt'], trim: 0xf4f1e8 }); scene.add(king.root); king.head.add(crown);
const minister = makeToon({ shirt: 0x7a2f3e, hair: 0x23262d, hat: { type: 'top', color: 0x15171c, band: 0xe0b040 }, mustache: true, detail: ['tie', 'collar'], trim: 0xf4f1e8 }); scene.add(minister.root);
const captain = makeToon({ shirt: 0x2f4a8a, hair: 0x1b2440, hat: { type: 'kepi', color: 0x1b2440 }, mustache: true, detail: ['buttons', 'badge', 'belt'] }); scene.add(captain.root);
const sailors = [makeToon({ shirt: 0xf0f0f0, hair: 0x6b4a2a, detail: ['stripes'] }), makeToon({ shirt: 0xf0f0f0, hair: 0x23262d, mustache: true, detail: ['stripes', 'collar'], trim: 0x2f4a8a })];
sailors.forEach(s => scene.add(s.root));
const spyglass = (() => { const g = new THREE.Group(); scene.add(g); const a = outlined(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.42, 10), flat(0xe0b040)), 0.01); a.rotation.z = -PI / 2; g.add(a); return g; })();
const soldiers = [
  makeToon({ shirt: 0x2f8f4f, hair: 0x23262d, hat: { type: 'kepi', color: 0x2f8f4f }, mustache: true, detail: ['buttons', 'belt'] }),
  makeToon({ shirt: 0x2f8f4f, hair: 0x6b4a2a, hat: { type: 'kepi', color: 0x2f8f4f }, detail: ['buttons', 'belt'] }),
  makeToon({ shirt: 0x2f8f4f, hair: 0x9aa0a8, hat: { type: 'kepi', color: 0x2f8f4f }, mustache: true, detail: ['buttons', 'belt'] })];
soldiers.forEach(s => scene.add(s.root));
const santa = makeToon({ shirt: 0x24317a, hair: 0x23262d, hat: { type: 'kepi', color: 0x24317a, band: 0xffd23a }, mustache: true, detail: ['buttons', 'belt', 'badge'] }); scene.add(santa.root);
const doctor = makeToon({ shirt: 0xffffff, hair: 0x23262d, detail: ['apron', 'collar'], trim: 0xe9eef5 }); scene.add(doctor.root);
const brit = makeToon({ shirt: 0xc23a3a, hair: 0xc98a3a, hat: { type: 'top', color: 0x23262d, band: 0xffffff }, mustache: true, detail: ['buttons', 'belt', 'collar'], trim: 0xf4f1e8 }); scene.add(brit.root);

const Hd = { min: V(0, 0, 0), chef: V(0, 0, 0), king: V(0, 0, 0), sa: V(0, 0, 0), official: V(0, 0, 0), brit: V(0, 0, 0), capt: V(0, 0, 0) };
const heldCake = makeCake(); heldCake.visible = false;

// ---------- glyphs, partículas ----------
const bang = glyph('!', '#ffd23a', 0.5), bang2 = glyph('!', '#ff5a4a', 0.5), qm = glyph('?', '#ffd23a', 0.5), coinG = [0, 1, 2].map(() => glyph('$', '#59c36a', 0.3));
const tears = [0, 1, 2].map(() => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), flat(0x7cc4f0)), 0.01); m.scale.y = 1.4; m.visible = false; scene.add(m); return m; });
const dustA = k.puffs(5), dustB = k.puffs(5), dustC = k.puffs(5), dustD = k.puffs(5), dustE = k.puffs(4);
const smokes = Array.from({ length: 6 }, () => k.puffs(4));
const shells = Array.from({ length: 8 }, () => { const m = outlined(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), flat(0x23262d)), 0.014); m.visible = false; scene.add(m); return m; });

// ---------- barcos: dónde está cada uno en cada momento ----------
const fireTimes = [bombT - 0.3, bombT + 0.35, bombT + 0.9, bombT + 1.5, bombT + 2.0];
function placeShips(t) {
  const bob = (i, ph = 0) => 0.06 * Math.sin(t * 1.6 + i * 1.7 + ph);
  ships.forEach((s, i) => { s.g.visible = true; s.g.rotation.z = 0.025 * Math.sin(t * 1.3 + i); });
  const put = (i, x, y, z, sc, rot = 0) => { const s = ships[i].g; s.position.set(x, y + bob(i), z); s.scale.setScalar(sc); s.rotation.y = rot; };
  if (t < c[4] || t >= c[12]) {                                   // por el ventanal de la pastelería: llegan, forman el bloqueo, y al final se van
    const u0 = lin(t, 0, 6.0), u1 = lin(t, 0.5, 7.5), out = Math.max(t - c[12], 0);
    put(0, lerp(2.6, 0.7, u0) + out * 0.7, 0.25, lerp(-8, -5.6, u0) - out * 0.6, 1);
    put(1, lerp(-2.6, -1.2, u1) - out * 0.5, 0.25, lerp(-10, -7.8, u1) - out * 0.6, 0.9);
    put(2, 3.0 + out * 0.6, 0.25, -9.5 - out * 0.4, t < 7.2 ? 0.001 : 0.8, 0.05); put(3, -3.4 - out * 0.4, 0.25, -10 - out * 0.4, t < 7.6 ? 0.001 : 0.8, -0.05);
    put(4, 0.2, 0.25, -14, t < 8.0 ? 0.001 : 0.8); put(5, 5.2, 0, -12, 0.001); put(6, -5, 0, -12, 0.001); put(7, 8, 0, -12, 0.001);
  } else if (t >= c[6] && t < c[7]) {                             // bahía: la flota alineada cerrando el puerto
    const x = BY;
    put(0, x - 3.2, 0, -5.5, 1, 0.12); put(1, x - 0.2, 0, -8, 1, 0.05); put(2, x + 3.0, 0, -6.5, 1, -0.1); put(3, x + 6.0, 0, -9.5, 0.9, -0.1);
    put(4, x - 6.2, 0, -10, 0.85, 0.1); put(5, x + 1.5, 0, -13, 0.8, 0); put(6, x - 3.5, 0, -14, 0.8, 0); put(7, x + 4.2, 0, -15.5, 0.7, 0);
  } else if (t >= c[7] && t < c[9]) {                             // frente a la fortaleza: disparan
    const x = FT;
    put(0, x - 3.4, 0, -5.8, 1, 0.2); put(1, x - 0.4, 0, -7.5, 1, 0.08); put(2, x + 3.2, 0, -6.4, 1, -0.05); put(3, x + 6, 0, -9.5, 0.9, -0.1);
    put(4, x - 6.5, 0, -10, 0.9, 0.2); put(5, x + 1.8, 0, -12, 0.8, 0); put(6, x - 3.5, 0, -13, 0.8, 0.1); put(7, x + 5, 0, -14.5, 0.7, 0);
  } else ships.forEach(s => { s.g.visible = false; });
  // humo en los cañones de los barcos cuando disparan
  smokes.forEach(p => p(-99, 0, 0));
}
const muzzleWorld = V(0, 0, 0);
function fire(t) {
  if (!(t >= c[7] && t < c[9])) { shells.forEach(m => { m.visible = false; }); return; }
  const list = [[fireTimes[0], 0], [fireTimes[1], 2], [fireTimes[2], 1], [fireTimes[3], 0], [fireTimes[4], 2], [fireTimes[2] + 0.4, 3]];
  shells.forEach((m, i) => {
    const ev = list[i]; m.visible = false; if (!ev) return;
    const [t0, si] = ev, u = (t - t0) / 0.7, s = ships[si];
    s.g.localToWorld(muzzleWorld.copy(s.muzzles[i % 3]));
    const sx = muzzleWorld.x, sy = muzzleWorld.y + 0.2, sz = muzzleWorld.z;
    const ex = FT + [-1.6, 0.1, 0.9, -0.6, 1.6, -1.2][i], ez = -0.3;
    smokes[i](t, t0, sx, sz + 0.2, 0, sy); smokes[i](t, t0 + 0.04, sx + 0.1, sz + 0.2, 0, sy + 0.1);
    if (u > 0 && u < 1) { m.visible = true; m.position.set(lerp(sx, ex, u), lerp(sy, 0.7, u) + 2.2 * 4 * u * (1 - u), lerp(sz, ez, u)); m.scale.setScalar(0.6 + 0.3 * u); }
    if (u >= 1) (i % 2 ? dustB : dustC)(t, t0 + 0.7, ex, ez + 0.3, 1, 0.8);
  });
}

// =====================================================================================
// Poses
// =====================================================================================
const CHEF_X = 0.1;
function poseChef(t) {
  heldCake.visible = false; paperClaim.visible = false;
  if (t >= c[4] && t < c[12]) { chef.root.visible = false; return; }
  let p;
  if (t < c[1]) {                                                  // 0-5.9: furioso, señala el ventanal
    const point = back(lin(t, 0, 0.4)) * (1 - prog(t, 3.2, 3.5)), shake = win(t, sesT - 0.2, sesT + 1.6, 0.2), guerra = win(t, 4.0, c[1], 0.25);
    p = { x: CHEF_X, z: 0.5, face: 0.15, squash: breathe(t), y: hop(t, sesT, 0.14) + hop(t, flotaT, 0.12),
      look: t < 3.5 ? V(0.5, 1.8, 3.2) : V(0.6, 1.9, 2.4), handR: point > 0.05 ? V(1.0, 2.15, 0.4) : V(CHEF_X + 0.5, 1.9 + 0.1 * Math.sin(t * 9), 0.35), wR: 1,
      handL: shake > 0.05 ? V(CHEF_X - 0.5, 1.4 + 0.12 * Math.sin(t * 11), 0.35) : V(CHEF_X - 0.4, 1.0, 0.3), wL: Math.max(shake, 0.4),
      ...moodAt(t, [[0, 'angry'], [3.55, 'surprised'], [5.0, 'angry']]) };
  } else if (t < c[2]) {                                           // 5.9-9.2: el pastel en alto, y se agarra la cabeza
    const hands = prog(t, bloqT - 0.5, bloqT);
    p = { x: CHEF_X, z: 0.5, face: 0.2, squash: breathe(t) * settle(t, pastT, 0.1), y: hop(t, pastT - 0.1, 0.16), look: V(CHEF_X, 1.5, 9),
      handR: hands > 0.5 ? V(CHEF_X + 0.32, 1.78, 0.25) : V(CHEF_X + 0.5, 1.75, 0.35), wR: 1, handL: hands > 0.5 ? V(CHEF_X - 0.32, 1.78, 0.25) : V(CHEF_X - 0.4, 1.1 + 0.08 * Math.sin(t * 8), 0.3), wL: 1,
      ...moodAt(t, [[0, 'angry'], [bloqT - 0.5, 'worried']]) };
    if (hands < 0.5) { heldCake.visible = true; chef.hand(1, tmp); heldCake.position.copy(tmp).add(tmp2.set(0, 0.0, 0)); heldCake.scale.setScalar(1.5); }
  } else if (t < c[3]) {                                           // 9.2-13.4: el saqueo (se agarra la cabeza)
    p = { x: 0.45, z: -0.3, face: -0.3, squash: breathe(t), y: hop(t, sacqT + 0.5, 0.12), look: V(0.45, 1.3, 9), handL: V(0.15, 1.85, 0.0), wL: 1, handR: V(0.75, 1.85, 0.0), wR: 1,
      tilt: 0.12 * Math.sin(t * 5), ...moodAt(t, [[0, 'surprised'], [tacuT, 'worried']]) };
  } else {                                                         // 13.4-17: pide la indemnización y no le pagan
    const ask = back(lin(t, indemT - 0.2, indemT + 0.3)), sad = prog(t, pagT, pagT + 0.4);
    p = { x: -0.1, z: 0.45, face: 0.85, squash: breathe(t) * settle(t, c[3] + 0.6, 0.06), y: hop(t, indemT, 0.1), look: V(0.9, 1.55, 3),
      handR: V(0.2, 1.38 + 0.04 * Math.sin(t * 8), 0.55), wR: ask, handL: V(-0.7, 1.0 + 0.12 * Math.sin(t * 7), 0.4), wL: 0.8 * (1 - sad), tilt: -0.12 * sad,
      ...moodAt(t, [[0, 'angry'], [pagT - 0.1, 'worried']]) };
    paperClaim.visible = t > indemT - 0.2; chef.hand(1, tmp); paperClaim.position.copy(tmp).add(tmp2.set(0.12, 0.15, 0.06)); paperClaim.rotation.set(0, 0.3, 0.12 * Math.sin(t * 9));
  }
  if (t >= c[12]) {                                                // final: encoge los hombros entre el desastre
    const sh = win(t, revT - 0.4, END + 1, 0.3), ptr = win(t, c[12], revT - 0.5, 0.25);
    p = { x: CHEF_X, z: 0.5, face: 0.28, squash: breathe(t), y: hop(t, revT, 0.1), look: t < revT ? V(0.8, 2.0, -1) : V(CHEF_X, 1.5, 9),
      handR: ptr > 0.1 && sh < 0.5 ? V(1.0, 2.15, 0.4) : V(CHEF_X + 0.75, 1.15, 0.3), wR: 1, handL: V(CHEF_X - 0.75, 1.15, 0.3), wL: 1,
      ...moodAt(t, [[c[12], 'angry'], [revT - 0.3, 'worried']]) };
  }
  Pz(chef, p, t, 0); chef.head.getWorldPosition(Hd.chef);
}
function poseOfficial(t) {
  official.root.visible = false;
  if (t >= c[3] && t < c[4]) {                                     // en la pastelería: cruzado de brazos, dice que no
    const x = lerp(4.2, 1.2, lin(t, c[3] - 0.9, c[3] + 0.1)), arrive = x < 1.3, no = win(t, autT, c[4] - 0.3, 0.2), away = prog(t, pagT + 0.5, pagT + 0.9);
    const p = arrive ? { x, z: 0.45, face: lerp(-0.8, -0.1, away), squash: breathe(t, 1) * settle(t, c[3] + 0.1, 0.08), look: V(-0.3, 1.5, 2.8), tilt: 0.14 * Math.sin(t * 9) * no,
      handL: V(x + 0.1, 0.98, 0.34), wL: 1 - no * 0.0, handR: no > 0.1 ? V(x - 0.4, 1.35 + 0.05 * Math.sin(t * 11), 0.4) : V(x - 0.1, 1.05, 0.34), wR: 1, ...moodAt(t, [[0, 'neutral'], [autT, 'sly']]) }
      : { ...go(t, c[3] - 0.9, c[3] + 0.1, 4.2, 1.2, 0.5), z: 0.45 };
    Pz(official, p, t, 1); official.head.getWorldPosition(Hd.official);
  } else if (t >= c[11] && t < c[12]) {                            // en el tratado: delegado de México (paga)
    const x = TR + 0.9, pay = prog(t, pagarT - 0.3, pagarT + 0.4);
    Pz(official, { x, z: -0.55, face: -0.5, squash: breathe(t, 1), look: V(TR - 0.4, 1.4, 3), handR: V(x - 0.55 - 0.7 * pay, 0.92, 0.45), wR: 1, handL: V(x + 0.3, 1.0, 0.1), wL: 0.5, ...moodAt(t, [[c[11], 'worried'], [aceptaT + 0.1, 'sad' === 0 ? 'worried' : 'worried']]) }, t, 1);
    official.head.getWorldPosition(Hd.official);
  }
}
function poseRioters(t) {
  rioters.forEach((r, j) => {
    r.root.visible = false;
    if (t < c[2] - 0.1 || t >= c[3] + 0.2) return;
    const t0 = [9.1, 9.4, 10.0][j], z = [0.95, 0.5, 1.15][j], stopX = [-0.55, -1.3, null][j];
    let p;
    if (stopX !== null) {
      const t1 = [10.3, 10.6][j], t2 = [11.5, 11.0][j];
      if (t < t1 + 0.05) p = { ...go(t, t0, t1, 3.8 - 0.3 * j, stopX, 0.7), z };
      else if (t < t2) p = { x: stopX, z, face: -0.3, squash: breathe(t, j) * settle(t, t1, 0.1), look: V(stopX, 1.5, 9), handR: V(stopX + 0.3, 1.95 + 0.06 * Math.sin(t * 10), 0.3), wR: 1, handL: V(stopX - 0.35, 1.0, 0.3), wL: 1, y: hop(t, t1 + 0.2, 0.18), mood: 'happy' };
      else p = { ...go(t, t2, t2 + 1.5, stopX, -4.6, 0.7), z, mood: 'happy' };
      if (p.handR && t < t2 && t > t1) { r.hand(1, tmp); heldCake.visible = true; heldCake.position.copy(tmp).add(tmp2.set(0, 0.0, 0.0)); heldCake.scale.setScalar(1.3); }
    } else p = { ...go(t, t0, t0 + 2.4, 4.2, -4.6, 0.7), z, mood: 'happy' };
    Pz(r, p, t, 2 + j);
  });
}
const hide2 = () => { crown.visible = false; coinBag.visible = false; quillList.visible = false; cards.forEach(cd => { cd.s.visible = false; }); claimCake.visible = false; crates.forEach(g => { g.visible = false; }); };
function poseKing(t) {
  if (!(t >= c[4] && t < c[6])) { if (!(t >= c[11] && t < c[12])) hide(king, minister); hide2(); return; }
  crown.visible = true;
  const slam = win(t, seisT - 0.1, seisT + 0.5, 0.12), write = win(t, sumaT, exigeT - 0.2, 0.2), flick = win(t, excT - 0.5, excT + 0.9, 0.2), laugh = win(t, 27.8, c[6], 0.2);
  const kx = OF + 0.35;
  Pz(king, { x: kx, z: -0.85, face: 0.0, squash: breathe(t) * settle(t, seisT, 0.1), y: hop(t, seisT, 0.12) + hop(t, excT + 0.2, 0.08) + hop(t, 27.9, 0.1),
    look: t < sumaT ? V(OF - 0.3, 1.45, 2.8) : write > 0.1 ? V(kx, 0.85, 2.6) : V(kx, 1.5, 9), tilt: -0.1 * flick,
    handR: slam > 0.1 ? V(kx + 0.35, 0.95 - 0.08 * slam, 0.35) : write > 0.1 ? V(kx + 0.25 + 0.12 * Math.sin(t * 7), 0.95, 0.5) : flick > 0.1 ? V(kx - 0.5, 1.0 + 0.1 * Math.sin(t * 9), 0.5) : V(kx + 0.5, 1.1, 0.3), wR: 1,
    handL: laugh > 0.1 ? V(kx - 0.2, 0.95, 0.4) : V(kx - 0.45, 0.98, 0.35), wL: 1,
    ...moodAt(t, [[0, 'neutral'], [reyT, 'sly'], [seisT - 0.3, 'angry'], [seisT + 0.9, 'neutral'], [excT - 0.1, 'sly'], [27.7, 'happy']]) }, t, 3);
  king.head.getWorldPosition(Hd.king);
  const mx = OF - 0.75, point = win(t, raroT, raroT + 1.2, 0.2), list = win(t, c[4], seisT, 0.25), imp = win(t, impT - 0.3, c[6], 0.25);
  Pz(minister, { x: mx, z: 0.1, face: 0.7, squash: breathe(t, 1), y: hop(t, c[4] + 0.4, 0.08) + hop(t, deudT - 0.2, 0.1) + hop(t, impT - 0.2, 0.1), look: V(kx, 1.4, 2.8),
    handR: list > 0.1 ? V(mx + 0.35, 1.5, 0.4) : imp > 0.1 ? V(mx + 1.0, 1.1, 0.5) : point > 0.1 ? V(mx + 0.7, 1.3, 0.4) : V(mx + 0.5, 1.05, 0.3), wR: 1, handL: V(mx + 0.3, 1.2, 0.3), wL: 0.8,
    ...moodAt(t, [[0, 'happy'], [raroT, 'sly']]) }, t, 4);
  quillList.visible = list > 0.05 && t < exigeT; if (quillList.visible) { minister.hand(1, tmp); quillList.position.copy(tmp).add(tmp2.set(0.0, 0.3, 0.05)); quillList.rotation.set(0, 0.2, 0.1 * Math.sin(t * 5)); }
  // tarjetas sobre el escritorio: el pastelero es chiquito, las otras son grandes
  const pops = [popIn(t, raroT + 0.9, flick > 0.1 ? excT + 0.5 : c[6] + 5, 0.3), popIn(t, deudT - 0.2, c[6] + 5, 0.3), popIn(t, impT - 0.15, c[6] + 5, 0.3)];
  cards.forEach((cd, i) => { cd.s.visible = pops[i] > 0.01; cd.s.scale.setScalar(Math.max(pops[i], 0.001)); cd.s.position.set(cd.x + (i === 0 ? -0.2 * prog(t, excT + 0.2, excT + 0.9) : 0), 0.86 + 0.02 * i, 0.45); });
  claimCake.visible = pops[0] > 0.01; claimCake.position.set(cards[0].x, 0.93, 0.45); claimCake.scale.setScalar(0.5 * Math.max(pops[0], 0.001));
  coinBag.visible = t >= deudT - 0.1; coinBag.position.set(OF - 1.2, 0.8, 0.5); coinBag.scale.setScalar(Math.max(popIn(t, deudT - 0.1, c[6] + 5), 0.001));
  crates.forEach((g, i) => { g.visible = t >= impT - 0.9; S(g, popIn(t, impT - 0.9 + 0.12 * i, c[6] + 5, 0.3)); });
}
function poseBay(t) {
  const on = t >= c[6] && t < c[7];
  if (!on) { hide(captain, ...sailors); spyglass.visible = false; return; }
  const cx = BY - 0.9, look = win(t, 31.0, 32.6, 0.25), cmd = win(t, bloq2T - 0.2, 30.9, 0.2);
  Pz(captain, { x: cx, y: 0.35, z: 0.3, face: 0.35, squash: breathe(t, 2), y2: 0, look: look > 0.1 ? V(BY + 1.4, 1.7, 2.4) : V(BY + 1.5, 1.6, 2.6),
    handR: look > 0.1 ? V(cx + 0.3, 1.78, 0.35) : cmd > 0.1 ? V(cx + 0.95, 1.55 + 0.08 * Math.sin(t * 8), 0.25) : V(cx + 0.45, 1.0, 0.3), wR: 1, handL: look > 0.1 ? V(cx + 0.55, 1.62, 0.3) : V(cx - 0.4, 1.0, 0.3), wL: look > 0.1 ? 1 : 0.8,
    ...moodAt(t, [[0, 'angry'], [31.0, 'sly']]) }, t, 5); captain.root.position.y = 0.35;
  captain.head.getWorldPosition(Hd.capt);
  spyglass.visible = look > 0.1; if (spyglass.visible) { captain.hand(1, tmp); spyglass.position.copy(tmp).add(tmp2.set(0.18, 0.02, 0.0)); spyglass.rotation.z = 0.25; }
  sailors.forEach((s, i) => { const x = BY + 0.3 + i * 1.1; Pz(s, { x, y: 0.35, z: 0.5 - 0.2 * i, face: -0.5 + 0.3 * i, squash: breathe(t, i), look: V(x - 0.5, 1.5, 2.8), y2: 0,
    handR: V(x - 0.35, 1.2 + 0.1 * Math.sin(t * 6 + i), 0.4), wR: 1, handL: V(x + 0.3, 1.1 + 0.1 * Math.sin(t * 6 + i + 1), 0.4), wL: 1, mood: i ? 'happy' : 'sly' }, t, 6 + i); s.root.position.y = 0.35; });
}
function poseFort(t) {
  const on = t >= c[7] && t < c[9];
  soldiers.forEach((s, i) => {
    if (on) {
      const x = FT - 0.55 + i * 0.7, cover = win(t, bombT + 0.1, rindeT - 0.1, 0.25), give = prog(t, rindeT, rindeT + 0.3), lift = i === 1;
      Pz(s, { x, z: -1.0, face: 0.2 - 0.2 * i, squash: breathe(t, i) * settle(t, bombT + 0.3 + 0.1 * i, 0.1), y: hop(t, bombT + 0.35 + 0.1 * i, 0.14), look: V(x + 0.4, 1.4, 3),
        handL: cover > 0.1 && give < 0.5 ? V(x - 0.28, 1.78, 0.1) : give > 0.5 ? V(x - 0.3, 1.85, 0.1) : V(x - 0.4, 1.2, 0.2), wL: 1,
        handR: cover > 0.1 && give < 0.5 ? V(x + 0.28, 1.78, 0.1) : lift && give > 0.1 ? V(x + 0.3, 1.45, 0.1) : give > 0.5 ? V(x + 0.3, 1.85, 0.1) : V(x + 0.4, 1.2, 0.2), wR: 1,
        ...moodAt(t, [[0, 'neutral'], [bombT + 0.2, 'surprised'], [rindeT + 0.2, 'worried']]) }, t, 8 + i);
    } else if (t >= c[9] && t < enterT - 0.7 - 0.01) {            // Veracruz: corren detrás del general
      const g = go(t, c[9], c[9] + 2.0, VZ - 4.4 - i * 0.8, VZ - 1.4 - i * 0.7, 0.7), stop = t > c[9] + 2.05;
      Pz(s, stop ? { x: VZ - 1.4 - i * 0.7, z: -0.7 - 0.1 * i, face: 0.5, squash: breathe(t, i), look: V(VZ, 1.4, 3), y: hop(t, balaT + 0.4, 0.14), handR: V(VZ - 1.1 - i * 0.7, 1.8, 0.2), wR: 1, handL: V(VZ - 1.7 - i * 0.7, 1.1, 0.3), wL: 1, ...moodAt(t, [[0, 'angry'], [balaT + 0.3, 'surprised']]) } : { ...g, z: -0.7 - 0.1 * i, mood: 'angry' }, t, 8 + i);
    } else if (t >= T_FUN && t < c[11]) {                         // entierro: saludan
      const x = FN + [-1.1, -0.45, 1.2][i], z = [0.0, -0.9, -0.4][i];
      Pz(s, { x, z, face: [0.45, 0.3, -0.45][i], squash: breathe(t, i), look: V(FN, 1.0, 3), handR: V(x + 0.12 * (i === 2 ? -1 : 1), 1.7, 0.2), wR: 1, handL: V(x - 0.34, 0.95, 0.25), wL: 1, mood: 'worried', tilt: 0.04 }, t, 8 + i);
    } else s.root.visible = false;
  });
  fort.fl.rotation.y = 0.2 * Math.sin(t * 3); fort.fl.scale.x = 1 + 0.06 * Math.sin(t * 5);
  wflag.visible = t >= rindeT + 0.05 && t < c[9];
  if (wflag.visible) { soldiers[1].hand(1, tmp); wflag.position.copy(tmp).add(tmp2.set(0, -0.1, 0)); wflag.rotation.z = 0.08 * Math.sin(t * 8); wflag.scale.y = 0.9 + 0.1 * Math.sin(t * 8); }
  fort.cs.forEach((cn, i) => { const f = fireTimes.length ? win(t, 0, 0, 0.1) : 0; cn.position.x = (i ? 0.5 : -2.6) + 0; });
}
function poseSanta(t) {
  const on = t >= c[9] && t < T_FUN;
  santa.root.visible = false; crutch.visible = false; sword.visible = false;
  ball.visible = false;
  if (!on) { if (t >= T_FUN && t < c[11]) poseSantaFuneral(t); return; }
  const hit = balaT + 0.35, stopT = c[9] + 2.0;
  let p;
  if (t < hit) {
    const run = go(t, c[9], stopT, VZ - 3.6, VZ - 0.2, 0.75);
    p = t < stopT + 0.05 ? { ...run, mood: 'angry', handR: V(run.x + 0.4, 1.75, 0.3), wR: 1 } : { x: VZ - 0.2, face: 0.0, squash: breathe(t) * settle(t, stopT, 0.1), look: V(VZ, 1.5, 9), handR: V(VZ + 0.3, 1.95 + 0.08 * Math.sin(t * 10), 0.3), wR: 1, handL: V(VZ - 0.5, 1.1, 0.3), wL: 1, y: hop(t, stopT + 0.1, 0.1), ...moodAt(t, [[0, 'angry'], [balaT - 0.4, 'surprised']]) };
    sword.visible = true; santa.hand(1, tmp); sword.position.copy(tmp).add(tmp2.set(0, 0.0, 0)); sword.rotation.z = t < stopT + 0.05 ? -0.5 : -0.2;
  } else if (t < c[10]) {                                          // le pasa la bala cerca: salta, se agarra la pierna
    const k2 = prog(t, hit, hit + 0.3), sit = win(t, hit + 0.1, c[10] + 0.3, 0.2);
    p = { x: VZ - 0.2 + 0.25 * k2, face: 0.3, squash: settle(t, hit, 0.18), y: hop(t, hit, 0.3, 0.5), crouch: 0.7 * sit, lean: 0.35 * sit, look: V(VZ - 0.2, 1.2, 3), tilt: 0.15 * Math.sin(t * 14) * win(t, hit, hit + 0.8, 0.1),
      handR: V(VZ + 0.1, 0.6, 0.35), wR: 1, handL: V(VZ - 0.4, 0.62, 0.3), wL: 1, ...moodAt(t, [[0, 'surprised'], [hit + 0.5, 'worried']]) };
  } else {                                                         // con la muleta, mirando su pierna en manos del médico
    const x = VZ - 0.45;
    p = { x, face: 0.5, squash: breathe(t, 4) * settle(t, c[10], 0.1), look: V(VZ + 0.8, 1.2, 2.8), handR: V(x - 0.34, 1.12, 0.25), wR: 1, handL: V(x + 0.34, 1.05, 0.25), wL: 1, tilt: -0.1, ...moodAt(t, [[c[10], 'surprised'], [ampT + 0.3, 'worried']]) };
    crutch.visible = true; crutch.position.set(x - 0.37, 0, 0.2);
  }
  Pz(santa, p, t, 9); santa.head.getWorldPosition(Hd.sa);
  // la bala de cañón: pasa volando y rebota en la arena a su lado
  const bu = (t - (balaT - 0.5)) / 0.85;
  if (bu > 0 && bu < 1) { ball.visible = true; ball.position.set(lerp(VZ + 5.5, VZ + 0.6, bu), lerp(2.3, 0.12, bu) + 0.0, lerp(-6, 0.9, bu)); ball.scale.setScalar(1 + 0.8 * bu); }
  dustA(t, balaT + 0.35, VZ + 0.6, 0.9, 1, 0.1);
}
function poseSantaFuneral(t) {
  const x = FN + 0.62, cry = prog(t, T_FUN + 0.4, T_FUN + 0.9);
  crutch.visible = true; crutch.position.set(x + 0.37, 0, 0.4);
  Pz(santa, { x, z: 0.4, face: -0.2, squash: breathe(t, 4), look: V(FN, 1.2, 3), handR: V(x + 0.34, 1.12, 0.25), wR: 1, handL: V(x - 0.22, 1.05, 0.38), wL: 1, tilt: 0.1 * cry, ...moodAt(t, [[0, 'worried'], [honT, 'worried']]) }, t, 9);
  santa.head.getWorldPosition(Hd.sa);
}
function poseDoctor(t) {
  doctor.root.visible = false;
  if (!(t >= ampT - 0.9 && t < T_FUN)) { return; }
  const x = VZ + 0.7, show = back(lin(t, ampT - 0.2, ampT + 0.35));
  Pz(doctor, { x, z: 0.1, face: -0.55, squash: breathe(t, 5) * settle(t, ampT - 0.7, 0.08), y: hop(t, ampT + 0.2, 0.14), look: V(x - 0.8, 1.5, 3), handR: V(x - 0.6, 1.0 + 0.3 * show, 0.4), wR: 1, handL: V(x + 0.3, 1.0, 0.3), wL: 0.8, ...moodAt(t, [[0, 'neutral'], [ampT + 0.2, 'happy']]) }, t, 10);
  leg.visible = true; doctor.hand(1, tmp); leg.position.copy(tmp).add(tmp2.set(0, -0.62, 0.05)); leg.rotation.set(0, 0.5, 0.15 * Math.sin(t * 6)); leg.scale.setScalar(1.2);
}
function poseLegFuneral(t) {
  if (t >= T_FUN && t < c[11]) { leg.visible = true; leg.position.set(FN + 0.3, 0.58, 0.42); leg.rotation.set(0, 0, PI / 2 + 0.05); leg.scale.setScalar(0.85); }
  else if (!(t >= ampT - 0.9 && t < T_FUN)) leg.visible = false;
}
function poseTreaty(t) {
  if (!(t >= c[11] && t < c[12])) { hide(brit); trBag.visible = false; treaty.visible = t >= c[11] && t < c[12]; return; }
  const spread = win(t, mediaT - 0.2, mediaT + 1.5, 0.25), shake = win(t, aceptaT, c[12] - 0.2, 0.3), bx = TR;
  Pz(brit, { x: bx, z: -0.7, face: 0.0, squash: breathe(t, 6), y: hop(t, britT, 0.12) + hop(t, aceptaT + 0.3, 0.1), look: V(bx, 1.45, 9),
    handR: spread > 0.1 ? V(bx + 0.8, 1.25, 0.4) : V(bx + 0.5, 1.1, 0.3), wR: 1, handL: spread > 0.1 ? V(bx - 0.8, 1.25, 0.4) : V(bx - 0.5, 1.1, 0.3), wL: 1,
    ...moodAt(t, [[0, 'neutral'], [britT, 'happy']]) }, t, 11); brit.head.getWorldPosition(Hd.brit);
  // el francés (el ministro) del otro lado, contento al cobrar
  const mx = TR - 0.9, pay = prog(t, pagarT + 0.2, pagarT + 0.8);
  minister.head.getWorldPosition(Hd.min);
  Pz(minister, { x: mx, z: -0.55, face: 0.5, squash: breathe(t, 1), y: hop(t, pagarT + 0.8, 0.14), look: V(TR + 0.4, 1.4, 3), handR: V(mx + 0.5 + 0.8 * (1 - pay), 0.95, 0.45), wR: 1, handL: V(mx + 0.3, 1.0, 0.1), wL: 0.5, ...moodAt(t, [[c[11], 'neutral'], [pagarT + 0.6, 'happy']]) }, t, 4);
  trBag.visible = t >= pagarT - 0.3; trBag.position.set(lerp(TR + 0.8, TR - 0.8, pay), 0.86, 0.4); trBag.scale.setScalar(1.4);
  treaty.visible = true;
}

// =====================================================================================
// Cámara
// =====================================================================================
k.shots([
  // 0-5.9 PASTELERÍA: el pastelero furioso, el desastre y los barcos que llegan
  { t: 0, pos: [0.1, 1.45, 5.6], look: [0.1, 1.5, 0] },
  { t: 1.5, pos: [0.1, 1.6, 3.1], look: [0.1, 1.55, 0] },
  { t: 2.5, pos: [-2.2, 2.0, 3.2], look: [-2.2, 1.9, -2] },
  { t: 3.45, pos: [0.3, 0.7, 5.0], look: [0.5, 2.3, -5] },
  { t: 4.5, pos: [0.3, 1.5, 4.2], look: [0.3, 1.8, 0] },
  { t: 5.3, pos: [1.0, 2.2, 2.5], look: [1.0, 2.4, -6] },
  // 5.9-9.2 frase 1: un pastel en alto, el bloqueo, las manos a la cabeza
  { t: c[1], pos: [0.1, 1.5, 3.6], look: [0.1, 1.5, 0] },
  { t: 7.1, pos: [0.2, 1.9, 5.4], look: [0.2, 2.2, -6] },
  { t: 8.3, pos: [0.1, 1.55, 3.9], look: [0.1, 1.55, 0] },
  // 9.2-13.4 el saqueo
  { t: c[2], pos: [0, 1.4, 5.8], look: [0, 1.3, 0] },
  { t: 10.3, pos: [-0.6, 1.5, 3.1], look: [-0.6, 1.4, 0] },
  { t: 11.35, pos: [0.0, 1.5, 4.9], look: [0.0, 1.5, 0] },
  { t: 12.4, pos: [0.3, 0.6, 3.8], look: [0.3, 1.7, 0] },
  // 13.4-17 sin pagar
  { t: c[3], pos: [0.5, 1.45, 5.5], look: [0.5, 1.4, 0] },
  { t: 14.6, pos: [1.2, 1.6, 2.9], look: [1.2, 1.5, 0] },
  { t: 15.7, pos: [-0.4, 1.6, 2.9], look: [-0.4, 1.5, 0] },
  { t: 16.4, pos: [0.4, 1.4, 4.6], look: [0.4, 1.4, 0] },
  // 17-29 DESPACHO
  { t: c[4], pos: [OF - 0.2, 1.55, 5.0], look: [OF - 0.2, 1.4, 0], cut: true },
  { t: 18.2, pos: [OF + 0.35, 1.65, 3.1], look: [OF + 0.35, 1.45, 0] },
  { t: 19.2, pos: [OF + 0.1, 1.05, 3.1], look: [OF + 0.1, 0.9, 0.3] },
  { t: seisT - 0.1, pos: [OF + 0.35, 1.5, 3.3], look: [OF + 0.35, 1.4, 0] },
  { t: c[5], pos: [OF - 0.2, 1.55, 5.2], look: [OF - 0.2, 1.4, 0] },
  { t: 22.5, pos: [OF - 0.6, 1.1, 2.7], look: [OF - 0.6, 0.9, 0.4] },
  { t: 23.9, pos: [OF + 0.35, 1.65, 3.0], look: [OF + 0.35, 1.5, 0] },
  { t: 25.0, pos: [OF - 0.4, 1.2, 3.3], look: [OF - 0.4, 0.95, 0.3] },
  { t: 26.4, pos: [OF + 1.0, 1.3, 4.2], look: [OF + 1.0, 1.0, 0] },
  { t: 27.7, pos: [OF - 0.1, 1.55, 5.2], look: [OF - 0.1, 1.45, 0] },
  // 29-33 BAHÍA
  { t: c[6], pos: [BY - 0.1, 1.6, 6.0], look: [BY - 0.1, 1.8, 0], cut: true },
  { t: 30.1, pos: [BY - 2.0, 0.55, 4.5], look: [BY - 2.0, 1.6, -4] },
  { t: 31.1, pos: [BY - 0.9, 1.6, 3.4], look: [BY - 0.9, 1.5, 0] },
  { t: 32.1, pos: [BY + 1.5, 2.1, 7.2], look: [BY + 1.5, 1.9, -6] },
  // 33-39 FORTALEZA
  { t: c[7], pos: [FT + 0.6, 1.9, 7.0], look: [FT + 0.6, 1.9, 0], cut: true },
  { t: 34.3, pos: [FT - 1.0, 1.9, 3.6], look: [FT - 1.0, 1.8, -7] },
  { t: 35.3, pos: [FT + 0.15, 1.5, 4.8], look: [FT + 0.15, 1.3, -1] },
  { t: 36.2, pos: [FT + 0.15, 1.45, 4.6], look: [FT + 0.15, 1.35, -1] },
  { t: rindeT - 0.1, pos: [FT + 0.3, 1.7, 5.2], look: [FT + 0.3, 1.6, -1] },
  { t: 38.3, pos: [FT + 0.15, 1.5, 4.6], look: [FT + 0.15, 1.4, -1] },
  // 39-45 VERACRUZ
  { t: c[9], pos: [VZ - 1.8, 1.5, 8.4], look: [VZ - 1.8, 1.5, 0], cut: true },
  { t: 40.55, pos: [VZ - 1.0, 1.2, 3.6], look: [VZ - 1.0, 1.5, 0] },
  { t: 41.5, pos: [VZ + 0.3, 1.4, 5.0], look: [VZ + 0.3, 1.2, 0] },
  { t: 42.4, pos: [VZ + 0.3, 1.0, 3.0], look: [VZ + 0.3, 0.9, 0.3] },
  { t: c[10], pos: [VZ + 0.3, 1.5, 4.8], look: [VZ + 0.3, 1.4, 0] },
  { t: 44.4, pos: [VZ + 0.2, 1.4, 4.0], look: [VZ + 0.2, 1.4, 0] },
  // 45-47.5 ENTIERRO
  { t: T_FUN, pos: [FN + 0.05, 1.5, 7.4], look: [FN + 0.05, 1.3, 0], cut: true },
  { t: 46.0, pos: [FN, 1.0, 3.0], look: [FN, 0.7, 0.4] },
  { t: 46.9, pos: [FN + 0.62, 1.6, 3.2], look: [FN + 0.62, 1.5, 0.4] },
  // 47.5-51.8 TRATADO
  { t: c[11], pos: [TR, 1.5, 6.3], look: [TR, 1.4, 0], cut: true },
  { t: 48.7, pos: [TR, 1.7, 3.2], look: [TR, 1.55, 0] },
  { t: 49.6, pos: [TR, 1.2, 3.4], look: [TR, 1.0, 0.3] },
  { t: 50.5, pos: [TR - 0.3, 1.45, 3.6], look: [TR - 0.3, 1.3, 0] },
  // 51.8-54.7 de vuelta en la pastelería
  { t: c[12], pos: [0.1, 1.45, 5.6], look: [0.1, 1.5, 0], cut: true },
  { t: 53.2, pos: [0.1, 1.55, 3.4], look: [0.1, 1.5, 0] },
]);

// ---------- carteles ----------
{ const t0 = tag({ text: '¡60.000 pesos!', big: true, off: [540, 250], from: -0.6, to: 3.3 }); Object.assign(t0.el.style, { background: '#1e1428', padding: '8px 30px 10px', borderRadius: '16px' }); }
tag({ text: '¡Flota de guerra!', big: true, off: BIG, from: flotaT - 0.3, to: c[1] });
tag({ text: '¡Bloqueo!', big: true, off: BIG, from: bloqT - 0.7, to: c[2] });
tag({ text: '¡Saqueo!', big: true, off: BIG, from: sacqT - 0.2, to: c[3] - 1.3 });
tag({ text: 'Tacubaya, México', at: () => Hd.chef, off: [0, -330], from: tacuT - 0.2, to: c[3] });
tag({ text: 'Sin pagar', big: true, off: BIG, from: autT, to: c[4] });
tag({ text: 'Rey de Francia', at: () => Hd.king, off: [-20, -330], from: reyT - 0.1, to: seisT - 0.3 });
tag({ text: '600.000 pesos', big: true, off: BIG, from: seisT - 0.2, to: c[5] });
tag({ text: '¡Solo la excusa!', big: true, off: BIG, from: excT - 0.3, to: deudT - 0.4 });
tag({ text: 'Otras causas', big: true, off: BIG, from: deudT - 0.3, to: c[6] });
tag({ text: 'Bloqueo naval, 1838', big: true, off: BIG, from: bloq2T - 0.2, to: c[7] });
tag({ text: '¡Bombardeo!', big: true, off: BIG, from: bombT - 0.2, to: uluaT + 0.1 });
tag({ text: 'San Juan de Ulúa', at: () => tmp3.set(FT + 1.7, 2.6, -2.0), off: [-60, -200], from: uluaT + 0.1, to: c[8] });
tag({ text: '¡Se rinde!', big: true, off: BIG, from: rindeT - 0.2, to: c[9] });
tag({ text: 'Santa Anna', at: () => Hd.sa, off: [-30, -320], from: santaT + 0.1, to: balaT - 0.5 });
tag({ text: '¡Cañonazo!', big: true, off: BIG, from: balaT - 0.4, to: c[10] });
tag({ text: '¡Adiós, pierna!', big: true, off: BIG, from: ampT - 0.1, to: T_FUN });
tag({ text: 'Honores militares', big: true, off: BIG, from: enterT - 0.1, to: c[11] });
tag({ text: 'Gran Bretaña media', big: true, off: BIG, from: britT - 0.1, to: aceptaT - 0.2 });
tag({ text: 'México paga', big: true, off: BIG, from: aceptaT, to: c[12] });
tag({ text: '¿Por unos pasteles?', big: true, off: BIG, from: revT - 0.2, to: END + 1 });

// ---------- sonidos ----------
sfx(0, 'boom', 0.5); sfx(sesT, 'tap', 0.5); sfx(flotaT, 'whoosh', 0.7);
[0, 1, 2, 3, 4, 5, 6, 7].forEach(i => sfx(flyers[i].userData.t0 + 0.7, 'thud', 0.3));
sfx(exigeT, 'thud', 0.6); sfx(seisT, 'thud', 0.6);
sfx(yT, 'riser_to', 1); sfx(yT, 'boom', 0.55);
fireTimes.forEach((ft, i) => { sfx(ft, 'boom', 0.45); sfx(ft + 0.7, 'thud', 0.4); });
sfx(balaT + 0.35, 'thud', 0.7); sfx(rindeT, 'pop', 0.7); sfx(honT, 'tap', 0.6); sfx(pagarT + 0.3, 'tap', 0.7);

// ---------- cuadro ----------
k.follow(t => t < c[4] ? Hd.chef : t < c[6] ? Hd.king : t < c[9] ? tmp3.set(t < c[7] ? BY : FT, 1.6, 0) : t < T_FUN ? Hd.sa : t < c[11] ? Hd.sa : Hd.brit);
k.run(t => {
  [bang, bang2, qm, ...coinG].forEach(m => { m.visible = false; }); tears.forEach(m => { m.visible = false; });
  poseChef(t); poseOfficial(t); poseRioters(t); poseKing(t); poseBay(t); poseSanta(t); poseDoctor(t); poseFort(t); poseLegFuneral(t); poseTreaty(t);
  if (t >= c[3] && t < c[4]) { poseChef(t); poseOfficial(t); }
  placeShips(t); fire(t);
  seaTex.offset.y = -t * 0.03; seaTex.offset.x = t * 0.02;
  const toqueOn = chef.root.visible; toque.visible = toqueOn; crown.visible = king.root.visible;
  // pasteles voladores
  flyers.forEach((m, i) => { const d = m.userData, u = (t - d.t0) / 0.8; m.visible = u > 0 && t < c[4] || (t >= c[12] && u > 0);
    if (!m.visible) return; const uu = Math.min(u, 1); m.position.set(lerp(d.sx, d.ex, uu), lerp(d.sy, 0.0, uu * uu) + 1.4 * 4 * uu * (1 - uu) * (uu < 1 ? 1 : 0), lerp(-0.2, d.ez, uu)); m.rotation.set(uu * 5 * (uu < 1 ? 1 : 0), uu * 3, 0.4 * i); m.scale.setScalar(0.9); });
  shelfCakes.forEach((m, i) => { m.visible = !(i > 2 && t >= 2.4 && t < c[4]) || t > 3.3; m.position.y = i > 2 && t >= 2.5 && t < 3.3 ? [1.66, 1.66, 1.66, 2.36, 2.36][i] - 1.2 * lin(t, 2.5 + 0.2 * (i - 3), 3.3) ** 2 : [1.66, 1.66, 1.66, 2.36, 2.36][i]; });
  shelfCakes[3].visible = !(t >= 3.3 && t < c[4]); shelfCakes[4].visible = !(t >= 3.3 && t < c[4]);
  // signos al costado de las cabezas
  if (t < c[1]) glyphAt(bang2, Hd.chef, 0.62, 0.35, popIn(t, 0.3, 1.2) + popIn(t, flotaT, flotaT + 1.2), 0.1 * Math.sin(t * 7));
  if (t >= c[3] && t < c[4]) glyphAt(qm, Hd.official, -0.62, 0.3, popIn(t, autT, c[4] - 0.3), 0.1 * Math.sin(t * 6));
  if (t >= c[4] && t < c[6]) glyphAt(bang, Hd.king, 0.62, 0.3, popIn(t, seisT, seisT + 1.2), 0.1 * Math.sin(t * 9));
  if (t >= c[6] && t < c[7]) glyphAt(bang, Hd.capt, 0.62, 0.3, popIn(t, bloq2T, bloq2T + 1.0), 0);
  if (t >= c[9] && t < c[10]) glyphAt(bang2, Hd.sa, 0.62, 0.3, popIn(t, balaT + 0.3, c[10] - 0.2), 0.1 * Math.sin(t * 9));
  if (t >= c[11] && t < c[12]) glyphAt(coinG[0], Hd.min, -0.6, 0.35, popIn(t, pagarT + 0.5, c[12] - 0.1), 0.1 * Math.sin(t * 7));
  if (t >= T_FUN && t < c[11]) tears.forEach((m, i) => { const u = (t * 1.7 + i / 3) % 1, s = i % 2 ? 1 : -1; m.visible = true; m.position.set(Hd.sa.x + s * (0.22 + 0.1 * u), Hd.sa.y - 0.05 - 0.4 * u * u, 0.3); m.scale.set(1 - 0.5 * u, 1.4 * (1 - 0.5 * u), 1 - 0.5 * u); });
  // sol: bandera del despacho y del barco ondean
  fr.rotation.y = 0.15 * Math.sin(t * 3); mainFlag.rotation.y = 0.2 * Math.sin(t * 3.4);
  if (t >= c[7]) deckCannon.visible = t < c[7] ? true : t < c[9] ? false : false; else deckCannon.visible = true;
  vzCannon.visible = t >= c[9]; palms.forEach((p, i) => { p.rotation.z = 0.02 * Math.sin(t * 1.6 + i); });
  heldCake.visible = heldCake.visible && !(t >= c[3]);
  if (t >= T_FUN && t < c[11]) bugleSmoke(t, T_FUN + 0.3, FN - 2.0, -0.2, 1, 1.2);
});
