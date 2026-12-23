# Brief base de @lavozdelaburo (desde el 23-dic-2026)

El método vigente para todo episodio nuevo de La Voz del Laburo. Cada lote nuevo (`BRIEF_LVDL3.md`, …) trae solo la
lista de episodios, el `"lote"` y la carpeta de entrega, y remite a este archivo. Si un brief de lote choca con este,
manda el del lote; si este choca con `BRIEF_LVDL2.md`, manda este.

## Orden de lectura (todo entero, antes de escribir nada)
1. `anim3d/BRIEF_L2D1.md`: lecturas, guion con fuentes, voz, escena con el look nuevo, control, render, prohibido,
   respuesta final.
2. `anim3d/BRIEF_L2D2.md`: **el molde del cable** (guion) y el escenario lleno. Mirá `episodes/cablecaido/guion.json`,
   `episodes/sarten/guion.json` (el contraejemplo) y `cablecaido.js`.
3. `anim3d/PAUTAS.md`, sección **"ESCENARIOS DEFINITIVOS (23-dic-2026)"**, y las demos `escenarios_demo.js` /
   `escenarios_demo2.js` (imágenes en `Downloads\escenarios_demo\` y `Downloads\escenarios_demo2\`).
4. `anim3d/BRIEF_LVDL2.md`: solo las secciones "Línea editorial" y vestuario de época (siguen valiendo tal cual).

## Datos fijos del canal
- `"canal": "historia"`, `"variante": "control"` (sin cartel final: el usuario sube a mano a YouTube, Instagram y
  TikTok), voz `"gemini:Puck"`, la música de siempre. Español neutro, sin voseo; términos argentinos del tema tal cual.
- Largo: **50-60 s, ~16-18 frases cortas** (el del cable, no los 55-70 s del lote 2).
- Hay otras sesiones trabajando en esta carpeta: no toques nada que no sea tuyo (ni `lib/`, ni episodios ajenos).

## El molde del cable, llevado a la historia del laburo
`cablecaido` hizo 27.900 vistas en 21 h con 81 % de retención; la diferencia la hizo el guion. Aplicalo así:
1. **Frase 1 = paradoja abierta**, en presente, con lo que estaba en juego para los trabajadores: lo que haría
   cualquiera (aceptar, firmar, quedarse quieto, irse) es lo que los hundía, o lo que parecía imposible es lo que
   funcionó. Ej. de forma (no de dato): "Cerraron las tiendas para no pagarles el aguinaldo, y ese cierre fue lo que
   los hizo cobrar." **Nunca** contar el final en la frase 1 ni arrancar con "Todo empieza cuando…".
2. **El que duda o se burla** en los primeros ~8 s: un capataz, un patrón, un compañero con miedo, un vecino. Tipos
   inventados o documentados; **nunca** una cita inventada de una persona real.
3. **Escalada a mitad del video** que obliga a hacer lo difícil (despidos, la policía, el hambre, el plazo que vence).
   Encadenar con "pero / así que / entonces", nunca "y además".
4. **La explicación es la acción:** cada dato (la ley, la cifra, la fecha) se dice mientras los trabajadores lo usan o
   lo pelean. Nada de clase aparte.
5. **El que dudaba cambia**, y la **última frase da vuelta la frase 1**. La consecuencia que sigue hasta hoy (PAUTAS §4)
   va justo antes del remate o dentro de él. Después del remate, nada.
6. **Título** con la misma forma: paradoja + una palabra en MAYÚSCULAS, ≤ 70 caracteres (ej. de forma:
   "Cerraron las tiendas para NO pagar… y el cierre los hizo cobrar").

## Escena
- Cuadro 0: el conflicto YA en pantalla (la puerta cerrada, el cartel, la fila, el capataz), cámara moviéndose,
  protagonista visible. Planos de 1,5-2,5 s; nadie cortado contra el borde.
- **Escenarios definitivos** de PAUTAS, con `relleno()`, `kitInterior()` y `kitCiudad()`: fondo cargado, nada plano,
  lo justo, proporciones desde el personaje, carteles con `texto(..., { ancho })`.
- **Época (propio de este canal):** casi todas las historias son de 1870-1970. Nada que no existía en ese año: sin
  aires acondicionados, autos o motos modernos, semáforos, carteles luminosos, celulares, plástico. `kitCiudad()` pone
  algunas de estas cosas al azar (los `autos()`/`moto()`, el aire acondicionado en `ventana()`, el `semaforo()`): no
  llames a esas funciones y, si una fachada mete un aire, cambiá la semilla o armá esa fachada a mano en TU episodio
  (no edites `lib/`). Si no hay un objeto de época, mejor no ponerlo que poner uno moderno. En el control del
  escenario sumá la pregunta: "¿hay algo que no existía en ese año?".

## Entrega
- Mp4 en `revision\lavozdelaburo\<lote>\<orden>_<id>.mp4` y copia en `C:\Users\accsoc\Downloads\LaVozDelLaburo_<lote>\`.
- Agregá el episodio a `C:\Users\accsoc\Downloads\LaVozDelLaburo_<lote>\INFO_VIDEOS.txt` con el formato del lote 2:
  título de YouTube con `#shorts`, primera línea para Instagram/TikTok, descripción de dos párrafos, "Más historias
  reales del laburo: seguinos." y 13 hashtags terminando en `#shorts`.
- Respuesta final: la de L2D-1, más la frase 1, el escéptico, la escalada y la frase final (para ver el molde), las
  fuentes y qué datos quedaron con respaldo flojo.
