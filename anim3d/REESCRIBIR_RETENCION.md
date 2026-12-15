# Episodios de la cola a reescribir por retención (revisión del 9-dic-2026)

Reglas: `anim3d/PAUTAS.md` §10. Se revisaron los 80 guiones pendientes; estos 8 las rompen de forma clara.
Están marcados `"atrasar": true` en `anim3d/aprobados.json` (salen últimos de la fila de animados; lo lee
`anim3d/cola.py`). Respaldo previo: `anim3d/aprobados.antes_atrasar.json`.

**Cómo arreglar cada uno:** un agente por episodio (cambiar el orden o la cantidad de frases mueve los índices
y los tiempos que usa la escena `anim3d/<ep>.js`, así que hay que tocar guion Y escena), narrar con la voz
del canal, render, QC, `python -m anim3d.publicar` para re-preparar en la misma ruta, y sacar `"atrasar"`.
Un render pesado a la vez (PC de 8 GB).

| Ep | Canal | Problema | Arreglo |
|---|---|---|---|
| `petrov` | historia | En la frase 7 de 12 "no llega ningún misil": se acaba la tensión; 9-11 son premios y memorias. | Estirar la espera (los minutos, los jefes al teléfono) para que el "no llega" caiga en el último 15 %; la causa (el sol en las nubes) queda como "el truco" de una frase; borrar premios y memorias o dejarlos en una sola frase de anclaje. |
| `dagenh` | historia | El país arranca del otro lado en la frase 8 de 12; después colectivos, estadísticas y "todo volvió a la normalidad". | Pasar colectivos y campaña ANTES de las 5:00 como obstáculos; la cuenta regresiva y el arranque van al final; borrar "volvió a la normalidad". |
| `apolo13` | historia | La curiosidad "tenemos/tuvimos un problema" viene después del amerizaje. | Mover esa frase al principio (justo después de la explosión) y terminar en el amerizaje. |
| `melaza` | historia | La ola pasa en la frase 8 de 12; después muertos, juicio, limpieza y olor. | Juicio y "bomba anarquista" como burla/negación de la empresa ANTES de que reviente; terminar poco después de la ola con el olor como remate. |
| `rociador` | faceless | El fuego se apaga en la frase 8 de 15; las 7 siguientes explican otra cosa. | Abrir la duda "¿se va a mojar toda la fábrica?" antes de que reviente la ampolla y que el agua caiga recién al final, solo sobre el fuego. |
| `luna` | faceless | Gancho descriptivo y la respuesta llega en la frase 4 de 10. | Gancho con algo en juego (la sonda que va a fotografiar lo que nadie vio) y la foto de 1959 como desenlace al final. |
| `tiburones` | faceless | La frase 1 ya cuenta todo; el resto repite con fechas. | Reformular como lista de rarezas tipo `camaron` ("y no es lo más raro…") o reemplazar el episodio. |
| `banana` | faceless | Clase de botánica, nada en juego. | Gancho cotidiano ("eso que le sacás a la frutilla no son semillas") y rarezas en escalada; o reemplazar. |

## Detalles chicos (no urgentes; arreglar solo si el episodio se toca por otro motivo)
- Frase de fecha larga cerca del final: `davy`, `rampaescape`, `rayabarcos`.
- Dato suelto después de la explicación: `manzana`, `koalas`, `calendario`, `vuelo19`, `hipo`.
- Frase que suena a cierre a mitad de camino: `gage` (frase 5), `yamaguchi`.
- Gancho sin nada en juego (en misterios pesa menos): `voynich`, `hessdalen`, `dorabella`.
