# Receta de los primeros 0-15 segundos (Pueblo Huss / Huss Town)

Análisis del 12-dic-2026. 12 virales del nicho y 2 nuestros, mirados cuadro por cuadro en los primeros 15 s: cada 0,25 s de 0 a 3 s y cada 1 s de 3 a 15 s. Transcripción con Whisper base (liviano) de los primeros 15 s. También se midieron los cortes de escena (ffmpeg, umbral 0,30) y el volumen cada 0,25 s.

- Hojas de contacto por video, transcripciones y números: `scratchpad\virales_wk\out\` (de la sesión 63cc112b). Los scripts están en `scratchpad\virales_wk\` y los videos bajados en `scratchpad\virales_dl\`.
- Lámina con los cuadros 1 de todos los videos: `revision\inthistown\analisis_ganchos\cuadros1.jpg`.
- Nuestros 19 episodios en ES a los 0,5 s: `revision\inthistown\analisis_ganchos\nuestros_cuadro05s.jpg`.
- Maqueta del cartel propuesto sobre espera (imagen fija): `revision\inthistown\analisis_ganchos\maqueta_cartel_espera.jpg`.

Fuentes: elegidas con vidIQ (outliers de IG/TikTok de los últimos 60 días, "In this town" + huss) y con búsquedas en YouTube. No se encontró ningún video "lives on top of Tung Tung Tung Sahur" con vistas reales: la búsqueda de YouTube y la web solo devuelven canciones y Geometry Dash. Su equivalente con números es **@husslarp "We live on giant Petryk's head" (1,8 M)**, que es exactamente ese formato ("vivimos arriba de un personaje-meme gigante"), y quedó como el representante. No se pudieron bajar: @nr1chad 6/7 (3,5 M; TikTok bloquea la IP), @nextdoorblox vaping y @craftee_films (IG pide login) y la versión de YouTube de ScaredBacon (pide login). En su lugar se usaron la referencia local de ScaredBacon y la versión de 15 s de @budgetz.

---

## 1. Tabla por video

"Premio" es el golpe conocido que el que mira vino a buscar (huss, la regla que se cumple, la palabra que aparece). "OL" es el open loop: la pregunta que queda abierta.

| Video | Vistas | Dur. / bucle | Cuadro 1: ¿se entiende quieto? ¿texto? | Qué dice en 0-3 s | 1.er premio | Premios en 0-15 s | Open loop (seg.) | Cortes 0-15 s, cámara | Audio | ¿Anticipa el final? |
|---|---|---|---|---|---|---|---|---|---|---|
| **NUESTRO itt_espera** | flojo (pierde 25 % en 1 s, queda 25 % a los 13 s) | 57 s / no | **No.** Plaza en plano general, gente caminando (no se nota que es para atrás), **Lola no está en cuadro** (aparece a los 2,5 s). Subtítulo chico ("en", ~2,5 % de alto) | "En este pueblo todos caminan hacia atrás, menos yo. Yo salto la soga, para adelante" | **huss a los 5,2 s** | **1** (y nada más hasta el s 15) | Ninguno. A los 8,8 s: "**y ustedes, al video que sigue… ya escucharon lo que venían a escuchar**" = **invita a irse** | 8, todos en los primeros 8,6 s; **de 8,6 a 14 s, un solo plano fijo** de Lola hablando a cámara | Voz desde el 0,0, pero **arranca bajo (−27 dB los primeros 0,25 s)**: es el fade-in de 0,8 s de la música en `armar.py` | No |
| **NUESTRO itt_reinicio** | 2,3 K en 3 h, 68,6 % se quedó | 9 s / **sí** | Cuadro 0 negro (1 frame), y desde los 0,25 s **cartel amarillo "ESTE PUEBLO" arriba** + plaza | "En este pueblo, si dos personas dicen huss al mismo tiempo…" | **huss a los 1,5 s** (burbuja) | **5 huss en 3 s** + cartel "REINICIO" a los 4 s | 4,8 s: "**así que cuando Lola y el panadero se cruzaron…**" (no se resuelve: corta y vuelve a empezar) | 12 en 9 s; plano corto y cambiante | Música y voz llenas desde el 0 (−15 dB) | No: el bucle ES el final |
| @elkunipayt antimateria (lo mandó el usuario) | 94 K likes | 9 s / **sí** | **Sí.** Cartel "ESTE PUEBLO" amarillo con borde negro en el tercio superior + pueblo blanco aéreo + subtítulo grande | "En este pueblo, la gente está hecha de antimateria" (cartel "ANTIMATERIA" a los 2 s) | 2 s: la cara en primer plano + cartel | 3 carteles en 3 s, explosión a los ~5 s | 2,6-4,3 s: "**así que cuando dos vecinos se dan la mano…**" | 5; plano aéreo que se acerca y después primer plano | Música desde el 0 | No |
| @en.esta.ciudad "la del medio del teclado" (lo mandó el usuario) | 1,9 K likes en 2 días | 31 s / no | **Sí, y es el mejor.** Un celular en primer plano con "En esta ciudad, nosotros |" escrito: **el juego se entiende sin sonido** | "En esta ciudad, nosotros… siempre… bailamos" (cada palabra es la sugerencia del medio del teclado) | **2,0 s**: el teclado elige "siempre" (recuadro amarillo grande) | **Una palabra nueva cada 1,5-2,5 s** y cada una se actúa (4 s: todos bailan) | Permanente: "¿qué palabra sale ahora?" | 13; alterna celular y escena actuada | Voz + efecto de tecla | No; el CTA es participativo ("¿a ti qué te sale?") |
| @husslarp "We live on giant Petryk's head" (el formato Tung Sahur) | 1,8 M | 83 s / no | **Sí.** Un conejo gigante con el pueblo entero encima de la cabeza: **lo absurdo se ve quieto** | "In this town we live on giant… PETRYK!" | **1,75 s**: el nombre gritado (es su sonido-firma) | Baila a los 3 s; un dato visual nuevo cada ~1,5 s | 4,7-8 s: "**you never say his name, because when he hears it, he dances… and we fall off**" | 13; empuje lento al gigante, después planos del pueblo sobre el pelo | Beat electrónico desde el 0 | No |
| @studgang.tv "everybody husses except the Mayor" | 2,1 M | 122 s / no | **Sí.** Sticker "Respuesta al comentario: MORE HUSS TOWN PLEASE" arriba (prueba social) + multitud corriendo hacia la cámara + "In" grande en rojo | "In this town everybody husses. HUSS HUSS HUSS, while you're watching In This Town videos, by the way" | **1,3 s** | **5 huss en 15 s** (1,3 · 3,6 · 6,8 · 10,1 · 13,0): uno cada ~3 s, siempre después de un chiste corto | Del título: "…and now we know why" (por qué el alcalde no hace huss) | 5; dron que baja hacia la multitud que corre a cámara | Golpe rítmico + "HUSS!" con efecto | No; el meta (te habla a vos) te **mete en el pueblo** |
| @cipher_shorts "Huss Valley" | 1 M | 69 s / no | **Sí.** Personaje corriendo hacia la lente, en movimiento desde el cuadro 1 | "**HUSS HUSS HUSS.** In Huss Valley everybody is locked in… except me" | **0,0 s**: arranca con el huss | **Huss cada 1,5-3 s** como remate de cada línea ("to school, huss huss huss, to church…") | 3,6 s: "Nobody here walks. Ever." | 11; corridas a cámara y planos generales rápidos | Beat desde el 0 | No |
| @nicowonders10 "every lie = pants fall down" | 816 K | 74 s / no | **Sí.** Números arriba de cada cabeza: la mecánica se ve antes de que la expliquen | "In this town every time you lie, your pants fall down" | **0,5 s**: "PANTS DOWN!" | Pantalón abajo a los 0,5 · 2,0 · 6,6 · 9,4 · 13,0 s (uno cada ~3,5 s), cada vez con otra ropa interior (escala) | 2,4-4,2 s: "**the number above your head shows how many times**" → ¿quién tiene el número más alto? (el abuelo, 12.000, a los 14 s) | 10; planos medios, escena por mentira | Música alegre + voz | No; el CTA va en la descripción ("¿alguna vez dijiste 'cinco minutos más'?") |
| @ghostszy "nobody can say R" | 744 K | 62 s / no | **Sí.** La premisa entera como texto arriba ("In this town, no one can pwonounce the letta…") + una **R roja gigante**. Plano fijo 2,75 s: aguanta porque el texto hace el trabajo | "In this town, no one can pronounce the letter… R" | 0 s: el chiste está en el texto ("pwonounce") | Cada lugar del pueblo es un chiste nuevo (cartel "BAWWY'S", "CUWWY SAUCE", "TWAYLAHS") cada ~2 s | 3,4-5,2 s: "**which is a problem, because my name is Barry**" | 6; arranca fijo y después pasea por los carteles | Voz conversacional + música | No |
| @studgang.tv TikTok "everyone husses… until the drop" | 451 K | 17 s / **sí** | **Sí.** Protagonista quieto en el centro y la multitud alrededor | "In this town everyone husses except me" | **2,0 s**: "HUSS!" gigante arriba | 3 huss en 1 s; a los 4 s se suma al baile | 8,7 s: "even when you're watching this video **from the toilet**, by the way" (meta: te incluye) | 6; plano frontal fijo | Canción del meme + voz | No: bucle |
| SoyGelo "Todos son MONSTRUOS… menos yo" (YouTube largo, la referencia en ES) | 5,4 M | 17 min | Más o menos: plano general de noche con el alcalde monstruo; subtítulos chicos (horizontal) | "**Hoy se cayó el muro de mi pueblo.** Lo levantaron hace 50 años para separar a los humanos de los monstruos" | La premisa a los 4,8 s | Un dato nuevo cada ~2 s | **0 s: "Hoy se cayó el muro…"** = el mismo "hoy pasó algo" que aprobó el usuario. Segundo OL a los 9 s: "**¿o eso creí?**" | 5; planos descriptivos | Voz + música suave | Sí, en la estructura ("todo empezó el primer día de clases…") |
| @budgetz "Huss huss huss (original)" | 281 K (YT) | 15 s / **sí** | No del todo (plano nocturno chico, horizontal con bandas) | "In this town everybody goes out partying except me" | **2,6 s** | 2 rondas de huss en 10 s | No | 4 | El audio original del meme | No: bucle |
| ScaredBacon (largo, contraste) | 326 K (YT) | 5 min | **No.** Plano aéreo nocturno oscuro, sin protagonista, 2,5 s | "…see, every single night there's a party somewhere" | > 15 s | 0 en 15 s | — | 2 en 15 s | — | — |

Números sueltos que importan:
- **Primer premio.** En los cortos virales llega en una mediana de **~1,5 s** (rango 0 a 2,6 s). En nuestros 19 episodios ES, el primer huss de los subtítulos cae en una mediana de **~4 s**: espera 5,2 · cartas 5,1 · contados 5,1 · vecina 4,9 · voz 4,6 · presupuesto 4,3 · patrón 4,3 · teclado 4,2. Solo itt_huss (1,1), itt_ultimo (1,5) y reinicio (1,5-2,1) entran en rango.
- **Cortes en 0-15 s.** Los virales en formato vertical hacen 10-13 cortes (uno cada ~1,3 s). Espera hace 8, pero **ninguno entre 8,6 y 14 s**, que es justo donde se va la gente.
- **Subtítulos.** En los virales miden 5-7 % del alto de la pantalla y la palabra clave va en color ("husses" y "HUSS!" en rojo, "down" en rosa, "number" en amarillo). Los nuestros miden ~2,5 % (blanco, `font_size 84`).
- **Volumen del primer cuarto de segundo.** Virales: −12 a −17 dB. Espera: −27 dB (por el fade-in de la música).

---

## 2. Patrones que se repiten en los que más rinden

1. **El cuadro 1 cuenta la premisa sin sonido.** Lo logran de una de tres maneras: (a) **una imagen absurda que se entiende quieta**: el conejo con el pueblo en la cabeza, los números sobre las cabezas, el celular con la frase a medio escribir; (b) **un cartel de texto arriba** con la premisa o la palabra clave ("ESTE PUEBLO", la "R" gigante, "MORE HUSS TOWN PLEASE"); (c) **movimiento hacia la cámara** desde el cuadro 1 (multitud o personaje corriendo a la lente). Ninguno arranca con un plano general "lindo" donde no pasa nada. Espera hace justo eso, y además sin Lola en cuadro.
2. **El premio llega antes de los 2,5 s y se repite cada 2-3,5 s, escalando.** El huss (o su equivalente: "PANTS DOWN!", el nombre gritado, la palabra del teclado) es el remate de cada línea. No es un evento único: el que mira aprende que "cada 3 s viene otro" y se queda a esperar el siguiente. Cada repetición cambia algo: otra ropa interior, otro personaje, otro lugar. **Espera da 1 premio y después 10 s sin ninguno.**
3. **Un open loop explícito entre los 2,5 y los 5 s**, casi siempre con la forma "**así que cuando…**" o "**which is a problem, because…**", o con un "**hoy**" que rompe la rutina. Lo usan antimateria, reinicio (nuestro, el que funcionó), Barry, Petryk y SoyGelo ("Hoy se cayó el muro de mi pueblo"). El loop se abre antes de que el primer premio se agote.
4. **Hablarle al que mira sirve si lo MANTIENE adentro, nunca si lo despide.** "While you're watching In This Town videos, by the way" y "even when you're watching from the toilet" incluyen al espectador en el pueblo (meta que suma). "Ustedes, al video que sigue / ya escucharon lo que venían a escuchar" es una salida servida, y la curva de espera cae justo ahí (8,8-13,6 s → 25 % a los 13 s).
5. **Corto y en bucle, o largo con premios constantes, sin término medio.** Los ultracortos (9-17 s: antimateria, reinicio, el "drop" de studgang, budgetz) terminan sin resolver y empalman con el cuadro 1. Los largos (60-120 s) sostienen un premio cada 2-3 s durante todo el video. Ninguno tiene un tramo de 5 s de un solo plano hablando a cámara. Ninguno cierra con fade-out de música ni placa de cierre.

Patrones secundarios: subtítulo de UNA palabra, grande (5-7 % del alto) y con la palabra clave en color · música o beat a volumen pleno desde el cuadro 0 · el huss siempre acompañado por un cartel "HUSS!" grande · "prueba social" en el cuadro 1 (sticker de comentario, "pt.5") en las cuentas que ya tienen serie.

---

## 3. RECETA para nuestros episodios (0 a 15 s)

Vale para episodios nuevos. Lo que se puede aplicar a los ya hechos está en la sección 4.

| Seg. | Qué pasa | Detalle |
|---|---|---|
| **0,0** (cuadro 1) | **Lola en cuadro + la rareza visible + cartel arriba.** | Plano medio o corto, no general. Lola haciendo LO OPUESTO al resto y el resto haciendo la rareza (lo raro tiene que leerse en un fotograma). Prohibido el cuadro negro, el fundido y el plano "vacío" de la plaza. Voz y música a volumen pleno desde el frame 0 (sin fade-in). |
| 0,0-3,0 | **Cartel de premisa** | Caja amarilla (#FFD600) con borde negro de 9 px y esquinas redondeadas, en Montserrat Black **mayúsculas**, texto negro de ~90 px de alto. **2 líneas como máximo, 2-4 palabras por línea**: la línea 1 en amarillo, la 2 en blanco (ver la maqueta). Va en el **tercio superior (y ≈ 13-28 % del alto)**, fuera de la barra de arriba de IG, ancho ≤ 85 %. Texto = la RAREZA, no "En este pueblo" (eso ya lo dice la voz): "TODOS CAMINAN PARA ATRÁS…", "TODOS PAGAN CON UN BAILE…". Aparece con un pop en el frame 0 y se va con un fade de 0,3 s al terminar "…menos yo" (≈ 2,5-3 s). Si conviene, queda una versión chica ("PUEBLO HUSS") en la esquina como marca de serie. |
| 0,0-2,2 | Voz: "En este pueblo todos ___… menos yo." | ≤ 2,2 s. Una sola frase. Nada de presentaciones. |
| **1,5-2,5** | **PRIMER HUSS** | El huss de los vecinos (la regla del pueblo) con la burbuja "HUSS!" grande (≥ 8 % del alto) + un zoom-punch de cámara + el efecto de sonido. Que caiga **antes de los 2,5 s**, siempre. |
| **2,5-4,5** | **Open loop aprobado**: "Hoy pasó algo que no había pasado nunca." | Dicho por Lola a cámara, con un corte de plano en la palabra "Hoy". Visual: algo fuera de lugar entra en cuadro (sin explicarlo). Variantes abajo. |
| 4,5-7,0 | Escalada 1 + **huss 2** | La primera consecuencia de "lo que pasó hoy". El huss 2 cambia de forma (más gente, otro lugar, alguien que no debería). Corte cada 1-2 s. |
| 7,0-10,0 | Momento [COMPARTIBLE] + **huss 3** (más corto que los dos primeros) | Lo reconocible de la vida real ("esto es igual a mi hermano"). El huss 3 cortado antes, según la regla 2 de GUIONES_META. |
| 10,0-13,0 | **Segundo open loop**: sube la apuesta | "Y eso no fue lo peor." / "Y ahí apareció el panadero." Nunca "ya se pueden ir". Si Lola habla a cámara, que sea para meter al que mira ("vos también lo hacés"), en ≤ 1,5 s y con corte. |
| 13,0-15,0 | Huss 4 o golpe visual | **Nunca más de 3,5 s sin premio** (huss, cartel, cambio de plano llamativo) en los primeros 15 s. Ningún plano fijo de más de 2,5 s. |

**Reglas de forma (los 15 s enteros):** un corte cada 1-2 s · subtítulo de 1 palabra al 5-6 % del alto (≈ `font_size` 120-130 en el ASS actual) con "huss" en rojo y mayúsculas · cada huss lleva su cartel "HUSS!" · la música no se apaga nunca.

### Cinco variantes del open loop "Hoy pasó algo que no había pasado nunca"
1. **"Hoy pasó algo que no había pasado nunca."** (la base, aprobada) · EN: "Today something happened that had never happened before."
2. **"Así todos los días. Hasta hoy."** (la más corta: 1,5 s; buena si el episodio va apurado) · EN: "Every single day. Until today."
3. **"Hoy alguien rompió la regla. Y no fui yo."** (pone a Lola como testigo y deja la pregunta "¿quién?") · EN: "Today someone broke the rule. And it wasn't me."
4. **"Hoy se rompió algo en el pueblo… y creo que fue mi culpa."** (es el molde de SoyGelo, 5,4 M: "Hoy se cayó el muro de mi pueblo") · EN: "Today something broke in this town… and I think it's my fault."
5. **"Hoy pasó algo que no había pasado nunca… y lo grabé."** (meta suave: el video ES la prueba, y engancha con la identidad del canal) · EN: "Today something happened that never happened before… and I filmed it."

Recomendación: usar la 1 como estándar y rotar 2-5 para que el open loop no se vuelva fórmula (el público del nicho detecta rápido las muletillas repetidas).

### Cómo cerrar para que el bucle empalme
- **Mismo plano al final que en el cuadro 1** (misma plaza, mismo encuadre, Lola en el mismo lugar), así el salto no se nota.
- **La última frase queda colgada y se completa con la primera**: "…y por eso, en este pueblo—" → (vuelve) "En este pueblo todos ___… menos yo". También sirve terminar en un huss que es el mismo del segundo 1,5.
- **Sin fade-out de música, sin placa, sin cuadro negro largo.** Hoy `armar.py` hace un fade-out de 1,2 s al final y un fade-in de 0,8 s al principio: los dos rompen el bucle (ver la sección 4).
- Si el episodio es ultracorto (≤ 15 s, formato reinicio), terminar **sin resolver** el open loop. Es lo que hicieron reinicio y antimateria.
- La pregunta participativa (estilo teclado: "¿a vos qué te sale?") va en el texto de la publicación y, si entra, en un cartel final de ≤ 1 s, nunca narrada como despedida.

---

## 4. Cambios BARATOS para los videos YA HECHOS

### A. Sin re-renderizar nada (solo ffmpeg sobre el mp4 final, un par de minutos por video)
1. **Cartel de premisa encima, de 0 a ~3 s, en todos los episodios menos reinicio** (que ya lo tiene). Hoy 18 de 19 arrancan con un plano de plaza sin cartel (ver `nuestros_cuadro05s.jpg`). Se genera un PNG transparente de 1080×1920 con PIL, con el mismo estilo de `maqueta_cartel_espera.jpg` (el script de la maqueta está en `scratchpad\virales_wk\maqueta.py`), y se superpone:
   ```
   ffmpeg -i entrada.mp4 -loop 1 -t 3.2 -i cartel.png -filter_complex "[1:v]format=rgba,fade=t=out:st=2.9:d=0.3:alpha=1[c];[0:v][c]overlay=0:0:enable='lte(t,3.2)'" -c:v libx264 -crf 18 -preset veryfast -c:a copy salida.mp4
   ```
   Textos sugeridos (la rareza, sacada del título): espera "TODOS CAMINAN / PARA ATRÁS…" · teclado "TODOS AL CELULAR / A LA VEZ…" · npc "PAGAN EL PAN / CON UN BAILE…" · presupuesto "SU NOMBRE / EN LA FRENTE…" · comentarios "NADIE SALTA / NUNCA…" · otrovideo "TODOS / DISFRAZADOS…" · huss "TODOS DICEN / HUSS…" · patrón "TODOS HACEN / LO MISMO…" · perro "TODOS TIENEN / PERRO…" · voz "TODOS CON LA / MISMA VOZ…" · celular "TODOS MIRAN / EL CELULAR…" · pan "TODOS COMPRAN / PAN…". En vecina conviene "¿QUIÉN / HABLA?", porque su título rompe la fórmula.
2. **Espera: sacar la invitación a irse.** Cortar de **8,55 s a 14,45 s** (se va "Y ustedes, al video que sigue. Sí, ustedes, los que están mirando. Ya escucharon lo que venían a escuchar. Así que…"). Queda: "…Los vecinos, a sus casas. **El próximo me lo guardo. Hasta el final.**", que de paso convierte la frase en un open loop. El video pasa de 57 a ~51 s. En la imagen queda un corte normal: de la plaza general a Lola en primer plano. Con un crossfade de audio de 80 ms en el empalme; la música de fondo salta un poco, así que hay que **confirmarlo de oído** y correr el punto ±0,1 s si hace falta.
3. **Espera, opcional: adelantar el huss.** Cortar de **2,95 a 5,0 s** ("yo salto la soga, para adelante"): queda "…menos yo. ¡HUSS!" con el huss a los **~3,1 s** en vez de 5,2. Lo de la soga ya se ve en el cuadro. También va con verificación de oído. Se puede combinar con el punto 2.
4. **Recortar el arranque muerto.** Reinicio tiene 1 cuadro negro en el 0,0: sacarlo con `-ss 0.034` (o elegir la portada en otro cuadro). En los que arrancan con plano general quieto, recortar hasta el primer cuadro donde se ve a Lola o la rareza, solo si la voz no arranca antes (en espera la voz arranca en 0,0, así que ahí no se recorta).
5. **Arranque y final a volumen pleno.** El fade-in de 0,8 s de la música deja el primer cuarto de segundo de espera a −27 dB. Se puede subir solo el primer medio segundo (`volume` con `enable='lt(t,0.6)'`), pero el arreglo de verdad es el punto B2. Recortar los últimos 1,2 s (el fade-out) en los que se quiera que hagan bucle.
6. **Portada (cover) con el cartel.** Elegir como portada un cuadro donde se vea el cartel y a Lola. Es gratis y cambia lo que se ve en el perfil y el feed antes de que arranque.
7. **Texto de la publicación.** Que la primera línea sea el open loop ("Hoy pasó algo que no había pasado nunca en el pueblo…") en vez de "¿Te quedas hasta el final?".

### B. Re-armar sin re-renderizar el 3D (ffmpeg de `armar.py` sobre el `video.mp4` mudo que ya existe en `anim3d/out/<ep>/`; nada de Three.js)
1. **Subtítulos más grandes y con color.** En `narrar.py`, `CAPTION.font_size` 84 → ~125, más un resaltado rojo para "huss". Después hay que regenerar `captions.ass` (narrar) y re-armar. No hace falta voz nueva si se reusa `timing.json`. Ojo: hay que confirmar que `narrar` permita reconstruir el ASS sin volver a pedir la voz a Gemini.
2. **Sacar el `afade=t=in:d=0.8` y el `afade=t=out` de la música** en `armar.py` (línea 88) para los episodios en bucle. Es un cambio de código: queda **propuesto, no aplicado** (la tarea era no tocar escenas ni videos).

### C. Lo que SÍ requiere renarrar o re-renderizar
- **Meter "Hoy pasó algo que no había pasado nunca"** o cualquiera de sus variantes: es una frase nueva de voz y además necesita su plano.
- **Un huss antes de los 2,5 s** en los episodios donde el primer huss está atado a la narración a los 4-5 s (teclado, npc, presupuesto, vecina, patrón, voz, contados, cartas). Salvo que un corte como el de espera (A3) lo resuelva, hay que reescribir los primeros 5 s.
- **Premios cada 2-3,5 s** entre los 5 y los 15 s: hoy la mayoría tiene 1-2 huss en ese tramo. Es estructura de guion.
- **Cuadro 1 con Lola + rareza en plano medio**: es encuadre de escena (re-render de los primeros planos).
- **Cierre que empalme** (mismo plano inicial, última frase colgada).
- **Reemplazar el bloque "a cámara" de 8,6-14 s de espera por algo con premios** (más allá de cortarlo, que es lo de A2).

### Prioridad sugerida (de mayor a menor efecto por esfuerzo)
1. A2 en espera (sacar "al video que sigue"): es lo que provoca la caída del segundo 13.
2. A1 en todos (cartel 0-3 s) + A6 (portada).
3. A3 en espera, si suena bien.
4. B1 y B2 en un lote de re-armado.
5. La receta completa (sección 3) para todos los episodios nuevos desde hoy.

---

## Lo que no sabemos
- Las vistas de los virales son las del 11/12-dic (vidIQ e info.json). La retención de esos videos no es pública: deducimos qué retiene por la estructura y por la escala del alcance, no por su curva.
- El cartel de 0-3 s no está probado en nuestra cuenta. Reinicio lo tenía y funcionó, pero también era de 9 s y tenía el huss a los 1,5 s, así que no se puede separar el efecto de cada cosa. Si se quiere medirlo: subir espera v2 (A1+A2) y comparar el % que pasa el segundo 3 y el segundo 13 contra la v1.
- La búsqueda del "Tung Tung Tung Sahur" exacto no dio resultados (no apareció ni en YouTube ni en la web). Petryk es el sustituto más cercano.

## Pedido del usuario 13-dic: arranque con aéreo y transiciones con energía
- Antes del primer plano de la carpa de Lola, un **plano aéreo 3/4 del pueblo** con movimiento de dron (techos, calles, vecinos chiquitos): escala épica desde el arranque.
- **0-6 s con más cortes, efectos y transiciones:** latigazo de cámara (whip-pan con desenfoque) o zoom-punch entre planos, con whoosh; cortes de ≤ 1,2 s; cámara siempre en movimiento; algún plano inclinado (roll). Ahí es donde el espectador más necesita el empujón.
- Referencia: reel de cuarta pared https://www.instagram.com/reel/Dg1ItsutMVm/ (aéreo 3/4 del pueblo con un tsunami gigante detrás → 2,1 s calle inclinada con la multitud corriendo → 3,1 s protagonista → 4,5 s corte a negro "THE END" + créditos: rompe la cuarta pared en el segundo 4,5).
- Primeras piezas con esto: itt_sahur (intro rehecha) e itt_navidad.
- **Patrón de la frase 1 (pedido 13-dic, bis):** DUPLICAR los cortes de 0-4 s (~1 cada 0,6-0,8 s) siguiendo las palabras: "En este pueblo" → aéreo 3/4 del pueblo · "todos <hacen X>" → 1-2 planos de la gente haciendo X · "…menos yo / porque / pero yo" → corte seco a Lola (la diferencia o la causa). Recién ahí arranca el video normal. Unos 3 cortes en las primeras 4 frases.

> **CORRECCIÓN 13-dic (medido):** lo de 'duplicar cortes' y 'latigazos' de arriba queda ANULADO. Manda `FORMULA_PRIMEROS_4S.md`: 2-3 cortes SECOS en 0-4 s, cada uno al inicio de una palabra, cámara siempre en movimiento, zoom-punch solo en el huss, subtítulo ~5 % del alto.
