# Instrucciones comunes, lote 4 (4-dic-2026): episodio con el FORMATO DEFINITIVO

Producí UN episodio animado completo (el tema te lo da el mensaje que te lanzó) del proyecto
`C:\Users\accsoc\Desktop\yt short`. Usá Windows y PowerShell 5.1: sin `&&`, y antes de cada comando python,
`$env:PYTHONIOENCODING='utf-8'`. Respondé y escribí todo en español rioplatense.

## Antes de escribir nada, leé enteros
1. `anim3d/PAUTAS.md`, empezando por **"FORMATO DEFINITIVO (4-dic-2026)"**, que manda sobre todo lo demás. Después el resto, incluidos "Qué NO hacer" y "Prohibido".
2. `matriz/competencia-animados-2026-12-04.md`, por lo menos las secciones (b), (c) y (e), y `matriz/retro-animados-2026-12-04.md`.
3. `anim3d/eiffel.js` + `anim3d/episodes/eiffel/guion.json`: es el modelo visual aprobado.
4. El episodio propio que mejor retuvo en tu canal (te lo indica el mensaje), con su `.js` y su `guion.json`.

## Lo que este lote cambia respecto de los anteriores (resumen; el detalle está en PAUTAS §1-§8)
- **Primera frase** (≤20 palabras): verbo + acción concreta y rara + objeto, con un número si se puede, y sin nombre propio. **Frase 2**: sube la apuesta con "Y…" o "Pero…".
- **Desarrollo**: una cadena de "pero… así que…" de **5 a 9 eslabones**, y cada uno suma algo VISIBLE a la escena.
  - Antes del segundo 15, una **burla o reacción en diálogo** de alguien con autoridad.
  - Una **analogía casera** para explicar.
  - El porqué va recién en el último 15-20 %.
- **Cierre**:
  - Un hecho real de anclaje (año, lugar o cifra) en cartel, y después un **remate de ≤8 palabras**. La última imagen conecta con la primera.
  - **Ninguna pregunta en la voz.**
  - La `pregunta` del guion va al texto del post: de sí/no o de elegir entre dos, corta.
- **Largo**: historia y misterios **55-70 s** (180-230 palabras); faceless **45-60 s** (150-200 palabras). No se rellena con contexto; se agregan eslabones.
- **Pantalla**: máximo **4 carteles grandes** (el del cuadro 0 más 3). Las demás cifras van **como objetos de la escena** (pintadas, en una etiqueta, en una regla). Cada bando tiene un color de ropa fijo.
- **Título de `publicar`**: "[Verbo en pasado] [objeto con cifra]… y [consecuencia que contradice]", en tercera persona, con a lo sumo una palabra en MAYÚSCULAS.
- **`"variante"`** en el guion (te la da el mensaje):
  - `"compartir"`: en los últimos 1,5 s, después del remate y sin voz, va un cartel grande y legible "Mandáselo a alguien que…", completado según el tema, sin tapar caras.
    - `narrar` ya deja **1,8 s de silencio al final** cuando `variante` es "compartir". Si necesitás otro largo, poné `"cola_s"` en el guion. No pegues silencio a mano.
    - El cartel va en esa cola: después de que termina la voz de la última frase.
  - `"control"`: sin ese cartel.
- **`"lote": "lote-4"`**.

## Se mantiene (quejas ya marcadas por el usuario)
- **Cada dato tiene que ser verdadero y salir de algo que LEÍSTE en esta sesión.**
  - Usá WebSearch + WebFetch: Wikipedia en inglés o español más al menos otra fuente seria. Nada de Playwright.
  - Si algo está discutido, decilo ("no se sabe si…", "según…"). No inventes nombres, cifras, diálogos textuales ni detalles para que suene más fuerte.
  - La burla en diálogo puede ser una reacción verosímil y genérica, pero no se la atribuyas como cita textual a una persona real con nombre.
- **Tragedias con muertos reales**: contalas con respeto. Nada de humor sobre las víctimas, sin sangre y sin cuerpos explícitos.
- **Antes de guionar**, comprobá que no sea un tema repetido:
  - `ls anim3d/episodes`.
  - `yt-dlp "ytsearch10:<tema en español> short" --flat-playlist -J`. Si ya hay un Short animado del nicho con la MISMA mecánica, buscá otro ángulo del mismo hecho y anotalo en `notas`.
