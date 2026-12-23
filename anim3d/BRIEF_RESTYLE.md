# Pasar un episodio de la cola al look nuevo (23-dic-2026)

El usuario aprobó el look definitivo (fondo 3D + personajes 2D, `lib/look2d.js`) con los ESCENARIOS DEFINITIVOS y pidió que
los episodios que esperan en la cola de publicación **salgan con el estilo nuevo**. Tu episodio ya tiene guion, voz,
subtítulos y tiempos aprobados, y ya está en la cola. Solo cambia la escena.

## Qué NO se toca
- `episodes/<ep>/guion.json`, la narración (`out/<ep>/narration.m4a`), `out/<ep>/timing.json` ni los subtítulos: **no
  vuelvas a narrar**. La escena nueva se sincroniza con el `timing.json` que ya existe (`montar('<ep>')` lo lee solo).
- `aprobados.json` a mano, el orden de la cola, la fecha o la parte. Nada se publica desde acá.

## Lecturas obligatorias (en este orden)
1. `anim3d/PAUTAS.md`: "LOOK DEFINITIVO" y **"ESCENARIOS DEFINITIVOS"** enteros, más "Escena", "Qué NO hacer" y
   "Control de calidad".
2. `anim3d/cablecaido.js`: un episodio del look nuevo hecho y exitoso (tomas, personajes, efectos, relleno).
3. `anim3d/escenarios_demo.js` y `escenarios_demo2.js`: cómo se arman los lugares (relleno, kitInterior, kitCiudad).
   Imágenes en `C:\Users\accsoc\Downloads\escenarios_demo\` y `escenarios_demo2\`.
4. **La escena vieja de tu episodio** (`anim3d/<ep>.js`, hecha con `lib/scene.js`) y su guion: de ahí salen los
   lugares, los personajes, los objetos clave, qué pasa en cada frase y los carteles. Respetá esos momentos (cada
   golpe de la historia cae en la misma palabra), pero rehacé todo con el look nuevo.

## Cómo
1. Guardá la escena vieja: `anim3d/<ep>.js` -> `anim3d/<ep>_viejo.js` (se borra al terminar si todo salió bien).
2. `anim3d/<ep>.html`: copiá `plantilla_l2d.html` y cambiá `/EPISODIO.js` por `/<ep>.js`.
3. Escribí `anim3d/<ep>.js` nuevo con `montar('<ep>')` de `lib/look2d.js`. Personajes 2D de `personaje()`, con el
   vestuario de época o de oficio que pida la historia. Escenarios con las 7 reglas de ESCENARIOS DEFINITIVOS: fondo
   cargado, proporciones desde el personaje de 2,6 m, lo justo, nada plano, sol a favor, carteles con `{ ancho }`.
   Cuadro 0 con el peligro o el objeto clave ya en pantalla y cámara en movimiento (PAUTAS §9). Planos de 1,5 a 2,5 s.
4. Cuadros: `python -m anim3d.render <ep> stills t1 t2 ...` (12 o más tiempos repartidos) y mirá `out/<ep>/hoja.jpg`.
   Hacé al menos tres rondas, corrigiendo. Si algo sale mal, se arregla; no se entrega roto.
5. Render completo: `python -m anim3d.render <ep> full` (va a la laptop, en fila) y **NO lo esperes** (nada de
   `wait`): la PC tiene 8 GB y esperar varios a la vez la ahogaba. El cierre (esperar, revisar `hoja_final.jpg`,
   `python -m anim3d.cola reemplazar <ep>`, borrar `<ep>_viejo.js` y los `still_*.jpg`) lo hace quien coordina.
6. Los cuadros (`stills`) se sacan en la laptop y tardan segundos: usalos sin miedo, todas las rondas que hagan falta.
7. **No hagas commit**: lo hace quien coordina.
8. Errores conocidos de esta tanda, para no repetirlos: personajes cortados contra los bordes del cuadro, alguno
   tapando el plano, paredes o laderas lisas (regla 5), y demasiados zooms de un tirón (más de 8 cortes fuertes por
   minuto: preferí glides). Pero tampoco al revés: marfa quedó con un cambio de imagen cada 8 s por usar viajes
   larguísimos. La meta es que algo cambie en pantalla cada ≤ 2,5 s (planos de 1,5-2,5 s, con glides o zooms
   suaves dentro del mismo lugar). Si usás kitCiudad, `relleno` tiene que incluir la zona 'calle'.

## Respuesta final (corta)
Episodio, qué lugares y personajes armaste, rondas de cuadros, números de la medición del render, si se reemplazó en
la cola, y cualquier cosa que no te convenza.
