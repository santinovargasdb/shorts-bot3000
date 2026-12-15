# inthistown — brief de episodio (versión FINAL para publicar)

El usuario aprobó el look el 9-dic ("PERFECTO… muy convincente") y pidió **5 episodios que son los que se van a subir** cuando cree las cuentas. Los va a mirar uno por uno. **Tienen que ser la versión final**, no borradores: animación y visuales bien pulidos es lo que más le importa ("prácticamente igual de fluido que el video de referencia", "buen ojo al detalle").

## Leé antes de empezar (en este orden)
1. `anim3d/inthistown/FORMATO.md` — el formato a replicar, medido sobre la referencia. **Manda sobre cualquier otra cosa.**
2. Cabecera de `anim3d/lib/blocky.js` y de `anim3d/lib/pueblo.js` + la sección "Tercera pasada: estilo de avatar" de `.superpowers/sdd/task-2-4-report.md` — la API de personajes y escenarios.
3. `anim3d/itt_motion.js` — ejemplo real de escena con Lola, vecinos, cámara con cortes, `walkStop`, `snap`/`settle`.
4. `anim3d/lib/scene.js` (`setup`, `tag`, `sfx`), `anim3d/lib/kit.js` (`makeCamera`, `cutTimes`), `anim3d/armar.py` (qué efectos de sonido existen), `anim3d/render.py` (comandos).
5. Referencia para comparar calidad y ritmo (NO copiar la historia): `C:\Users\accsoc\AppData\Local\Temp\claude\C--Users-accsoc-Desktop-yt-short\3c0967d0-4e92-40ee-89d4-364c494d5678\scratchpad\reel_ej\` (`reel.mp4`, `cada_1s.jpg`, `mov_*.jpg`).

## Ya hay un episodio hecho: usalo de molde (ahorra la mayor parte del trabajo)
- **`anim3d/itt_pan.js`** es el molde de escena: copiá su estructura (cómo arma los planos por frase, los cortes, los "huss", el final).
- **`anim3d/lib/itt.js`**: motor de planos por frase (cortes sin latigazo, cuadros sueltos idénticos al video) y helpers. Usalo; si te falta algo, agregalo ahí sin romper lo que usa `itt_pan.js`.
- **`.superpowers/sdd/itt_pan-report.md`**: leelo ENTERO antes de escribir código. Tiene las trampas ya resueltas (postes de luz, zoom en interiores, objetos en la mano, BOM de PowerShell, hooks) y el patrón que funcionó.
- **Escenarios disponibles** en `lib/pueblo.js`: calle, plaza, casaLola, fiesta, panaderia, cancha, y los nuevos `cuadra`, `bingo`, `despacho`, más `PROPS`. Reutilizá todo lo que puedas.
- **Scripts de revisión** ya hechos en `scratchpad\itt_pan_wk\` (`hoja.py`, `tira.py`, `seguidos.py`, `huss.py`, `huss_fix.py`, `env.py`): copialos a tu carpeta y adaptalos, no los reescribas.
- **Subtítulo**: usá `"caption": {"font_size": 78, "margin_v": 790, "outline": 6}` (reemplaza el del ejemplo de abajo).
- **"Huss"**: Whisper no reconoce la palabra y `narrar` la reparte pareja dentro de la frase. Después de narrar hay que medir los "huss" en el audio y corregir `timing.json` y `captions.ass` (eso hace `huss_fix.py`).
- **Errores del episodio 1 que no hay que repetir**: (a) dejar aire después de la última frase para que el plano final dure al menos 1,2 s (pedilo con `"cola_s": 1.2` en el guion); (b) ningún plano de más de 2,5 s fuera del montaje: si una frase es larga, partila en dos planos; (c) revisá EN con el mismo rigor que ES (tiras de 12 cuadros en 3 cortes); (d) Lola tiene que estar en cuadro en los momentos clave de su historia.
- **Economía**: la cuota del usuario es limitada. No releas archivos que ya leíste, mirá hojas (muchos cuadros en una imagen) en vez de cuadros sueltos, agrupá correcciones y renderizá cada idioma la menor cantidad de veces posible. La vara de calidad no baja.

## Decisiones cerradas del usuario
- **Protagonista: Lola** (nena/adolescente, coletas violetas, mochila naranja, curitas; picante, rebelde, siempre con un plan). Narra en primera persona. `LOOKS.lola`.
- **Estilo de los personajes: avatar de bloques del género** (ya está en `blocky.js`; no lo cambies).
- **Formato: calcado de la referencia** → `FORMATO.md`: 55-62 s, 34-40 frases muy cortas, **un plano por frase** (corte cada ~1,7 s), escalada en lista, final de frases cada vez más cortas.
- **Sonido-firma: "huss huss huss"**, dicho por Lola. Aparece en el segundo ~2, vuelve en el choque y en el montaje, y es el remate final. En cada episodio "huss" es el sonido que hace Lola mientras hace LO SUYO (lo que hace en vez de lo que hace el pueblo).
- **Voz: `gemini:Aoede`** en los dos idiomas (Leda fue descartada por sonar argentina). Dirección en español: "Acento neutro de doblaje mexicano, sin rasgos argentinos."
- **RECETA DEL HUSS (aprobada de oído por el dueño, 9-dic; MANDA sobre cualquier otra mención de "Huss. Huss. Huss." en este brief):** el trío se DICE de corrido, gritado y con energía, como alentando en un pique. En el texto para la voz va `¡Jus jus jus!` en español y `Huss huss huss!` en inglés, sin puntuación interna; la dirección suma "cada exclamación de tres palabras repetidas va gritada, rapidísima y de corrido, sin pausa". Después de narrar: silencio de 0,22 s antes de cada trío, tono ×1,09 solo en el trío, y el subtítulo dice "huss". Todo eso lo hace `scratchpad\itt_revoz_wk\huss_pique.py` (+ `prep_guion.py`, `verif.py`); cómo usarlo: `.superpowers/sdd/itt_revoz_aoede-report.md`. Correr `verif.py` SIEMPRE después (la detección automática falló dos veces en inglés). Objetivo: trío de ~0,7 s (en la re-voz de itt_perro ES salió 0,84-0,91 s, lento: si pasa de 0,8 s, acelerá solo el trío con atempo). Ejemplo ya hecho con esta receta: itt_perro ES/EN. Muestra aprobada: `revision\inthistown\prueba_huss\v3_agudo_suave.mp3`.
- **EL HUSS ES UN ARCHIVO FIJO (decisión del dueño, 9-dic noche; MANDA sobre la receta de arriba):** "sin importar el tono o cómo esté hablando en el momento, el huss huss huss tiene que salir igual al que elegí". La voz no repite la misma interpretación en cada narración (en `itt_huss` salió 5 dB menos gritado que la muestra). Por eso CADA trío de huss de CADA episodio, en español y en inglés, se REEMPLAZA en la narración por `anim3d/inthistown/huss_aoede.wav` (0,66 s; es la toma aprobada, ya con el tono ×1,09). En el guion el trío se sigue escribiendo `¡Jus jus jus!` / `Huss huss huss!` para que la voz deje el hueco; después de narrar se corta lo que dijo la voz y se pega el archivo, con 0,22 s de silencio antes, pico unos 2 dB por encima del pico de la frase anterior, y se corrigen `timing.json`/subtítulos ("huss"). No aplicar otro cambio de tono. **Velocidad: pegarlo con `atempo=1.12` (queda en 0,59 s)**; el dueño pidió que el trío dure ~0,8 de lo que duraba.
- **HUSS SINCRONIZADO CON LA ACCIÓN (regla del 11-dic, ver GUIONES_META.md):** como el trío es siempre el mismo archivo (`huss_aoede.wav` a ×1,12, recortado = **0,58 s**), sus tres ataques caen siempre a **+0,027 s, +0,219 s y +0,386 s** del inicio del trío (medido sobre la forma de onda, envolvente RMS de 2 ms; comprobado por correlación en las narraciones de itt_espera/itt_presupuesto, ±4 ms). En la escena: `import { golpesHuss, inicioTrioHuss, HUSS_ATAQUES, HUSS_DUR, saltitoHuss } from '/lib/itt.js'`; `const gs = golpesHuss(inicioTrioHuss(HUSS[i]))` (HUSS = `episodes/<ep>/huss.json`; t0 = huss.json[i][0] − 0,03) → el IMPACTO de cada golpe (pies en el piso, manos en la masa) va EN `gs[n]`, y los cortes de los mini-planos y los globos "HUSS!" también (`plano({ t: gs[n] })`, `globoPop(b, t, gs[n] - 0.03)`). `saltitoHuss(t, gs)` da `{ y, crouch }` de un saltito seco que aterriza en cada golpe (para vecinos que festejan). Los `sfx` del trío se dejan en los tiempos de huss.json (no cambian el audio).
- **ESTILO VISUAL = `v4` (10-dic):** avatar clásico de 6 piezas, aristas vivas, cara calcomanía, plástico mate. Es el interruptor de `anim3d/lib/blocky.js`; detalles y problemas conocidos en `.superpowers/sdd/lookdev-roblox4-report.md`. Todo episodio se renderiza en v4.
- **TRAMAS META (9-dic):** las tramas "de manual" fueron juzgadas aburridas. Los episodios nuevos rompen la cuarta pared; guiones e ideas en `anim3d/inthistown/GUIONES_META.md`. Si tu episodio tiene guion ahí, usalo tal cual (podés ajustar el largo de alguna frase para la duración, no la historia ni los chistes).
- **Música: `music/inthistown/fallen_down.mp3`** ("Fallen Down", elegida por el usuario). Dura 62,3 s: el episodio no puede pasar de 62 s.
- **Dos idiomas**: ES y EN, la misma animación.

## AUDIO ORIGINAL BRAINROT (decisión del usuario 12-dic)
**Cambia la regla de "nunca audio original"**: cada vez que Sahur o Tralalero dicen SU frase, va el **fragmento de voz ORIGINAL del meme** (el usuario asume el riesgo de copyright; ya avisado). **El TTS `tung_sahur.wav` (y `_dos`, `_uno`, `_susurro`) queda DESCARTADO** para la voz: no se usa más. Lo único que sigue sirviendo de la sección de abajo es `tung_sahur_madera.wav` (golpes de madera sintéticos, sin voz) para los tríos compartidos con Lola. Todos: 44,1 kHz mono, −14,4 LUFS (igual que `huss_aoede.wav`), pico ≤ −2,4 dBFS, se pegan TAL CUAL (sin atempo ni cambio de tono), con 0,22 s de silencio antes, como el huss. Fuentes: `refs_brainrot/AUDIO_FUENTES.txt`.
- **`sahur_tung3_original.wav`** (0,872 s) — solo los tres "tung" (voz TTS indonesia del meme, sin madera). **Para los tríos de tung** con golpe de bate (`itt_sahur` 15 y 47; `itt_duelo` 24, 27, 36). Golpe = arranque de la vocal de cada tung: **+0,104 / +0,368 / +0,644 s** (`TUNG_ORIG_ATAQUES`); la "t" en 0,05 / 0,32 / 0,59 (`TUNG_ORIG_VOZ`, la boca abre ahí). Paso ~0,27 s (más rápido que el TTS): en la escena `const gs = golpesTungOrig(t0)` (= `golpesTung(t0, { original: true })`) y `sahur.anim(t, { golpe: golpeBate(t, gs, TUNG_ORIG_BATE) })` — **hace falta `TUNG_ORIG_BATE` (sube 0,2)**: con el `sube` 0,3 de siempre el bate no llega a 1 en los dos primeros golpes (probado).
  - `sahur_tung2_original.wav` (0,582 s, los dos primeros, cortado seco antes de la 3.ª "t") → `itt_duelo` 45 (el bate se parte). Golpes `golpesTungOrig(t0).slice(0, 2)`.
  - `sahur_tung1_original.wav` (0,300 s, un solo tung) → `itt_duelo` 55 y 62. Golpe `golpesTungOrig(t0).slice(0, 1)`.
  - Fuerte (`itt_duelo` 27): `volume=3dB,alimiter` en la mezcla. Susurrado (`itt_duelo` 36): `highpass=f=250,lowpass=f=3500,volume=-8dB`. "Puf" en las almohadas (`itt_sahur` 47): `lowpass=f=600,volume=-10dB`. El archivo no cambia.
- **`sahur_original.wav`** (2,995 s) — el arranque completo del meme: "tung" ×9 + "sahur". Vocales de los tung en `SAHUR_ORIG_TUNGS`; la "s" de sahur en 2,42 y su "a" en 2,51 (`SAHUR_ORIG_SAHUR`). Para cuando se presenta al personaje o en el gancho, si el montaje lo permite (ver lista de frases en `.superpowers/sdd/brainrot-audio-original-report.md`).
- **`sahur_corto_original.wav`** (1,325 s) — "tung tung tung sahur" (los 3 últimos tung + sahur, del mismo audio). Vocales `SAHUR_CORTO_TUNGS` = 0,052/0,336/0,582; sahur s 0,75 / a 0,836. Versión corta del nombre: entrada de Sahur, remates.
- **`tralalero_original.wav`** (1,570 s) — "tralalero tralala" (voz TTS italiana del meme; cortado ANTES de lo que sigue en el original, que es una blasfemia). Vocal de "tra" en 0,30 s. Para Tralalero diciendo su frase.
- **Calidad**: Sahur tiene debajo un zumbido grave (~40-50 Hz, −20 dB) que se sacó con un paso-alto de 90 Hz; arriba de 150 Hz el fondo queda ~33 dB por debajo de la voz (limpio). Tralalero tiene una música de fondo muy baja (~22 dB bajo la voz, nota en 262 Hz) que no se puede sacar sin separador de IA; dentro del fragmento casi no hay huecos, así que casi no se oye; con la música del episodio encima desaparece. Es TTS de meme: suena robótico a propósito.
- Muestras: `revision/inthistown/muestras_tung/original/` (cada fragmento en mp3 + `duelo_huss_tung_original.mp3` = huss → tung → HUSS → TUNG).

## TUNG DE SAHUR — ARCHIVO FIJO (12-dic; para los largos con featuring: `itt_sahur`, `itt_duelo`)
> **DESCARTADO para la voz el 12-dic** (ver "AUDIO ORIGINAL BRAINROT" arriba). Solo sigue vigente `tung_sahur_madera.wav` para los tríos compartidos.

Misma filosofía que el huss: el "tung tung tung" de Sahur sale SIEMPRE igual porque es un archivo fijo. Nunca el audio original del meme.
- **Archivo: `anim3d/inthistown/tung_sahur.wav`** (v2, **1,18 s**, 24 kHz mono, pico −1 dBFS). Lo que manda es que se ENTIENDA "TUNG" (es el nombre del personaje). Es la voz de Gemini **`Charon`** diciendo "tung" con la "ng" marcada: 3 sílabas de una toma, sin cambio de tono, con un realce de +5 dB en 2 kHz. **Un tung cada 0,40 s**, con **0,08 s de silencio antes de cada "t"** (sin ese silencio la "t" no se oye y suena "tum/dom") y la cola nasal "-ng" entera. Más tres golpes de madera hueca **sintetizados por código** (fundamental 150 Hz, oscuros, casi sin clic, −9 dB bajo la voz, los tres idénticos), que caen **0,09 s después de cada "t"**, sobre la vocal: si caen junto con la "t", la tapan ("dong/bong"). Va seco, sin eco. La v1 (0,79 s, paso 0,25) quedó descartada porque se oía "tum": `revision/inthistown/muestras_tung/descartado_v1_tum.mp3`.
- **Se pega TAL CUAL** (a diferencia del huss: sin `atempo` ni cambio de tono). En el guion la frase se escribe `"Tung… tung… tung…"` (o `TUNG…` / `tung…` según la variante) solo como marca; Sahur no la narra: se pega el archivo en el hueco (silencio de 0,22 s antes, como el huss) y el subtítulo dice "tung".
- **Golpes fijos (impacto del bate = madera): +0,110 s, +0,510 s y +0,910 s** desde el inicio del archivo (`TUNG_ATAQUES`). La voz arranca ("t") en +0,020 / +0,420 / +0,820 (`TUNG_VOZ`). Son los tiempos de construcción, medidos sobre la forma de onda (detector 25 % de la envolvente RMS de 2 ms: madera 0,106/0,506/0,906, voz 0,016/0,416/0,820). En la escena: `import { golpesTung, TUNG_ATAQUES, TUNG_VOZ, TUNG_DUR, golpeBate } from '/lib/itt.js'`; `const gs = golpesTung(t0)` (t0 = donde se pegó el wav) y `sahur.anim(t, { golpe: golpeBate(t, gs) })` → la punta del bate toca el piso EN cada `gs[n]` (vale 1,0 en los tres cuadros del golpe con el `sube` por defecto; probado). `TUNG_BATE` queda como alias compatible (`{ sube: 0.3 }`, igual al defecto). Temblor de cámara, cortes de mini-plano y globos "TUNG!" en `gs[n]`; la boca de Sahur (`boca`) abre en `TUNG_VOZ`.
- **Variantes (todas sacadas del MISMO archivo, mismos tiempos; no regrabar):**
  - `tung_sahur_madera.wav` — solo los golpes de madera, sin voz (es la pista de madera de la mezcla, al mismo nivel que dentro de ella; pico −11,7 dBFS: en los tríos compartidos subila unos +6 dB). Para los **tríos compartidos con Lola** (`itt_sahur` 62, `itt_duelo` 63, Notas F4) los golpes van en los tiempos del HUSS. Como los pasos son distintos (huss 0,19/0,17 s, tung 0,40 s), **cortá el archivo en tres golpes** (`atrim` de 0–0,40, 0,40–0,80 y 0,80–fin, con `afade` de salida de 10 ms; cada golpe arranca 0,11 s después de su corte) y pegá cada uno en su `golpesHuss(t0)[n] − 0,11`. Si se comen el huss, bajalos.
  - `tung_sahur_susurro.wav` — ~7,5 dB menos de RMS, sin graves (paso-alto 250 Hz) y apagado (paso-bajo 3,5 kHz). Para `itt_duelo` 36. (Para el "puf" de `itt_sahur` 47 —paso-bajo y −10 dB— aplicalo en la mezcla sobre el archivo fijo: `lowpass=f=600,volume=-10dB`.)
  - `tung_sahur_uno.wav` — un solo tung (0,41 s, cortado 12 ms antes de la 2.ª "t"). Para `itt_duelo` 55 y 62. Golpe: `golpesTung(t0).slice(0, 1)`.
  - `tung_sahur_dos.wav` — los dos primeros, cortado seco antes de la 3.ª "t" (0,81 s). Para `itt_duelo` 45 (el bate se parte en el 2.º). Golpes: `.slice(0, 2)`.
  - **Fuerte** (`itt_duelo` 27): el archivo fijo con +3 dB en la mezcla (`volume=3dB,alimiter`) + temblor grande; el archivo no cambia.
- Muestras para escuchar: `revision/inthistown/muestras_tung/` (`tung_solo_x3.mp3`, cada variante en mp3, `duelo_huss_tung.mp3` = huss → tung → HUSS → TUNG, y `finalista_A/B/C.mp3`: A = el elegido; B = madera más fuerte y con clic, +0,05 s; C = madera solo en el 3.er tung). **Lo decide el oído del dueño**: si elige B o C, se rearma con `variantes.py n2|p3` y cambian los golpes (B: 0,07/0,47/0,87). Scripts e informe: `.superpowers/sdd/tung-sahur-report.md`.

## Archivos de un episodio `<slug>` (ejemplo: `itt_pan`)
- `anim3d/episodes/<slug>_es/guion.json` y `anim3d/episodes/<slug>_en/guion.json`
- `anim3d/<slug>.js` — UNA escena para los dos idiomas
- `anim3d/<slug>_es.html` y `anim3d/<slug>_en.html` — copias de `plantilla.html` que cargan `/<slug>.js`
- Salida: `revision/inthistown/es/<orden>_<slug>_es.mp4` y `revision/inthistown/en/<orden>_<slug>_en.mp4`

### guion.json
```json
{
  "canal": "inthistown_es",
  "idioma": "es",
  "lote": "inthistown",
  "orden": 1,
  "titulo": "En este pueblo todos ___… menos yo",
  "voz": "gemini:Aoede",
  "direccion": "(ver abajo)",
  "musica": "music/inthistown/fallen_down.mp3",
  "subtitulo_minuscula": true,
  "caption": {"font_size": 60, "margin_v": 900, "outline": 5},
  "publicar": {"titulo": "…", "resumen": "…"},
  "frases": ["…", "…"]
}
```
- EN: `"canal": "inthistown_en"`, `"idioma": "en"`.
- **Las dos versiones tienen EXACTAMENTE la misma cantidad de frases**, y la frase N dice lo mismo en los dos idiomas (la escena coreografía por número de frase). El inglés no es traducción literal: que suene natural y con gracia.
- `caption`: el subtítulo de la referencia es de UNA palabra, minúscula, blanco con borde oscuro, chico y al centro de la pantalla. Ajustá `font_size` y `margin_v` mirando un cuadro contra `reel_ej/f9.jpg` hasta que se vea igual, y que no tape la cara de Lola en los primeros planos (mové el encuadre, no el subtítulo).
- `publicar.titulo`: "En este pueblo todos ___… menos yo" / "In this town everybody ___… except me". Sin la palabra Roblox.
- **`direccion`** (la voz a veces la LEE EN VOZ ALTA al principio; el motor recorta todo lo anterior a la primera palabra del guion, pero para que alinee bien la dirección NO puede contener palabras que estén en las primeras frases del guion — nada de "pueblo", "todos", "menos", "town", "everybody", "except"):
  - ES: `"Interpreta a una chica adolescente, pícara y segura de sí misma, que relata una anécdota propia. Acento neutro de doblaje mexicano, sin rasgos argentinos. Ritmo rápido, tono seco y sarcástico, frases cortadas, sin cantar."`
  - EN: `"Perform as a sassy, confident teenage girl recounting her own story. American accent. Fast pace, deadpan, clipped sentences, no singing."`

### Guion: reglas
- Seguí la tabla de estructura de `FORMATO.md` tramo por tramo (gancho → qué hago yo + huss → choque → a alguien con poder le gusta → montaje → escalada en lista de 5-6 vecinos → me buscan → final de 5-6 frases de 2-4 palabras → huss).
- 185-205 palabras en total (la voz va a ~3,35 palabras/s), 34-40 frases de 3-10 palabras.
- Historia ORIGINAL sobre la premisa que te tocó. No copies la historia de la referencia (entrenar de noche / fiesta / DJ) ni las de SoyGelo. Humor absurdo, apto para todo público, sin marcas reales.
- "huss huss huss" va como frase propia (`"Huss. Huss. Huss."`), 4 veces en el episodio.
- Que el remate se entienda mirando sin sonido.

## Orden de trabajo
1. **Guiones ES y EN** → **narrá los dos enseguida** (`python -m anim3d.narrar <slug>_es`, después `<slug>_en`): la cuota de voz es chica y la comparte otro proceso. Si da 429 en todas las claves, seguí con la escena usando tiempos estimados y avisá en el informe (se narra cuando se renueve la cuota, ~05:00 AR).
   - Verificá cada narración: `out/<ep>/timing.json` tiene todas las frases, dura 55-62 s y `words[0]` es la primera palabra del guion. Escuchá con Whisper los primeros 5 s de `narration.m4a` si dudás de que la voz haya leído la dirección.
   - Si dura más de 62 s, acortá frases y volvé a narrar (cada intento gasta cuota: afiná el largo ANTES contando palabras).
2. **Escena** `<slug>.js`:
   - `const EP = location.pathname.split('/').pop().replace('.html', '')`, idioma = `EP.endsWith('_en') ? 'en' : 'es'`, y `setup(EP, …)` para que cargue el timing de ese idioma.
   - Coreografía por número de frase: `F = timing.frases`, plano i = `[F[i].start, F[i].end)`. Nunca por segundos fijos (ES y EN duran distinto).
   - **Un plano por frase**, con corte seco y cámara en movimiento dentro del plano (acercarse, girar, seguir). Los "huss huss huss" son 3 golpes: un mini-corte o un golpe de cámara por cada "huss", como la referencia.
   - Después de cada corte asentá a los personajes (`snap` / `settle`): que no se vea el latigazo de los resortes.
   - Lola actúa cada frase (cara + pose + mirada a cámara en "…menos yo"). Sin codos no existe "brazos cruzados": el enojo va con cara y postura.
   - En la escalada, cada vecino en SU lugar (un escenario o un rincón distinto por frase). Si falta un escenario, **agregalo a `lib/pueblo.js` como función nueva** (no cambies las que existen: otros episodios las usan) con el mismo nivel de detalle y la misma paleta.
   - Carteles con texto según el idioma (`{es: 'PANADERÍA', en: 'BAKERY'}[lang]`). Sin logos ni marcas reales, sin la palabra Roblox.
   - Efectos de sonido en cada acción (`sfx(t, nombre)`), golpe en cada "huss", silencio antes del remate.
3. **Cuadros de control**: `python -m anim3d.render <slug>_es stills …` con un cuadro por plano (el punto medio de cada frase) → mirá la hoja ENTERA y corregí. Repetí con `_en` (alcanza con verificar carteles y que los planos calcen con la voz).
4. **Render completo, de a uno**: `python -m anim3d.render <slug>_es full` y `… wait` hasta `listo`; recién después `<slug>_en`. **Nunca dos `full` a la vez** (PC de 8 GB; otro proceso, la "re-voz", usa la misma fila: esperar 10-30 min es normal).
5. **Revisión del video final** (los dos idiomas): sacá con ffmpeg tiras de 12 cuadros seguidos en 5-6 momentos y un cuadro por segundo, y pasá la lista de abajo. Lo que falle se corrige y se vuelve a renderizar. No entregues con defectos conocidos que se puedan arreglar.

## Lista de pulido (todo tiene que cumplirse)
- [ ] 55-62 s; 34-40 planos; ningún plano de más de 2,5 s salvo el montaje; `medicion.quieto_pct` < 2.
- [ ] La cámara se mueve en todos los planos, desde el cuadro 0.
- [ ] Lola es lo primero que se ve en cada plano donde está (color, luz, encuadre), y su cara corresponde a la frase.
- [ ] Nada atraviesa nada (brazos en torsos, pies bajo el piso, personajes encimados, cabezas en techos).
- [ ] Ningún personaje congelado: todos respiran, parpadean o hacen algo; los vecinos no se mueven sincronizados.
- [ ] Coletas y mochila reaccionan a giros, saltos y frenadas; los pies no patinan.
- [ ] Sin latigazos de resortes en el primer cuadro después de un corte (revisar las tiras de 12 cuadros en 3 cortes).
- [ ] Fondos completos: sin huecos, sin borde del mundo, sin cielo vacío ocupando media pantalla.
- [ ] El subtítulo se parece al de la referencia y no tapa caras.
- [ ] Carteles en el idioma de cada versión.
- [ ] Voz arranca en el cuadro 0 con la frase 1 (sin la dirección leída), música debajo de la voz, efectos en las acciones, silencio antes del último "huss".
- [ ] El remate se entiende sin sonido.
- [ ] Comparado lado a lado con `reel_ej/cada_1s.jpg`: densidad de planos, vida del fondo y claridad de lectura al mismo nivel o mejor.

## Reglas del proyecto
- Windows + PowerShell 5.1 (sin `&&`); antes de Python: `$env:PYTHONIOENCODING='utf-8'`. Un hook bloquea `python -c` y heredocs: usá archivos `.py`.
- Scripts temporales tuyos en `C:\Users\accsoc\AppData\Local\Temp\claude\C--Users-accsoc-Desktop-yt-short\3c0967d0-4e92-40ee-89d4-364c494d5678\scratchpad\<slug>_wk\`.
- **Sin commits ni `git add`.** No toques `channels_registry.py`, `daily_post.py`, `anim3d/aprobados.json`, `anim3d/cola.py`, ni `lib/kit.js`, `lib/toon.js`, `lib/decor.js`, `lib/scene.js`, `capture.mjs`, `render.py`, `narrar.py`, `armar.py`, ni episodios que no sean el tuyo. `lib/blocky.js` y `lib/pueblo.js`: solo agregados compatibles (no cambies lo que ya usan otros episodios); si encontrás un bug ahí, arreglalo sin cambiar la interfaz y contalo.
- No encoles ni publiques nada: no hay cuentas todavía.
- No lances agentes ni otros procesos pesados.
- Si algo sale roto, se arregla; no se entrega con "salió mal".

## Informe
`.superpowers/sdd/<slug>-report.md`: la historia en 3 líneas, duración y cantidad de planos de cada idioma, `medicion` de cada render, escenarios o funciones nuevas agregadas a las librerías, resultado de la lista de pulido punto por punto, defectos que queden (con el segundo exacto) y lo que aprendiste que le sirva al próximo episodio. Devolvé solo: estado (DONE / DONE_WITH_CONCERNS / NEEDS_CONTEXT / BLOCKED), rutas de los dos mp4 y defectos o dudas.
