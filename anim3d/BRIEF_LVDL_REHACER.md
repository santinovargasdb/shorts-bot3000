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
