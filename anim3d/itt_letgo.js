// inthistown — itt_letgo v2 (13-dic, CORTO, parte 19, carril prioritario / microtendencia; guion APROBADO por el usuario):
// "En este pueblo todas las casas son Let Go… menos la mía." (ES y EN). Replica el gancho de la tendencia "¿en qué casa vivirías?":
// la frase y el montaje de cuartos estéticos con LA CANCIÓN ORIGINAL ("…and now you want to let go" + "tuuu"), que se corta en seco en
// "…menos la mía" (Lola y su carpa). Lola hace su carpa "Let Go" (gotera = ventanal con lluvia, balde con agujeros = ducha cascada, charco
// con Tito = piscina; cada revelación corta la canción en seco, de más larga a más corta). El secreto: la canción no se apaga nunca; el
// pueblo no duerme y termina durmiendo en la carpa de Lola (trío: la agranda en tres tirones). Cierre: cuadrícula 1-2-3-4 (4 = la carpa).
// Audio (scratchpad itt_letgo_wk/letgo_audio.py): episodes/<ep>/letgo.json = tramos de la canción original (pista aparte out/<ep>/cancion.wav).
import * as THREE from 'three';
import { setup } from '/lib/scene.js';
import { makeBlocky, LOOKS, ANIM, EASE, rbox, toy } from '/lib/blocky.js';
import { barrioLetGo, interiorLetGo, interiorCarpa, carpaNaranja, pantallaLluvia, prepararRender, cartel, CIELO } from '/lib/pueblo.js';
import { gradientTex, canvasTex } from '/lib/kit.js';
import { crearEpisodio, PI, clamp, lerp, sm, lin, bell, globo, sobre, globoPop, enPantalla, paloma, posar, notaMusical,
  golpesHuss, inicioTrioHuss, saltitoHuss } from '/lib/itt.js';

const EP = location.pathname.split('/').pop().replace('.html', '');
const lang = EP.endsWith('_en') ? 'en' : 'es';
const ES = lang === 'es';
const TX = { es: { pan: 'PANADERÍA', cerr: 'CERRADO', video: '10 HORAS DE LLUVIA', off: 'SIN SEÑAL', noLG: '¡ESO NO ES LET GO!', dormir: '¿PODEMOS DORMIR AQUÍ?' },
             en: { pan: 'BAKERY', cerr: 'CLOSED', video: '10 HOURS OF RAIN', off: 'NO SIGNAL', noLG: 'THAT\'S NOT LET GO!', dormir: 'CAN WE SLEEP HERE?' } }[lang];

