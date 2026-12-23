# Rehacer el lote 1 de @lavozdelaburo con el sistema nuevo (23-dic-2026)

Para un agente que rehace UN episodio del lote 1 de punta a punta. El usuario vio el sistema nuevo y pidió rehacer los 8
del lote 1 (look viejo, guion viejo) antes de que salgan en YouTube.

**Seguí `anim3d/BRIEF_LVDL.md` entero** (y todo lo que manda leer: BRIEF_L2D1, BRIEF_L2D2 con el molde del cable,
PAUTAS "ESCENARIOS DEFINITIVOS", línea editorial de BRIEF_LVDL2). Este archivo solo agrega lo propio de rehacer.

## Qué cambia respecto del episodio viejo
- **Id nuevo:** `<id_viejo>2` (ej. `triangle2`). NO toques ni borres los archivos del episodio viejo
  (`anim3d/<id_viejo>.js`, `episodes/<id_viejo>/`): son la referencia y la versión que ya está programada.
- **Partí de la investigación vieja:** `episodes/<id_viejo>/guion.json` tiene `resumen`, `fuente`, `notas` y
  `publicar` con los datos ya verificados. Reusalos, pero volvé a abrir al menos dos fuentes para cada cifra, fecha o
  nombre que uses (en el lote 1 aparecieron errores: Ananenko seguía vivo, las Escobas fueron en primavera).
- **Guion nuevo desde cero** con el molde del cable (frase 1 paradoja, escéptico, escalada, remate que da vuelta la
  frase 1), 50-60 s. No es una edición del guion viejo.
- **Escena nueva desde cero** con el look 2D (`lib/look2d.js`, modelo `l2d_harina.js`), escenarios definitivos y la
  regla de época de BRIEF_LVDL.md. No reuses el JS viejo (es el look anterior).
- `"lote": "lvdl-1b"`, `"variante": "control"` (sin cartel final), `"orden"` = el del lote 1.

## Trampas ya vistas en este lote
- **Voz de Gemini:** pasó con frases 1 que empezaban con "Les…", "Treinta y tres…" y "Cavan…" (no hay palabra segura;
  funcionaron "Cerraban…", "Atrapados…", "Tres…", "Para…", "En el fondo…"). El modelo puede leer en voz alta la indicación de estilo
  (~25 s de "Si eres un narrador profesional…"; el video daba 76-80 s). Arrancá la frase 1 con otra palabra y medí la
  duración de `timing.json` antes de armar la escena: si pasa de 60 s, escuchá el principio.
- El render remoto en la laptop anda (~7 min). Defectos que repitieron los dos primeros: carteles y personajes
  cortados contra el borde en primer plano, más de 8 cortes fuertes. Revisalos en los stills antes del `full`.
- **Equilibrio de cortes:** escobas2 bajó a 5 cortes fuertes pero quedó con "cambio cada 10 s" (planos larguísimos): tampoco.
  Apuntá a ≤ 8 cortes fuertes Y un cambio de plano cada ~2-2,5 s, logrado con cambios de toma dentro del decorado que
  la medición no cuente como corte fuerte (mirá cómo lo hacen `cablecaido.js` y `triangle2.js`).
  Lo que funcionó en fosforeras2 (6 cortes, cambio cada 0,8 s): los "zoom de un tirón" (tomas sin `cut` ni `glide`)
  que cruzan una multitud o pasan de primer plano a general cuentan como corte fuerte; cambialos por `glide`, y
  filmá las multitudes desde arriba de las cabezas.
- Render en la laptop: suele fallar con un error de tar ("Can't unlink… Permission denied") y cae a local (~26-30 min). Normal.

## Entrega
- Mp4 en `revision\lavozdelaburo\lote1b\<orden>_<id_viejo>.mp4` y copia en
  `C:\Users\accsoc\Downloads\LaVozDelLaburo_rehechos\<orden>_<id_viejo>.mp4` (creá la carpeta si no existe).
- **No escribas** `INFO_VIDEOS.txt` (hay otro agente trabajando en paralelo): poné en tu respuesta final el título de
  YouTube (paradoja + una palabra en MAYÚSCULAS, ≤ 70 caracteres, sin `#shorts`), la descripción de dos párrafos y 13
  hashtags terminando en `#shorts`, con el mismo formato que `Downloads\LaVozDelLaburo_lote1\INFO_VIDEOS.txt`.
- Commit SOLO de tus archivos (`anim3d/<id>.js`, `anim3d/<id>.html`, `anim3d/episodes/<id>/`), sin push. Hay otras
  sesiones trabajando en la carpeta.
- Respuesta final: la de BRIEF_LVDL.md (frase 1, escéptico, escalada, frase final, fuentes, datos flojos) + duración,
  números de movimiento/quieto y la ruta del mp4.
