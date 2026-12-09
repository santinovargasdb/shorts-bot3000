# Instrucciones comunes, lote 5 (8-dic-2026): voz nueva + primer segundo, en los 3 canales

Este lote aplica el paquete aprobado por el usuario el 8-dic para subir el "se quedan a mirar" de YouTube, que
hoy está en el 53 %: la mitad desliza en el primer segundo o dos. Respondé en español rioplatense.
Proyecto: `C:\Users\accsoc\Desktop\yt short`. Windows, PowerShell 5.1: sin `&&`, y antes de cada python,
`$env:PYTHONIOENCODING='utf-8'`.

## Leé primero
1. `anim3d/BRIEF_LOTE4.md` entero: vale TODO, salvo lo que este archivo cambie. Incluye la sección "Errores que ya aparecieron", con el máximo de cortes y los carteles al borde.
2. `anim3d/PAUTAS.md`: "FORMATO DEFINITIVO" §1-§8 y **§9 "El primer segundo"**, que manda.
3. `matriz/primer-segundo-2026-12-07.md`: el diagnóstico del primer segundo, la sección de diferencias y la de recomendaciones.
4. El episodio modelo de faceless con mejor ritmo: `anim3d/nitrogeno.js` + su guion (movimiento 16,5, cambio cada 0,7 s).

## Lo que cambia en este lote
- **El guion YA EXISTE y está verificado** en `anim3d/banco/<id>/guion.json`, con sus fuentes, sus `notas` y un plan de `tomas`. Copialo a `anim3d/episodes/<id>/guion.json` y ajustá solo esto:
  - `"canal"` (el del banco), `"lote": "lote-5"`, `"orden"` (te lo da el mensaje), `"variante": "control"`.
  - **`"voz"`: `"gemini:Puck"` en faceless e historia, `"gemini:Sadachbia"` en misterios.** Son las voces nuevas de Google, con acento neutro.
  - **Texto en español neutro:** sin voseo ni argentinismos ("mirá", "che", "laburo"). La voz es neutra, y una palabra argentina la delata.
  - Evitá frases empalagosas tipo "un pajarito para que le salvara la vida": al usuario no le gustan. `python -m anim3d.narrar <ep>` la usa sola. Tarda más que edge-tts porque transcribe con Whisper, así que esperala en primer plano. Si falla por cuota (429), esperá unos minutos y reintentá, hasta 3 veces. Si sigue fallando, avisalo en la respuesta y no cambies de voz.
  - `"rate"` ya no se usa con Gemini; podés dejarlo.
  - **`"musica"`: SIEMPRE `music/explicativo/numbers_temporex_instrumental.mp3`.** Lo exige el usuario; no se rota.
  - Podés pulir frases si el formato lo pide, pero cada dato tiene que seguir saliendo de las fuentes. Si cambiás un dato, re-verificalo.
- **Primer segundo (§9):**
  - **Ningún cartel superpuesto antes de los 2,5 s.** En el segundo 0 solo va el subtítulo. El cartel del gancho, si va, entra a partir de los 2,5 s.
  - **La cámara y la acción YA en movimiento en el cuadro 0**: arrancá con un viaje de cámara o con el personaje en plena acción, nunca desde el reposo. Verificalo en los cuadros 0 y 0,5: tienen que verse distintos.
- **Duración:** la que dé la voz. Gemini a ~3,35 palabras/s deja 150-200 palabras en 45-60 s.
- **Escena:** los tiempos de cada frase los escribe `narrar` en `timing.json`. Construí la escena después de narrar, sobre esos tiempos.

## Pasos
1. Copiá y ajustá el guion. Corré `narrar` y revisá el ritmo y la duración que imprime.
2. Armá la lista de tomas, partiendo del campo `tomas` del guion, y escribí `anim3d/<ep>.html` (desde `anim3d/plantilla.html`) y `anim3d/<ep>.js`.
3. Al menos 3 rondas de cuadros (`render <ep> stills`), incluyendo 0, 0,5, 1 y 2,5 s.
4. `render <ep> full` y después `render <ep> wait`, en primer plano. Si el `wait` se corta, el render sigue en la fila: revisá `anim3d/out/<ep>/render_status.json` y no lances otro `full`.
5. Mirá la hoja final y los cuadros 0 y 30 del mp4. Objetivo:
   - movimiento ≥ 10;
   - cambio de plano ≤ 2,5 s;
   - cortes fuertes ≤ 8;
   - **sin carteles antes de 2,5 s**.

No encoles, no publiques, no commitees y no toques `lib/`, `PAUTAS.md`, `narrar.py`, `voz_gemini.py` ni otros episodios.
No ejecutes código en línea. No leas `.env` ni `secrets/`.

## Respuesta final (corta)
- Ruta del video y medición.
- Duración y palabras/s de la voz.
- Título.
- Primera frase y lo que se ve en el segundo 0.
- Fuentes.
- Defectos que quedaron, con el segundo.