- **`tonos` en todas las frases**: `tension`, `intriga`, `impacto` en LA revelación (una o dos), `remate` y `normal`. Nunca dos especiales iguales seguidos. Poné un `riser_to` que termine justo cuando arranca la voz de cada `impacto`.
- **Cuadro 0**:
  - Es la imagen más fuerte, en movimiento, con el protagonista y el objeto clave ya en acción.
  - Personajes GRANDES, enteros o de medio cuerpo, centrados.
  - El cartel grande se lee desde el cuadro 0, sin fundido, sobre una superficie lisa, sin nada detrás ni encima.
  - Nunca una cara gigante cortada, ni personajes chiquitos o pegados al borde.
  - Al menos 4 cambios de imagen reales en los primeros 10 s.
- **Tomas**:
  - Cambian cada 1,5-2,5 s y hay acción en cada frase. Vale un plano más largo solo si el objeto crece a la vista.
  - Varios decorados, personajes grandes en la mayoría de las tomas.
  - Dentro del mismo lugar, zoom de un tirón o `glide`; `cut` solo al cambiar de decorado.
  - Nada de flashes fuertes.
  - Los `!` y `?` van al costado de la cabeza.
- **Nunca**:
  - un personaje cortado contra el borde;
  - un cartel tapado, duplicado, pálido o pegado al borde;
  - un plano vacío u oscuro;
  - un objeto o partícula gigante o borrosa.

  Las caras van de frente o a 3/4.

## Errores que ya aparecieron en este lote (revisalos en CADA hoja antes del render final)
- **Carteles y letreros cortados contra el borde**: "FICIAL", "NSTRUMENTOS", "CUARTE", "EMBRA". Todo texto, sea cartel grande, letrero de la escena o etiqueta, entra ENTERO con margen, también cuando la cámara se acerca o se mueve. Si el plano es cerrado, achicá el texto o sacalo de ese plano.
- **Cuadro 0 con el protagonista cortado a la mitad** o con un objeto gigante en primer plano tapándolo.
- **El cartel de compartir encimado** con otro letrero de la escena.
- **Texto de la escena encimado con el subtítulo**, que va abajo del centro.

## Pasos
1. Investigá y anotá las fuentes en `fuente`. Anotá en `notas` lo que dejaste afuera por dudoso.
2. Antes del `.js`, escribí la lista de tomas: una cada 1,5-2,5 s, cada una con su acción, marcando qué suma cada eslabón.
3. Escribí `anim3d/episodes/<ep>/guion.json`, `anim3d/<ep>.html` (desde `anim3d/plantilla.html`) y `anim3d/<ep>.js`.
4. Corré `python -m anim3d.narrar <ep>`. Si edge-tts tira `NoAudioReceived`, repetilo. Verificá el largo de tu canal y 3,1-3,5 palabras/s.
5. Hacé al menos TRES rondas de cuadros con `python -m anim3d.render <ep> stills t1 t2 ... --cols 6` (12 tiempos, incluido el 0). Mirá cada hoja con Read y corregí.
6. Corré `python -m anim3d.render <ep> full` y DESPUÉS, en otra llamada, `python -m anim3d.render <ep> wait`.
   - Los dos en PRIMER PLANO: la PC tiene 8 GB, va un solo render por vez y nunca `wait` en segundo plano.
   - Mirá `hoja_final.jpg` y la medición. Verificá también el cuadro 0 del mp4 final: `ffmpeg -v error -y -i <mp4> -vf "select='eq(n\,0)+eq(n\,30)',scale=270:-1,tile=2x1" -frames:v 1 c0.jpg`, en el scratchpad o en `anim3d/out/<ep>/`, y leelo.
   - Objetivo: movimiento ≥ 10, cambio de plano cada ≤ 2,5 s, cortes_fuertes ≤ 8 por minuto. Si el movimiento da < 9 o hay un error grave, corregí y re-renderizá.
7. **No hagas**:
   - encolar, publicar ni commitear;
   - tocar `anim3d/lib/`, `PAUTAS.md`, este archivo ni otros episodios;
   - dejar procesos, watchers ni monitores en segundo plano;
   - dejar backups dentro del proyecto;
   - ejecutar código en línea (`python -c`, `node -e`): un hook lo bloquea, así que escribí los scripts en archivos;
   - leer `.env` ni `secrets/`.

## Respuesta final (corta)
- La ruta del video.
- La medición.
- El título de `publicar`.
- La primera y la última frase.
- La duración.
- La variante.
- Las fuentes.
- Los datos que dejaste afuera por dudosos.
- Los defectos que quedaron, con el segundo.
