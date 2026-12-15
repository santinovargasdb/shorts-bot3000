# inthistown — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Producir ~10 episodios de prueba del canal inthistown ("En este pueblo todos… menos yo" / "In this town everybody… except me"), con la protagonista Lola y en dos idiomas. Los videos van a `revision/inthistown/{es,en}/` y no se publican.

**Architecture:**
- Se reusa el motor `anim3d`: escena three.js por código, captura con puppeteer, voz Gemini + Whisper, y mezcla con `armar.py`.
- Se suman dos librerías nuevas:
  - `lib/blocky.js`: personajes de cubos con rig y expresiones.
  - `lib/pueblo.js`: escenarios del pueblo.
- Cada episodio tiene **una** escena JS compartida, `itt_<slug>.js`, y **dos** páginas, `itt_<slug>_es.html` e `itt_<slug>_en.html`. La escena lee el id del episodio desde la URL, así que cada idioma usa su propio `out/<ep>/timing.json`. Los dos guiones tienen la misma cantidad de frases (1:1), y por eso la escena coreografía por número de frase y no por segundo fijo.

**Tech Stack:** three.js (ya está en `anim3d/three`), puppeteer (`capture.mjs`), Python 3 (narrar, render, armar), Gemini TTS, faster-whisper, ffmpeg, pytest.

## Global Constraints
- **PRIORIDAD N.º 1 del usuario:** la animación y lo visual tienen que quedar MUY pulidos. Ningún episodio pasa sin la revisión visual de la Task 9 (checklist de pulido).
- Estilo de cubos PROPIO:
  - no nombrar Roblox en ningún lado (código, guiones, títulos);
  - no copiar al protagonista de HUSS HERO (vincha roja, pelo marrón, remera roja) ni sus escenarios exactos.
- **Lola:** nena de cubos, coletas altas violetas, curitas en las rodillas, mochila naranja, picante y rebelde, siempre con un plan. Narra en primera persona.
- **Fórmula:**
  - gancho (0-2 s): "En este pueblo todos ___… menos yo" / "In this town everybody ___… except me";
  - cadena (3-4 escenarios, "…así que…");
  - giro absurdo (últimos ~5 s).
  - Duración: 35-45 s.
- **Estilo:**
  - subtítulo de una palabra, grande y centrado;
  - corte de plano cada 2-3 s;
  - colores saturados;
  - cámara en movimiento desde el cuadro 0 (PAUTAS §9).
- **NO** se toca `channels_registry.py`, ni `daily_post`, ni `aprobados.json`, ni `cola`. No hay cuentas.
- **NO** se commitea nada: el repo es público y el usuario no lo pidió. Ninguna task tiene paso de commit.
- **Una sola tarea pesada a la vez** (PC de 8 GB). Los renders `full` usan la fila compartida con la re-voz (`turno_en_orden` + `candado("full")`): **nunca** lanzar un segundo `full`; esperar con `wait`.
- **Música:** la del formato (relevamiento de la Task 6). Nunca Kevin MacLeod sin el OK explícito del usuario. No usar numbers.
- **Gates del usuario** (frenar y mostrar): look de Lola y los escenarios (Task 5), voz y música (Task 7), piloto (Task 8).

## Mapa de archivos
| Archivo | Qué hace |
|---|---|
| `config/channels.yaml` (modificar) | Canales de motor `inthistown_es` e `inthistown_en` (narrar los lee para el estilo de subtítulos) |
| `anim3d/voz_gemini.py` (modificar) | `sintetizar(..., direccion=None)`: dirección de voz por guion |
| `anim3d/narrar.py` (modificar) | Usa `guion["idioma"]` para Whisper y `guion["direccion"]` para Gemini |
| `anim3d/render.py` (modificar) | `CARPETA`: `inthistown_es → es` e `inthistown_en → en` |
| `anim3d/lib/blocky.js` (nuevo) | Rig de personaje de cubos, ropa, caras y poses |
| `anim3d/lib/pueblo.js` (nuevo) | Escenarios: calle, plaza, casa de Lola, fiesta, panadería, cancha |
| `anim3d/itt_lookdev.html` / `.js` (nuevo) | Hoja de look: Lola en vuelta completa + expresiones + escenarios |
| `anim3d/inthistown/muestras_voz.py` (nuevo) | Muestras de voz de Lola (ES/EN) |
| `anim3d/inthistown/musica.py` (nuevo) | Relevamiento de las canciones del formato |
| `anim3d/inthistown/BRIEF.md` (nuevo) | Brief para el agente de cada episodio (después del piloto) |
| `anim3d/itt_<slug>.js` + `itt_<slug>_{es,en}.html` | Escena de cada episodio |
| `anim3d/episodes/itt_<slug>_{es,en}/guion.json` | Guion de cada idioma |
| `tests/test_inthistown_motor.py` (nuevo) | Tests de los cambios en Python |

---

### Task 1: El motor acepta idioma y dirección de voz por guion

**Files:**
- Modify: `anim3d/voz_gemini.py:42-54`
- Modify: `anim3d/narrar.py:132-143`
- Modify: `config/channels.yaml` (agregar 2 canales al final)
- Modify: `anim3d/render.py:36`
- Test: `tests/test_inthistown_motor.py`

**Interfaces:**
- Produce:
  - `voz_gemini.sintetizar(texto: str, voz: str, salida: Path, direccion: str | None = None) -> Path`
  - campos opcionales de `guion.json`: `"idioma": "es"|"en"` (default `"es"`) y `"direccion": str`
  - canales de motor `inthistown_es` e `inthistown_en`
  - `render.CARPETA["inthistown_es"] == "es"` y `render.CARPETA["inthistown_en"] == "en"`

- [ ] **Step 1: Write the failing tests**

