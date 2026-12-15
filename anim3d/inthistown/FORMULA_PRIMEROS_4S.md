# Fórmula de los primeros 4 segundos (Pueblo Huss / Huss Town)

Análisis del 13-dic-2026, cuadro a cuadro. Sigue a `RECETA_PRIMEROS_SEGUNDOS.md` (12-dic), que medía cada 0,25 s qué se dice y cuándo llega el premio. Acá se mide **cortes, movimiento de cámara, transiciones y efectos** en los 0-6 s, con foco en los 0-4 s.

**Cómo se midió**
- **Cortes:** OpenCV sobre todos los cuadros de los 0-6,5 s: diferencia de histograma (HSV), nitidez (Laplaciano) y luminancia. Lo crucé con `ffmpeg select='gt(scene,0.2)'` y lo verifiqué a ojo en hojas de 12 cuadros por segundo (0-4 s) y 6 cuadros por segundo (4-6 s). En los cortes dudosos miré tiras con los cuadros nativos.
- **Movimiento:** flujo óptico (Lucas-Kanade) y una transformación de similitud por cuadro (RANSAC). De ahí salen el zoom (%), el paneo (% del ancho), la inclinación (°) y la nitidez de cada plano. Si hay gente corriendo hacia la cámara, el "zoom" incluye ese movimiento; por eso lo usé solo para órdenes de magnitud y lo chequeé a ojo.
- **Voz:** reusé las transcripciones con tiempos por palabra del 12-dic (Whisper base). Para la cuarta pared y nuestros npc, teclado y sahur, corrí Whisper base sobre los primeros 8 s.
- **Audio:** volumen del primer cuarto de segundo y, en cada corte, si aparece energía de ruido agudo (whoosh, medido por planitud espectral) o un golpe grave (< 150 Hz). Es un proxy: no pude escuchar.
- **Material:** 11 videos del nicho (9 virales bajados, antimateria y el reel de cuarta pared) y 4 nuestros. Sahur se re-renderizó a las 00:37 del 13-dic, mientras hacía el análisis: lo medí dos veces. **Sahur v1** es la versión vieja; **sahur v2** es la de la intro rehecha con la propuesta (aéreo + latigazos).
- Hojas, tiras, JSON y scripts: `scratchpad\formula_wk\` (de la sesión 63cc112b). Lámina comparativa: `revision\inthistown\analisis_ganchos\formula_0-4s.jpg`.

---

## (a) Tabla por video (0-6 s)

"Corte en" indica la palabra de la voz donde cae cada corte. "Cut-in" es un corte seco a un plano más cerrado sobre el mismo eje.

| Video | Cortes 0-4 s (seg.) | Cortes 4-6 s | Plano medio 0-4 s | Transiciones | Movimiento de cámara | Corte en | Efectos y texto |
|---|---|---|---|---|---|---|---|
| **@studgang mayor (2,1 M)** | 1: 3,33 | 1: 4,43 | 2,0 s | 2 secos (3,33 es un salto hacia atrás: escala ×0,82) | **Un solo plano de 0 a 3,3 s:** dron en picado alto sobre la calle que **baja y avanza hasta el nivel de la multitud**, que corre hacia la cámara. A los 1,8 s ya está a la altura de la gente (plano medio-general frontal). Zoom aparente +21 % (6 %/s) más un tilt de +6 %. Roll 0° | Sin corte en "town" ni en "everybody". 3,33 cae después de "by the way", justo antes del 2.º huss | Sticker de respuesta a comentario arriba (prueba social) de 0 a 3,3 s. Subtítulo de 1 palabra, **rojo con borde negro, ~7 % del alto, y ≈ 68 %**. "HUSS!" en el mismo estilo |
| **@husslarp Petryk (1,8 M)** | 3: 1,10 · 2,83 · 3,47 | 3 | 1,0 s | 3 secos. 1,10 es un **cut-in** (de cuerpo entero a la cara) | P1 contrapicado suave al gigante, **push +12 % en 1,1 s (11 %/s)**. P2 primer plano, push 6 %/s. P3 (2,83) plano general contrapicado del baile, **roll ~10° + rotación de 4° + paneo de 6 %**, push 20 %/s | 1,10 en "giant" (−0,1 s). 2,83 en la reacción (el baile tras "PETRYK!"). 3,47 en "Padre/No" | Subtítulo blanco chico (~2,5 %) al centro. Golpe grave fuerte en 3,47 (+35 dB) |
| **@cipher Huss Valley (1 M)** | 3: 0,87 · 2,60 · 3,57 | 1 | 1,0 s | 3 secos | P1 personaje corriendo a la lente, cámara en travelling hacia atrás con rebote. P2 multitud corriendo a la cámara, que retrocede (zoom aparente −31 %). P3 protagonista en plano medio-corto, casi quieto. **P4 (3,57): aéreo 3/4 de la plaza**, push 6 %/s | 0,87 en "In (Huss Valley)". 2,60 en "Everybody (except)". 3,57 en "Nobody (here walks)" → **el aéreo aparece en el open loop, no al inicio** | Subtítulo blanco ~3 % en y ≈ 67 %. Ruido agudo en 0,87 y 3,57 |
| **@nicowonders pants (816 K)** | 2: 1,46 · 2,42 | 2 | 1,33 s | 2 secos | P1 plano medio, push 3,5 %/s. P2 más abierto, push 10 %/s. **P3 (2,42) general de toda la fila, roll −6° con paneo** de −4 % | 1,46 en "pants" (−0,04 s). 2,42 en "And (the number)" | **Palabra clave en color** ("lie" rojo, "pants/down" rosa, "number" amarillo), ~5 % en y ≈ 67 %. Cartel "PANTS DOWN!" amarillo con pop a los 0,3 s. Golpe grave en los dos cortes (+21 y +16 dB) |
| @ghostszy letra R (744 K) | 1: 2,60 | 2 | 2,0 s | 1 seco, **cut-in** (+15 %) | P1 fijo con push 4,6 %/s y paneo lento. P2 quieto | 2,60 en "You (know the one)" (el remate) | La premisa entera como texto arriba + una **R roja gigante** (~6 %) |
| @studgang drop (451 K) | 2: 1,77 · 3,27 | 1 | 1,33 s | 2 **cut-ins** sobre el eje (en los huss) | **0,00-0,30 s: zoom-in de arranque +75 % con ease-in-out** (de plano general a medio), después quieto. 3,27-3,40: **zoom-punch animado +20 % en 4 cuadros** | 1,77 en "me" → HUSS!. 3,27 en la 2.ª ronda de huss | **"HUSS!" gigante: blanco con borde negro, ~10 % del alto, tercio superior, rotado ±5° y alternando** en cada huss. Subtítulo ~5,5 % con "husses/me" en rojo. Golpe grave en 3,27 (+22 dB) |
| @en.esta.ciudad teclado | 2: 2,47 · 3,30 | 3 | 1,33 s | 2 secos (2,47 es un cut-in) | P1 quieto (0,3 %/s). P3 (3,30): **alejamiento rápido con grúa que revela la multitud bailando** | 2,47 en "bailamos" (la sugerencia elegida). 3,30 en la acción | Subtítulo amarillo ~3,5 % en el tercio superior + el recuadro amarillo de la palabra en el celular |
| SoyGelo monstruos (YT horizontal) | 1: 3,30 | 1 | 2,0 s | 1 seco | P1 dolly-out con grúa continuo (−18 %/s) | 3,30 en "(para) separar" | Subtítulo chico (horizontal) |
| @budgetz original | 2: 1,80 · 2,87 | 2 | 1,33 s | 2 secos | Video horizontal con bandas; push constante (de oído no se puede separar) | 1,80 en "except me" → protagonista. 2,87 en el huss | Subtítulo chico |
| **@elkunipayt antimateria (94 K likes, ES)** | **4: 0,90 · 1,83 · 2,67 · 3,53** | 1 | **0,8 s** | 4 secos (3,53 es un cut-in). En 4,93, corte a la explosión | **P1 aéreo 3/4 del pueblo blanco: dron hacia adelante +40 % en 0,30 s con ease-out, frena y queda quieto de 0,6 a 0,9 s.** P2 gente en plano medio, push 44 %/s + paneo de −11 %, roll −2,5°. P3 primer plano de la cara, push 11 %/s. P4 plano general de dos vecinos, quieto | **0,90 en "la gente" (−0,1 s). 1,83 en "antimateria". 2,67 en "Así que". 3,53 en "vecinos" (−0,07 s)**: un corte por cada dato nuevo | **Cartel amarillo arriba que cambia en cada corte** ("ESTE PUEBLO" → "ANTIMATERIA" → "DOS VECINOS"), rotado −2/−3°. Subtítulo ~5 % en y ≈ 63 %, "antimateria" en amarillo |
| ref cuarta pared | 2: 2,07 · 3,13 | 1 (5,17 a negro: "THE END") | 1,33 s | 2 secos. 2,07 entra con un salto de roll de +7°. 5,17 es un corte a negro | **P1 aéreo 3/4 picado (~40°) del pueblo con el tsunami detrás, 2,07 s, casi quieto** (alejamiento −5 %/s). P2 calle a nivel del suelo, **muy inclinada (edificios a ~15-20°)**, multitud corriendo a cámara, temblor. P3 protagonista frontal corriendo, a nivel | 2,07 en "(coming) towards". 3,13 en "and (we are all going to die)" | Subtítulo amarillo chico (~3 %). Ruido agudo en 2,07 y 3,13 |
| **NUESTRO reinicio** (el que más rindió) | 2: 1,00 · 3,40 (+ 1 cuadro negro en 0,0) | 1 | 1,33 s | **0,00-0,13 s: negro + fundido de 4 cuadros** desde negro. Después, secos | P1 plaza 3/4 picado con **push ~20 %/s**. P2 vecinos en plano medio, casi quieto (0,9 %/s). P3 primer plano de Lola, push 5,6 %/s. En "reinicia", **temblor** de ~4 cuadros | 1,00 en "si (dos personas)". 3,40 en "universo" | Cartel amarillo "ESTE PUEBLO" y después "REINICIO". Subtítulo ~2 %. Burbuja "HUSS!" (~5 %) |
| **NUESTRO npc** | 3: 1,53 · 2,27 · 3,23 | 3 | 1,0 s | Secos. En el huss (4,27-4,43), **inserto de 5 cuadros** con el ángulo inclinado | P1 cenital inclinado sobre la gente bailando, **3 %/s**. P2 panadero, 5,5 %/s. P3 Lola, 5 %/s | 1,53 en "con (un baile)". 2,27 en "menos". 3,23 en "yo (pago)" | Cartel arriba con 2 líneas. **Subtítulo ~2 %** blanco al centro. Burbuja "HUSS!" |
| **NUESTRO teclado** | 3: 1,57 · 2,03 · 3,10 | 3 | 1,0 s | Secos. Inserto de 6 cuadros en el huss | P1 plaza general, **1,9 %/s**. P2 vecinos, 4,7 %/s. P3 Lola, 0,3 %/s | 1,57 en "mismo". **2,03 llega 0,43 s antes de "Menos"**. 3,10 en "yo" | Cartel arriba. Subtítulo ~2 % |
| NUESTRO sahur v1 (12-dic) | 3: 1,57 · 2,90 · 3,50 | 4 | 1,0 s | Secos | P1 Sahur de cuerpo entero **1,3 %/s (casi fijo)**. P2 cara, 4,8 %/s. P3 Lola, 10 %/s | 1,57 en "Tum". 2,90 llega 0,26 s antes de "menos". 3,50 en "Yo (vivo)" | Subtítulo ~1,5 % |
| **NUESTRO sahur v2 (13-dic, intro rehecha)** | **6: 0,70 · 1,17 · 1,62 · 2,20 · 2,90 · 3,50** | 4 | **0,57 s** | **3 latigazos con desenfoque de 6-7 cuadros cada uno** (0,60-0,80 · 1,53-1,73 · 2,80-3,00) + 3 secos | P1 cara de Sahur mirando su cabeza, **push 60 %/s + roll −12,6°** + paneo. P2 aéreo 3/4 del pueblo sobre el tronco, push 45 %/s y roll −13°. Después planos de 0,5-0,7 s con paneos de 17-33 % | Latigazo 1 en "todos" (+0,26 s). Corte 1,17 en "arriba". Latigazo 2 en "Tum". Corte 2,20 en "tum". **Latigazo 3, 0,3 s antes de "menos"**. Corte 3,50 en "Yo (vivo)" | Subtítulo ~1,5 % (sin cambios) |

---

## (b) Nicho vs nuestros (mismas mediciones)

| Medida | Nicho (11) | Los 5 verticales con más vistas (mayor, Petryk, Huss Valley, pants, R) | Nuestros v1 (npc, teclado, sahur v1, reinicio) | Sahur v2 |
|---|---|---|---|---|
| **Cortes en 0-4 s** | **mediana 2** (media 2,1; rango 1-4; solo antimateria llega a 4) | mediana 2 (1 · 3 · 3 · 2 · 1) | media 2,75 (3 · 3 · 3 · 2) | **6** |
| Cortes en 4-6 s | mediana 1 (media 1,6) | mediana 2 | media 2,75 | 4 |
| **Duración media de plano 0-4 s** | **mediana 1,33 s** (rango 0,8-2,0) | 1,0-2,0 s | 1,0 s | 0,57 s |
| 1.er corte | **mediana 1,80 s** (rango 0,87-3,33) | 0,87-3,33 s | 1,0-1,57 s | 0,70 s |
| Plano más corto en 0-4 s | 0,63 s (Petryk); casi siempre ≥ 0,85 s | — | 0,47 s | 0,47 s |
| **Tipo de transición** (23 cortes del nicho en 0-4 s) | **100 % secos.** 22 % son cut-in sobre el eje. **0 latigazos, 0 flashes, 0 glitch, 0 fundidos, 0 negros** | igual | secos + inserto de 5 cuadros en el huss; reinicio arranca con negro + fundido | **50 % latigazos** (3 de 6), cada uno de 6-7 cuadros borrosos (≈ 0,6 s ilegibles en los primeros 3 s) |
| Zoom-punch animado | 1 de 11 (drop: +20 % en 4 cuadros, sobre el huss) | — | no (usamos el inserto) | no |
| Zoom/dron de arranque rápido | 2 de 11: drop (+75 % en 0,3 s), antimateria (+40 % en 0,3 s con ease-out y freno) | — | reinicio (~20 %/s, después del fundido) | sí (60 %/s + roll) |
| **Plano de apertura en movimiento** | **9 de 11.** Push típico de 4-12 %/s, o dron, travelling o grúa. Solo teclado (celular) y el inicio de la R son casi fijos | 5 de 5 | **1-3 %/s en npc, teclado y sahur v1** (solo reinicio se mueve: ~20 %/s) | sí |
| Roll (inclinación) | **Nunca en el plano de apertura** (\|roll\| ≤ 3°). En 3 de 11, en el plano de acción o consecuencia: 6-20° (Petryk, pants, cuarta pared) | 2 de 5, en el 2.º o 3.er plano | casi 0° | −12,6° **en la apertura** |
| Abre con aéreo o picado alto | 3 de 11 (antimateria 0,9 s · cuarta pared 2,07 s · mayor, dron que baja en 1,8 s). Huss Valley lo usa a los 3,57 s | 1 de 5 (mayor, en movimiento) | reinicio (plaza 3/4, 1 s) | sí (en el 2.º plano) |
| **Cortes en el inicio de una palabra** | 17 de 22 cortes cruzados con la transcripción caen a ±0,1 s del inicio de una palabra; los otros 5, en el golpe del huss o de la acción | — | 9 de 11 (teclado 2,03 llega 0,43 s antes; sahur 2,90, 0,26 s antes) | 3 secos sincronizados; los latigazos quedan a caballo entre palabras |
| Corte en la palabra "pueblo/town" | **0 de 11** | 0 | 0 | 0 |
| Corte o cut-in en "except/menos/me" | 3 de 3 de los que dicen "except me" (Huss Valley, budgetz, drop) | — | 3 de 4 | latigazo 0,3 s antes |
| Regla completa (con "except") | mediana ~2,2 s | — | ~2,5-3,3 s | 3,3 s |
| **1.er premio (huss o equivalente)** | **mediana ~1,5 s** (0,0-2,6) | 0,0-2,0 s | **4,1-4,2 s** (reinicio 1,5) | 4,2 s |
| **Open loop** | **mediana ~3,1 s** (2,4-4,7) | 2,4-4,7 s | **5,2-5,3 s** (reinicio 4,8) | 5,2 s |
| Subtítulo | 1 palabra; ~5 % del alto en los que más trabajan el texto (mayor 7 %, drop 5,5 %, pants 5 %, antimateria 5 %); en los demás, 2,5-3,5 %. y ≈ 63-68 %. Palabra clave en color | — | ~1,5-2 %, blanco, al centro (y ≈ 57 %) | ~1,5 % |
| Volumen de los primeros 0,25 s | −9 a −17 dB (mediana −13,4) | — | −11,4 a −14,5 dB → **ya está bien** | −14,5 dB |
| Whoosh (ruido agudo) en el corte | ~32 % de los cortes (13 de 41) | — | ~58 % (15 de 26); sahur v2, 8 de 10 | 8 de 10 |
| Golpe grave (+15 dB < 150 Hz) | ~27 % de los cortes, siempre en la revelación o el huss | — | parecido | — |

**Lectura corta:** en cortes y transiciones ya estamos al nivel del nicho, o por encima. Lo que nos falta es otra cosa:
1. **Cámara:** nuestros planos de apertura están casi quietos (1-3 %/s), y los del nicho se mueven (4-12 %/s, o un dron que baja).
2. **Tiempos:** el huss llega a los 4,2 s, cuando en el nicho llega a los ~1,5 s, y el open loop a los 5,2 s contra ~3,1 s. Entre "menos yo" y el huss narramos "yo hago Y" (0,8-1,2 s), y el nicho no lo narra: muestra a la protagonista y pasa directo al huss o al loop.
3. **Subtítulo:** el nuestro es 2-3 veces más chico.

---

## (c) LA FÓRMULA: plantilla cuadro a cuadro, 0-6 s

Frase 1 de referencia: **"En este pueblo | todos | <hacen X>, | menos yo."** Tiempos según nuestra voz Gemini: "En este pueblo" 0,0-0,45 · "todos" ≈ 0,45-0,8 · X ≈ 0,8-1,9 · "menos yo" ≈ 2,2-2,7. A 30 cuadros por segundo, 1 cuadro = 0,033 s.

| Tramo | Voz | Plano | Cámara (three.js) | Entrada | Texto y sfx |
|---|---|---|---|---|---|
| **Cuadro 0** | (arranca la voz) | Ya es la imagen del plano 1, **en movimiento** | — | **Sin negro ni fundido** (hoy reinicio tiene 1 cuadro negro + 4 de fundido: sacarlos) | Música y voz a volumen pleno desde el cuadro 0. El cartel ya está en pantalla |
| **0,00-0,85 s** | "En este pueblo todos…" | **P1. Aéreo 3/4 del pueblo, picado de 35-45°, con la rareza visible desde arriba** (la gente haciendo X en chiquito; si se puede, la rareza gigante, como el tsunami o el pueblo sobre Sahur). Si el episodio no tiene rareza aérea, P1 es la gente haciendo X viniendo hacia la cámara (variante Huss Valley o mayor) | **Dron hacia adelante y abajo: escala +40 % en los primeros 0,30 s (9 cuadros) con ease-out cúbico, y después +6 %/s hasta el corte.** Roll 0° (deriva máxima ±2°). Sin paneo lateral fuerte | — | **Cartel arriba** (caja amarilla #FFD600, borde negro, rotada −2°, y = 13-20 %): "ESTE PUEBLO" o la rareza en 1-2 palabras. **Pop de 3 cuadros** (escala 0 → 110 → 100 %). Whoosh suave solo en el arranque |
| **Corte 1: 0,85 s** (inicio del verbo o de X, −0,05 s) | "…hablan / viven / pagan…" | — | — | **Corte seco.** Si el aéreo ya deja leer X, no se corta acá: P1 sigue hasta "menos" (variante mayor o cuarta pared, 1,8-2,1 s) y en 0-4 s quedan 2 cortes | Sin whoosh |
| **0,85-2,2 s** | "<hacen X>" | **P2. La gente haciendo X**, plano medio o medio-general, a nivel o en contrapicado suave (cámara a 1-1,5 m), 3-6 vecinos en cuadro y uno en primer término | **Travelling hacia atrás a ~0,8 m/s con la gente viniendo a cámara, o push de 8-12 %/s.** Es **el único plano de 0-4 s donde se admite roll**: 4-6°, fijo o derivando ≤ 3°/s | — | El cartel cambia a la palabra de la rareza ("¡CELULAR!", "SAHUR", "UN BAILE"), con pop de 3 cuadros. Subtítulo de 1 palabra, **5 % del alto (≈ 96 px de alto de letra en 1920)**, blanco con borde negro de 8 px, en y ≈ 65 %. El verbo de X va en amarillo |
| **Corte 2: inicio de "menos", −0,05 s** (≈ 2,2 s) | "menos yo" | — | — | **Corte seco** (nunca antes del "menos": hoy teclado corta 0,43 s antes) | "menos" y "yo" en color (rojo #FF2A2A) |
| **2,2-3,3 s** | "menos yo." + **HUSS** | **P3. Lola en plano medio-corto frontal haciendo lo opuesto**, a nivel de los ojos, con la gente haciendo X detrás | **Push de 8-12 %/s**, roll 0° | — | — |
| **≈ 2,7-3,0 s: 1.er HUSS** (tiene que caer **antes de los 3,0 s**) | "¡HUSS!" (inmediatamente después de "menos yo": **no narrar "yo hago Y"**, que se ve en el plano) | Mismo P3 (sin corte) | **Zoom-punch animado: +18 % en 4 cuadros (ease-out), se mantiene 6 cuadros y vuelve a +8 % en 6 cuadros.** Temblor de ±1,5 % del ancho durante 6 cuadros. (Alternativa: cut-in seco sobre el eje, +30 %) | — | **"HUSS!" blanco con borde negro de 10 px, 9-10 % del alto, en el tercio superior, rotado +5°** (−5° en el huss siguiente), con pop de 3 cuadros. **Golpe grave** (bombo o boom) en el cuadro del punch; whoosh no |
| **Corte 3: inicio del open loop, −0,05 s** (≈ 3,2-3,6 s) | "Hoy…" / "Hasta que un día…" | **P4. Algo fuera de lugar** (lo que rompe la rutina), plano medio o general | Push de 5-10 %/s, o grúa lenta | **Corte seco** | Cartel nuevo con la palabra del giro ("HOY", "EL PANADERO"…) |
| **4,0-6,0 s** | sigue el loop | 1-2 planos nuevos, cada uno en una palabra clave (nombre, objeto, acción) | push 5-12 %/s; algún plano de acción con roll 6-10° (Petryk, pants) | **1-2 cortes secos** (mediana 1) | Si llega el 2.º huss: mismo punch, con el "HUSS!" rotado para el otro lado |

**Valores de control (para revisar un render):**
- **0-4 s: 3 cortes (2 si el aéreo deja leer X; nunca más de 4).** Duración de plano de 0,85-1,4 s (mínimo 0,6 s, máximo 2,1 s). 4-6 s: 1-2 cortes.
- **Todos los cortes, secos, a ±0,1 s del inicio de la palabra que trae información nueva.** Nunca cortar en "pueblo", y nunca un corte a caballo entre dos palabras.
- **Ningún cuadro quieto:** cada plano con un push de al menos 4 %/s (o travelling, grúa o dron). El arranque, rápido y con freno (ease-out).
- **0 latigazos, 0 flashes, 0 fundidos y 0 negros en 0-6 s.** La energía la dan el movimiento dentro del plano y el punch del huss, no las transiciones.
- Roll: 0° en el plano de apertura y en el de Lola; 4-10° solo en el plano de la gente o en uno de acción.
- **El 1.er huss antes de los 3,0 s y el open loop antes de los 3,6 s.** Hoy caen a los 4,2 s y 5,2 s: es cambio de guion, no de edición.
- Sfx: golpe grave en el huss y en la revelación. Whoosh solo en el arranque, no en cada corte (el nicho lo usa en ~1 de cada 3 cortes; nosotros, en ~6 de cada 10).
- Subtítulo de 1 palabra al 5 % del alto, con color en las palabras clave. El cartel de arriba cambia con cada corte.

---

## (d) Qué de lo propuesto coincide con el nicho y qué no

| Propuesta | ¿Coincide? | Números |
|---|---|---|
| **Aéreo del pueblo al arrancar** | **Sí, con condiciones** | 3 de 11 abren desde arriba: antimateria (aéreo de 0,9 s con dron rápido que frena), cuarta pared (aéreo de 2,07 s casi quieto, con la rareza gigante a la vista) y mayor (dron en picado que baja hasta la multitud en 1,8 s). Los otros 8 abren con la rareza o el protagonista en cuadro. Condición: **el aéreo se mueve y muestra la rareza**. Un aéreo "lindo" y vacío es lo que hace ScaredBacon, que no engancha (ver la receta del 12-dic) |
| **El doble de cortes en 0-4 s (~1 cada 0,6-0,8 s)** | **No** | El nicho hace una **mediana de 2 cortes** (máximo 4, en antimateria). Nuestros v1 ya hacen 2,75. Duplicarlos (5-6) supera a los 11 videos. Sahur v2 hace 6 (planos de 0,57 s), que es 3 veces la mediana del nicho. Plano medio del nicho: 1,33 s |
| **Latigazos (whip con desenfoque)** | **No** | **0 de 23 cortes** en 0-4 s, en los 11 videos. Todos son secos. Sahur v2 mete 3 latigazos de 6-7 cuadros borrosos: son ~0,6 s de imagen ilegible en los primeros 3 s, justo donde se decide si la gente se queda |
| **Zoom-punch** | **Sí, pero en el huss, no como transición** | 1 de 11 hace zoom-punch animado (drop, +20 % en 4 cuadros sobre el huss). El 22 % de los cortes son cut-in secos sobre el mismo eje (+15-40 %): es el "zoom" que usa el nicho |
| **Cámara siempre en movimiento** | **Sí, y es lo que más nos falta** | 9 de 11 aperturas se mueven, con un push de 4-12 %/s (o dron, travelling, grúa). 2 de 11 arrancan con un empuje rápido de +40-75 % en 0,3 s con freno. Nuestras aperturas v1 van a 1-3 %/s (salvo reinicio, ~20 %/s, que fue el que mejor anduvo) |
| **"En este pueblo" → plano del pueblo** | **Parcial** | Nadie corta en la palabra "pueblo/town" (0 de 11). El plano 1 cubre "En este pueblo todos…", y en 6 de 11 también X (1.er corte, mediana 1,8 s). Antimateria es la única que corta en "la gente" (0,9 s) |
| **"Todos hacen X" → la gente haciéndolo** | **Sí** | Antimateria (0,90 en "la gente"), pants (1,46 en "pants"), Huss Valley (0,87, la multitud). Mayor y cuarta pared lo muestran dentro del primer plano |
| **"Pero yo / menos yo" → la diferencia del protagonista** | **Sí** | 3 de 3 de los que dicen "except me" cortan o hacen cut-in a la protagonista en esa palabra (Huss Valley 2,60, budgetz 1,80, drop 1,77). Cortar justo en el inicio de "menos", no antes |
| **Planos inclinados (roll)** | **Sí, pero poco y nunca en la apertura** | 3 de 11, siempre en el plano de acción o consecuencia (6-20°). Las aperturas tienen \|roll\| ≤ 3°. Sahur v2 abre con −12,6° |
| Lo que no estaba en la propuesta y sí pesa | — | **Tiempos:** huss a los ~1,5 s y open loop a los ~3,1 s en el nicho, contra 4,2 s y 5,2 s nuestros. **Subtítulo:** 5 % contra 2 %. **Cartel arriba que cambia con cada corte** (antimateria) |

**Recomendación para sahur v2** (no lo toqué: no era la tarea): cambiar los 3 latigazos por cortes secos, juntar los planos de 0,47-0,57 s para que en 0-4 s queden 3-4 cortes, sacar el roll de −12,6° del plano de apertura y mover el corte de 2,90 s al inicio de "menos" (3,16 s).

---

## Lo que no sabemos
- La retención de los virales no es pública: las conclusiones salen de lo que hacen los que llegaron a 0,8-2,1 M, no de su curva. La muestra son 11 videos; 3 hacen aéreo, así que esa variante tiene poca base.
- El movimiento medido incluye el de la gente que se acerca a la cámara: los %/s son órdenes de magnitud, chequeados a ojo en las hojas.
- Whoosh y golpe grave salen de un proxy espectral, sin escuchar. Las proporciones (32 % contra 58 %) son orientativas.
- Sahur v2 todavía no está publicado, así que no hay datos de cómo rinden los latigazos en nuestra cuenta. Si se quiere zanjar, se puede publicar en A/B la intro con latigazos contra la misma intro con cortes secos y comparar el % que pasa el segundo 3.

## Agregado 14-dic (observación del usuario): la frase 1 se GRITA
En el nicho, la frase del gancho se dice GRITADA / con mucha energía ("¡EN ESTA CIUDAD HAY ESTO!") y después la narración sigue en tono normal. Desde itt_sombra en adelante: dirección de voz de la frase 1 = gritada, enérgica, casi anunciando; el resto, el tono habitual. (Pedir la frase 1 en una toma aparte de TTS con esa dirección y pegarla, para no contagiar el resto.) No se re-narran los episodios ya hechos.