const k = await setup(EP, { fov: 38 });
const { scene, camera, renderer, sfx } = k;
prepararRender(renderer);
const E = crearEpisodio(k), F = E.F; E.alejar = 1;
const DUR = k.timing.duration;
const HUSS = await fetch(`/episodes/${EP}/huss.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const LG = await fetch(`/episodes/${EP}/letgo.json`).then(r => r.ok ? r.json() : null).catch(() => null)
  || { cancion: { f1: [2.1, 5.9], f7: [F[6].end - 1.7, F[6].end - 0.1], f8: [F[7].end - 1.0, F[7].end - 0.1], f9: [F[8].end - 0.6, F[8].end - 0.05], f13: [F[12].end - 1.3, F[12].end - 0.05], f20: [F[19].end - 1.9, F[19].end - 0.05] } };
const C = LG.cancion;
const trioT0 = i => HUSS && HUSS[i] ? inicioTrioHuss(HUSS[i]) : F[i].start + 0.1;
const GH = i => golpesHuss(trioT0(i));
const sin = Math.sin, cos = Math.cos;
const G = () => new THREE.Group();
const put = (c, x, z, yaw = 0, y = 0) => { c.root.position.set(x, y, z); c.root.rotation.set(0, yaw, 0); };
const hs = (i, q) => { const s = sin(i * 127.1 + q * 311.7) * 43758.5453; return s - Math.floor(s); };
const _a = new THREE.Vector3(), _q = new THREE.Quaternion();
const W = (i, es, en) => E.palabra(i, ...(ES ? [es] : [en]).flat()) - 0.05;
const nrm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const mitad = (i, q = 0.5) => F[i].start + q * (F[i].end - F[i].start);
const WE = (i, es, en, n = 0) => { const ws = E.palabras(i).filter(w => nrm(w.text) === (ES ? es : en)); const w = n < 0 ? ws[ws.length + n] : ws[n]; return (w ? w.start : mitad(i)) - 0.05; };
const cm = (pos, look, fov = 40, kk = 0.07) => [{ pos, look, fov }, { pos: pos.map((v, j) => v + (look[j] - v) * kk), look: look.map((v, j) => v + (j === 1 ? 0.004 : 0)), fov }];
function cara(p, { d = 1.7, lado = 0.25, alto = 1.06, fov = 40, acerca = 0.16, yaw = 0, sube = 0, y0 = 0 } = {}) {
  d = Math.max(d, 1.0); const hh = d * Math.tan(fov * PI / 360), mira = 1.1 - 0.45 * hh + sube + y0;
  const P = (dd, ll) => [p.x + sin(yaw) * dd + cos(yaw) * ll, alto + y0, p.z + cos(yaw) * dd - sin(yaw) * ll];
  return [{ pos: P(d, lado), look: [p.x, mira, p.z], fov }, { pos: P(d - acerca, lado * 0.85), look: [p.x, mira + 0.004, p.z], fov }];
}
const tanF = f => Math.tan(f * PI / 360), fovDe = (f0, kz) => 360 / PI * Math.atan(tanF(f0) / kz);

// ------------------------------------------------ pantalla (la lluvia de los ventanales) ------------------------------------------------
const PANT = pantallaLluvia({ textos: { video: TX.video, off: TX.off } });
const conPantalla = s => { const u0 = s.update; s.update = t => { u0(t); PANT.update(t); }; return s; };

// ------------------------------------------------ escenarios ------------------------------------------------
const B = conPantalla(E.set(barrioLetGo(scene, { pantalla: PANT.mat, cartel: TX.pan, cerrado: TX.cerr })));
const I = conPantalla(E.set(interiorLetGo(scene, { pantalla: PANT.mat })));
const K = E.set(interiorCarpa(scene));
const IA = I.anchors, KA = K.anchors;
// pared de adelante del interior (detrás del sillón): listones, estantes, cuadro, puerta
{ const g = I.group, Z1 = 6.5, X0 = -6.2, X1 = 6.6, HC = 3.7;
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, HC), toy(0x34363e)); pared.position.set((X0 + X1) / 2, HC / 2, Z1 - 0.02); pared.rotation.y = PI; g.add(pared);
  for (let i = 0; i < 30; i++) g.add(rbox(0.07, HC - 0.3, 0.06, i % 3 === 1 ? 0xa86f3c : 0xc28a52, { x: X0 + 0.3 + i * 0.22, y: HC / 2, z: Z1 - 0.06, shadow: false }));
  for (const y of [1.3, 2.0]) { g.add(rbox(2.6, 0.06, 0.32, 0xc28a52, { x: 2.6, y, z: Z1 - 0.2 }));
    for (let j = 0; j < 6; j++) g.add(rbox(0.12 + 0.1 * hs(j, y), 0.22 + 0.1 * hs(j, y + 1), 0.22, [0xe0605a, 0xeeece6, 0x8fa39c, 0x26282e, 0xffd23a, 0x6a4c93][j], { x: 1.5 + j * 0.42, y: y + 0.15, z: Z1 - 0.22, r: 0.02 })); }
  g.add(rbox(1.0, 2.2, 0.1, 0x3a2a1e, { x: -4.6, y: 1.1, z: Z1 - 0.06 })); }
// DORMITORIO Let Go (dentro del grupo del interior, a un costado: no se ve desde la sala): cama frente a un ventanal con la ciudad de noche,
// lámpara cálida, plantas y el ROPERO (la alcaldesa se mudó ahí)
const DX = 22;
const ciudadTex = canvasTex(512, (c, s) => { const gr = c.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, '#0b1030'); gr.addColorStop(0.7, '#27306b'); gr.addColorStop(1, '#4a3f7a'); c.fillStyle = gr; c.fillRect(0, 0, s, s);
  c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(s * 0.78, s * 0.2, 26, 0, 7); c.fill(); const q = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(7);
  for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(q() * s, q() * s * 0.5, 2, 2); }
  for (let i = 0; i < 18; i++) { const w = 18 + q() * 30, h = s * (0.2 + q() * 0.45), x = i * s / 17 - 10; c.fillStyle = i % 2 ? '#141a3e' : '#1b2250'; c.fillRect(x, s - h, w, h);
    for (let y = s - h + 8; y < s - 6; y += 12) for (let xx = x + 4; xx < x + w - 4; xx += 9) if (q() < 0.45) { c.fillStyle = q() < 0.7 ? '#ffd76a' : '#9fd8ff'; c.fillRect(xx, y, 4, 6); } } }, 1);
const DORM = G(); I.group.add(DORM);
{ const g = DORM, Z0 = -3.0, HC = 3.0;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(7, 8), toy(0x9a6a42)); fl.rotation.x = -PI / 2; fl.position.set(DX, 0, 0.5); fl.receiveShadow = true; g.add(fl);
  for (const [w, x, z, ry] of [[8, DX - 3.5, 0.5, PI / 2], [8, DX + 3.5, 0.5, -PI / 2], [7, DX, 4.5, PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, HC), toy(0x2b2d33)); m.position.set(x, HC / 2, z); m.rotation.y = ry; g.add(m); }
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(7, 8), toy(0x5a3a22)); cl.rotation.x = PI / 2; cl.position.set(DX, HC, 0.5); g.add(cl);
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(7, HC), toy(0x1e1f24)); bk.position.set(DX, HC / 2, Z0 - 0.02); g.add(bk);
  const vt = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.5), new THREE.MeshBasicMaterial({ map: ciudadTex })); vt.position.set(DX, 1.4, Z0); g.add(vt);
  for (let i = 0; i <= 3; i++) g.add(rbox(0.06, 2.5, 0.08, 0x15161a, { x: DX - 2.6 + i * 5.2 / 3, y: 1.4, z: Z0 + 0.03, shadow: false }));
  g.add(rbox(5.3, 0.08, 0.1, 0x15161a, { x: DX, y: 0.15, z: Z0 + 0.03 })); g.add(rbox(5.3, 0.08, 0.1, 0x15161a, { x: DX, y: 2.65, z: Z0 + 0.03 }));
  // cama: cabecera hacia +z (z = 1.7), pies hacia el ventanal
  const cama = G(); cama.position.set(DX, 0, 0.6); g.add(cama);
  cama.add(rbox(2.0, 0.34, 2.3, 0x3a2a1e, { y: 0.17 })); cama.add(rbox(1.92, 0.22, 2.2, 0xf4f1ea, { y: 0.45, r: 0.06 }));
  cama.add(rbox(1.96, 0.12, 1.5, 0xe9e2d6, { y: 0.6, z: -0.32, r: 0.05 })); cama.add(rbox(2.1, 1.1, 0.14, 0xc28a52, { y: 0.75, z: 1.15 }));
  for (const sx of [-1, 1]) cama.add(rbox(0.75, 0.18, 0.4, 0xffffff, { x: sx * 0.48, y: 0.64, z: 0.85, r: 0.07 }));
  cama.add(rbox(1.9, 0.06, 0.5, 0x8fa39c, { y: 0.67, z: -0.85, r: 0.02 }));
  for (const sx of [-1, 1]) { g.add(rbox(0.45, 0.45, 0.4, 0x26282e, { x: DX + sx * 1.35, y: 0.22, z: 1.55 })); const lp = rbox(0.24, 0.3, 0.24, toy(0xfff3df, { emissive: 0xffc980, emissiveIntensity: 1.2 }), { x: DX + sx * 1.35, y: 0.65, z: 1.55, shadow: false }); g.add(lp); }
  for (const [x, z] of [[DX - 3.0, -2.5], [DX + 3.0, -2.4]]) { g.add(rbox(0.5, 0.55, 0.5, 0x26282e, { x, y: 0.27, z })); for (let i = 0; i < 5; i++) g.add(rbox(0.4, 0.07, 0.28, [0x4fae4a, 0x3f9d4f, 0x5fbf52][i % 3], { x: x + 0.15 * cos(i * 2.4), y: 0.75 + 0.18 * i, z: z + 0.15 * sin(i * 2.4), ry: i, rz: 0.4 })); }
  // ROPERO (a la derecha, contra la pared): puerta izquierda cerrada, derecha abierta
  const rp = G(); rp.position.set(DX + 2.8, 0, 1.6); rp.rotation.y = -PI / 2; g.add(rp);
  rp.add(rbox(1.4, 2.2, 0.08, 0x8a5a33, { y: 1.1, z: -0.3 })); for (const sx of [-1, 1]) rp.add(rbox(0.08, 2.2, 0.66, 0x8a5a33, { x: sx * 0.7, y: 1.1 }));
  rp.add(rbox(1.48, 0.08, 0.7, 0x7a4a26, { y: 2.22 })); rp.add(rbox(1.4, 0.08, 0.66, 0x7a4a26, { y: 0.06 }));
  rp.add(rbox(0.7, 2.1, 0.06, 0xa86f3c, { x: -0.35, y: 1.12, z: 0.33 })); const pd = G(); pd.position.set(0.7, 0, 0.33); pd.visible = false; rp.add(pd); pd.add(rbox(0.7, 2.1, 0.06, 0xa86f3c, { x: -0.35, y: 1.12 }));
  rp.add(rbox(1.2, 0.03, 0.03, 0xcccccc, { y: 1.85, z: -0.05 }));
  [0xe63946, 0x3fa7d6, 0xffd23a].forEach((c, i) => rp.add(rbox(0.3, 0.7, 0.05, c, { x: -0.4 + i * 0.25, y: 1.45, z: -0.05 })));
  rp.add(rbox(0.6, 0.15, 0.35, 0xffffff, { x: 0.15, y: 0.55, z: 0.0, r: 0.06 }));                 // almohada adentro
}
const ROP = { x: DX + 2.8, z: 1.6 };
const notas = Array.from({ length: 5 }, (_, i) => { const n = notaMusical({ color: [0xffd23a, 0xff5a7a, 0x5fd0ff, 0xb96bff, 0x6fe36a][i], s: 1.2 }); scene.add(n); n.visible = false; return n; });
const notasEn = (p, t, rad = 0.6) => notas.forEach((n, i) => { const u = (t * 0.5 + i / 5) % 1; n.visible = true; n.position.set(p.x + rad * cos(i * 1.3 + t * 0.8), p.y + 0.2 + u * 0.9, p.z + rad * sin(i * 1.3 + t * 0.8)); n.quaternion.copy(camera.quaternion); n.scale.setScalar(0.6 + 0.4 * sin(PI * u)); });
// parlante en la sala (la canción que no se apaga)
const parlante = G(); { parlante.add(rbox(0.32, 0.55, 0.32, 0x1e1f24, { y: 0.28, r: 0.06 })); const aro = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 24), toy(0x6fe3ff, { emissive: 0x6fe3ff, emissiveIntensity: 1.6 })); aro.position.set(0, 0.36, 0.165); parlante.add(aro);
  parlante.add(new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), toy(0x2a2c33))).position.set(0, 0.36, 0.166); parlante.position.set(IA.ventanal.x - 2.4, 0, IA.ventanal.z + 0.9); }
E.prop(parlante, I.group);

// ------------------------------------------------ utilería del barrio ------------------------------------------------
const CP = { x: 0, z: -3.3 };
const carpa = carpaNaranja({ s: 0.85 }); carpa.group.position.set(CP.x, 0, CP.z); B.group.add(carpa.group);
const ESC_C = 0.85, escCarpa = s => carpa.group.scale.setScalar(s);
const estacaW = j => { const e = carpa.estacas[j]; carpa.group.updateMatrixWorld(true); return e.getWorldPosition(new THREE.Vector3()); };
// el cartel "LET GO" hecho a mano (aparece desde la frase 6) + lucecitas en la cumbrera
const letrero = G(); { const ct = cartel('LET GO', { w: 0.95, h: 0.3, fondo: 0x1e1f24, color: '#ffffff', borde: 0xc28a52 }); ct.position.set(0, 0.75, 0); ct.rotation.z = -0.07; letrero.add(ct);
  letrero.add(rbox(0.05, 0.75, 0.05, 0x8a5a33, { y: 0.37 })); letrero.position.set(CP.x + 1.05, 0, CP.z + 1.75); letrero.rotation.y = -0.3; }
const lucesC = []; { for (let i = 0; i < 14; i++) { const m = rbox(0.05, 0.07, 0.05, toy([0xffd23a, 0xff5a7a, 0x5fd0ff][i % 3], { emissive: [0xffd23a, 0xff5a7a, 0x5fd0ff][i % 3], emissiveIntensity: 1.8 }), { x: 0, y: 1.42, z: -1.05 + i * 0.16, shadow: false }); carpa.group.add(m); lucesC.push(m); } }
const conLetrero = on => { letrero.visible = on; lucesC.forEach(m => { m.visible = on; }); };
E.prop(letrero, B.group);
// balde con agujeros colgado de un palo (la "ducha cascada") y sus chorritos
const BAL = { x: CP.x + 1.9, z: CP.z + 1.3, y: 1.75 };
const balde = G(), chorros = [];
{ const palo = rbox(0.06, 2.1, 0.06, 0x8a5a33, { x: 0.55, y: 1.05 }); balde.add(palo); balde.add(rbox(0.7, 0.05, 0.05, 0x8a5a33, { x: 0.25, y: 2.05 }));
  const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 18, 1, true), toy(0x9aa3b5, { side: THREE.DoubleSide })); cu.position.set(0, BAL.y, 0); balde.add(cu);
  const fondo = new THREE.Mesh(new THREE.CircleGeometry(0.15, 18), toy(0x7f8592, { side: THREE.DoubleSide })); fondo.rotation.x = PI / 2; fondo.position.set(0, BAL.y - 0.15, 0); balde.add(fondo);
  balde.add(rbox(0.01, 0.32, 0.01, 0x5a5f6b, { x: 0.1, y: BAL.y + 0.3, rz: -0.6, shadow: false })); balde.add(rbox(0.01, 0.32, 0.01, 0x5a5f6b, { x: -0.1, y: BAL.y + 0.3, rz: 0.6, shadow: false }));
  for (let i = 0; i < 5; i++) { const a = i * 1.26, r0 = 0.08 * (i % 2 ? 1 : 0.4); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 1, 6), new THREE.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.75 }));
    m.geometry.translate(0, -0.5, 0); m.position.set(cos(a) * r0, BAL.y - 0.16, sin(a) * r0); balde.add(m); chorros.push(m); }
  balde.position.set(BAL.x, 0, BAL.z); }
E.prop(balde, B.group);
const chorrear = (t, on) => chorros.forEach((m, i) => { m.visible = on; m.scale.y = 1.3 + 0.1 * sin(t * 20 + i); m.rotation.z = 0.05 * sin(t * 7 + i); });
// el charco (la "piscina en la sala") con salpicaduras
const CH = { x: CP.x - 1.6, z: CP.z + 2.2 };
const charco = G(); { const m = new THREE.Mesh(new THREE.CircleGeometry(0.75, 28), toy(0x5fb7e8, { emissive: 0x2b8ad0, emissiveIntensity: 0.35, roughness: 0.1 })); m.rotation.x = -PI / 2; m.scale.set(1.3, 0.85, 1); m.position.y = 0.015; charco.add(m);
  const b = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.33, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); b.rotation.x = -PI / 2; b.position.y = 0.02; charco.add(b); charco.userData.onda = b;
  charco.position.set(CH.x, 0, CH.z); }
E.prop(charco, B.group);
const gotas = Array.from({ length: 10 }, () => { const m = rbox(0.04, 0.04, 0.04, toy(0x9fdcff, { emissive: 0x6fbfff, emissiveIntensity: 0.5, transparent: true, opacity: 0.85 }), { r: 0.015, shadow: false }); scene.add(m); m.visible = false; return m; });
const salpicar = (p, t, t0, per = 0.45) => gotas.forEach((m, i) => { const u = ((t - t0 + i * 0.037) % per + per) % per; const a = i * 0.63 * PI; m.visible = t >= t0;
  m.position.set(p.x + cos(a) * (0.05 + 0.6 * u), p.y + 1.6 * u - 4.0 * u * u, p.z + sin(a) * (0.05 + 0.6 * u)); });
const sinGotas = () => gotas.forEach(m => { m.visible = false; });
// almohadas (el pueblo llega a dormir)
const almo = Array.from({ length: 9 }, () => { const g = G(); g.add(rbox(0.36, 0.12, 0.24, 0xffffff, { r: 0.05 })); scene.add(g); g.visible = false; return g; });
// piedra en la mano, polvo, soga para agrandar la carpa
const piedraM = G(); piedraM.add(rbox(0.16, 0.12, 0.14, 0x8f8c86, { r: 0.04 })); scene.add(piedraM); piedraM.visible = false;
const polvo = Array.from({ length: 6 }, () => { const m = rbox(0.08, 0.08, 0.08, toy(0xd9c9a8, { transparent: true, opacity: 0.7 }), { r: 0.03, shadow: false }); scene.add(m); m.visible = false; return m; });
const polvoEn = (p, t, t0) => polvo.forEach((m, i) => { const u = t - t0; if (u < 0 || u > 0.45) { m.visible = false; return; } const a = i / 6 * PI * 2; m.visible = true;
  m.position.set(p.x + cos(a) * (0.05 + 0.5 * u), p.y + 0.05 + 0.25 * u - 0.6 * u * u, p.z + sin(a) * (0.05 + 0.5 * u)); m.scale.setScalar(0.6 + 1.6 * u); m.material.opacity = 0.7 * (1 - u / 0.45); });
const soga = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), toy(0xfff3df)); soga.geometry.translate(0, 0.5, 0); scene.add(soga); soga.visible = false;
const sogaEntre = (a, b) => { soga.visible = true; soga.position.copy(a); const d = b.clone().sub(a); soga.scale.set(1, d.length(), 1); soga.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
const enMano = (o, c, lado = 'R', { rx = 0, rz = 0, sube = 0 } = {}) => { c.hand(lado, _a); c.parts['arm' + lado].getWorldQuaternion(_q); o.position.copy(_a); o.quaternion.copy(_q); o.rotateX(PI + rx); o.rotateZ(rz); o.translateY(-0.02 + sube); o.visible = true; };
const sinObjs = () => { piedraM.visible = false; polvo.forEach(m => { m.visible = false; }); almo.forEach(m => { m.visible = false; }); soga.visible = false; notas.forEach(n => { n.visible = false; }); sinGotas(); };
// globos
const gL = [0, 1, 2].map(i => E.prop(globo('HUSS!', { cola: i % 2 ? 1 : -1, alto: 0.3 })));
const gNoLG = E.prop(globo(TX.noLG, { alto: 0.24, cola: -1 }));
const gDormir = E.prop(globo(TX.dormir, { alto: 0.22, cola: 1 }));
const gZ = E.prop(globo('Z Z Z', { alto: 0.22, cola: 1, color: '#3a3f52' }));
const gZ2 = E.prop(globo('Z Z Z', { alto: 0.2, cola: -1, color: '#3a3f52' }));
const gTuu = [0, 1].map(i => E.prop(globo('TUUU', { alto: 0.26, cola: i ? 1 : -1, color: '#b96bff', borde: '#b96bff' })));
const gToc = E.prop(globo('TOC TOC', { alto: 0.2, cola: 0, color: '#1e1428' }));
const pop = (b, c, t, t0, t1 = Infinity, o = {}) => { sobre(b, c, camera, o); globoPop(b, t, t0, t1, o.s ?? 1); };
const globos = (arr, t, j, gs, c, o = {}) => { arr.forEach((b, n) => { if (n !== j) b.visible = false; }); pop(arr[j], c, t, gs[j] - 0.03, Infinity, { sube: 0.04, lado: j === 1 ? -0.14 : j === 2 ? -0.02 : 0.08, s: 0.8 + 0.05 * j, ...o }); };
const zzz = (b, p, t, t0) => { b.position.set(p.x, p.y + 0.04 * sin(t * 3), p.z); b.quaternion.copy(camera.quaternion); globoPop(b, t, t0); };

// ------------------------------------------------ elenco ------------------------------------------------
const lola = E.actor(makeBlocky(LOOKS.lola));
const pana = E.actor(makeBlocky(LOOKS.panadero));
const alc = E.actor(makeBlocky({ h: 1.3, skin: 0xe8b186, shirt: 0x6a4c93, pants: 0x3f3160, shoes: 0x2a2a33, hair: 0x8a4a22, pelo: 'bob', ropa: 'camisa', mangas: 'largas', anteojos: true, seed: 3.3 }));
{ const D = alc.dims; alc.parts.torso.add(rbox(D.torW * 1.18, D.tor * 0.16, 0.012, 0xe63946, { y: D.tor * 0.56, z: D.dep / 2 + 0.007, rz: 0.72, r: 0.004, shadow: false })); }
const fam = [2, 3, 5, 6, 8, 9, 11, 12, 14, 15].map(s => E.actor(makeBlocky(LOOKS.vecino(s))));
const bata = E.actor(makeBlocky({ ...LOOKS.vecino(19), shirt: 0xffffff, pants: 0xeeeeee, ropa: 'camisa', mangas: 'largas', gorro: null }));
{ const hd = bata.parts.head, D = bata.dims; const toalla = G(); toalla.add(rbox(D.hW * 1.25, D.hH * 0.45, D.hD * 1.25, 0x5fc6e8, { r: 0.03 })); toalla.add(rbox(D.hW * 0.9, D.hH * 0.35, D.hD * 0.9, 0x5fc6e8, { y: D.hH * 0.3, r: 0.04 }));
  toalla.position.y = D.hH * 0.95; hd.add(toalla); }
const tito = paloma({ s: 1.45, color: 0xb9c1cf, cuello: 0x5fc6a0, tito: true, k: 0.4 }); scene.add(tito.g); tito.g.visible = false;
const antifaz = rbox(0.15, 0.035, 0.1, 0x6a4c93, { y: 0.06 * 1.45, z: 0.03 * 1.45, shadow: false }); tito.hd.add(antifaz); antifaz.visible = false;

// ---- poses ----
const lolaEn = (p, yaw, pose, face = 'feliz', y = 0) => { put(lola, p.x, p.z, yaw, y); lola.setFace(face); lola.pose(pose); };
const habla = (c, t, base = 'feliz', on = true) => c.setFace(on && Math.floor(t * 8) % 2 ? 'grito' : base);
const SENT = 0.16;
const sentado = (t, k0 = 0, extra = {}) => ({ ...ANIM.idle(t, k0), legL: [-1.45, 0, 0.06], legR: [-1.45, 0, -0.06], ...extra });
const sentarEn = (c, p, yaw, t, face = 'feliz', k0 = 0, extra = {}) => { put(c, p.x, p.z, yaw, p.y - 0.48 + SENT); c.setFace(face); c.pose(sentado(t, k0, extra)); };
const ubicar = (lista, spots, t, poseF, face = 'feliz') => lista.forEach((c, i) => { const s = spots[i % spots.length]; put(c, s.x, s.z, s.yaw ?? 0, s.y ?? 0); c.setFace(typeof face === 'function' ? face(i) : face); c.pose(poseF(t, i)); });
/** acostado boca arriba: cabeza hacia +z (cama del dormitorio) o -z (bolsa de la carpa) */
const acostar = (c, x, z, y, cabezaMas, t, face, extra = {}) => { put(c, x, z, 0, y); c.root.rotation.set(cabezaMas ? PI / 2 : -PI / 2, cabezaMas ? PI : 0, 0); c.setFace(face); c.pose({ ...ANIM.idle(t), ...extra }); };
const presenta = (t, k0 = 0) => ({ ...ANIM.idle(t, k0), armL: [-0.5, 0, 1.1], armR: [-0.5, 0, -1.1], head: [-0.05, 0, 0.05] });

// ------------------------------------------------ noche (barrio y carpa) ------------------------------------------------
const cieloNoche = gradientTex(CIELO.noche), niebla = new THREE.Fog(0x1b2050, 40, 160);
const LUZ0 = new Map(); for (const s of [B, K]) LUZ0.set(s, [s.lights.hemi.intensity, s.lights.sun.intensity]);
const noche = (s, on) => { const [h, u] = LUZ0.get(s); s.lights.hemi.intensity = h * (on ? 0.42 : 1); s.lights.sun.intensity = u * (on ? 0.3 : 1); if (on) { scene.background = cieloNoche; if (s === B) scene.fog = niebla; } };

// ------------------------------------------------ lugares ------------------------------------------------
const L0 = { x: 0.55, z: -1.5 };
const CAM0 = [{ pos: [1.25, 0.98, 0.75], look: [0.45, 0.86, -1.6], fov: 40 }];
const YL0 = Math.atan2(1.25 - 0.55, 0.75 + 1.5);
const SP_VER = [{ x: -3.2, z: 0.3, yaw: -0.9 }, { x: -4.1, z: 0.6, yaw: -1.2 }, { x: 3.6, z: 0.4, yaw: 0.9 }, { x: 4.5, z: 0.1, yaw: 1.3 }, { x: -2.4, z: 0.75, yaw: -0.6 }, { x: 5.3, z: 0.7, yaw: 1.1 }];
const vecinosVereda = (t, n = 6, face = 'feliz') => ubicar(fam.slice(4, 4 + n), SP_VER, t, (tt, i) => i % 2 ? ANIM.wave(tt, i) : ANIM.idle(tt, i), face);
const CF = B.casas.find(c => c.fila === 1 && Math.abs(c.x - 3.6) < 0.5) || B.casas[0];
const SOF = IA.sillon, PL = IA.pileta, DU = IA.ducha, VEN = IA.ventanal, MESA = IA.mesa;
// tomas estéticas (montaje y cuadrícula final): cámara lenta que empuja
const TOMA = {
  ventanal: (t, u) => ({ pos: [MESA.x + 0.9 - 0.15 * u, 0.85, MESA.z + 1.6 - 0.25 * u], look: [VEN.x - 0.6, 1.25, VEN.z], fov: 50 }),
  ducha: (t, u) => ({ pos: [DU.x + 0.5, 1.55, DU.z + 3.9 - 0.3 * u], look: [DU.x, 1.55, DU.z - 0.3], fov: 50 }),
  cama: (t, u) => ({ pos: [DX + 0.3, 1.8 - 0.05 * u, 2.7 - 0.25 * u], look: [DX, 0.35, -2.0], fov: 58 }),
  pileta: (t, u) => ({ pos: [PL.x - 2.2 + 0.25 * u, 1.5, PL.z + 2.7], look: [PL.x + 0.2, 0.1, PL.z - 0.6], fov: 50 }),
  carpa: (t, u) => ({ pos: [CP.x + 2.4, 1.3, CP.z + 4.2 - 0.2 * u], look: [CP.x - 0.1, 0.65, CP.z], fov: 46 }),
};
const camDe = f => (t, u) => f(t, u);

// ================================================ PLANOS ================================================
const tLet = W(0, 'let', 'let');
const escalaDron = t => 1 + 0.4 * (1 - (1 - Math.min(1, t / 0.3)) ** 3) + 0.06 * Math.max(0, t - 0.3);
const reset = () => { escCarpa(ESC_C); conLetrero(false); PANT.modo = 'lluvia'; };
// P1 · aéreo 3/4 del pueblo denso de Let Go con la carpa naranja en el medio
E.plano({ t: 0, set: B, cast: [lola, ...fam.slice(4, 10)],
  on(t) { vecinosVereda(t); lolaEn(L0, 0.3, ANIM.idle(t), 'triste'); },
  cam: (t) => ({ pos: [9.5 - 0.5 * t, 14.5 - 0.5 * t, 13.5 - 0.5 * t], look: [0.0, 0.0, -3.0], fov: fovDe(50, escalaDron(t)), roll: 0 }) });
sfx(0.0, 'whoosh', 0.3);
// P2 · corte en "Let": una fachada Let Go de cerca (empuje)
E.plano({ t: tLet, set: B, cast: [],
  cam: (t, u) => ({ pos: [CF.x + 1.2 - 0.4 * u, 1.1 + 0.15 * u, 3.0 + 0.5 * u], look: [CF.x, 1.7, CF.z], fov: 46 - 4 * u }) });
// MONTAJE con la canción original sola: cortes secos al ritmo (inicio de la canción, el golpe de 2,05 s y el hueco de 3,16 s del tema)
const M0 = C.f1[0], MT = [0, 1.0, 2.05, 3.16].map(d => M0 + d);
[['ventanal', I], ['ducha', I], ['cama', I], ['pileta', I]].forEach(([n, s], j) => E.plano({ t: MT[j], set: s, cast: [], ver: n === 'ventanal' ? [parlante].slice(0, 0) : [], noPartir: true,
  entrar() { PANT.modo = 'lluvia'; }, cam: camDe(TOMA[n]) }));
// 2 · "…menos la mía.": la canción se CORTA EN SECO → Lola frente a su carpa (frontal, push 10 %/s)
const tMenos = C.f1[1];
E.plano({ t: tMenos, set: B, cast: [lola, ...fam.slice(4, 10)],
  on(t) { vecinosVereda(t); lolaEn(L0, YL0, { ...ANIM.idle(t), head: [0.04, 0, 0.06] }, 'aburrida'); },
  cam: (t) => { const u = t - tMenos, [A] = CAM0; return { pos: A.pos, look: A.look, fov: fovDe(A.fov, 1 + 0.10 * u) }; } });
sfx(tMenos, 'thud', 0.3);
// 3 · TRÍO: clava una estaca por huss con la piedra (golpe EN el ataque); polvo
const g3 = GH(2);
function trio(gs, base, cams, on, post, { amp = 0.03, sonido = 'thud', vol = 0.4 } = {}) {
  cams.forEach((cam, j) => E.plano({ ...base, t: gs[j] - 0.03, cam, golpes: [[gs[j], amp]], noPartir: true, on: (t, u, kk) => on(t, j, u, kk), post: post ? t => post(t, j) : undefined }));
  gs.forEach(g => { sfx(g, sonido, vol); sfx(g + 0.02, 'pop', 0.3); });
}
const prep = (t, gs, a = 0.13) => gs.reduce((m, g) => (t > g - a && t < g ? Math.max(m, sin(PI / 2 * (t - (g - a)) / a)) : m), 0);
const imp = (t, gs, d = 0.14) => gs.reduce((m, g) => (t >= g && t < g + d ? Math.max(m, 1 - (t - g) / d) : m), 0);
const EST = [0, 1, 2].map(estacaW);
const lolaEstaca = j => ({ x: EST[j].x + (j === 2 ? 0.32 : -0.32), z: EST[j].z + 0.28 });
trio(g3, { set: B, cast: [lola], ver: [...gL] }, [
  cm([EST[0].x + 1.0, 1.0, EST[0].z + 2.1], [EST[0].x - 0.15, 0.55, EST[0].z + 0.1], 44, 0.05),
  cm([EST[1].x + 1.3, 0.85, EST[1].z + 1.8], [EST[1].x - 0.15, 0.5, EST[1].z + 0.1], 44, 0.05),
  cm([EST[2].x - 0.9, 1.05, EST[2].z + 2.0], [EST[2].x + 0.15, 0.55, EST[2].z + 0.1], 46, 0.06),
], (t, j) => { carpa.estacas.forEach((e, n) => e.userData.clavar(t >= g3[n] ? 1 : 0)); const p = prep(t, g3, 0.14), m = imp(t, g3, 0.14), L = lolaEstaca(j);
  lolaEn(L, j === 2 ? -0.9 : 0.9, { ...ANIM.idle(t), crouch: 0.35, lean: 0.25, armR: [-2.2 + 1.9 * p + 0.3 * m, 0, -0.1], head: [0.35, 0, 0], y: saltitoHuss(t, g3, { alto: 0.03 }).y }, 'grito'); },
(t, j) => { enMano(piedraM, lola, 'R'); polvoEn(EST[j], t, g3[j]); globos(gL, t, j, g3, lola); });
// 4 · "Yo vivo en una carpa."
const L3 = { x: -0.25, z: -1.55 };
E.plano({ t: F[3].start, set: B, cast: [lola],
  entrar() { carpa.estacas.forEach(e => e.userData.clavar(1)); },
  on(t) { lolaEn(L3, 0.5, { ...ANIM.idle(t), armR: [-0.5, 0, -0.2], head: [0.1, 0.2, 0] }, 'feliz'); },
  cam: cm([1.6, 1.25, 0.9], [-0.3, 0.75, -2.4], 40, 0.08) });
// 5 · "Los vecinos se burlaban: 'Eso no es Let Go'."  en la cita: el de bata y toalla, con globo
const tCita5 = W(4, 'eso', 'thats');
const SP_BURLA = [{ x: 0.85, z: 0.6, yaw: -2.6 }, { x: 1.35, z: 1.0, yaw: -2.4 }, { x: -0.8, z: 0.7, yaw: 2.5 }, { x: -1.3, z: 1.1, yaw: 2.3 }];
const burlones = [fam[4], fam[5], fam[6], fam[7]];
E.plano({ t: F[4].start, set: B, cast: [...burlones],
  on(t) { ubicar(burlones, SP_BURLA, t, (tt, i) => ({ ...ANIM.idle(tt, i), armR: [-1.5, 0, -0.15], torso: [0.12 * Math.abs(sin(tt * 9 + i)), 0, 0] }), 'risa'); },
  cam: cm([0.3, 1.35, 5.2], [0.0, 0.8, -1.6], 54, 0.06) });
const BT = { x: 2.3, z: 0.4 };
E.plano({ t: tCita5, set: B, cast: [bata], ver: [gNoLG],
  on(t) { put(bata, BT.x, BT.z, -2.2); habla(bata, t, 'risa'); bata.pose({ ...ANIM.talk(t), armR: [-1.5, 0, -0.1] }); },
  post(t) { pop(gNoLG, bata, t, tCita5 + 0.08, Infinity, { sube: 0.06, lado: 0.05, s: 1 }); },
  cam: cara(BT, { d: 1.6, lado: 0.25, yaw: -2.2, acerca: 0.14, alto: 1.15 }) });
sfx(tCita5 + 0.08, 'pop', 0.3);
// 6 · "Así que la hice Let Go."  Lola planta el cartel "LET GO" y prende las lucecitas
E.plano({ t: F[5].start, set: B, cast: [lola], ver: [letrero],
  entrar() { conLetrero(true); },
  on(t, u) { lolaEn({ x: CP.x + 1.55, z: CP.z + 2.0 }, -0.6, { ...ANIM.idle(t), armL: [-1.2, 0, 0.3], armR: [0, 0, -2.2 * sm(t, F[5].start + 0.4, F[5].start + 0.8)] }, 'picara'); },
  cam: cm([CP.x + 2.7, 1.1, CP.z + 4.0], [CP.x + 0.6, 0.8, CP.z + 1.2], 44, 0.07) });
sfx(F[5].start + 0.5, 'pop', 0.25);
// 7 · "Ventanal con lluvia."  Lola en la carpa presentando → (canción) toma "estética" del techo → CORTE SECO: la gotera le cae en la cabeza
const lolaSentadaCarpa = (t, face = 'aburrida', extra = {}) => { put(lola, KA.bolsa.x - 0.05, KA.bolsa.z - 0.15, 0, -0.16); lola.setFace(face); lola.pose({ ...ANIM.idle(t), legL: [-1.45, 0, 0.1], legR: [-1.45, 0, -0.1], ...extra }); };
E.plano({ t: F[6].start, set: K, cast: [lola],
  entrar() { K.gotera.userData.t0 = []; },
  on(t) { lolaSentadaCarpa(t, 'picara', { armL: [-0.5, 0, 1.0], armR: [-0.5, 0, -1.0] }); },
  cam: cm([0.35, 0.85, 0.75], [KA.bolsa.x, 0.85, KA.bolsa.z - 0.2], 44, 0.06) });
E.plano({ t: C.f7[0], set: K, cast: [], noPartir: true,
  entrar() { K.gotera.userData.t0 = [C.f7[1] + 0.9]; },
  cam: (t, u) => ({ pos: [0.3, 0.45, 1.3 - 0.25 * u], look: [KA.gotera.x, KA.gotera.y - 0.15, KA.gotera.z - 0.6], fov: 54 - 5 * u }) });
const tG7 = C.f7[1] - 0.02;
E.plano({ t: C.f7[1], set: K, cast: [lola],
  entrar() { K.gotera.userData.t0 = [tG7]; K.gotera.userData.piso = 1.0; },
  on(t) { const hit = bell(t, tG7 + 0.25, tG7 + 0.5); lolaSentadaCarpa(t, t > tG7 + 0.27 ? 'aburrida' : 'picara', { head: [0.05 - 0.15 * hit, 0, 0] }); },
  cam: cm([0.4, 0.95, 0.9], [KA.bolsa.x, 0.8, KA.bolsa.z - 0.2], 46, 0.05) });
sfx(tG7 + 0.27, 'tap', 0.45);
// 8 · "Ducha cascada."  (canción más corta) contraluz del balde → CORTE SECO: el balde con agujeros le chorrea encima
const LB = { x: BAL.x, z: BAL.z + 0.05 };
E.plano({ t: F[7].start, set: B, cast: [lola], ver: [letrero, balde],
  entrar() { conLetrero(true); },
  on(t) { chorrear(t, false); lolaEn({ x: LB.x + 0.7, z: LB.z + 0.4 }, 0.6, presenta(t), 'picara'); },
  cam: cm([LB.x + 2.2, 1.1, LB.z + 2.3], [LB.x + 0.3, 1.0, LB.z], 44, 0.06) });
E.plano({ t: C.f8[0], set: B, cast: [], ver: [letrero, balde], noPartir: true,
  entrar() { conLetrero(true); },
  on(t) { chorrear(t, false); },
  cam: (t, u) => ({ pos: [BAL.x + 0.5, 0.9, BAL.z + 0.9], look: [BAL.x, BAL.y + 0.1, BAL.z], fov: 34 - 3 * u }) });
E.plano({ t: C.f8[1], set: B, cast: [lola], ver: [letrero, balde],
  entrar() { conLetrero(true); },
  on(t) { chorrear(t, true); lolaEn(LB, 0.4, { ...ANIM.idle(t), armL: [0.1, 0, 0.2], armR: [0.1, 0, -0.2], head: [0.1, 0, 0] }, 'aburrida'); },
  cam: cm([LB.x + 0.7, 1.05, LB.z + 2.0], [LB.x, 0.95, LB.z], 42, 0.06) });
sfx(C.f8[1] + 0.02, 'splash', 0.3);
// 9 · "Piscina en la sala."  (UN tuuu) brillo del agua → CORTE SECO: un charco con Tito chapoteando
E.plano({ t: F[8].start, set: B, cast: [lola], ver: [letrero, charco],
  entrar() { conLetrero(true); },
  on(t) { lolaEn({ x: CH.x + 1.0, z: CH.z + 0.3 }, 0.5, presenta(t), 'picara'); },
  cam: cm([CH.x + 1.9, 1.05, CH.z + 2.4], [CH.x + 0.4, 0.75, CH.z], 44, 0.06) });
E.plano({ t: C.f9[0], set: B, cast: [], ver: [charco], noPartir: true,
  on(t) { charco.userData.onda.scale.setScalar(1 + 0.4 * ((t * 1.5) % 1)); },
  cam: (t, u) => ({ pos: [CH.x + 0.35, 0.35, CH.z + 0.6], look: [CH.x, 0.02, CH.z], fov: 38 }) });
E.plano({ t: C.f9[1], set: B, cast: [lola], ver: [letrero, charco],
  entrar() { conLetrero(true); },
  on(t) { charco.userData.onda.scale.setScalar(1 + 0.8 * ((t * 2.2) % 1)); lolaEn({ x: CH.x + 1.0, z: CH.z + 0.3 }, -1.3, { ...ANIM.idle(t), head: [0.25, 0, 0] }, 'aburrida'); },
  post(t) { tito.g.visible = true; antifaz.visible = false; tito.g.position.set(CH.x, 0.02 + 0.07 * Math.abs(sin(t * 9)), CH.z); tito.g.rotation.set(0, 0.6, 0); tito.anim(t, { vuela: 0.7, aleteo: 7 }); salpicar({ x: CH.x, y: 0.05, z: CH.z }, t, C.f9[1]); },
  cam: cm([CH.x + 0.9, 0.8, CH.z + 1.7], [CH.x + 0.1, 0.25, CH.z], 42, 0.06) });
sfx(C.f9[1] + 0.02, 'splash', 0.35);
// 10 · "Pero las Let Go tenían un secreto."  fachada de enfrente, empuje lento
E.plano({ t: F[9].start, set: B, cast: [],
  cam: (t, u, kk) => ({ pos: [CF.x - 0.4, 0.9 + 0.2 * kk, 2.6 + 1.2 * kk], look: [CF.x, 1.5, CF.z], fov: 44 - 6 * kk }) });
sfx(F[9].start + 0.05, 'boom', 0.18);
// 11 · "Esa canción no se apaga nunca."  el parlante junto al ventanal, con notas
E.plano({ t: F[10].start, set: I, cast: [], ver: [parlante],
  post(t) { notasEn({ x: parlante.position.x, y: 0.5, z: parlante.position.z }, t, 0.45); },
  cam: (t, u, kk) => ({ pos: [parlante.position.x + 1.6 - 0.3 * kk, 1.2, parlante.position.z + 2.2 - 0.3 * kk], look: [parlante.position.x - 0.3, 0.9, parlante.position.z - 0.5], fov: 46 }) });
// 12 · "Suena todo el día." en el sillón, tapándose los oídos · "Y toda la noche." en la cama con los ojos abiertos
const tNoche12 = WE(11, 'y', 'and', -1);
const sofaOidos = [fam[0], fam[1], fam[2]];
E.plano({ t: F[11].start, set: I, cast: sofaOidos, ver: [parlante],
  on(t) { sofaOidos.forEach((c, i) => sentarEn(c, SOF[i], PI, t, 'enojada', i, { armL: [-2.6, 0, -0.5], armR: [-2.6, 0, 0.5], head: [0.05 * sin(t * 6 + i), 0, 0] })); },
  post(t) { notasEn({ x: SOF[1].x, y: 1.0, z: SOF[1].z }, t, 1.1); },
  cam: cm([SOF[1].x + 0.6, 1.2, SOF[1].z - 2.7], [SOF[1].x, 0.85, SOF[1].z], 46, 0.06) });
const enCama = (t, face = 'sorprendida') => { acostar(fam[0], DX - 0.45, 0.2, 0.74, true, t, face); acostar(fam[1], DX + 0.45, 0.2, 0.74, true, t + 1, face); };
E.plano({ t: tNoche12, set: I, cast: [fam[0], fam[1]],
  on(t) { enCama(t, 'sorprendida'); },
  post(t) { notasEn({ x: DX, y: 1.2, z: 0.2 }, t, 0.9); },
  cam: cm([DX + 0.3, 2.1, -1.0], [DX, 0.7, 1.2], 46, 0.06) });
// 13 · "El panadero ya habla así: tuuu, tuuu."  abre la boca EN cada tuuu de la canción original
const T13 = [C.f13[0], C.f13[0] + 0.565 + 0.12];
const PAN = B.anchors.panaderia, PP = { x: PAN.x + 0.3, z: 0.5 };
const bocaTuu = t => T13.some(a => t >= a - 0.02 && t < a + 0.5);
E.plano({ t: F[12].start, set: B, cast: [pana],
  on(t) { put(pana, PP.x, PP.z, 0.2); pana.setFace('aburrida'); pana.pose({ ...ANIM.idle(t), head: [0.05, 0, 0] }); },
  cam: cara(PP, { d: 1.9, lado: 0.3, yaw: 0.2, acerca: 0.16, alto: 1.15 }) });
E.plano({ t: T13[0] - 0.04, set: B, cast: [pana], ver: gTuu, noPartir: true,
  on(t) { put(pana, PP.x, PP.z, 0.2); pana.setFace(bocaTuu(t) ? 'sorprendida' : 'aburrida'); pana.pose({ ...ANIM.idle(t), head: [bocaTuu(t) ? -0.12 : 0.05, 0, 0] }); },
  post(t) { gTuu.forEach((b, j) => { if (t >= T13[j] - 0.03) pop(b, pana, t, T13[j], T13[j] + 0.6, { sube: 0.08, lado: j ? -0.12 : 0.12, s: 1 }); else b.visible = false; }); },
  cam: cara(PP, { d: 1.35, lado: 0.12, yaw: 0.2, acerca: 0.08, alto: 1.12 }) });
// 14 · "La alcaldesa se mudó al ropero."  adentro del ropero, con su almohada, dormida
E.plano({ t: F[13].start, set: I, cast: [alc], ver: [gZ],
  on(t) { put(alc, ROP.x - 0.05, ROP.z + 0.35, -PI / 2, -0.05); alc.setFace('ojos_cerrados'); alc.pose({ ...sentado(t, 2), torso: [0.15, 0, 0.1], head: [0.35, 0.2, 0.3] }); },
  post(t) { zzz(gZ, { x: ROP.x - 0.3, y: 1.55, z: ROP.z - 0.2 }, t, F[13].start + 0.3); },
  cam: cm([ROP.x - 2.0, 1.25, ROP.z + 0.75], [ROP.x - 0.1, 0.85, ROP.z + 0.35], 46, 0.08) });
// 15 · "Y Tito ya baila dormido."  con antifaz, al ritmo, adentro de la carpa
E.plano({ t: F[14].start, set: K, cast: [],
  post(t) { tito.g.visible = true; antifaz.visible = true; const b = Math.abs(sin(t * PI * 2.1)); tito.g.position.set(KA.bolsa.x + 0.1, 0.2 + 0.06 * b, KA.bolsa.z + 0.2); tito.g.rotation.set(0, 0.3 * sin(t * PI * 1.05), 0.2 * sin(t * PI * 2.1)); tito.anim(t, { abre: 0.5 + 0.3 * b, vuela: 0.3 });
    notasEn({ x: KA.bolsa.x, y: 0.4, z: KA.bolsa.z + 0.2 }, t, 0.5); zzz(gZ2, { x: KA.bolsa.x + 0.35, y: 0.75, z: KA.bolsa.z + 0.2 }, t, F[14].start + 0.2); },
  ver: [gZ2],
  cam: cm([0.15, 0.55, KA.bolsa.z + 1.6], [KA.bolsa.x + 0.1, 0.35, KA.bolsa.z + 0.2], 40, 0.06) });
// 16 · "Una noche golpearon mi carpa:" (noche, TOC TOC) · "era todo el pueblo." el pueblo con almohadas frente a la carpa
const tEra = W(15, 'era', 'it');
E.plano({ t: F[15].start, set: K, cast: [lola], ver: [gToc],
  entrar() { noche(K, true); },
  on(t, u) { const s = sm(t, F[15].start + 0.5, F[15].start + 0.9); lolaSentadaCarpa(t, s > 0.3 ? 'sorprendida' : 'ojos_cerrados', { head: [0.1 - 0.2 * s, 0.4 * s, 0] }); },
  post(t) { gToc.position.set(0.0, 1.1, -1.9); gToc.quaternion.copy(camera.quaternion); globoPop(gToc, t, F[15].start + 0.45); },
  cam: cm([0.35, 0.85, 0.75], [KA.bolsa.x, 0.8, KA.bolsa.z - 0.4], 44, 0.06) });
for (let n = 0; n < 2; n++) sfx(F[15].start + 0.45 + n * 0.18, 'tap', 0.4);
const pueblo = [pana, alc, ...fam.slice(0, 7)];
const SP_PUEB = pueblo.map((_, i) => ({ x: CP.x - 1.6 + (i % 5) * 0.8, z: CP.z + 2.6 + Math.floor(i / 5) * 0.75 + (i % 2) * 0.15, yaw: PI + (hs(i, 4) - 0.5) * 0.4 }));
const almohadas = (lista) => lista.forEach((c, i) => { enMano(almo[i], c, 'R', { rx: -PI / 2 }); almo[i].translateY(0.05); });
E.plano({ t: tEra, set: B, cast: [lola, ...pueblo], ver: [letrero],
  entrar() { noche(B, true); conLetrero(true); },
  on(t) { ubicar(pueblo, SP_PUEB, t, (tt, i) => ({ ...ANIM.idle(tt, i), armR: [-1.1, 0, -0.1], head: [0.1, 0, 0.1 * sin(tt + i)] }), i => (i % 3 ? 'aburrida' : 'triste'));
    lolaEn({ x: CP.x + 0.2, z: CP.z + 1.5 }, PI - 0.2, { ...ANIM.idle(t) }, 'sorprendida'); },
  post() { almohadas(pueblo); },
  cam: cm([CP.x + 0.6, 1.5, CP.z - 0.2], [CP.x - 0.3, 0.9, CP.z + 3.2], 50, 0.06) });
// 17 · "Lola, ¿podemos dormir aquí?"  la alcaldesa y el panadero, con almohada y ojeras
E.plano({ t: F[16].start, set: B, cast: [alc, pana], ver: [gDormir],
  entrar() { noche(B, true); },
  on(t) { put(alc, CP.x - 0.35, CP.z + 3.3, PI + 0.15); habla(alc, t, 'triste'); alc.pose({ ...ANIM.talk(t), armR: [-1.1, 0, -0.1] }); put(pana, CP.x + 0.45, CP.z + 3.35, PI - 0.15); pana.setFace('triste'); pana.pose({ ...ANIM.idle(t), armR: [-1.1, 0, -0.1] }); },
  post(t) { pop(gDormir, alc, t, F[16].start + 0.08, Infinity, { sube: 0.08, lado: 0.1, s: 1 }); },
  cam: cara({ x: CP.x + 0.1, z: CP.z + 3.35 }, { d: 2.3, lado: 0.0, yaw: PI, acerca: 0.14, alto: 1.3, sube: 0.38 }) });
// 18 · TRÍO: Lola agranda la carpa en tres tirones (uno por huss)
const g18 = GH(17), ESCS = [ESC_C, 1.25, 1.65, 2.1];
const escEn = t => { const n = g18.filter(g => t >= g).length; const j = Math.max(0, n - 1); const e = n ? lerp(ESCS[n - 1], ESCS[n], EASE.out(lin(t, g18[j], g18[j] + 0.1))) : ESCS[0]; return e; };
const LT = { x: CP.x + 2.4, z: CP.z + 0.4 };
trio(g18, { set: B, cast: [lola, ...pueblo], ver: [...gL, letrero] }, [
  cm([CP.x + 1.2, 2.6, CP.z + 6.6], [CP.x + 0.8, 0.9, CP.z], 52, 0.03),
  cm([LT.x - 1.1, 1.0, LT.z + 1.7], [LT.x, 0.85, LT.z], 44, 0.04),
  cm([CP.x - 1.5, 2.6, CP.z + 7.0], [CP.x + 0.6, 1.2, CP.z], 54, 0.03),
], (t, j) => { noche(B, true); conLetrero(true); escCarpa(escEn(t)); const p = prep(t, g18, 0.14), m = imp(t, g18, 0.14);
  ubicar(pueblo, SP_PUEB.map(s => ({ ...s, x: s.x - 1.6, z: s.z + 0.5 })), t, (tt, i) => ({ ...ANIM.idle(tt, i), armR: [-1.1, 0, -0.1] }), 'sorprendida');
  lolaEn(LT, -PI / 2 - 0.3, { ...ANIM.idle(t), armR: [-1.4 + 0.3 * p - 0.5 * m, 0, -0.1], armL: [-1.4 + 0.3 * p - 0.5 * m, 0, 0.1], lean: -0.25 * m, y: saltitoHuss(t, g18, { alto: 0.03 }).y }, 'grito'); },
(t, j) => { almohadas(pueblo); lola.hand('R', _a); sogaEntre(_a.clone(), new THREE.Vector3(CP.x + 1.0 * escEn(t), 0.9 * escEn(t), CP.z + 0.3)); globos(gL, t, j, g18, lola); },
{ sonido: 'whoosh', vol: 0.35 });
// 19 · "Ahora en mi carpa duerme todo el pueblo."  adentro de la carpa agrandada (×1,9): filas de dormidos, Lola en el medio
const ESC_K = 1.9, durmientes = [lola, pana, alc, ...fam.slice(0, 6)];
E.plano({ t: F[18].start, set: K, cast: durmientes, ver: [gZ, gZ2],
  entrar() { K.group.scale.setScalar(ESC_K); K.bolsa.visible = false; noche(K, true); K.gotera.userData.t0 = []; },
  on(t) { durmientes.forEach((c, i) => { const col = (i % 3) - 1, fila = Math.floor(i / 3); acostar(c, col * 0.75, (-0.4 - fila * 1.35) * ESC_K / 1.9 + 0.3, 0.05, false, t + i, 'ojos_cerrados'); c.root.position.y = 0.06 + 0.01 * sin(t * 2 + i); }); },
  post(t) { zzz(gZ, { x: -0.6, y: 0.8, z: -0.6 }, t, F[18].start + 0.2); zzz(gZ2, { x: 0.7, y: 0.9, z: -1.8 }, t, F[18].start + 0.5); },
  cam: cm([0.0, 2.6, 1.6], [0.0, 0.0, -1.5], 52, 0.05) });
// 20 · "Y en las Let Go… sigue sonando."  cuartos estéticos VACÍOS con la canción: ventanal → (sigue) ducha → (canción sola) cama → pileta
const tSigue = W(19, 'sigue', 'its');
E.plano({ t: F[19].start, set: I, cast: [], cam: camDe(TOMA.ventanal) });
E.plano({ t: tSigue, set: I, cast: [], cam: camDe(TOMA.ducha) });
E.plano({ t: C.f20[0], set: I, cast: [], noPartir: true, cam: camDe(TOMA.cama) });
E.plano({ t: (C.f20[0] + C.f20[1]) / 2, set: I, cast: [], noPartir: true, cam: camDe(TOMA.pileta) });
// 21 · "¿Y tú en cuál vivirías?" A CÁMARA (Lola, de día, frente a su carpa "Let Go") · en "Uno": la CUADRÍCULA 1-2-3-4 (4 = la carpa)
const tUno = WE(20, 'uno', 'one', -1);
E.plano({ t: F[20].start, set: B, cast: [lola], ver: [letrero],
  entrar() { conLetrero(true); },
  on(t) { lolaEn(L0, 0.3, { ...ANIM.idle(t), head: [0.04, 0, 0.1], armR: [-1.3, 0, -0.2] }, 'picara'); },
  cam: cara(L0, { d: 1.2, lado: 0.0, yaw: 0.3, acerca: 0.12, alto: 1.0, sube: 0.03 }) });
// cuadrícula: cada cuarto se dibuja en su propia textura (WebGLRenderTarget) y las cuatro van a un panel delante de la cámara
const RT = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(540, 960, { samples: 4 })); RT.forEach(r => { r.texture.colorSpace = THREE.SRGBColorSpace; });
const cam2 = new THREE.PerspectiveCamera(50, 540 / 960, 0.05, 400);
const grid = G(); scene.add(grid); grid.visible = false;
const GH_ = 2 * Math.tan(19 * PI / 180), GW_ = GH_ * 9 / 16, numsG = [];
{ const bg = new THREE.Mesh(new THREE.PlaneGeometry(GW_ * 1.1, GH_ * 1.1), new THREE.MeshBasicMaterial({ color: 0x0e0e14, depthTest: false })); bg.renderOrder = 10; grid.add(bg);
  const m = 0.006, cw = GW_ / 2 - m * 1.5, ch = GH_ / 2 - m * 1.5;
  [0, 1, 2, 3].forEach(i => { const cx = (i % 2 ? 1 : -1) * (cw / 2 + m / 2), cy = (i < 2 ? 1 : -1) * (ch / 2 + m / 2);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.MeshBasicMaterial({ map: RT[i].texture, depthTest: false, toneMapped: false })); q.position.set(cx, cy, 0.001); q.renderOrder = 11; grid.add(q);
    const nt = canvasTex(256, (c, s) => { c.clearRect(0, 0, s, s); c.font = '900 200px Montserrat, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 26; c.strokeStyle = '#1e1428'; c.strokeText(String(i + 1), s / 2, s / 2 + 10); c.fillStyle = i === 3 ? '#ffd23a' : '#ffffff'; c.fillText(String(i + 1), s / 2, s / 2 + 10); });
    nt.colorSpace = THREE.SRGBColorSpace; nt.wrapS = nt.wrapT = THREE.ClampToEdgeWrapping;
    const n = new THREE.Mesh(new THREE.PlaneGeometry(cw * 0.42, cw * 0.42), new THREE.MeshBasicMaterial({ map: nt, transparent: true, depthTest: false })); n.position.set(cx - cw * 0.27, cy + ch * 0.36, 0.002); n.renderOrder = 12; grid.add(n); numsG.push(n); }); }
const T_NUM = (ES ? ['uno', 'dos', 'tres', 'cuatro'] : ['one', 'two', 'three', 'four']).map((w, i) => { const ws = E.palabras(20).filter(x => nrm(x.text) === w); const x = ws[ws.length - 1]; return x ? x.start : tUno + 0.45 * i; });
T_NUM.forEach(a => sfx(a, 'pop', 0.25));
const CELDAS = [['ventanal', I], ['ducha', I], ['cama', I], ['carpa', B]];
E.plano({ t: tUno, set: B, cast: [lola], ver: [letrero], noPartir: true, grid: true,
  entrar() { conLetrero(true); },
  on(t) { lolaEn({ x: CP.x + 0.6, z: CP.z + 1.7 }, 0.2, ANIM.wave(t), 'risa'); },
  cam: [{ pos: [0, 1, 5], look: [0, 1, 0], fov: 38 }, { pos: [0, 1, 5], look: [0, 1, 0], fov: 38 }] });
let gridOn = false;
E.alDibujar = (t) => {
  const p = E.planos.find(x => t >= x.t - 1e-6 && t < x.t1 - 1e-6) || E.planos[E.planos.length - 1];
  if (!p || !p.grid) { if (gridOn) { grid.visible = false; gridOn = false; } return; }
  gridOn = true; grid.visible = false;
  const u = t - p.t, bg0 = scene.background, fog0 = scene.fog;
  CELDAS.forEach(([n, s], i) => { B.group.visible = s === B; I.group.visible = s === I; K.group.visible = false; s.activar(); lola.root.visible = s === B;
    const c = TOMA[n](t, 0.3 + 0.2 * u); cam2.position.set(...c.pos); cam2.fov = c.fov; cam2.updateProjectionMatrix(); cam2.lookAt(...c.look); cam2.updateMatrixWorld();
    s.follow(new THREE.Vector3(c.look[0], 0, c.look[2])); PANT.update(t);
    renderer.setRenderTarget(RT[i]); renderer.clear(); renderer.render(scene, cam2); });
  renderer.setRenderTarget(null);
  B.group.visible = I.group.visible = false; lola.root.visible = false; scene.background = new THREE.Color(0x0e0e14); scene.fog = null;
  grid.visible = true; camera.updateMatrixWorld(); grid.position.copy(camera.position).add(new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion)); grid.quaternion.copy(camera.quaternion);
  const kp = 1 + 0.03 * Math.min(1, u / 1.5); grid.scale.setScalar(kp);
  numsG.forEach((n, i) => { const a = T_NUM[i]; const s = t < a ? 0.75 : 1 + 0.45 * Math.exp(-9 * (t - a)) * (1 - Math.exp(-50 * (t - a))); n.scale.setScalar(s); });
};
sfx(tUno, 'pop', 0.3);

// ---- ningún plano de más de 2,4 s: los largos se parten en dos con otro encuadre ----
{ const LIM = 2.4, PLs = E.planos; PLs.sort((a, b) => a.t - b.t);
  const dur = i => (i + 1 < PLs.length ? PLs[i + 1].t : DUR) - PLs[i].t;
  const nuevos = [];
  PLs.forEach((p, i) => { const D = dur(i); if (D <= LIM || p.noPartir) return;
    const tm = p.t + D * 0.5, t0 = p.t;
    const base = (t) => { const u = t - t0, kk = clamp(u / D, 0, 1); if (typeof p.cam === 'function') return p.cam(t, u, kk, D);
      const [a, b] = p.cam; const e = kk; return { pos: a.pos.map((v, j) => lerp(v, b.pos[j], e)), look: a.look.map((v, j) => lerp(v, b.look[j], e)), fov: lerp(a.fov ?? 38, b.fov ?? a.fov ?? 38, e) }; };
    nuevos.push({ ...p, t: tm, zoom: 1,
      on: p.on ? (t) => p.on(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      post: p.post ? (t) => p.post(t, t - t0, clamp((t - t0) / D, 0, 1), D) : undefined,
      cam: (t) => { const c = base(t); const L = c.look, d = c.pos.map((v, j) => v - L[j]);
        const ang = 0.38, ca = cos(ang), sa = sin(ang), dx = d[0] * ca + d[2] * sa, dz = -d[0] * sa + d[2] * ca, ac = 0.82 + 0.04 * clamp((t - tm) / 1.2, 0, 1);
        return { pos: [L[0] + dx * ac, L[1] + d[1] * ac + 0.02, L[2] + dz * ac], look: [L[0], L[1] + 0.03, L[2]], fov: c.fov ?? 38, roll: c.roll || 0 }; } }); });
  nuevos.forEach(n => E.planos.push(n)); }
E.planos.forEach(p => { const e0 = p.entrar; p.entrar = () => { sinObjs(); reset(); tito.g.visible = false; K.group.scale.setScalar(1); K.bolsa.visible = true; noche(B, false); noche(K, false); if (e0) e0(); }; });

E.iniciar();