```python
"""Motor anim3d para inthistown: idioma y dirección de voz por guion, carpetas de revisión."""
import json
from pathlib import Path

from anim3d import narrar, render, voz_gemini
from src import config as cfg


def test_carpetas_de_revision_por_idioma():
    assert render.CARPETA["inthistown_es"] == "es"
    assert render.CARPETA["inthistown_en"] == "en"


def test_canales_de_motor_existen():
    for c in ("inthistown_es", "inthistown_en"):
        ch = cfg.load_channel(c)
        assert ch["tts_rate"]


def test_sintetizar_usa_la_direccion_del_guion(monkeypatch, tmp_path):
    pedido = {}

    class R:
        status_code = 429

    def post(url, params, timeout, json):
        pedido["texto"] = json["contents"][0]["parts"][0]["text"]
        return R()

    monkeypatch.setattr("requests.post", post)
    monkeypatch.setattr(voz_gemini, "_claves", lambda: ["x"])
    monkeypatch.setenv("GEMINI_TTS_SOLO_PRINCIPAL", "1")
    try:
        voz_gemini.sintetizar("hola", "Leda", tmp_path / "a.wav", direccion="DIR LOLA")
    except RuntimeError:
        pass
    assert pedido["texto"].startswith("DIR LOLA\n\nhola")


def test_whisper_recibe_el_idioma_del_guion(monkeypatch, tmp_path):
    visto = {}
    monkeypatch.setattr(voz_gemini, "sintetizar", lambda t, v, s, direccion=None: (visto.update(dir=direccion), s)[1])

    def fake_asr(path, language=None, **kw):
        visto["lang"] = language
        from src.transcribe import Word
        return [Word(start=i * 0.3, end=i * 0.3 + 0.25, text=w) for i, w in enumerate("in this town".split())]

    monkeypatch.setattr("src.transcribe.transcribe_words", fake_asr)
    monkeypatch.setattr(narrar.subprocess, "run", lambda *a, **k: None)
    monkeypatch.setattr(narrar, "_dur", lambda p: 1.0)
    g = {"frases": ["in this town"], "voz": "gemini:Leda", "idioma": "en", "direccion": "DIR"}
    narrar._narrar_gemini(g, tmp_path, 0.0)
    assert visto == {"dir": "DIR", "lang": "en"}
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `python -m pytest tests/test_inthistown_motor.py -v`
Expected: FAIL. Falta la clave `inthistown_es` en CARPETA, el canal no existe y `sintetizar` no acepta `direccion`.

- [ ] **Step 3: Implement**

En `anim3d/voz_gemini.py`, cambiar la firma y el texto pedido:

```python
def sintetizar(texto: str, voz: str, salida: Path, direccion: str | None = None) -> Path:
    """Una sola llamada para todo el guion. Prueba cada clave y cada modelo antes de rendirse.
    `direccion` reemplaza a DIRECCION (inthistown: Lola, nena, ES/EN)."""
```

y en el `json=` de `requests.post`:

```python
"contents": [{"parts": [{"text": f"{direccion or DIRECCION}\n\n{texto}"}]}],
```

En `anim3d/narrar.py`, dentro de `_narrar_gemini`:

```python
    crudo = sintetizar(" ".join(textos), guion["voz"].split(":", 1)[1], out / "gemini.wav",
                       direccion=guion.get("direccion"))
    tokens = [t for f in textos for t in f.split()]
    with candado("whisper"):                         # dos Whisper a la vez + un render revientan los 8 GB
        asr = transcribe_words(crudo, language=guion.get("idioma", "es"))
```

En `anim3d/render.py:36`:

```python
CARPETA = {"historia": "historia", "misterios": "misterios", "faceless": "en60seg",
           "inthistown_es": "es", "inthistown_en": "en"}   # inthistown: revision/inthistown/{es,en}
```

Al final de `config/channels.yaml`:

```yaml
# -------------------------------------------------------------------------
# inthistown (9-dic-2026): canal de prueba, todavía SIN cuentas. Solo lo usa anim3d (narrar).
# -------------------------------------------------------------------------
inthistown_es:
  display_name: "En Este Pueblo"
  whisper_model: "small"
  crop_mode: "blur"
  clips_per_source: 1
  hook_text: ""
  tts_voice: "es-MX-DaliaNeural"   # no se usa: los guiones llevan "voz": "gemini:..."
  tts_rate: "+8%"
  legal_note: "Animación propia por código. Sin riesgo de copyright (salvo la música: ver relevamiento)."

inthistown_en:
  display_name: "In This Town"
  whisper_model: "small"
  crop_mode: "blur"
  clips_per_source: 1
  hook_text: ""
  tts_voice: "en-US-AnaNeural"     # no se usa: los guiones llevan "voz": "gemini:..."
  tts_rate: "+8%"
  legal_note: "Animación propia por código. Sin riesgo de copyright (salvo la música: ver relevamiento)."
