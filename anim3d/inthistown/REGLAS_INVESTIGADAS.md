# Reglas investigadas: retención de Shorts y Reels con personaje (21-dic-2026)

**Para qué:** dejar de adivinar. Juntar reglas que otros ya documentaron, compararlas con las nuestras y armar un reglamento corto con su checklist.

**Problema medido (itt_vecina, YT parte 5):** ~100 % de retención a los 3 s, ~50 % a los 10 s y ~15 % al final, a los 57 s.
**Lectura rápida:** el gancho anda (los primeros 3 s están perfectos). Lo que falla es el tramo de 3 a 10 s y el medio del video, y casi todas las fuentes coinciden en que eso es un problema de **estructura de la historia**, no de edición.

**Cómo leer las etiquetas:**
- **[DATO]**: sale de una muestra medida (se indica el tamaño).
- **[OFICIAL]**: lo dice la plataforma.
- **[EXPERTO]**: lo dice un autor reconocido, sin datos.
- **[OPINIÓN]**: guía o blog sin metodología, o de una empresa que vende la herramienta.

Todas las fuentes se leyeron. Las cifras de terceros que no pude rastrear hasta su origen están marcadas como "no verificable".

---

## 1. Reglas externas, por tema

### 1.1 Qué mide la plataforma (lo que de verdad se optimiza)
| # | Regla | Fuente | Tipo |
|---|---|---|---|
| E1 | En Shorts, que alguien pase de largo no cuenta como vista. YouTube mide "visto (vs. deslizado)" y la distribución arranca probando el video con una audiencia semilla. Si las vistas suben y después se planchan, es que esa prueba no encontró más público, no un castigo. | YouTube (Todd Sherman, líder de producto de Shorts) en [TechCrunch, ago-2023](https://techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/) · definición en [YouTube Help](https://support.google.com/youtube/answer/12220281) | OFICIAL |
| E2 | "Ningún largo te beneficia": el largo lo decide cuánto tiempo necesita la historia. | Todd Sherman, mismo artículo | OFICIAL |
| E3 | Los Shorts con "visto vs. deslizado" por debajo del 60 % casi nunca rinden; los mejores están entre 70 y 90 %. **El tiempo medio de visualización (AVD) separa más que el largo**: con AVD de más de 50 s, el promedio fue de 4,1 M de vistas. Likes, comentarios y compartidos no mostraron relación fuerte con las vistas en YT. | [Paddy Galloway + Chris Gileta](https://threadreaderapp.com/thread/1646898356419981315.html): 5.400 Shorts, 33 canales, 3.300 M de vistas (abr-2023) | DATO (viejo) |
| E4 | Mediana de retención media en Shorts: **45 %**. El 10 % de arriba promedia **91 %** y el resto, 40 %. La diferencia la hacen la finalización y las re-vistas (los bucles). La mayor pérdida ocurre en los primeros 3 s. La franja de 11-20 s tiene la mediana de vistas más alta. | [quso.ai](https://quso.ai/research/video-retention-benchmarks): dataset propio (~508 mil posts, 1.900 creadores; no dice cuántos Shorts) | DATO (empresa) |
| E5 | En Instagram, las 3 señales que más pesan son **tiempo de visualización, likes por alcance y envíos por alcance**. Los envíos pesan más para llegar a no seguidores. | Adam Mosseri en [Social Media Today, 22-ene-2025](https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-2025/738034/) | OFICIAL |
| E6 | TikTok: "priorizá el gancho en los primeros 6 s"; la propuesta del contenido, en los primeros 3 s. Estructura: gancho, contenido y cierre claro. Usar sonido y tendencias o memes. | [TikTok Ads, Creative best practices (jun-2025)](https://ads.tiktok.com/help/article/creative-best-practices?lang=en) | OFICIAL (es para anuncios) |

### 1.2 Gancho y primeros 3 s
| # | Regla | Fuente | Tipo |
|---|---|---|---|
| E7 | Arrancar por lo más interesante. El cuadro 0, la primera frase y el primer texto en pantalla forman UN solo gancho, y tiene que entenderse sin sonido. | [0xelitesystem/short-form-video-hooks-reference](https://github.com/0xelitesystem/short-form-video-hooks-reference) (`01-the-first-three-seconds.md`) | OPINIÓN |
| E8 | Texto en pantalla desde el cuadro 1 en 25 de 25 virales de cuentas chicas (69 de 81 en total). Subtítulos quemados en 24 de 25. **Pero en la comparación de cada viral contra los videos comunes del mismo creador (17 creadores, 47 videos), ninguna edición separó el viral del común.** Texto, subtítulos e insertos son el piso, no lo que hace la diferencia. Según los autores, la diferencia probablemente está en la premisa, el tema y la primera frase. | [rschultz2003/agentcy-skills](https://github.com/rschultz2003/agentcy-skills) (`research/findings.md`, `hit_vs_ordinary.md`, `METHOD.md`): 81 virales, recolectados por agentes; son videos con gente hablando, no animación | DATO (con límites declarados) |
| E9 | **Datos de un canal animado de personaje:** con cuadro 0 de espaldas, texto a mitad de frase y 3 s de paisaje vacío, el 72 % deslizó y la curva bajó de 100 a ~62 % entre los 1,5 y los 5 s. Regla que sacaron: el cuadro 0 lleva una cara con emoción y una frase completa y legible. Prohibido un plano sin personaje ni foco claro en 0-3 s, un plano general de ubicación o una primera frase neutra. | [Elivl87/chatgpt-skills](https://github.com/Elivl87/chatgpt-skills) (`.claude/skills/shorts-retention-critic/SKILL.md`), canal "SecondQuest", Shorts de 20-25 s | DATO (n = 2 Shorts, un canal) |
| E10 | Un gancho poco claro se asocia a menos likes. Hablarle directo al espectador se asocia a más likes y guardados. Parecerse al perfil típico del corpus se asocia a +33 % de likes por desvío estándar (la fórmula conocida suma). Las narrativas "de manual" (Propp, Campbell) no aparecen entre los predictores. | [arXiv 2606.16053](https://arxiv.org/html/2606.16053): 9.654 TikToks de 30 marcas, anotados con IA y modelos mixtos; asociativo, no causal | DATO |

### 1.3 Promesa, bucle abierto y pago
| # | Regla | Fuente | Tipo |
|---|---|---|---|
| E11 | El gancho es una promesa y el cuerpo tiene que cumplirla. Si el cuerpo divaga o no paga, la gente se va y aprende a no creerte. | [0xelitesystem `03-retention-after-the-hook.md`](https://github.com/0xelitesystem/short-form-video-hooks-reference) · [vyralcontent/content-skills `retention.md`](https://github.com/vyralcontent/content-skills) · [social-media-skills](https://github.com/social-media-skills/skills) ("bait-and-switch hunde la retención") | OPINIÓN (unánime) |
| E12 | Tres modos de falla: **gancho flojo** (se van en el segundo 1), **sin escalada** (arranca bien y se desangra) y **pago enterrado** (lo bueno llega tarde y abandonan en el medio aburrido). Para "sin escalada": abrir un bucle temprano, reordenar para que la tensión suba, cortar cada beat que no suba la apuesta y meter un re-gancho a mitad de video. | [vyralcontent `retention.md`](https://github.com/vyralcontent/content-skills) | OPINIÓN |
| E13 | Mantener abierto un bucle de curiosidad: "el bucle no se cierra hasta que das la respuesta". Lo más inesperado de la historia va adelante. Con 3 beats (obstáculo, intento, solución) ya hay historia. En entretenimiento se cierra con remate o giro. No pedir likes ni suscripciones al final porque corta el impulso. | John Scott (hookbomb) en [Social Media Examiner](https://www.socialmediaexaminer.com/youtube-shorts-hooks-and-curiosity-loops-that-explode-your-views/) | EXPERTO/OPINIÓN |
| E14 | **Matiz científico:** el meta-análisis 2025 del efecto Zeigarnik encontró que la tarea inconclusa **no se recuerda mejor**, pero que sí es robusta la **tendencia a querer retomarla** (efecto Ovsiankina). Para guion: el bucle que tira es una ACCIÓN o problema concreto que se quiere ver terminado, no un misterio vago. | Ghibellini y Meier, *Humanities & Social Sciences Communications* 2025, [doi 10.1057/s41599-025-05000-w](https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html) (leí el abstract) | DATO (académico) |

### 1.4 El medio (3-15 s y después): escalada, causalidad, re-ganchos
| # | Regla | Fuente | Tipo |
|---|---|---|---|
| E15 | **"Pero" o "así que" entre cada beat, nunca "y después".** "Pero" y "así que" dan causalidad entre beats, y eso es una historia; "y después" es una lista. | Trey Parker y Matt Stone (South Park), clase en NYU para mtvU, citado en [No Film School](https://nofilmschool.com/2015/04/tony-zhou-storytelling-video-essay-f-fake-therefore-but-and-then) · también en vyralcontent | EXPERTO |
| E16 | **El "juego de la escena":** primero la realidad base, después UNA cosa rara, y de ahí en más se la **explora** (se explica, se le encuentra lógica) y se la **escala** (cada vez más absurda), en escalera. Encontrado el juego, se sigue jugando a ESO. | Método UCB, resumido por [Hoopla Impro](https://www.hooplaimpro.com/quick-guide-game-of-scene) | EXPERTO |
| E17 | "Un gancho no alcanza": el cuerpo es un ciclo de **contexto y conflicto** ("planteo, re-gancho") que se repite. Variar el largo de las frases y la velocidad. Al final, otro gancho para que lo compartan. | Kane Kallaway, [Castmagic](https://www.castmagic.io/podcast/rhythm-hooks-and-a-billion-views-kane-kallaways-short-form-video-content-secrets) | EXPERTO/OPINIÓN |
| E18 | Re-ganchos de mitad de video alrededor de los 15 y los 30 s. Nada estático más de 5 s. Un "premio rápido" antes de los 10 s. | [OpusClip blog](https://www.opus.pro/blog/tiktok-length-format-retention-data): cifras sin muestra, salvo una de 500 videos | OPINIÓN (empresa) |
| E19 | **Curva de atención por segundo:** a cada segundo se le pone de 0 a 3. 3 = algo nuevo con sentido (revelación, remate, risa), 2 = movimiento con propósito, 1 = movimiento de ambiente, 0 = nada o confusión. **Todo tramo de nota ≤ 1 que dure más de ~1,2 s es riesgo de abandono.** Cada beat, más grande que el anterior. | [Elivl87 shorts-retention-critic](https://github.com/Elivl87/chatgpt-skills) | OPINIÓN calibrada con datos propios |
| E20 | Lo segundo más fuerte va cerca del principio (para sobrevivir a la caída temprana) y lo más fuerte, en el pago. Energía de montaña rusa: entrada rápida, medio con un pico y final muy rápido. | [vyralcontent `retention.md`](https://github.com/vyralcontent/content-skills) | OPINIÓN |
| E21 | Diagnóstico de la curva: si se pierde más del 20 % en los primeros 15 s, falla el gancho. Por debajo del 50 % a los 10-15 s, "el gancho está fallando". | [AgriciDaniel/claude-youtube `retention-scripting-guide.md`](https://github.com/AgriciDaniel/claude-youtube) (cifras agregadas sin fuente, pensadas sobre todo para videos largos) | OPINIÓN, no verificable |

### 1.5 Final y bucle
| # | Regla | Fuente | Tipo |
|---|---|---|---|
| E22 | El pago, claro y sin irse apagando. En plataformas en bucle, un final que empalma con el principio. Mantener el CTA mínimo: uno de 3 s es el 10 % de un Short de 30 s. | [0xelitesystem](https://github.com/0xelitesystem/short-form-video-hooks-reference) · [social-media-skills `hooks-retention-and-captions.md`](https://github.com/social-media-skills/skills) | OPINIÓN |
| E23 | **La coda que pide una respuesta** ("comentá X") es el predictor más fuerte de comentarios (+1,00 en el modelo mixto, unos 10,6 comentarios más) y además se asocia a guardados. | [arXiv 2606.16053](https://arxiv.org/html/2606.16053) | DATO |

### 1.6 Duración
| # | Regla | Fuente | Tipo |
|---|---|---|---|
| E24 | Las fuentes no coinciden en un número: en Galloway, los Shorts más largos promedian más vistas (por el AVD); en quso, la mejor mediana de vistas está en 11-20 s y recomiendan 11-30 s; en agentcy, la mediana de los virales es de 59 s en cuentas chicas y, al comparar viral contra común, el largo no marcó ninguna dirección (8 de 17 virales eran más largos que los comunes y 6 más cortos). **Lo único que coincide: el largo vale si la gente se queda (AVD), y lo decide la historia (E2).** | E2, E3, E4, E8 | DATO (contradictorio) |

### 1.7 Específico del formato "In this town" / huss
| # | Regla | Fuente | Tipo |
|---|---|---|---|
| E25 | El original (@larpniverse, 13-nov, 75 s, ~106 M) y HUSS HERO, que ganó la semana 2 por **volumen y disciplina de fórmula** (mismo arranque "In this town", mismo vestuario, poco más de 1 min). Duran poco más de un minuto porque TikTok solo paga los videos de más de 1 min. **La plantilla se gastó en ~3 semanas:** a principios de diciembre los episodios nuevos del formato cayeron a una fracción del volumen del lanzamiento, y los comentarios del copión se dieron vuelta ("downfall"). La escalada típica es sumar un personaje que también hace huss (panadero, cura); las secuelas comentan el propio meme. | [Growthcurve, Alex B y Alexia B, 9-dic-2026](https://growthcurve.co/huss-huss-huss-in-this-town-meme) (la tabla semanal tiene inconsistencias que el propio artículo no explica) | DATO + análisis |

### 1.8 Humor meta / cuarta pared
- **No encontré ninguna regla ni estudio específico** sobre meta o cuarta pared en Shorts (búsqueda dedicada sin resultados útiles).
- Lo más cercano es E10: hablarle al espectador se asocia a más likes y guardados.
- Y lo más cercano en comedia es E16: el meta funciona como una "escalada" del juego, no como un juego nuevo.

### 1.9 Avisos sobre fuentes flojas
- Afirmaciones como "la narración IA retiene 70 % menos" (AgriciDaniel) o "los primeros 3 s deciden el 90 % de la finalización" (blogs de herramientas) **no tienen origen rastreable**: no usarlas para decidir.
- Nuestro propio dato contradice la primera: canarios, con voz Gemini, fue el mejor animado.
- [dungnotnull/viral-video-script-builder-agent-skill](https://github.com/dungnotnull/viral-video-script-builder-agent-skill) solo lista marcos teóricos (AIDA, Zeigarnik, STEPPS). Su cita del meta-análisis de Zeigarnik no coincide con el meta-análisis real (E14).
- [Vidpal](https://www.vidpal.ai/blog/ai-generated-shorts-case-study-2026): historias generadas con IA, con retención medida en solo 7 de 38 Shorts. Es direccional como mucho: las historias retuvieron ~60-70 % y los tutoriales ~27 %.

---

## 2. Comparación con nuestras reglas

Referencias: FORMATO = `FORMATO.md` · F4S = `FORMULA_PRIMEROS_4S.md` · RECETA = `RECETA_PRIMEROS_SEGUNDOS.md` · GM = `GUIONES_META.md` · mem = memorias.

| Regla externa | Nuestra regla equivalente | Veredicto |
|---|---|---|
| E7/E9 cuadro 0: personaje con emoción + premisa legible sin sonido | RECETA §3 (Lola + rareza + cartel en el cuadro 1) | **Coinciden** |
| E9 prohibido el plano sin personaje en 0-3 s | F4S (c): P1 = **aéreo 3/4** del pueblo; mem `huss-arranque-aereo` | **Contradicen en parte.** El dato de E9 (paisaje vacío → 62 % a los 5 s) va contra abrir con aéreo. Nuestro aéreo lleva la rareza visible y se mueve, y nuestra curva está en ~100 % a los 3 s, así que **hoy no es el problema**. Igual hay que mantener la condición "aéreo solo si la rareza se ve y Lola entra antes de ~1 s". |
| E8 texto en el cuadro 1, subtítulos, insertos = piso | RECETA (cartel arriba), F4S (subtítulo de 1 palabra al 5 %) | **Coinciden** |
| E8 "ninguna edición separa el viral del común; decide la premisa y la primera frase" | F4S mide cortes, %/s de zoom, roll y whoosh al detalle; mem `ganchos-llamativos` y `matriz` (carencia 8,3x) | **Nos falta asumirlo.** Pusimos mucho esfuerzo en la micro-edición y la evidencia dice que eso es el piso. La palanca es la premisa (rareza + carencia) y la primera frase. No contradice F4S, pero **cambia la prioridad**. |
| E6 propuesta en ≤ 3 s, gancho en ≤ 6 s | FORMATO, regla 21-dic: promesa en los primeros ~5 s | **Coinciden** (lo nuestro es algo más lento: apuntar a ≤ 3,5 s, como el open loop del nicho en F4S) |
| E11/E13 promesa del gancho = pago del final | FORMATO, regla 21-dic; mem `guion-nudo` | **Coinciden** (y nuestra evidencia de vecina lo confirma) |
| E14 el bucle que tira es una tarea concreta inconclusa | regla 21-dic: "¿cómo va a hacer Lola para…?" | **Coinciden** (la ciencia respalda la forma "problema-tarea" más que la de "misterio") |
| E15 "pero/así que", nunca "y después" | FORMATO usa los conectores "Así que…", "Una noche…", "Para el viernes…", "Hasta los…"; mem `guion-nudo` prohíbe las listas de "busqué acá, no" | **Contradicción interna.** FORMATO 32-47 s prescribe una **"Escalada en lista: 5-6 vecinos distintos"**, que es justo un "y después". Además, "Para el viernes" y "Hasta los" son conectores de lista, no de causa. La lista solo sirve si cada ítem es consecuencia del anterior y sube la apuesta. |
| E16 no abandonar el juego (la rareza): explorarla y escalarla | regla 21-dic: "nada de cambiar de tema a mitad"; mem `meta-arranca-normal` | **Coinciden.** El caso de vecina (100 % → 50 % en 3-10 s al abandonar el pueblo raro por una pelea de narradoras) es exactamente "abandonar el juego". |
| E16 el meta como escalada del mismo juego | regla 21-dic: "el meta puede ser la herramienta para resolverlo, pero no reemplaza al problema" | **Coinciden** |
| E17/E18/E12 re-ganchos durante todo el video (~cada 10-15 s) | RECETA: 2.º open loop a los 10-13 s, pero **solo diseñado hasta el segundo 15**; PAUTAS §10: "pasados los 13 s la curva es plana" | **Nos falta.** No hay ninguna regla de re-gancho para los 15-57 s. La caída de vecina sigue hasta el 15 %, así que en nuestros videos de 57 s la curva **no** se aplana después de los 13 s. |
| E19 ningún tramo de nota ≤ 1 por más de 1,2 s | RECETA: "nunca más de 3,5 s sin premio"; "ningún plano fijo de más de 2,5 s" (solo para 0-15 s) | **Coinciden en parte.** Nos falta extenderlo a todo el video y medirlo segundo a segundo. |
| E20 lo segundo mejor arriba, lo mejor en el pago | RECETA (premio a los ~1,5-2,5 s) + PAUTAS §10 (desenlace al final) | **Coinciden** |
| E3 visto vs. deslizado ≥ 70 %; AVD > largo | `inthistown-experimento-cortos-largos` (métricas normalizadas) | **Nos falta** fijar el umbral y el AVD como métricas de control |
| E2/E24 largo según la historia y el AVD, sin número mágico | FORMATO: **55-62 s fijo** (copiado de HUSS HERO); navidad: "no cortar por debajo de 60 si se puede" | **Contradicen.** Con 15 % al final de 57 s, el AVD real de vecina ronda los 15-20 s. Nuestro dato propio va en la misma línea: reinicio (9 s) retuvo 68,6 % e hizo 34,8 k en YT. El "60 s" vino de la referencia y de que TikTok paga desde 1 min (E25), y **TikTok está en pausa para nosotros**. |
| E5 envíos por alcance = señal fuerte | GM: reglas de retención y compartidos (11-dic), [COMPARTIBLE] | **Coinciden** |
| E23 la coda que pide comentar dispara comentarios | mem `huss-teclado` (86 comentarios con "¿qué te sale?") | **Coinciden** |
| E23 / teclado | GM, ultracortos: "**SIN pedido de comentario** (que comenten por confusión)" | **Contradicen.** Los datos externos y los nuestros (teclado) dicen que pedir una respuesta concreta suma. Mantener "sin pedido" solo como experimento declarado. |
| E13 no pedir likes ni suscripción al final | RECETA: "nunca narrada como despedida"; GM regla 1 (nunca invitar a irse) | **Coinciden** |
| E22 final que empalma (bucle) | RECETA "Cómo cerrar para que el bucle empalme"; ultracortos | **Coinciden** (en los de 57 s todavía no se aplica siempre) |
| E10 hablarle al espectador suma | mem `huss-sincronizado` (mirar a cámara); RECETA patrón 4 (meterlo, nunca despedirlo) | **Coinciden** |
| E10/E25 parecerse a la fórmula conocida suma; disciplina de fórmula | FORMATO (replicar el formato "descarado"); mem `microtendencias` | **Coinciden** |
| E25 la plantilla se gasta en ~3 semanas | mem `microtendencias` ("velocidad sobre perfección de catálogo") | **Nos falta como regla.** El meme salió el 13-nov y para principios de diciembre ya bajaba. Hoy es 21-dic: hay que medir si el formato sigue vivo y tener el próximo listo. |
| E25 escalada = sumar otro personaje que hace lo mismo | FORMATO 32-47 s (escalada en lista de vecinos) | **Coincide con el nicho**, pero choca con E15. Se resuelve con causalidad: cada vecino que se suma es consecuencia del anterior. |
| E17 variar el largo de frase y la velocidad | FORMATO: todas las frases de 3-10 palabras, las finales más cortas; 14-dic: frase 1 gritada | **Coinciden en parte** |
| E14/E16 base: realidad base antes de la rareza | mem `meta-arranca-normal` ("primero normal del nicho, después la rotura") | **Coinciden** |
| (sin externa) huss sincronizado con la acción, sonido-firma | FORMATO, mem `huss-sincronizado` | Nuestra. Las fuentes no lo contradicen: es el "premio" repetido de RECETA. |
| (sin externa) gancho = carencia ("menos yo" que duele) | mem `matriz-pueblohuss` (8,3x vs 0,3x) | Nuestra, con datos del nicho. No hay regla externa equivalente. |

---

## 3. REGLAMENTO FINAL (propuesta, 18 reglas)

Orden = prioridad. Entre corchetes, de dónde viene cada regla. "Nuestro dato" = medido en nuestra cuenta o en el nicho.

1. **Un solo juego por episodio.** La rareza del pueblo es el juego y no se abandona nunca. Cada escena la **escala** (más absurda o más cara para Lola) o la **explica**. El meta es un escalón de ese juego, nunca un juego nuevo. [UCB E16 + regla 21-dic + nuestro dato: vecina]
2. **Promesa-tarea antes de los 3,5 s.** Un problema concreto de Lola ("¿cómo va a hacer para…?") que se pague recién en la última frase. Tiene que ser una acción inconclusa, no un misterio vago. Después del pago, ≤ 2 s y corte. [E6, E11, E14 + regla 21-dic + F4S: open loop del nicho ~3,1 s]
3. **Causalidad entre beats.** Entre frase y frase-escena tiene que caber "pero" o "así que". Si cabe "y después", se corta o se reescribe. Las escaladas con varios vecinos solo valen si cada uno es consecuencia del anterior y sube el costo. **Esto reemplaza la "Escalada en lista" de FORMATO.** [Parker/Stone E15 + mem `guion-nudo`]
4. **Re-gancho cada ~8-10 s** (≈ a los 10, 20, 30 y 40 s): una frase que suba la apuesta ("y eso no fue lo peor", un costo nuevo, un intento que sale mal). Abrir el siguiente bucle **antes** de cerrar el anterior. [Kallaway E17, vyral E12, Opus E18 + RECETA, extendida a todo el video]
5. **Premisa antes que edición.** El gancho es una rareza absurda que se ve en un cuadro, más una carencia que le duele a Lola ("menos yo" = le falta algo, no un superpoder). Se prueba solo y con las dos espectadoras antes de producir. [agentcy E8 + mem `ganchos-llamativos` + `matriz` (carencia 8,3x)]
6. **Cuadro 0:** Lola con una emoción + la rareza + un cartel que se lee sin sonido. Abrir con aéreo solo si la rareza se ve desde arriba y Lola aparece antes de ~1 s. [E7, E9, E8 + RECETA + F4S]
7. **Primer huss ≤ 3 s y premios cada ≤ 3,5 s durante TODO el video, no solo los primeros 15 s.** Ningún tramo "muerto" (nota ≤ 1 en la escala 0-3) de más de 1,2 s. [E19 + RECETA + F4S]
8. **Cada repetición escala.** Cada huss o chiste que vuelve cambia de forma (más gente, otro lugar, alguien que no debería), y la 3.ª vez va más corta. [GM regla 2 + UCB E16]
9. **El meta arranca normal y mete al espectador.** Frases 1-3 = episodio normal del nicho, y la rotura sale de esa escena. A cámara solo para incluir al que mira; nunca para despedirlo ni invitarlo a irse. [mem `meta-arranca-normal` + GM regla 1 + E10]
10. **El largo lo decide el AVD, no la referencia.** Escribir la historia más corta que cumpla la promesa. Si un tipo de episodio queda < 25-30 % al final, el próximo de ese tipo se escribe ~30-40 s. El techo de 55-62 s queda solo para los que lo sostienen con datos. [E2, E3, E24 + nuestro dato: reinicio 68,6 %, vecina 15 %]
11. **El final paga y empalma.** El desenlace va en la última frase, con el huss como remate. Nada suena a cierre antes. Sin placa, sin fundido y sin fade de música. Si se puede, el último plano empalma con el cuadro 0. [PAUTAS §10 + RECETA + E22]
12. **Una coda que se responda comentando**, ligada al chiste ("¿a ti qué te sale?"): ≤ 1 s en pantalla y en la descripción. Nunca "dale like / seguime". En los ultracortos, el "sin pedido" queda como experimento declarado. [arXiv E23 + nuestro dato: teclado 86 comentarios + E13]
13. **Un momento [COMPARTIBLE] por episodio:** algo reconocible de la vida real que dé ganas de mandárselo a alguien. [Mosseri E5 + GM regla 3]
14. **Disciplina de fórmula, con fecha de vencimiento.** Mismo arranque, misma Lola, mismo huss (se premia parecerse al formato conocido). Las plantillas de microtendencia se gastan en ~3 semanas: revisar cada semana si el formato sigue vivo y tener lista la próxima vuelta. En las microtendencias, el sonido o meme de origen va literal en el gancho. [E10, E25 + mem `microtendencias` + `sonido-es-el-chiste`]
15. **Forma = piso obligatorio**, no la palanca: subtítulo de 1 palabra al ~5 % con color, cartel arriba, cortes secos al inicio de las palabras, cámara siempre en movimiento, música llena desde el cuadro 0, huss sincronizado con la acción. [F4S + mem `huss-sincronizado` + E8]
16. **Ritmo de voz:** la frase 1 gritada y el resto, normal. Mezclar frases cortas y medias (no todas iguales) y acelerar hacia el remate. [FORMATO + agregado del 14-dic + Kallaway E17]
17. **Medir con las métricas que usa la plataforma:**
    - YT: visto vs. deslizado (objetivo ≥ 70 %; < 60 % = problema de gancho o de premisa), % que llega al seg 10 y AVD en segundos.
    - IG: tiempo de visualización, likes/100 y envíos/100.
    - En cada caída de la curva, anotar qué frase había en ese segundo exacto.
    
    [E1, E3, E5 + mem `experimento-cortos-largos`]
18. **Una regla nueva entra solo con evidencia:** un dato nuestro (curva + segundo + frase) o una fuente con muestra declarada. Las opiniones sueltas y las cifras sin origen se anotan como hipótesis, igual que en FEEDBACK_ESPECTADORES. [criterio de este documento]

---

## 4. Checklist de revisión de guion (sí/no)

Para pasar a cada uno de los 18 guiones hechos. Cada "No" es un arreglo a proponer. Los que llevan **(★)** son los que más probablemente explican la caída de 3-10 s.

**Gancho y promesa (0-5 s)**
1. ¿El gancho es una rareza absurda que se entiende en un cuadro, sin sonido? (R5, R6)
2. ¿El "menos yo" es una carencia que le cuesta algo a Lola (no un superpoder ni una rutina)? (R5)
3. ¿El cuadro 0 tiene a Lola con una emoción, la rareza visible y un cartel legible? (R6)
4. (★) ¿Antes de los 3,5 s queda planteado UN problema-tarea concreto de Lola ("¿cómo va a…?")? (R2)
5. ¿El primer huss cae antes de los 3 s y sin narrar "yo hago Y"? (R7)
6. ¿La frase 1 está marcada como gritada / enérgica? (R16)

**Medio (5 s → penúltima frase)**
7. (★) ¿La rareza del pueblo sigue presente en TODAS las escenas, sin cambiar a otro tema? (R1)
8. (★) ¿Entre cada par de beats cabe "pero" o "así que" (y no "y después")? (R3)
9. (★) ¿Si hay una lista de vecinos o intentos, cada uno es consecuencia del anterior y sube el costo? (R3)
10. (★) ¿Hay un re-gancho (subir la apuesta / nuevo bucle) cerca de los 10, 20, 30 y 40 s? (R4)
11. ¿Se abre el bucle siguiente antes de cerrar el anterior? (R4)
12. ¿Hay un premio (huss, cartel, golpe visual o remate) al menos cada 3,5 s en todo el video? (R7)
13. ¿No hay ningún tramo de más de 1,2 s donde no pase nada nuevo ni con propósito? (R7)
14. ¿Cada repetición del huss o del chiste cambia de forma, y la 3.ª va más corta? (R8)
15. ¿El meta, si lo hay, entra después de las frases 1-3 y sirve al mismo problema (no lo reemplaza)? (R1, R9)
16. ¿Ninguna frase invita a irse ni suena a cierre antes del final? (R9, R11)
17. ¿Hay un momento [COMPARTIBLE] marcado? (R13)

**Final y largo**
18. ¿La última frase paga exactamente la promesa del principio, con el huss como remate? (R2, R11)
19. ¿Después del pago hay ≤ 2 s y nada nuevo? (R2)
20. ¿El último plano empalma con el cuadro 0 (o se justifica por qué no)? (R11)
21. ¿Hay una coda que se responde comentando, ligada al chiste (no "like/seguime")? (R12)
22. ¿Se podría contar la misma historia en un 30 % menos de tiempo sin perder la promesa ni el pago? Si **Sí** → acortar. (R10)

**Cómo usarlo:** guion por guion, una fila con 22 columnas S/N y la lista de arreglos. Los "No" en los ítems ★ (4, 7, 8, 9, 10) van primero.

---

## Lo que no sabemos
- **No hay curvas públicas de virales del formato "In this town":** todo lo del nicho se deduce por estructura (como ya pasaba en RECETA y F4S).
- **Casi todas las fuentes con datos son de videos con gente hablando o de marcas, no de animación de personaje.** La única con datos de animación (E9) tiene n = 2.
- **No hay nada documentado sobre humor meta en Shorts.** Las reglas meta del reglamento son nuestras, más la analogía con UCB.
- **La lectura de vecina es de un solo video.** El reglamento predice que arreglar los ítems ★ sube la retención de 3-10 s. Para confirmarlo, comparar la curva de 2-3 episodios que pasen el checklist contra vecina (% al seg 10 y AVD).
