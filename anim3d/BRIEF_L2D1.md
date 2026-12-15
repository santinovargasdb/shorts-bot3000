# Instrucciones comunes, lote L2D-1 (15-dic-2026): primeros episodios con el LOOK DEFINITIVO

El usuario decidió el 15-dic que todo episodio nuevo se hace con el look "fondo 3D pulido + personajes 2D de fibrón"
(`lib/look2d.js`). Este lote chico (6 episodios, 2 por canal) sirve para **medirlo contra el look viejo**: van a salir
adelantados en la fila. Respondé en español rioplatense. Proyecto: `C:\Users\accsoc\Desktop\yt short`. Windows,
PowerShell 5.1: sin `&&`, y antes de cada python, `$env:PYTHONIOENCODING='utf-8'`.

Hacés UN episodio completo, de punta a punta: tema, guion con fuentes, voz, escena, cuadros de control y render.

## Leé primero (en este orden)
1. `anim3d/PAUTAS.md`: la sección **"LOOK DEFINITIVO (15-dic-2026)"** (cómo se escribe la escena y el vestuario
   disponible), **"FORMATO DEFINITIVO" §1 a §10** (tema, gancho, desarrollo, cierre, largo, primer segundo, retención),
   "Qué NO hacer" y "Guion" (el formato de `guion.json`). La sección "Escena" vieja NO se usa.
2. **`anim3d/l2d_harina.js` entero** (episodio modelo) y su `anim3d/episodes/l2d_harina/guion.json`.
3. `anim3d/lib/look2d_kit.js` entero y el encabezado + `montar()` + `personaje()` de `anim3d/lib/look2d.js`.
4. Si existen: `matriz/competencia-animados-2026-12-04.md`, `matriz/retro-animados-2026-12-04.md` y
   `matriz/primer-segundo-2026-12-07.md` (qué temas y qué arranques funcionan).
5. `anim3d/BRIEF_LOTE4.md`, sección "Errores que ya aparecieron".

## Tema y guion
- El canal y el número de `orden` te los da el mensaje. Elegí el tema con PAUTAS §1: **peligro o apuesta física**, o un
  don nadie que resuelve con ingenio lo que la autoridad no pudo. Misterios: enigma que se RESUELVE al final.
- **Nada repetido**: mirá `anim3d/episodes` (cada carpeta es un tema ya hecho) y `anim3d/banco`. Buscá el tema con
  `yt-dlp "ytsearch10:<tema> short" --flat-playlist -J` para no copiar la premisa de otro canal.
- Apenas elijas, creá `anim3d/episodes/<id>/guion.json` (aunque sea con el título): otro agente trabaja en paralelo en
  otro canal y así ve que ese tema ya está tomado. `<id>`: una palabra corta en minúsculas, sin tildes ni `l2d_`.
- **Cada dato sale de una fuente que abriste y leíste** (Wikipedia + al menos otra). Anotá las URLs en `fuente` y lo
  dudoso o descartado en `notas`. Nada inventado, ninguna cita atribuida a una persona real si no está documentada.
- Campos: `"canal"`, `"orden"`, `"lote": "l2d-1"`, `"variante": "control"`,
  `"voz"`: `"gemini:Puck"` (faceless e historia) o `"gemini:Sadachbia"` (misterios),
  `"musica": "music/explicativo/numbers_temporex_instrumental.mp3"` (SIEMPRE esa), `"caption": {"margin_v": 250}`,
  `publicar.titulo` con el formato de §7, `publicar.resumen`, `pregunta` fácil de contestar.
- **Español neutro** (sin voseo ni argentinismos) y sin frases empalagosas. Largo: faceless 45-60 s (150-200 palabras);
  historia y misterios 55-70 s (180-230 palabras). El desenlace va AL FINAL (§10): después del remate no se agrega nada.