```

- [ ] **Step 4: Run tests to verify they pass, and that nothing broke**

Run: `python -m pytest tests/test_inthistown_motor.py tests/test_anim3d_voz_gemini.py tests/test_anim3d_tonos.py -v`
Expected: todos PASS.

Run: `python -c "from src import config as c; print(sorted(c.load_all()))"`
Expected: la lista incluye `inthistown_es`, `inthistown_en`, `faceless`, `historia` y `misterios`. Si `load_all` exige otra firma, usar la que tenga y ajustar el test.

---

### Task 2: `lib/blocky.js`, el rig de personaje de cubos

**Files:**
- Create: `anim3d/lib/blocky.js`

**Interfaces:**
- Consume: `flat`, `outlined` y `block` de `lib/toon.js` (mismo look con contorno que el resto de los animados); `canvasTex` de `lib/kit.js`.
- Produce:

```js
// Personaje de cubos con articulaciones. Todas las medidas en metros; altura total ~1,0 (nena) o ~1,25 (adulto).
export const LOOKS;                       // { lola, vecino(seed), abuela, panadero, ... } -> opciones de makeBlocky
export function makeBlocky(opts);         // -> { root, parts, setFace(nombre), pose(p), update(t) }
//   parts: { hips, torso, head, armL, armR, legL, legR, extra: { coletaL, coletaR, mochila, ... } }
//   pose(p): p = { walk: 0..1 fase, swing: amplitud, armL:[x,y,z], armR, legL, legR, head:[x,y,z], torso:[x,y,z],
//                  squash: 1 (=normal), bob: m, lean: rad }
//   setFace(nombre): 'neutral' | 'feliz' | 'picara' | 'enojada' | 'sorprendida' | 'aburrida' | 'grito' | 'ojos_cerrados'
//   update(t): animación secundaria (parpadeo, coletas con inercia, respiración). Se llama cada cuadro.
export const ANIM;                        // helpers de movimiento: walkCycle(t,speed), run, jump(t,t0), wave(t), dance(t,k), talk(t), shrug
```

- [ ] **Step 1: Construir el rig**

```js
// Personajes de cubos para inthistown. Estilo PROPIO: cabeza cúbica grande (1/3 del alto), cuerpo
// rectangular, brazos y piernas de bloque, contorno de tinta como el resto de los animados. Cada parte
// cuelga de un pivote en su articulación: rota bien sin deformar.
import * as THREE from 'three';
import { flat, outlined } from '/lib/toon.js';
import { canvasTex } from '/lib/kit.js';

const box = (w, h, d, color, oy = 0) => {
  const m = outlined(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color)));
  m.position.y = oy; m.castShadow = true; return m;
};
const pivot = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// Caras: textura de canvas sobre el frente de la cabeza, una por expresión (cacheadas).
const FACES = {
  neutral:      { eyes: 'dot',   brows: 0,     mouth: 'line' },
  feliz:        { eyes: 'dot',   brows: 0.1,   mouth: 'smile' },
  picara:       { eyes: 'half',  brows: -0.25, mouth: 'smirk' },
  enojada:      { eyes: 'dot',   brows: -0.5,  mouth: 'frown' },
  sorprendida:  { eyes: 'big',   brows: 0.5,   mouth: 'o' },
  aburrida:     { eyes: 'half',  brows: 0,     mouth: 'line' },
  grito:        { eyes: 'big',   brows: 0.4,   mouth: 'open' },
  ojos_cerrados:{ eyes: 'shut',  brows: 0,     mouth: 'smile' },
};
function drawFace(ctx, f, skin) {
  ctx.fillStyle = skin; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#1e1428'; ctx.strokeStyle = '#1e1428'; ctx.lineCap = 'round';
  for (const x of [84, 172]) {
    if (f.eyes === 'dot') { ctx.beginPath(); ctx.ellipse(x, 112, 13, 17, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 4, 105, 4.5, 0, 7); ctx.fill(); ctx.fillStyle = '#1e1428'; }
    if (f.eyes === 'big') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, 112, 22, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#1e1428'; ctx.beginPath(); ctx.arc(x, 114, 10, 0, 7); ctx.fill(); }
    if (f.eyes === 'half') { ctx.beginPath(); ctx.ellipse(x, 116, 14, 10, 0, 0, Math.PI); ctx.fill(); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 16, 114); ctx.lineTo(x + 16, 114); ctx.stroke(); }
    if (f.eyes === 'shut') { ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, 118, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.lineWidth = 8; ctx.beginPath();                       // ceja: inclinada según el ánimo (espejada)
    const s = x < 128 ? 1 : -1; ctx.moveTo(x - 20, 76 - s * f.brows * 14); ctx.lineTo(x + 20, 76 + s * f.brows * 14); ctx.stroke();
  }
  ctx.lineWidth = 8; ctx.beginPath();
  if (f.mouth === 'line') { ctx.moveTo(104, 182); ctx.lineTo(152, 182); ctx.stroke(); }
  if (f.mouth === 'smile') { ctx.arc(128, 166, 30, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
  if (f.mouth === 'smirk') { ctx.moveTo(104, 184); ctx.quadraticCurveTo(140, 190, 160, 170); ctx.stroke(); }
  if (f.mouth === 'frown') { ctx.arc(128, 206, 28, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); }
  if (f.mouth === 'o') { ctx.beginPath(); ctx.ellipse(128, 186, 13, 17, 0, 0, 7); ctx.fill(); }
  if (f.mouth === 'open') { ctx.beginPath(); ctx.ellipse(128, 186, 30, 24, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#e25563'; ctx.beginPath(); ctx.ellipse(128, 198, 16, 9, 0, 0, 7); ctx.fill(); }
}
const faceCache = new Map();
const faceTex = (name, skin) => {
  const k = name + skin;
  if (!faceCache.has(k)) faceCache.set(k, canvasTex(256, ctx => drawFace(ctx, FACES[name], skin)));
  return faceCache.get(k);
};

export const LOOKS = {
  lola: { h: 1.0, skin: '#f3c9a0', shirt: 0xf4f1ea, pants: 0x3d5fa8, shoes: 0xffffff, hair: 0x8e4fd6,
          coletas: true, mochila: 0xff8a1f, curitas: true },
  vecino: seed => {                       // vecinos variados pero con paleta coherente
    const r = n => ((Math.sin(seed * 91.7 + n * 12.9) + 1) / 2);
    const shirts = [0x3fa7d6, 0xf25f5c, 0x7bc950, 0xffc145, 0x8e7dbe, 0x2ec4b6, 0xff9f1c];
    const hairs = [0x3b2a20, 0x1e1428, 0xd9a441, 0x7a3e1d, 0xcfcfcf];
    const skins = ['#f3c9a0', '#e0a77a', '#b97a4f', '#8a5a3b', '#f7d9bd'];
    return { h: 1.2 + r(1) * 0.12, skin: skins[Math.floor(r(2) * skins.length)], shirt: shirts[Math.floor(r(3) * shirts.length)],
             pants: [0x2f3e5c, 0x4a4a4a, 0x6b4f3a][Math.floor(r(4) * 3)], shoes: 0x2a2a2a, hair: hairs[Math.floor(r(5) * hairs.length)] };
  },
};

export function makeBlocky(o) {
  const H = o.h, u = H / 1.0;                         // todo escala con la altura
  const root = new THREE.Group();
  const hips = pivot(root, 0, 0.42 * u, 0);
  const legL = pivot(hips, -0.075 * u, 0, 0), legR = pivot(hips, 0.075 * u, 0, 0);
  for (const [leg, side] of [[legL, -1], [legR, 1]]) {
    leg.add(box(0.13 * u, 0.36 * u, 0.15 * u, o.pants, -0.2 * u));
    leg.add(box(0.14 * u, 0.06 * u, 0.19 * u, o.shoes, -0.4 * u)).position.z = 0.02 * u;
    if (o.curitas) {                                  // curita en la rodilla: banda clara cruzada
      const c = box(0.1 * u, 0.035 * u, 0.01, 0xf2d1a4, -0.2 * u); c.position.z = 0.08 * u; c.rotation.z = side * 0.5; leg.add(c);
    }
  }
  const torso = pivot(hips, 0, 0, 0);
  torso.add(box(0.3 * u, 0.3 * u, 0.17 * u, o.shirt, 0.15 * u));
  const armL = pivot(torso, -0.2 * u, 0.27 * u, 0), armR = pivot(torso, 0.2 * u, 0.27 * u, 0);
  for (const a of [armL, armR]) {
    a.add(box(0.1 * u, 0.28 * u, 0.12 * u, o.shirt, -0.12 * u));
    const hand = box(0.09 * u, 0.07 * u, 0.1 * u, new THREE.Color(o.skin).getHex(), -0.29 * u); a.add(hand);
  }
  const head = pivot(torso, 0, 0.32 * u, 0);
  const headSize = 0.34 * u;
  const skull = box(headSize, headSize, headSize, new THREE.Color(o.skin).getHex(), headSize / 2); head.add(skull);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(headSize * 0.98, headSize * 0.98), new THREE.MeshBasicMaterial({ map: faceTex('neutral', o.skin) }));
  face.position.set(0, headSize / 2, headSize / 2 + 0.002); head.add(face);
  const hairTop = box(headSize * 1.06, headSize * 0.22, headSize * 1.06, o.hair, headSize * 0.98); head.add(hairTop);
  const hairBack = box(headSize * 1.06, headSize * 0.7, headSize * 0.16, o.hair, headSize * 0.62); hairBack.position.z = -headSize * 0.48; head.add(hairBack);
  const extra = {};
  if (o.coletas) {                                    // coletas ALTAS: salen de arriba a los costados y cuelgan con inercia
    for (const s of [-1, 1]) {
      const p = pivot(head, s * headSize * 0.55, headSize * 1.0, -headSize * 0.1);
      p.add(box(headSize * 0.12, headSize * 0.12, headSize * 0.12, 0xffd23a, 0));                  // gomita amarilla
      const tail = box(headSize * 0.2, headSize * 0.55, headSize * 0.2, o.hair, -headSize * 0.3); p.add(tail);
      p.rotation.z = s * 0.55; extra[s < 0 ? 'coletaL' : 'coletaR'] = p;
    }
  }
  if (o.mochila) {
    const m = box(0.24 * u, 0.26 * u, 0.1 * u, o.mochila, 0.16 * u); m.position.z = -0.14 * u; torso.add(m);
    const bolsillo = box(0.16 * u, 0.1 * u, 0.03 * u, 0xe0731a, 0.1 * u); bolsillo.position.z = -0.2 * u; torso.add(bolsillo);
    extra.mochila = m;
  }
  const parts = { hips, torso, head, armL, armR, legL, legR, extra };
  let faceName = 'neutral', blinkUntil = -1, prevHeadRotY = 0, tailVel = 0, tailAng = 0;

  function setFace(n) { if (!FACES[n]) throw new Error('cara desconocida: ' + n); faceName = n; }
  function pose(p = {}) {
    const set = (g, r) => g.rotation.set(...(r || [0, 0, 0]));
    const w = p.walk ?? null, sw = p.swing ?? 0.6;
    set(armL, p.armL); set(armR, p.armR); set(legL, p.legL); set(legR, p.legR); set(head, p.head); set(torso, p.torso);
    if (w !== null) {                                 // ciclo de caminata/carrera: brazos y piernas opuestos
      const s = Math.sin(w * Math.PI * 2);
      legL.rotation.x += s * sw; legR.rotation.x -= s * sw; armL.rotation.x -= s * sw * 0.8; armR.rotation.x += s * sw * 0.8;
    }
    hips.position.y = 0.42 * u + (p.bob ?? (w !== null ? Math.abs(Math.cos(w * Math.PI * 2)) * 0.03 * u : 0));
    root.scale.set(1 / Math.sqrt(p.squash ?? 1), p.squash ?? 1, 1 / Math.sqrt(p.squash ?? 1));
    torso.rotation.x += p.lean ?? 0;
  }
  function update(t) {
    // parpadeo cada ~2,6-3,4 s (salvo con ojos ya cerrados o cara de grito)
    const blink = (t % 3.0) < 0.12 && !['ojos_cerrados', 'grito'].includes(faceName);
    face.material.map = faceTex(blink ? 'ojos_cerrados' : faceName, o.skin);
    // coletas: resorte amortiguado contra el giro de la cabeza y el bob del cuerpo (siguen el movimiento con retraso)
    if (extra.coletaL) {
      const drive = (head.rotation.y - prevHeadRotY) * 20 + (hips.position.y - 0.42 * u) * 6;
      tailVel += (-tailAng * 60 - tailVel * 8 + drive) / 30; tailAng += tailVel / 30; prevHeadRotY = head.rotation.y;
      extra.coletaL.rotation.z = -0.55 - tailAng; extra.coletaR.rotation.z = 0.55 + tailAng;
      extra.coletaL.rotation.x = extra.coletaR.rotation.x = tailAng * 0.4;
    }
    torso.scale.y = 1 + 0.015 * Math.sin(t * 2.6);   // respiración
  }
  return { root, parts, setFace, pose, update };
}

// Movimientos listos (devuelven el objeto para pose()).
export const ANIM = {
  idle: t => ({ armL: [0, 0, 0.08], armR: [0, 0, -0.08], head: [0.03 * Math.sin(t * 1.3), 0.06 * Math.sin(t * 0.7), 0] }),
  walk: (t, speed = 1) => ({ walk: t * 1.6 * speed, swing: 0.55 }),
  run: (t, speed = 1) => ({ walk: t * 2.6 * speed, swing: 1.0, lean: 0.18, armL: [0, 0, 0.1], armR: [0, 0, -0.1] }),
  wave: t => ({ armR: [0, 0, -2.6 + 0.35 * Math.sin(t * 9)], armL: [0, 0, 0.08] }),
  cheer: t => ({ armL: [0, 0, 2.7 + 0.2 * Math.sin(t * 8)], armR: [0, 0, -2.7 - 0.2 * Math.sin(t * 8)], bob: Math.abs(Math.sin(t * 8)) * 0.05 }),
  dance: (t, k = 0) => ({ armL: [0, 0, 1.6 + 0.9 * Math.sin(t * 6 + k)], armR: [0, 0, -1.6 + 0.9 * Math.sin(t * 6 + k + 1.5)],
                          torso: [0, 0.35 * Math.sin(t * 3 + k), 0.12 * Math.sin(t * 6 + k)], bob: Math.abs(Math.sin(t * 6 + k)) * 0.06,
                          legL: [0.25 * Math.max(0, Math.sin(t * 6 + k)), 0, 0], legR: [0.25 * Math.max(0, -Math.sin(t * 6 + k)), 0, 0] }),
  talk: t => ({ armR: [-0.5 - 0.25 * Math.sin(t * 5), 0, -0.3], head: [0.06 * Math.sin(t * 7), 0.1 * Math.sin(t * 2), 0] }),
  shrug: () => ({ armL: [0, 0, 0.9], armR: [0, 0, -0.9], head: [0, 0, 0.15] }),
  crossArms: () => ({ armL: [-1.2, 0.9, 0], armR: [-1.2, -0.9, 0], head: [0.05, 0, 0] }),
  jump: (t, t0, d = 0.5) => { const k = Math.min(1, Math.max(0, (t - t0) / d)); return { bob: 0.35 * 4 * k * (1 - k), squash: k <= 0 || k >= 1 ? 1 : (k < 0.15 ? 0.85 : 1.08) }; },
};
```

- [ ] **Step 2: Verificar que carga sin errores**

Run: `node anim3d/inspect.mjs` (ver la sintaxis al principio de `inspect.mjs`; si inspecciona una página, usarla con `itt_lookdev.html` después de la Task 4).
Expected: sin "error en la página". La verificación visual de verdad es la Task 4.

---

### Task 3: `lib/pueblo.js`, los escenarios del pueblo

**Files:**
- Create: `anim3d/lib/pueblo.js`

**Interfaces:**
- Consume: `facade`, `tree`, `lamp`, `cloud`, `hills`, `windowPic` y `makeLight` de `lib/decor.js`; `slab`, `cyl`, `ball`, `mat`, `canvasTex` y `gradientTex` de `lib/kit.js`; `block` y `flat` de `lib/toon.js`.
- Produce: cada función arma un grupo y devuelve `{ group, anchors, lights?, update?(t) }`. `anchors` son `Vector3` con nombre para poner personajes y cámara.

```js
export function calle(scene, { noche = false, seed = 1 } = {});      // vereda + casas pastel + árboles + farolas; anchors: { lola, vecinos[], camA, camB }
export function plaza(scene, { noche = false } = {});               // fuente, bancos, kiosco
export function casaLola(scene, { noche = false } = {});            // cuarto: cama, ventana, escritorio, póster
export function fiesta(scene);                                      // salón con piso de colores, guirnaldas, bola de espejos, luces de colores animadas (update)
export function panaderia(scene);                                   // mostrador, estantes con panes, cartel "PANADERÍA"/"BAKERY" (prop `cartel`)
export function cancha(scene, { noche = false } = {});              // cancha de básquet al aire libre, aro, reloj
export const CIELO = { dia: [[0,'#59b7f2'],[0.6,'#bfe8fb'],[1,'#fff6dc']], noche: [[0,'#141b3d'],[0.6,'#2c3a73'],[1,'#5a4d8c']] };
```

- [ ] **Step 1: Implementarlo con estos criterios visuales, que son obligatorios:**
  - **Paleta:** saturada pero armónica (casas pastel, pasto `#6cc04a`, vereda `#d8d2c4`, asfalto `#5b5f6b`), consistente entre escenarios: tiene que parecer UN pueblo.
  - **Profundidad:** cada escenario tiene primer plano, medio y fondo (por ejemplo, en la calle: farola cerca, casas, colinas y nubes). Nada de fondos vacíos.
  - **Luz:** de día, sol cálido + cielo hemisférico; de noche, luna azul + puntos de luz cálidos (ventanas, farolas). Las sombras tienen que verse bajo personajes y objetos.
  - **Textos de carteles** como props separados (`cartel(texto)`), para que la versión EN diga "BAKERY" y la ES "PANADERÍA".
  - **Nada de marcas, logos reales ni escenarios copiados** del video de referencia (en la fiesta, nada de bola de espejos idéntica + piso igual: cambiar la composición).
  - **Detalles chicos que la hacen "pulida":** buzones, macetas, cercas, bicicletas, gatos de cubos en techos, cables entre postes, ventanas con cortinas distintas (`seed`).

- [ ] **Step 2:** Se verifica visualmente en la Task 4.

---

### Task 4: Hoja de look (`itt_lookdev`)

**Files:**
- Create: `anim3d/itt_lookdev.html` (copia de `plantilla.html`, con el script `/itt_lookdev.js`)
- Create: `anim3d/itt_lookdev.js`

**Interfaces:**
- Consume: `makeBlocky`, `LOOKS` y `ANIM` (Task 2); escenarios (Task 3); `makeStage` y `makeLight` de `lib/kit.js` y `lib/decor.js`.
- Produce: `window.renderFrame(i)` + `window.DURATION`, compatible con `capture.mjs --stills`.

- [ ] **Step 1: Escribir la hoja.** Cada segundo entero `i` muestra una toma distinta:
  - 0-3: Lola de frente, 3/4, perfil y espalda (fondo liso `#dfe6ec`, con sombra en el piso);
  - 4-11: Lola de cerca con cada cara (`neutral`, `feliz`, `picara`, `enojada`, `sorprendida`, `aburrida`, `grito`, `ojos_cerrados`);
  - 12-15: Lola caminando, corriendo, bailando y de brazos cruzados (mitad del ciclo);
  - 16: Lola + 4 vecinos de `LOOKS.vecino(1..4)` + un adulto, para ver la escala;
  - 17-22: calle de día, calle de noche, plaza, fiesta, panadería y cancha, con Lola en su `anchor`.

- [ ] **Step 2: Sacar los cuadros**

Run: `python -m anim3d.render itt_lookdev stills 0 1 2 3 4 5 6 7 8 9 10 11 --cols 6`
Run: `python -m anim3d.render itt_lookdev stills 12 13 14 15 16 17 18 19 20 21 22 --cols 6`
Expected: dos `anim3d/out/itt_lookdev/hoja.jpg` (copiar la primera como `hoja_lola.jpg` antes de correr la segunda).

- [ ] **Step 3: Autocrítica antes de mostrarlo.** Mirar cada cuadro y corregir hasta que se cumpla todo esto:
  - silueta de Lola reconocible en miniatura (coletas + mochila);
  - nada se ve atravesado;
  - contornos parejos;
  - expresiones legibles a 240 px;
  - escenarios sin huecos ni bordes del mundo visibles.

---

### Task 5: GATE del usuario — look de Lola y escenarios

- [ ] **Step 1:** Copiar las hojas a `revision/inthistown/lookdev/` y armar `revision/inthistown/lookdev/index.html` con las imágenes grandes.
- [ ] **Step 2:** Mostrárselas al usuario (rutas completas) y preguntar qué cambiaría. **FRENAR** hasta su OK.
- [ ] **Step 3:** Aplicar cambios y repetir las Tasks 4-5 hasta el OK. Anotar las decisiones en la memoria `inthistown-canal-nuevo`.

---

### Task 6: Muestras de voz de Lola + relevamiento de música (pueden ir mientras se espera la Task 5)

**Files:**
- Create: `anim3d/inthistown/muestras_voz.py`
- Create: `anim3d/inthistown/musica.py`

**Interfaces:**
- Consume: `voz_gemini.sintetizar(texto, voz, salida, direccion=...)` (Task 1).
- Produce: `anim3d/inthistown/DIRECCION_LOLA = {"es": str, "en": str}` dentro de `muestras_voz.py` (la Task 8 la copia a cada guion), `revision/inthistown/muestras_voz/*.mp3` y `revision/inthistown/musica/relevamiento.md`.

- [ ] **Step 1: Muestras de voz**

```python
"""Muestras de voz para Lola (inthistown): 4 voces de Gemini x 2 idiomas, el mismo texto en cada una.
    python -m anim3d.inthistown.muestras_voz
Deja revision/inthistown/muestras_voz/<idioma>_<voz>.mp3 para que el usuario elija de oído."""
import subprocess
import sys
from pathlib import Path

from anim3d.voz_gemini import sintetizar

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "revision" / "inthistown" / "muestras_voz"
VOCES = ("Leda", "Kore", "Aoede", "Zephyr")
DIRECCION_LOLA = {
    "es": ("Eres Lola, una nena de diez años, picante y divertida, que le cuenta a la cámara algo absurdo de su pueblo. "
           "Español latinoamericano neutro, de tú, sin rasgos regionales. Voz joven y con mucha energía, sarcástica cuando "
           "dice 'menos yo', con cambios de tono rápidos, risas contenidas y pausas cómicas antes del remate. Lee SOLO este texto:"),
    "en": ("You are Lola, a sassy ten-year-old girl telling the camera something absurd about her town. American English. "
           "Young, high-energy voice, deadpan and sarcastic on 'except me', quick changes in tone, comic pause before the punchline. "
           "Read ONLY this text:"),
}
TEXTO = {
    "es": "En este pueblo todos se levantan a las cinco de la mañana para correr… menos yo. Así que pusieron una alarma en la plaza. Así que yo puse una más fuerte.",
    "en": "In this town everybody wakes up at 5 a.m. to go running… except me. So they put an alarm in the town square. So I got a louder one.",
}

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    DEST.mkdir(parents=True, exist_ok=True)
    for idioma, texto in TEXTO.items():
        for voz in VOCES:
            mp3 = DEST / f"{idioma}_{voz}.mp3"
            if mp3.exists():
                continue                                   # retomable: la cuota gratis es chica
            wav = sintetizar(texto, voz, DEST / f"{idioma}_{voz}.wav", direccion=DIRECCION_LOLA[idioma])
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-b:a", "128k", str(mp3)], check=True)
            wav.unlink()
            print("ok", mp3.name)
```

Run: `python -m anim3d.inthistown.muestras_voz`
Expected: 8 mp3 en `revision/inthistown/muestras_voz/`. Si da 429, la cuota se renueva ~05:00 AR (hay 3 claves). La re-voz usa la misma cuota: esto suma 8 pedidos.

- [ ] **Step 2: Relevamiento de música**

```python
"""Qué música usa el formato "in this town everybody… except me" / "en este pueblo todos… menos yo".
    python -m anim3d.inthistown.musica
Baja SOLO la metadata (sin video) de los Shorts más vistos de cada búsqueda y cuenta la canción que YouTube
detecta ("track"/"artist" en la info de yt-dlp). Deja revision/inthistown/musica/relevamiento.md."""
import collections
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "revision" / "inthistown" / "musica"
BUSQUEDAS = ["in this town everybody except me", "in this town everyone except me animation",
             "en este pueblo todos menos yo", "en esta ciudad todos menos yo animacion"]

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    DEST.mkdir(parents=True, exist_ok=True)
    filas, cuenta = [], collections.Counter()
    for q in BUSQUEDAS:
        r = subprocess.run([sys.executable, "-m", "yt_dlp", "-j", "--skip-download", "--no-warnings",
                            f"ytsearch15:{q} #shorts"], capture_output=True, text=True, encoding="utf-8", errors="replace")
        for ln in r.stdout.splitlines():
            j = json.loads(ln)
            if (j.get("duration") or 999) > 90:
                continue
            tema = f"{j.get('track') or '?'} — {j.get('artist') or j.get('creator') or '?'}"
            cuenta[tema] += 1
            filas.append((j.get("view_count") or 0, j.get("channel"), j.get("title"), tema, j.get("webpage_url")))
    filas.sort(reverse=True)
    md = ["# Relevamiento de música del formato\n", "| canción detectada | veces |", "|---|---|"]
    md += [f"| {t} | {n} |" for t, n in cuenta.most_common()]
    md += ["\n| vistas | canal | título | canción | link |", "|---|---|---|---|---|"]
    md += [f"| {v:,} | {c} | {t} | {m} | {u} |" for v, c, t, m, u in filas[:40]]
    (DEST / "relevamiento.md").write_text("\n".join(md), encoding="utf-8")
    print(DEST / "relevamiento.md")
```

Run: `python -m anim3d.inthistown.musica`
Expected: `relevamiento.md` con la tabla. Si la mayoría sale "?" (YouTube no detectó la canción), tomar los 5 más vistos, bajar solo el audio (`yt_dlp -x`), escucharlos y comparar a oído y con Shazam a mano. Lo hace el usuario si hace falta: anotarlo como pendiente.

- [ ] **Step 3:** Agregar al final del `.md`, por cada canción que se repite: la licencia (libre, de biblioteca o de sello), si es de Kevin MacLeod, y la recomendación (usar, usar una parecida libre o descartar).

---

### Task 7: GATE del usuario — voz y música

- [ ] **Step 1:** Pasarle al usuario las rutas de `muestras_voz/` y de `relevamiento.md`. Que elija una voz (la misma en ES y EN, si suena bien en los dos) y la canción. **FRENAR** hasta su respuesta.
- [ ] **Step 2:** Bajar la canción elegida a `music/inthistown/` (si es libre) y anotar la voz y la pista en la memoria `inthistown-canal-nuevo`.

---

### Task 8: Episodio piloto (ES + EN)

**Files:**
- Create: `anim3d/episodes/itt_alarma_es/guion.json` y `anim3d/episodes/itt_alarma_en/guion.json`
- Create: `anim3d/itt_alarma.js`, `anim3d/itt_alarma_es.html` y `anim3d/itt_alarma_en.html`

**Interfaces:**
- Consume: todo lo anterior, más `setup` de `lib/scene.js` (cámara `makeCamera` con tomas, `tag`, `sfx`).
- Produce: el patrón de episodio que copian los 9 siguientes.

- [ ] **Step 1: Guiones.** El mismo número de frases en los dos idiomas (cada frase = un "golpe" de la escena). Ejemplo de estructura (ES):

```json
{
  "canal": "inthistown_es",
  "idioma": "es",
  "lote": "inthistown",
  "orden": 1,
  "titulo": "En este pueblo todos madrugan… menos yo",
  "voz": "gemini:<VOZ ELEGIDA EN TASK 7>",
  "direccion": "<DIRECCION_LOLA['es'] de anim3d/inthistown/muestras_voz.py>",
  "musica": "music/inthistown/<PISTA ELEGIDA EN TASK 7>",
  "caption": {"margin_v": 760},
  "frases": [
    "En este pueblo todos se levantan a las cinco para correr… menos yo.",
    "Así que el alcalde puso una alarma en la plaza.",
    "Así que yo me puse tapones.",
    "Así que la alarma ahora era una banda de música.",
    "Así que me mudé a dormir al sótano.",
    "Así que el pueblo entero empezó a correr… por mi sótano.",
    "Así que les cobré entrada.",
    "Ahora en este pueblo todos corren a las cinco… y yo duermo hasta las doce. Millonaria."
  ]
}
```

  La versión EN tiene la misma estructura con `"canal": "inthistown_en"`, `"idioma": "en"`, la dirección EN y la adaptación del chiste (no la traducción literal), con 8 frases.

- [ ] **Step 2: Narrar los dos idiomas**

Run: `python -m anim3d.narrar itt_alarma_es` y `python -m anim3d.narrar itt_alarma_en`
Expected: `anim3d/out/itt_alarma_{es,en}/timing.json` con 8 frases cada uno, y 35-45 s de duración. Si dura más, acortar las frases.

- [ ] **Step 3: Escena.** En `itt_alarma.js`, el id sale de la página: `const EP = location.pathname.split('/').pop().replace('.html', '')`, y el idioma es `EP.endsWith('_en') ? 'en' : 'es'`. La coreografía va por número de frase: `const F = timing.frases; const s = i => F[i].start, e = i => F[i].end`. Los carteles con texto salen de `{es: 'PANADERÍA', en: 'BAKERY'}[lang]`. Para que `setup` cargue el timing correcto, pasar `EP` como `ep`.
  - **Una toma nueva cada 2-3 s.** Usar `makeCamera(camera, shots)` con `cut: true` en cada cambio y movimiento continuo (dolly, pan o crane) dentro de cada toma. Nunca dejar la cámara quieta.
  - **Lola actúa la frase:** cara y pose cambian en cada golpe (`setFace`, `ANIM`), y mira a cámara en los "…menos yo".
  - **Vecinos vivos:** cada uno con su fase (`k`) para que no se muevan sincronizados; nadie queda congelado en T-pose.
  - **Anticipación y rebote** en saltos y entradas (`squash`, `settle` y `back` de `lib/scene.js`).
  - **SFX** en cada acción (`sfx(t, 'pop'|'whoosh'|'boom'|…)`), y un riser antes del giro.

- [ ] **Step 4: Stills cada 1 s, en los dos idiomas, y autocrítica con el checklist de la Task 9 antes del render completo**

Run: `python -m anim3d.render itt_alarma_es stills 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 --cols 8`
Expected: `out/itt_alarma_es/hoja.jpg`. Revisarla entera y corregir.

- [ ] **Step 5: Render completo**, uno por vez:

Run: `python -m anim3d.render itt_alarma_es full`, luego `python -m anim3d.render itt_alarma_es wait` (repetir hasta "listo"). Recién ahí, lo mismo con `itt_alarma_en`.
Expected: `revision/inthistown/es/1_itt_alarma_es.mp4` y `revision/inthistown/en/1_itt_alarma_en.mp4`. En `medicion`: `quieto_pct` menor a 2, `cambio_cada_s` entre 1,8 y 3.

- [ ] **Step 6: GATE del usuario.** Mostrarle los dos videos. **FRENAR** hasta su OK o sus cambios. Iterar.

---

### Task 9: Checklist de pulido (se aplica a CADA episodio, empezando por el piloto)

Se escribe en `anim3d/inthistown/BRIEF.md` junto con lo aprendido en el piloto. Un episodio no está listo hasta que pasa TODO esto, revisado sobre la hoja de cuadros cada 1 s y sobre el video final:

- [ ] Cámara en movimiento en el cuadro 0, y ningún cartel grande antes de 2,5 s (§9).
- [ ] Corte o cambio claro de plano cada 2-3 s (`medir`: `cambio_cada_s` entre 1,8 y 3), y `quieto_pct` menor a 2.
- [ ] Lola es reconocible en cada plano donde aparece (coletas + mochila visibles) y tiene la cara que pide la frase.
- [ ] Nada atraviesa nada: manos en paredes, pies bajo el piso, personajes encimados.
- [ ] Ningún personaje congelado o en pose neutra mientras "pasa algo". Todos respiran o se mueven.
- [ ] Las coletas reaccionan a los giros y saltos (animación secundaria visible).
- [ ] Sombras presentes. Fondo sin huecos ni borde del mundo visible en ningún encuadre.
- [ ] El subtítulo no tapa la cara de Lola en los primeros planos (ajustar `caption.margin_v` o el encuadre).
- [ ] La versión EN muestra los carteles en inglés y la ES en español.
- [ ] Música del formato debajo de la voz (~15 dB), con SFX en cada acción y un riser antes del giro.
- [ ] El giro final se entiende SOLO con la imagen (prueba sin sonido sobre la hoja de cuadros).

---

### Task 10: Los otros 9 episodios

- [ ] **Step 1:** Escribir `anim3d/inthistown/BRIEF.md`, basado en `anim3d/BRIEF_LOTE5.md` pero para este canal, que incluya:
  - el patrón del piloto (archivos, nombres, comandos);
  - la fórmula;
  - el checklist de la Task 9;
  - las reglas de memoria y de render: un solo `full` a la vez, esperar con `wait`, y scripts propios en `scratchpad\<id>_wk\`.
- [ ] **Step 2:** Banco de 9 premisas (gancho + cadena + giro), escritas por el agente coordinador y variadas en escenario: fiesta, panadería, cancha, plaza, escuela, playa, nieve, mascotas, cumpleaños. Todas originales y ninguna copiada de un video existente. Pasarle la lista al usuario en texto (sin frenar: ver la memoria `preguntas-no-frenan-produccion`).
- [ ] **Step 3:** Un agente opus por episodio, **de a uno**, que siga el BRIEF y deje ES + EN listos con el checklist pasado. Si un episodio sale roto, lo arregla un agente; no se reporta como "salió mal" (memoria `episodios-rotos-resolver-no-reportar`).
- [ ] **Step 4:** Actualizar `revision/inthistown/index.html` (los 10 episodios, ES y EN uno al lado del otro) y avisarle al usuario.
- [ ] **Step 5:** Controlar la cuota semanal de Claude (`~/.claude/uso_actual.json` → `seven_day`) antes de cada agente: si está en 55 % o más, frenar y avisar (tope del usuario: 60 %).