- `python -m anim3d.narrar <id>` (en primer plano; tarda porque transcribe). Si falla por cuota (429), esperá unos
  minutos y reintentá hasta 3 veces; si sigue, avisalo y no cambies de voz.

## Escena (con el look nuevo)
- `anim3d/<id>.html` desde `anim3d/plantilla_l2d.html`, y `anim3d/<id>.js` con `montar('<id>')`.
- **Vestuario**: solo el de la lista de PAUTAS. Armá cada personaje para que se lea quién es (época, oficio) y poné a
  los bandos de colores distintos. Si el tema pide algo que no existe (un animal, un uniforme raro), resolvelo con lo
  que hay o elegí otro tema: NO dibujes piezas nuevas ni armes personajes con cajas.
- Objetos y animales que no existan: geometría simple con material `toon(...)`, cuidados y legibles; lo importante,
  con textos reales (`texto(...)`) y cifras como objetos de la escena.
- Lecciones de la prueba (ya te ahorran rondas):
  - Coordenadas de Blender: x derecha, **y hacia el fondo**, z arriba. La cámara mira hacia +y, a z ≈ 2,1-2,3.
  - **Planos generales con `des: 0.3`-`0.4`**; primerísimos planos de algo chico con `foco` y `des: 2.2`.
  - **Nadie cortado contra el borde** del cuadro: es el error más común. Revisalo en cada ronda de cuadros.
  - A la sombra, `pbr` y `liso` quedan casi negros: lo que tiene que verse (piedra, costal, tronco) va en `toon`.
  - Un grupo por decorado (`en(new THREE.Group())`) y prender solo el que está en cámara.
  - Explosión = `explosion()` + llamas con rebote + escombros + `k.destello` + `k.sacudir`. Cada destello cuenta como
    corte fuerte: no abuses.
  - Interior = piso + pared del fondo con ventanas + laterales + techo.
- Primer segundo (§9): **ningún cartel antes de 2,5 s**; cámara y acción ya en movimiento en el cuadro 0.
- Carteles grandes: máximo 3-4. `cut: true` solo al cambiar de decorado, y **no más de 8 cortes fuertes** en total.

## Control y render
1. Al menos **3 rondas** de `python -m anim3d.render <id> stills <t1> <t2> ... --cols 6` (máx. 12 tiempos por ronda;
   incluí 0, 0.5, 1 y 2.5). Mirá `anim3d/out/<id>/hoja.jpg` con Read y corregí. Si la página tira error, sale en la
   salida del comando.
2. **UN solo** `python -m anim3d.render <id> full`. Después `python -m anim3d.render <id> wait`, en primer plano, y
   repetilo hasta que diga `listo` o `error`: con este look el render tarda **~40 minutos** más la espera de la fila
   (hay otros episodios renderizando; va por orden de llegada). No lances otro `full`.
3. Mirá `anim3d/out/<id>/hoja_final.jpg`. Objetivo: movimiento ≥ 10, cambio de plano ≤ 2,5 s, cortes fuertes ≤ 8,
   quieto < 1 %. Si no llega pero se ve bien, dejalo y anotalo en `notas`. Renderizá de nuevo SOLO si hay un error
   grave (cara tapada, algo roto, texto ilegible).

## Prohibido
No encoles, no publiques, no commitees. No toques `lib/`, `PAUTAS.md`, `narrar.py`, `voz_gemini.py`, `look2d_tools/`
ni otros episodios (hay otra sesión trabajando en esta carpeta: no borres ni edites archivos que no sean los tuyos).
No leas `.env` ni `secrets/`. No uses Blender. No lances agentes.

## Respuesta final (corta)
- Id del episodio, ruta del video y medición (movimiento, cambio, cortes, quieto).
- Duración y palabras/s de la voz. Título.
- Primera frase y lo que se ve en el segundo 0.
- Personajes (vestuario usado) y decorados.
- Fuentes.
- Defectos que quedaron, con el segundo.
