# Pueblo Huss / Huss Town — Semana 2: LARGOS (90-110 s)

Escritos el 11-dic-2026 a partir de "# Semana 2: LARGOS" de `GUIONES_META.md`. El usuario pidió que se produzcan **sin esperar su aprobación**
(él corrige a mano): estos guiones van tal cual al agente de producción. Partes 8 a 14 de la fila, en este orden:

| Parte | id | Gancho | Tríos (frase) | Frases | Palabras ES / EN | Duración estimada ES / EN |
|---|---|---|---|---|---|---|
| 8 | `itt_contados` | todos tienen un número arriba de la cabeza | 5 (3, 16, 19, 49, 62) | 62 | 352 / 353 | ~99-107 s / ~107 s |
| 9 | `itt_cartas` | todos reciben cartas de ellos mismos, de viejos | 4 (3, 29, 41, 61) | 61 | ~346 / ~357 | ~98-105 s / ~108 s |
| 10 | `itt_tito` | todos tienen una mascota que habla | 4 (3, 25, 37, 62) + 2 huss sueltos de Tito (54, 56) | 62 | ~323 / ~346 | ~98-99 s / ~105 s |
| 11 | `itt_musica` | a todos los sigue su propia banda | 5 (3, 31, 45, 56, 62) | 62 | ~348 / ~362 | ~99-105 s / ~110 s |
| 12 | `itt_doble` | todos tienen un doble en el pueblo de al lado | 4 (3, 27, 51, 63) + pim de Mora (28, 57, 61) | 63 | ~356 / ~363 | ~101-108 s / ~110 s |
| 13 | `itt_deseos` | todos llevan su lista de deseos colgada del cuello | 4 (3, 29, 43, 61) | 61 | ~360 / ~373 | ~98-109 s / ~112 s (si pasa de 110, ver Notas 2) |
| 14 | `itt_ultimo` | todos guardan su último huss en un frasco | 5 (3, 21, 49*, 52*, 63) — *coro del pueblo | 63 | ~349 / ~368 | ~101-106 s / ~111 s |

> **Revisión 11-dic (reglas de retención de `GUIONES_META.md`):** los 6 largos no producidos (`itt_cartas` a `itt_ultimo`) se corrigieron con cambios mínimos; cada ficha lleva al pie su lista de cambios. `itt_contados` NO se tocó (ya en producción). Las filas de esta tabla ya reflejan frases y tríos nuevos; palabras y duración son estimadas (±5 palabras).

Duración: el rango ES va de "frases × 1,6 s" a "palabras ÷ 3,3" (las dos medidas sobre los 20 cortos ya narrados; ver "Notas para el usuario", punto 1). EN = palabras ÷ 3,3.

## Reglas que cumplen los 7 (para el que produce)

- **Gancho** "En este pueblo todos ___… menos yo." con una **rareza visual y absurda que se ve en el cuadro 1** (nunca una rutina). Ninguna palabra meta en el gancho.
- Frase 2 = qué hace Lola; **frase 3 = primer trío**. Después: regla del mundo → ejemplos rápidos (cada vecino en SU lugar, un plano por frase) → problema de Lola → giro → final con emoción → **trío de remate**.
- **Desenlace al final** (PAUTAS §10): lo que resuelve la historia está en las últimas 4-6 frases; lo que viene después solo contesta la pregunta del gancho.
- **Huss sincronizado**: cada `¡Jus jus jus!` (EN `Huss huss huss!`) es el archivo fijo `huss_aoede.wav` (×1,12, 0,59 s) y lleva TRES golpes de acción clavados en los tres ataques (`golpesHuss(t0)` de la regla del 11-dic). La acción está anotada en cada trío como **[TRÍO: …]**.
- **[A CÁMARA]** = Lola mira al lente (primer plano o plano medio frontal, sin vecinos en el medio). Cuando habla de los vecinos, los mira a ellos.
- Las comillas `"…"` dentro de una frase las dice la misma voz de Lola (cita al vecino), igual que en los guiones ya producidos. Excepciones (otra voz o sonido) anotadas en cada ficha.
- ES y EN tienen **la misma cantidad de frases** y la frase N dice lo mismo (la escena coreografía por número de frase).
- Voz `gemini:Aoede`, dirección de BRIEF.md (sin "pueblo/todos/menos/town/everybody/except" en la dirección). `"cola_s": 1.2`.
- **Música: "Fallen Down" en bucle** (ya es un loop; empalmar en su punto de repetición), dato del usuario del 11-dic. Excepción en `itt_musica` (la música es parte del chiste).
- Un plano por frase; las frases de dos oraciones pueden partirse en dos planos (ninguno de más de 2,5 s).
- Sin marcas, sin interfaces reales de apps ni juegos, sin personas reales. Carteles en el idioma de cada versión.

Formato de cada línea del guion:
```
N. Frase en español (lo que dice la voz)
   EN: English line
   → Puesta en escena: lugar · plano · acción. [TRÍO: acción de tres golpes] [A CÁMARA]
```

---

## 1. `itt_contados` — los husses contados (parte 8)

- **Título ES:** En este pueblo todos tienen un número en la cabeza… menos yo  (59)
- **Título EN:** In this town everybody has a number overhead… except me  (55)
- **Descripción ES:** Cada número es la cantidad de husses que te quedan. El mío no aparece. Hasta hoy.
- **Descripción EN:** Every number is how many husses you have left. Mine never showed up. Until today.
- **Premisa:** cada vecino tiene flotando el número de husses que le quedan en la vida, y un huss arregla cualquier cosa, así que nadie los gasta. Lola no tiene número y los gasta ayudando a todos. Un día le aparece un 3. Descubre que Tito, que tiene un número que nadie mira, le pasaba los suyos cada noche desde que nació, y le queda uno. Lola le devuelve sus tres; quedan en cero los dos; Tito le pasa uno, ella se lo devuelve… y los números se borran: los husses que se regalan no se cuentan.
- **Diferencia con `itt_ultimo`:** acá el huss es una **cantidad que se agota y se regala** (números, dar y recibir, el sacrificio secreto de Tito, final íntimo de a dos en un techo). En `itt_ultimo` es **guardar contra usar** (un frasco, el miedo a gastarlo, el pueblo entero lo aprende de Lola, final colectivo en la niebla).

1. En este pueblo todos tienen un número arriba de la cabeza… menos yo.
   EN: In this town everybody has a number over their head… except me.
   → Plaza a color, plano general: vecinos con números blancos de borde oscuro flotando sobre la cabeza (3, 12, 1, 40…). Corte seco a Lola: cabeza limpia, mira a cámara en "menos yo".
2. Yo tengo esto.
   EN: I've got this.
   → Lola saca la soga de la mochila, plano medio.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga, pies tocando el piso en cada huss.]
4. Es cuántos husses te quedan. En toda la vida.
   EN: It's how many husses you have left. Ever.
   → Primer plano del número del panadero (3) girando despacio.
5. Y un huss arregla cualquier cosa.
   EN: And one huss fixes anything.
   → Inserto: una canilla que gotea; alguien dice huss bajito y deja de gotear.
6. Por eso nadie los gasta.
   EN: That's why nobody spends them.
   → Vecinos tapándose la boca al pasar, cara de ahorro.
7. El panadero tiene tres. Los guarda para su boda.
   EN: The baker has three. He's saving them for his wedding.
   → Panadería: el panadero lustra un marco de foto vacío.
8. No tiene novia. Por si acaso.
   EN: He has no girlfriend. Just in case.
   → El panadero se encoge de hombros; el 3 brilla un poco.
9. La alcaldesa tiene doce. Usa uno por año.
   EN: The mayor has twelve. She uses one a year.
   → Despacho: la alcaldesa con un almanaque gigante, tacha un año.
10. En Año Nuevo. Bajito.
   EN: On New Year's. Very quietly.
   → Plaza de noche, atril, la alcaldesa susurra un huss; un fuego artificial chiquito; su 12 pasa a 11.
11. El cartero tiene uno solo.
   EN: The mailman has only one.
   → Calle: el cartero en la bici, un 1 tembloroso arriba.
12. Lo lleva en una caja fuerte.
   EN: He keeps it in a safe.
   → Detalle: caja fuerte atada al portaequipaje, con candado.
13. Yo no tengo número.
   EN: I don't have a number.
   → Lola frente a una vidriera, se mira el reflejo: arriba no hay nada. [A CÁMARA al final del plano]
14. Así que los gasto.
   EN: So I spend them.
   → Lola sonríe de costado, sale corriendo.
15. Al panadero se le quemó el pan.
   EN: The baker burned the bread.
   → Panadería: humo negro, hogaza carbonizada, el panadero se tapa la cara.
16. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: Lola da tres amasadas a la masa quemada; con cada huss la masa cambia de color, del negro al dorado.]
17. Pan nuevo. Dorado.
   EN: Fresh bread. Golden.
   → El panadero levanta la hogaza dorada, ojos brillantes.
18. A la fuente se le trabó el agua.
   EN: The fountain got stuck.
   → Plaza: la fuente seca, la alcaldesa golpeándola con el puño.
19. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres pisotones de Lola sobre el borde de la fuente; al tercero sale el chorro y moja a la alcaldesa.]
20. Y la rueda del cartero. Y el techo del bingo.
   EN: And the mailman's tire. And the bingo hall's roof.
   → Dos planos rápidos: rueda que se infla sola; teja que vuelve a su lugar en el bingo.
21. Los vecinos me miraban raro.
   EN: The neighbors gave me weird looks.
   → Fila de vecinos mirándola, cada uno con su número.
22. "¿No te da miedo quedarte sin?"
   EN: "Aren't you scared of running out?"
   → La señora del bingo se le acerca, preocupada.
23. ¿Sin qué? Si no tengo número.
   EN: Out of what? I don't even have a number.
   → Lola señala el aire vacío sobre su cabeza, cara de obvio.
24. Esa noche me lavé los dientes.
   EN: That night I brushed my teeth.
   → Baño de casaLola, cepillo en la boca, frente al espejo.
25. Y en el espejo, un tres.
   EN: And in the mirror: a three.
   → Reflejo: un 3 chiquito sobre la cabeza de Lola. Ella se congela.
26. Chiquito. Titilando.
   EN: Tiny. Blinking.
   → Primerísimo plano del 3 que parpadea como una lamparita floja.
27. Nunca había tenido número.
   EN: I'd never had one.
   → Lola se toca la cabeza, manotea el aire.
28. Y me quedaban tres.
   EN: And I had three left.
   → Lola sentada en el borde de la cama, la soga en el piso. [A CÁMARA]
29. Al otro día no dije ninguno.
   EN: Next day I didn't say one.
   → Plaza: Lola con la boca cerrada, labios apretados.
30. El pan se quemó. No dije nada.
   EN: The bread burned. I said nothing.
   → El panadero la mira esperando; Lola mira para otro lado.
31. La fuente tosió. No dije nada.
   EN: The fountain coughed. I said nothing.
   → La fuente escupe un chorrito y se seca.
32. El pueblo estaba raro sin el ruido.
   EN: The town felt weird without the noise.
   → Plano general de la plaza, silenciosa, gris de luz.
33. Y Tito estaba más raro.
   EN: And Tito was even weirder.
   → Tito en la ventana de Lola, encogido, sin moverse.
34. No comía. No volaba.
   EN: He wasn't eating. He wasn't flying.
   → Un platito de migas intacto al lado de Tito.
35. Me agaché a mirarlo de cerca.
   EN: I crouched down to look closer.
   → Lola se agacha; cámara a la altura de Tito.
36. Y vi algo que nadie mira nunca.
   EN: And I saw something nobody ever looks at.
   → Cámara sube despacio desde la cabeza de Tito.
37. Arriba de las palomas también hay números.
   EN: Pigeons have numbers too.
   → Sobre Tito aparece un número, muy chico. Panorámica: las palomas de la plaza, todas con número.
38. El de Tito decía uno.
   EN: Tito's said one.
   → Primerísimo plano: un 1 apagado sobre Tito.
39. Esa noche me hice la dormida.
   EN: That night I pretended to sleep.
   → Cuarto de Lola de noche, luz de luna, ojos entreabiertos.
40. Tito se subió a mi cabeza. Como siempre.
   EN: Tito climbed onto my head. Like always.
   → Tito camina sobre la almohada y se acomoda en la cabeza de Lola.
41. Yo creía que era por el calor.
   EN: I thought he liked the warmth.
   → Lola, quieta, mira hacia arriba sin mover la cabeza.
42. Y un número pasó de su cabeza a la mía.
   EN: And a number floated from his head to mine.
   → Un 1 luminoso flota de Tito a Lola y se apaga sobre ella.
43. Uno por noche. Desde que nací.
   EN: One a night. Since I was born.
   → Montaje de cuartos de Lola en distintas edades (cuna, cama chica, cama de ahora), siempre Tito arriba.
44. Por eso yo no tenía número. Él me lo llenaba.
   EN: That's why I never had a number. He kept it full.
   → Lola se sienta de golpe; Tito resbala a sus manos.
45. Y me estaba dando el último.
   EN: And he was giving me his last one.
   → Sobre Tito ahora no hay nada: cero. Sobre Lola, un 4.
46. No, Tito. Ese era tuyo.
   EN: No, Tito. That one was yours.
   → Lola con Tito en las manos, la voz se le quiebra un poco.
47. Lo agarré con las dos manos.
   EN: I held him with both hands.
   → Primer plano: manos de Lola rodeando a Tito.
48. Le devolví todos.
   EN: I gave them all back.
   → Lola levanta a Tito a la altura de su cara.
49. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres soplidos suaves sobre la cabeza de Tito; con cada huss un número pasa de Lola a Tito (4→3→2→1 en ella… al tercero, ella en 1 y él en 3); en cada golpe Tito se infla un poco.] Sin festejo: luz de luna, música baja.
50. Me quedé con uno. Tito, con tres.
   EN: I had one left. Tito had three.
   → Dos números en el mismo cuadro: 1 sobre Lola, 3 sobre Tito.
51. Tito me miró.
   EN: Tito looked at me.
   → Primerísimo plano de Tito, cabeza ladeada.
52. Y me pasó uno.
   EN: And he passed me one.
   → Un número vuela de Tito a Lola.
53. Se lo devolví.
   EN: I gave it back.
   → Vuelve a volar hacia Tito. Lola sonríe con la boca apretada.
54. Me lo pasó otra vez.
   EN: He passed it back.
   → Ida y vuelta más rápida, como un pase de pelota.
55. Así hasta que salió el sol.
   EN: Until the sun came up.
   → Plano desde la ventana: amanecer, los dos en la cama pasándose una lucecita.
56. A la mañana, no había números.
   EN: By morning, the numbers were gone.
   → Lola frente al espejo: no hay número. Tito en su hombro: tampoco.
57. Ni el mío ni el de él.
   EN: Not mine, not his.
   → Los dos se miran en el espejo.
58. Parece que los que se regalan…
   EN: Turns out the ones you give away…
   → Lola mira a cámara, Tito en el hombro. [A CÁMARA]
59. …no se cuentan.
   EN: …don't count.
   → Primer plano. [A CÁMARA]
60. Así que los sigo gastando.
   EN: So I keep spending them.
   → Plaza a pleno sol; Lola sale corriendo con la soga.
61. Pero ahora sé de dónde salen.
   EN: But now I know where they come from.
   → Lola acaricia a Tito con un dedo. [A CÁMARA]
62. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga de Lola y, en el mismo tiempo, tres aleteos de Tito sobre su cabeza.] Al fondo los vecinos, todavía con sus números; el panadero se queda mirándolos pensativo. Silencio de 0,22 s antes.

**Escenarios/personajes/utilería:** reutiliza plaza (fuente + atril), panaderia, despacho, calle, casaLola (cuarto y baño: si no hay baño/espejo, se arma con una pared de `casaLola` y un plano reflejado), `bingo` (exterior, techo), `paloma({tito:true})` (más palomas de la plaza sin bufanda). **Nuevo:** `numeroCabeza(n)` (número flotante que sigue a un personaje y puede titilar, cambiar y volar de una cabeza a otra: un `textoMundo` con animación), caja fuerte chica para la bici, marco de foto vacío, almanaque gigante, platito de migas, canilla que gotea. Para el montaje de la 43: Lola bebé/chica se puede resolver con cama más chica y la misma Lola en escala 0,8 (no hace falta otro personaje).

---

## 2. `itt_cartas` — cartas del futuro (parte 9)

- **Título ES:** En este pueblo todos reciben cartas de su futuro… menos yo  (57)
- **Título EN:** In this town everybody gets mail from the future… except me  (59)
- **Descripción ES:** Cada mañana llegan cartas de tu yo de viejo con consejos. A mí no me llega ninguna. ¿Por qué?
- **Descripción EN:** Every morning, letters from your older self arrive with advice. I never get one. Why?
- **Premisa:** el cartero reparte cartas que cada vecino se escribe de viejo para avisarle qué evitar (sal en el pan, paraguas el jueves, el número del bingo). Lola nunca recibe y le va todo mal; teme no llegar a vieja. Resulta que el cartero le escondía un cajón con mil cartas suyas, todas diciendo solo "huss huss huss". Ella, enojada, le escribe a su yo de vieja; la respuesta: "No hay nada que avisarte. No cambies nada."
- **Pregunta del gancho:** ¿por qué no le llegan cartas? Se contesta en las frases 54-59 (numeración de la revisión del 11-dic).

1. En este pueblo todos reciben cartas de ellos mismos, de viejos… menos yo.
   EN: In this town everybody gets letters from their older selves… except me.
   → Calle con buzones: el cartero reparte sobres; cada sobre tiene de estampilla la cara de ese vecino de viejo (panadero de barba blanca, alcaldesa con bastón). Corte seco a Lola frente a su buzón vacío. [A CÁMARA en "menos yo"]
2. Yo recibo esto.
   EN: I get this.
   → Lola abre su buzón: adentro está Tito, que se asoma.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres golpes de Lola a la tapa del buzón (abre-cierra-abre); Tito salta con cada uno.]
4. Vienen del futuro. Las escribes tú, de viejo.
   EN: They come from the future. You write them when you're old.
   → Primer plano de un sobre con sello de reloj de arena.
5. Te avisan lo que no tienes que hacer.
   EN: They warn you what not to do.
   → Un vecino lee y esquiva justo una maceta que cae.
6. Al panadero le llegó: "No le pongas sal al pan del martes."
   EN: The baker got: "Don't salt Tuesday's bread."
   → Panadería: el panadero lee la carta con lentes, el salero en la otra mano.
7. No le puso. Vendió todo.
   EN: He didn't. Sold out.
   → Estantes vacíos, cartel "AGOTADO"/"SOLD OUT", el panadero contento.
8. A la alcaldesa: "El jueves, paraguas."
   EN: The mayor got: "Thursday, umbrella."
   → Despacho: la alcaldesa lee y abre un paraguas adentro.
9. Llovió. Fue la única seca.
   EN: It rained. Only she stayed dry.
   → Plaza bajo lluvia (`lluvia` de itt.js), todos empapados menos ella.
10. La del bingo: "El veintitrés." Ganó tres seguidas.
   EN: Bingo lady: "Twenty-three." Won three straight.
   → Bingo: la señora besa el cartón; corte: levanta tres premios, uno por mano y uno en la cabeza.
11. El cartero se reparte las suyas. Se toca el timbre.
   EN: The mailman delivers his own. Rings his own bell.
   → El cartero toca el timbre de su casa, se abre la puerta y se recibe a sí mismo con cara de sorpresa.
12. Y a mí, nada.
   EN: And me? Nothing.
   → Buzón de Lola vacío, una telaraña.
13. Y cuando supe por qué… fue peor.
   EN: And when I found out why… it was worse.
   → Flash de medio segundo: el cajón del correo que no termina de salir (el de la 34); vuelta a Lola frente al buzón, a cámara. [A CÁMARA]
14. Todas las mañanas espero en la puerta.
   EN: Every morning I wait by the door.
   → Lola sentada en el escalón de casaLola, mentón en las manos.
15. Todas las mañanas pasa de largo.
   EN: Every morning he rides past.
   → El cartero pasa en bici, saluda con la mano, sigue.
16. Empecé a preocuparme.
   EN: I started to worry.
   → Lola en la cama mirando el techo.
17. ¿Será que de grande no me acuerdo de mí?
   EN: What if grown-up me forgets about me?
   → Lola mira a cámara, seria por primera vez. [A CÁMARA]
18. ¿O que no sé escribir?
   EN: Or I never learn to write?
   → Inserto: un papel con garabatos ilegibles.
19. Sin consejos, soy a la que le pasa todo.
   EN: Without advice, I'm the one everything happens to.
   → Lola en la calle, cara de resignada. **[COMPARTIBLE 19-21]** la amiga a la que siempre le pasa todo (pisa el charco, le pega la pelota): para mandárselo a ella, o "esta soy yo".
20. Piso el charco que todos esquivan.
   EN: I step in the puddle everyone skips.
   → Fila de vecinos saltando un charco en perfecta sincronía; Lola lo pisa de lleno (`charcoDe`, salpicón).
21. Me pega la pelota que todos vieron venir.
   EN: I take the ball everyone saw coming.
   → Cancha: todos se agachan a la vez; la pelota le da a Lola.
22. ¿El único pan salado del martes? El mío.
   EN: The one salty loaf on Tuesday? Mine.
   → Panadería vacía con el cartel "AGOTADO"; la hogaza salada sola; Lola la muerde y pone cara de asco.
23. Probé escribirme yo.
   EN: So I tried writing to myself.
   → Lola en la mesa de su cuarto, lápiz en la boca.
24. "Querida Lola de vieja: ¿estás ahí?"
   EN: "Dear old Lola: are you there?"
   → Primer plano del papel, letra de nena.
25. Se la di al cartero.
   EN: I gave it to the mailman.
   → Calle: Lola le extiende el sobre al cartero.
26. "Esta va para el otro lado", me dijo.
   EN: "This one goes the other way," he said.
   → El cartero gira el sobre como si fuera al revés, cara de duda.
27. Me la devolvió.
   EN: He handed it back.
   → La carta vuelve a las manos de Lola.
28. Así que me desahogué.
   EN: So I let it all out.
   → Lola frente al paredón de la calle, una lata en el piso.
29. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres patadas a la lata contra el paredón, una por huss; la lata rebota y vuelve a sus pies cada vez.]
30. Y el cartero frenó.
   EN: And the mailman hit the brakes.
   → La bici frena de golpe en el fondo del plano.
31. Miró la lata. Me miró a mí.
   EN: He looked at the can. Then at me.
   → Plano y contraplano rápidos.
32. "Tengo que decirte algo."
   EN: "I need to tell you something."
   → El cartero se baja de la bici, se saca la gorra.
33. Me llevó al correo.
   EN: He took me to the post office.
   → Exterior de un correo chico, cartel "CORREO"/"POST OFFICE".
34. Abrió un cajón enorme.
   EN: He opened a huge drawer.
   → Interior: el cartero tira de un cajón de mueble que no termina nunca de salir.
35. Lleno. Hasta arriba.
   EN: Full. To the top.
   → Cenital: el cajón desborda de sobres.
36. Cartas. Todas para mí.
   EN: Letters. All for me.
   → Primer plano: los sobres tienen la estampilla de una Lola viejita con coletas blancas.
37. "Desde que naciste. Una por día."
   EN: "Since you were born. One a day."
   → El cartero levanta un puñado; caen sobres.
38. ¿Y por qué no me las diste?
   EN: Then why didn't I get them?
   → Lola, enojada, puños cerrados.
39. "Porque no sirven. Mira."
   EN: "Because they're useless. Look."
   → El cartero le pasa tres sobres.
40. La primera. La segunda. La tercera.
   EN: First one. Second. Third.
   → Lola rasga los sobres a toda velocidad.
41. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: Lola despliega las tres cartas de golpe, una por huss; cada una dice solo "HUSS" en letras enormes (en EN también "HUSS"). Es Lola leyéndolas en voz alta.]
42. Todas iguales.
   EN: Every single one.
   → Panorámica sobre el cajón: todas las cartas abiertas dicen HUSS.
43. Mil cartas. Ni un consejo.
   EN: A thousand letters. Zero advice.
   → Lola sentada en una montaña de cartas.
44. Ni qué charco esquivar.
   EN: Nothing about the puddle.
   → Inserto: el charco, Lola adentro.
45. Ni qué pan no comprar.
   EN: Nothing about the bread.
   → Inserto: la hogaza salada.
46. Me enojé con ella. Bueno, conmigo.
   EN: I got mad at her. Well, at me.
   → Lola se señala a sí misma, confundida y enojada.
47. Le escribí bien grande.
   EN: I wrote back. Huge letters.
   → Lola escribe con un crayón gordo, el papel se rompe un poco.
48. "¿Para qué me escribes, si no me ayudas?"
   EN: "Why write if you won't help?"
   → Primer plano del papel.
49. El cartero se la llevó. Para el otro lado.
   EN: The mailman took it. The other way.
   → El cartero pedalea hacia atrás, en reversa, y se pierde en la esquina.
50. Esa noche no dormí.
   EN: I didn't sleep that night.
   → Cuarto oscuro, Lola con los ojos abiertos, Tito dormido.
51. A la mañana, el cartero vino corriendo.
   EN: In the morning, the mailman came running.
   → Calle al amanecer: el cartero a pie, corriendo, la bici olvidada atrás.
52. Una carta distinta. Más gorda.
   EN: A different one. Thicker.
   → Primer plano: sobre grande, la estampilla de Lola viejita sonriendo.
53. Con letra temblorosa.
   EN: In shaky handwriting.
   → Detalle de la letra, despacio.
54. "Porque no hay nada que avisarte."
   EN: "Because there's nothing to warn you about."
   → Lola lee en el escalón. Sin música; solo viento.
55. "Pisa el charco. Cómete el pan salado."
   EN: "Step in the puddle. Eat the salty bread."
   → Insertos rápidos del charco y el pan, ahora con luz cálida.
56. "Todo lo que te pasó, lo volvería a vivir."
   EN: "I'd live every bit of it again."
   → Lola deja de leer un segundo; le tiemblan los ojos.
57. "No cambies nada."
   EN: "Don't change a thing."
   → Primerísimo plano de Lola. Vuelve la música.
58. Abajo, un dibujo de Tito. Viejito. Con anteojos.
   EN: At the bottom, a drawing of Tito. Old. With glasses.
   → Inserto del dibujo; Tito real lo mira y ladea la cabeza.
59. Así que si a ti tampoco te llega ninguna…
   EN: So if you never get one either…
   → Lola guarda la carta en la mochila y mira al lente. [A CÁMARA]
60. …a lo mejor es que vas bien.
   EN: …maybe you're doing just fine.
   → Primer plano, media sonrisa. [A CÁMARA]
61. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de Lola en el charco, de lleno, salpicando en cada huss.] El cartero, al fondo, se ríe. Silencio de 0,22 s antes.

**Revisión 11-dic (reglas de retención):** pasa de 62 a **61 frases** (~−4 palabras). Tríos: 3, **29, 41, 61** (antes 30, 42, 62).
- Regla 1: frase NUEVA 13 "Y cuando supe por qué… fue peor." (~20 s, con flash del cajón): promete la respuesta del gancho y sube la apuesta. No había frases que invitaran a irse (el final "a lo mejor es que vas bien" es lo opuesto).
- Regla 2: cartas de los vecinos (6-10): la 3.ª (bingo) pasó de 2 frases a 1 más corta, "La del bingo: 'El veintitrés.' Ganó tres seguidas."; la 4.ª (cartero) cambia de forma. Desgracias de Lola (20-22): la 3.ª (pan) pasó de 2 frases a 1, "¿El único pan salado del martes? El mío." Las tres cartas "HUSS" (40-41) ya eran trío.
- Regla 3: la 19 pasa a "Sin consejos, soy a la que le pasa todo." y [COMPARTIBLE 19-21].
- Regla 4: no hay meta; nada que cambiar.
- Numeración: 1-9 igual; 10 = bingo (viejas 10+11); 11-12 = viejas 12-13; 13 nueva; 14-21 iguales; 22 = viejas 22+23; desde la 23 = vieja −1.

**Escenarios/personajes/utilería:** reutiliza calle/cuadra (buzones), panaderia, despacho, plaza (con `lluvia`), bingo, cancha, casaLola (escalón y cuarto), `charcoDe` + `salpicon`. **Nuevo:** `correo` (interior chico de oficina de correo con mostrador y un mueble de cajones; el cajón que no termina de salir) — si no da el tiempo, el interior de `despacho` con otro cartel; sobres con estampilla-retrato (textura con la cara del vecino "de viejo": mismo `LOOKS` con pelo/barba blancos y anteojos), cartas abiertas que dicen "HUSS", lata, papel con letra de nena, Lola viejita SOLO como estampilla/dibujo (no hace falta el personaje 3D), dibujo de Tito con anteojos.

---

## 3. `itt_tito` — Tito nunca habló (parte 10)

- **Título ES:** En este pueblo todos tienen una mascota que habla… menos yo  (59)
- **Título EN:** In this town everybody has a talking pet… except me  (51)
- **Descripción ES:** El gato da consejos, el loro escribe discursos y el pez canta el bingo. Mi paloma nunca dijo nada.
- **Descripción EN:** The cat gives advice, the parrot writes speeches, the fish calls bingo. My pigeon has never said a word.
- **Premisa:** todas las mascotas del pueblo hablan; Tito nunca habló. Lola intenta enseñarle (tarjetas, micrófono, el gato de profesor) y lo anota en el concurso de mascotas que hablan, donde se ríen de él. Esa noche, en el techo, le pide perdón: él nunca habló pero siempre estuvo. Cuando se da vuelta, Tito dice su primera palabra: "huss", la única que escuchó toda su vida.
- **Voz de Tito:** UN huss suelto (no el trío), chiquito. Propuesta: recortar la primera sílaba de `huss_aoede.wav`, subirle el tono ×1,4 y bajarle 6 dB. Es la única vez que Tito "habla" en el canal: tiene que sonar frágil. Ver Notas.
- **Ojo:** en `itt_teclado` hay perros que hablan (un chiste de 2 s). Acá los perros hablantes son parte del mundo; no choca, pero por eso el ejemplo principal no es un perro.

1. En este pueblo todos tienen una mascota que habla… menos yo.
   EN: In this town everybody has a talking pet… except me.
   → Plaza: un gato con globo de diálogo, un loro en un hombro hablando, un perro con globo, un pez en una pecera con globo. Corte seco a Lola con Tito en el hombro, callado. [A CÁMARA en "menos yo"]
2. Yo tengo a Tito.
   EN: I've got Tito.
   → Tito ladea la cabeza. Nada más.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga; Tito rebota en el hombro en cada uno sin soltarse.]
4. Tito no habla. Nunca habló… hasta una noche en el techo.
   EN: Tito doesn't talk. He never has… until one night on the roof.
   → Primerísimo plano de Tito parpadeando; en "techo", flash de medio segundo del techo de noche (el mismo plano de la 40) y vuelta a Tito.
5. El gato del panadero le avisa cuándo sacar el pan.
   EN: The baker's cat tells him when the bread's done.
   → Panadería: el gato sentado frente al horno.
6. "Ya. Ya. Ya está. Sácalo."
   EN: "Now. Now. It's done. Take it out."
   → El gato golpea el vidrio del horno con la pata; globo.
7. El loro de la alcaldesa le escribe los discursos.
   EN: The mayor's parrot writes her speeches.
   → Despacho: el loro con una pluma en el pico, escribiendo.
8. Son mejores que los de ella.
   EN: They're better than hers.
   → Plaza, atril: la alcaldesa lee y el público aplaude... al loro.
9. El perro del cartero lee las direcciones. En voz alta.
   EN: The mailman's dog reads the addresses. Out loud.
   → El perro en la canasta de la bici, sobre en la boca.
10. Y opina de cada vecino.
   EN: And he has opinions about every neighbor.
   → Globo del perro con un "¡ESTE NO SALUDA!"/"THIS ONE NEVER WAVES!" frente a una casa.
11. Hasta el pez del bingo canta los números.
   EN: Even the bingo fish calls the numbers.
   → Bingo: la pecera sobre la mesa, el pez con globo "¡33!".
12. Y Tito… me mira.
   EN: And Tito… just looks at me.
   → Lola y Tito frente a frente, plano y contraplano. Tito parpadea.
13. Le enseñé con tarjetas. "Pan." "Hola." "Lola."
   EN: I tried flashcards. "Bread." "Hi." "Lola."
   → Cuarto de Lola: tarjetas grandes con dibujos; Tito picotea una.
14. Se comió la de "pan".
   EN: He ate the "bread" one.
   → Tito con un pedazo de tarjeta en el pico.
15. Le puse un micrófono.
   EN: I got him a microphone.
   → Lola sostiene un micrófono de juguete frente a Tito.
16. Se sentó arriba.
   EN: He sat on it.
   → Tito encima del micrófono, como en un nido.
17. Clases con el gato.
   EN: Lessons with the cat.
   → Panadería: el gato con un puntero frente a Tito y Lola.
18. Aprendí yo.
   EN: I'm the one who learned.
   → El gato le habla a Lola señalando el horno ("¡Ya, sácalo!" en el globo); Lola saca el pan; Tito duerme atrás.
19. Los vecinos me tenían lástima.
   EN: The neighbors felt sorry for me.
   → Vecinos que pasan y le palmean la cabeza a Lola.
20. "Pobre. Le tocó la que no habla."
   EN: "Poor thing. She got the one that doesn't talk."
   → Dos señoras murmurando, sus mascotas también murmurando.
21. Y el sábado era el concurso.
   EN: And Saturday was the contest.
   → Cartel en un poste: "CONCURSO DE MASCOTAS QUE HABLAN"/"TALKING PET CONTEST".
22. El de mascotas que hablan. Lo gana siempre el loro.
   EN: The talking pet contest. The parrot always wins.
   → Vitrina con trofeos, todos con un loro arriba.
23. Lo anoté igual.
   EN: I signed him up anyway.
   → Lola escribe "TITO" en una planilla.
24. Practicamos toda la semana.
   EN: We practiced all week.
   → Lola en el techo de su casa al atardecer, Tito enfrente.
25. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres palmadas de Lola frente a Tito, marcando el ritmo como un entrenador; Tito mueve la cabeza a cada palmada pero no dice nada.]
26. Él miraba. Yo hablaba.
   EN: He watched. I talked.
   → Montaje: Lola gesticulando, Tito quieto, días distintos (luz que cambia).
27. Llegó el sábado.
   EN: Saturday came.
   → Escenario del concurso (`concursoCanino` con el cartel nuevo), banderines, público.
28. El gato recitó una receta. Entera.
   EN: The cat recited a recipe. The whole thing.
   → El gato en el escenario, globo largo.
29. El perro leyó la guía del pueblo.
   EN: The dog read the town directory.
   → El perro con una guía gigante, el público bosteza.
30. El loro. La alcaldesa lloró.
   EN: The parrot. The mayor cried.
   → El loro en el atril; la alcaldesa en primera fila con pañuelo.
31. Nos tocó.
   EN: Our turn.
   → El presentador señala a Lola; ella traga saliva.
32. Tito en el medio del escenario. Solo.
   EN: Tito in the middle of the stage. Alone.
   → Plano abierto: escenario enorme, Tito chiquito en el centro, foco de luz.
33. Silencio.
   EN: Silence.
   → Primer plano de Tito. Se escucha un grillo.
34. Más silencio.
   EN: More silence.
   → El público se mira entre sí.
35. Alguien se rió. Después todos.
   EN: Somebody laughed. Then everybody did.
   → El perro se ríe primero; risas en cadena (mascotas incluidas).
36. Así que hice lo único que sé hacer.
   EN: So I did the only thing I know how to do.
   → Lola sube al escenario y se pone delante de Tito, tapándolo.
37. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres pisotones en las tablas del escenario, fuerte, para tapar las risas.] Las risas se cortan un segundo.
38. "Ella no compite", dijo el jurado. "La paloma."
   EN: "She's not competing," said the judge. "The pigeon is."
   → Jurado (el loro con anteojos de juez) señalando a Tito.
39. Me lo llevé en brazos.
   EN: I carried him off in my arms.
   → Lola baja del escenario con Tito en brazos, de espaldas, entre el público.
40. Esa noche subimos al techo.
   EN: That night we went up on the roof.
   → Techo de casaLola, de noche, estrellas, Lola sentada abrazando las rodillas.
41. Le pedí perdón.
   EN: I said I was sorry.
   → Lola mira a Tito, que está a su lado.
42. Por las tarjetas. Por el micrófono. Por el concurso.
   EN: For the flashcards. The microphone. The contest.
   → Tres insertos rápidos, uno por cosa.
43. Tú no tienes que hablar, Tito.
   EN: You don't have to talk, Tito.
   → Primer plano de Lola, voz más baja.
44. El gato habla. Pero no escucha.
   EN: The cat talks. But he doesn't listen.
   → Recuerdo: el gato hablando encima de alguien.
45. El loro habla. Pero solo repite.
   EN: The parrot talks. But he just repeats.
   → Recuerdo: el loro leyendo un papel.
46. Tú estuviste siempre.
   EN: You were always there.
   → Lola y Tito de espaldas, la luna enfrente.
47. Cuando me caí de la bici.
   EN: When I fell off my bike.
   → Recuerdo (color más cálido): Lola chiquita en el piso, Tito al lado.
48. Cuando se me rompió la soga.
   EN: When my jump rope snapped.
   → Recuerdo: Tito sosteniendo la punta rota en el pico.
49. Cuando me quedé sola.
   EN: When I was left alone.
   → Recuerdo: plaza vacía, Lola en un banco, Tito en el banco también.
50. Nunca dijiste nada.
   EN: You never said a word.
   → Primerísimo plano de Tito. **[COMPARTIBLE 50-51]** el amigo/la hermana que habla poco pero estuvo en todas; para mandárselo a ese alguien (o al que tiene una mascota así).
51. Y nunca te fuiste.
   EN: And you never left.
   → Lola apoya la cabeza en las rodillas.
52. Me levanté para irme a dormir.
   EN: I got up to go to bed.
   → Lola se para, de espaldas a Tito, camina hacia la ventana del techo.
53. Y atrás mío escuché algo. Bajito.
   EN: And behind me I heard something. Very quiet.
   → Lola se frena. Cámara en su nuca.
54. Huss.
   EN: Huss.
   → **Voz de Tito (no Lola):** un huss suelto, chiquito. Tito con el pico apenas abierto. Subtítulo "huss" más chico.
55. Me di vuelta. ¿Qué dijiste?
   EN: I turned around. What did you say?
   → Lola gira lento; ojos enormes.
56. Huss.
   EN: Huss.
   → **Voz de Tito** otra vez; ahora mirándola de frente, se infla el pecho.
57. Su primera palabra.
   EN: His first word.
   → Lola se arrodilla frente a él.
58. La única que escuchó toda su vida.
   EN: The only one he'd heard his whole life.
   → Recuerdos rapidísimos de Lola diciendo huss con Tito siempre en cuadro.
59. La mía.
   EN: Mine.
   → Primerísimo plano de Lola, los ojos brillantes.
60. No la volvió a decir. Ni en el concurso.
   EN: He never said it again. Not even at the contest.
   → Escenario del concurso de día; Tito quieto, el público esperando.
61. Solo para mí.
   EN: Only for me.
   → Lola sonriendo a cámara, Tito en el hombro. [A CÁMARA]
62. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de Lola en el techo, bajo las estrellas; Tito aletea en cada uno.] Después del trío, en la cola de 1,2 s: un "huss" chiquito de Tito (el mismo de la 54) y corte a negro.

**Revisión 11-dic (reglas de retención):** sigue con 62 frases (~−14 palabras ES / ~−7 EN).
- Regla 1 (apuesta en el primer tercio): la 4 ahora promete el final ("…hasta una noche en el techo"), a los ~6 s, con flash del techo. Se cambió la 39 "Nos fuimos antes del final" → "Me lo llevé en brazos" (hablaba de irse antes del final: aunque era de la historia, es justo la idea que no queremos plantar).
- Regla 2 (repeticiones que escalan y la 3.ª más corta): intentos de enseñarle (13-18): la 3.ª vuelta pasó de 2 frases largas a "Clases con el gato." / "Aprendí yo." (el pan queda en la imagen). Concurso (28-30): la 30 baja a "El loro. La alcaldesa lloró." Recuerdos (47-49): la 49 baja a "Cuando me quedé sola." Los ejemplos de mascotas (5-11) ya cerraban con la más corta (pez).
- Regla 3: [COMPARTIBLE] en 50-51 ("Nunca dijiste nada. Y nunca te fuiste."): el que habla poco pero siempre está.
- Regla 4: no hay meta; nada que cambiar.

**Escenarios/personajes/utilería:** reutiliza plaza (atril), panaderia, despacho, bingo, calle, casaLola (cuarto + techo de noche), `concursoCanino` con el cartel nuevo (es el mismo armado: escenario, banderines, público), `nubes`, `paloma({tito:true})`. **Nuevo:** mascotas que hablan con `globo`: gato (nuevo, chico, de bloques), loro (nuevo; puede salir de `paloma` con colores verde/rojo y pico curvo), perro (ya existe `perro`), pez en pecera (nuevo, simple). Tarjetas con dibujo, micrófono de juguete, puntero, vitrina de trofeos con loros, planilla de inscripción, anteojos de juez para el loro. Recuerdos 47-49 con un filtro cálido y Lola en escala 0,8.

---

## 4. `itt_musica` — la música de tu vida (parte 11)

- **Título ES:** En este pueblo a todos los sigue su propia banda… menos yo  (57)
- **Título EN:** In this town everybody has their own band… except me  (52)
- **Descripción ES:** Cada vecino tiene una banda que le toca su música a todos lados. Cuando yo entro, no suena nada.
- **Descripción EN:** Every neighbor has a band following them around, playing their song. When I walk in, nothing plays.
- **Premisa:** a cada vecino lo sigue una mini banda con su música (vals del panadero, trompetas de la alcaldesa, polca del cartero, órgano del bingo). Cuando entra Lola, la música se corta. Pide prestadas, busca la suya en el bosque y no la encuentra. Al volver, todas las bandas del pueblo suenan mal: a cada canción le falta un hueco de tres golpes. Su música no la sigue a ella: está adentro de la de todos.
- **Chiste de cuarta pared sin decirlo:** la música de fondo del video (Fallen Down) **se corta de verdad** cada vez que Lola entra a un lugar (frases 1, 13-14) y vuelve a todo volumen en el final. Las bandas de los vecinos son jingles cortos propios (ver Notas). No se dice la palabra "video" en ningún momento.

1. En este pueblo a todos los sigue su propia banda… menos yo.
   EN: In this town everybody has their own band… except me.
   → Calle: el panadero camina con tres músicos chiquitos atrás (acordeón, tuba, triángulo), la alcaldesa con dos trompetistas. Corte seco a Lola sola: **la música de fondo se corta** y, en el mismo cuadro, los músicos que pasan detrás de ella se frenan y bajan los instrumentos al verla (que el silencio se lea como parte de la historia y no como un error de audio). [A CÁMARA en "menos yo"]
2. Yo hago mi propia música.
   EN: I make my own music.
   → Lola se ata la soga a la cintura como si fuera un tambor.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga con un golpe de bombo grave en cada aterrizaje (sfx).] La música de fondo vuelve después del trío.
4. Cada uno tiene la suya. Desde que nace.
   EN: Everyone gets one at birth.
   → Inserto: una cuna con un músico chiquito al lado tocando una cajita musical.
5. Suena cuando entras a un lugar.
   EN: It plays whenever you walk in.
   → Una puerta que se abre y los músicos entran primero.
6. El panadero entra con un vals.
   EN: The baker walks in to a waltz.
   → Panadería: el panadero gira con la bandeja al ritmo de su banda.
7. Por eso todo su pan sale redondo.
   EN: That's why all his bread comes out round.
   → Estantes de panes perfectamente redondos, girando apenas.
8. La alcaldesa entra con trompetas.
   EN: The mayor walks in to trumpets.
   → Despacho: fanfarria, la alcaldesa entra con los brazos en alto.
9. Hasta cuando va al baño.
   EN: Even when she goes to the bathroom.
   → Una puerta con cartel "BAÑO"/"RESTROOM"; los dos trompetistas esperando afuera, firmes.
10. El cartero tiene una polca rapidísima.
   EN: The mailman has a super-fast polka.
   → Calle: el cartero pedalea frenético, la banda corre atrás.
11. Por eso llega antes.
   EN: That's why he's always early.
   → El cartero frena; su banda llega jadeando.
12. La señora del bingo tiene un órgano. Para cantar el siete.
   EN: The bingo lady has an organ. Just to call out seven.
   → Bingo: órgano enorme detrás de la señora; acorde dramático; "7".
13. Y cuando entro yo…
   EN: And when I walk in…
   → Lola empuja la puerta de la panadería, sonriendo.
14. Nada.
   EN: Nothing.
   → **Silencio total** (música de fondo cortada). Todos se quedan quietos.
15. Un grillo. Y ni siquiera es mío.
   EN: A cricket. And it's not even mine.
   → Un grillo en el mostrador; se va saltando.
16. Como cuando llegas y justo se callan todos.
   EN: Like when you walk in and everyone goes quiet.
   → Clientes mirando el techo, carraspeando. **[COMPARTIBLE 13-16]** llegar a un lugar y que se corte la charla: para mandárselo al amigo que siempre llega en el peor momento (o al grupo, "esta soy yo").
17. Recién ahí notan que no hay música.
   EN: That's when they notice there's no music.
   → Los músicos del panadero se tapan la boca de los instrumentos.
18. Spoiler: sí la encontré. En el último lugar que te imaginas.
   EN: Spoiler: I did find it. In the last place you'd imagine.
   → Lola a cámara, de costado, cómplice; atrás, el panadero sigue incómodo. [A CÁMARA]
19. Así que pedí prestada.
   EN: So I borrowed some.
   → Lola frente al panadero, con las manos juntas, suplicando.
20. La banda del panadero me siguió un rato.
   EN: The baker's band followed me for a while.
   → Calle: Lola camina, los músicos del vals atrás.
21. Pero con vals no se puede saltar la soga.
   EN: But you can't jump rope to a waltz.
   → Lola se enreda con la soga a ritmo de tres por cuatro y cae sentada.
22. Las trompetas de la alcaldesa me hicieron jefa.
   EN: The mayor's trumpets made me the boss.
   → Plaza: Lola en el atril, los vecinos se inclinan.
23. Por un minuto. Las quiso de vuelta.
   EN: For one minute. She wanted them back.
   → La alcaldesa tira de un trompetista del cuello de la camisa.
24. Un silbato. Me lo confiscaron.
   EN: A whistle. Confiscated.
   → Lola sopla un silbato y todos se tapan los oídos; corte: el cartero se lo saca y lo tira en un buzón.
25. Fui a preguntar al despacho.
   EN: I went to ask at the town hall.
   → Despacho: Lola frente al escritorio, de puntitas.
26. La alcaldesa buscó en el libro del pueblo.
   EN: The mayor looked it up in the town book.
   → Libro gigante, la alcaldesa pasa páginas con el dedo.
27. "Lola. Música: no figura."
   EN: "Lola. Music: not listed."
   → Primer plano de la página: renglón en blanco al lado de "LOLA".
28. "A lo mejor todavía no te sale."
   EN: "Maybe yours just hasn't shown up yet."
   → La alcaldesa cierra el libro con un golpe de polvo.
29. Así que fui a buscarla.
   EN: So I went looking for it.
   → Lola sale del pueblo con la mochila, de espaldas.
30. Al bosque. Al río. A las lomas.
   EN: The woods. The river. The hills.
   → Tres planos rápidos de Lola en cada lugar (`afueras`, `bordePueblo`).
31. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: en el bosque, tres golpes de palo contra un tronco hueco; el eco devuelve tres golpes más.]
32. Solo me contestó el eco.
   EN: Only the echo answered.
   → Lola sola entre árboles, el palo en la mano.
33. Volví de noche. Sin nada.
   EN: I came back at night. With nothing.
   → Lola entra al pueblo de noche, arrastrando la soga.
34. Y el pueblo sonaba raro.
   EN: And the town sounded wrong.
   → Plano general nocturno; músicas mezcladas, desprolijas.
35. El vals del panadero, sin ganas.
   EN: The baker's waltz, half-hearted.
   → Panadería: los músicos tocan sentados, cabizbajos.
36. Las trompetas, desafinadas.
   EN: The trumpets, out of tune.
   → Despacho: un trompetista desafina, la alcaldesa hace una mueca.
37. La polca, lentísima.
   EN: The polka, super slow.
   → El cartero pedalea en cámara lenta.
38. Algo les faltaba desde que me fui.
   EN: Something was missing since I left.
   → Lola en el medio de la calle, escuchando.
39. Me acerqué a escuchar el vals.
   EN: I went up close to hear the waltz.
   → Lola pega la oreja a la ventana de la panadería.
40. Entre nota y nota había un hueco.
   EN: Between the notes there was a gap.
   → Primer plano de la oreja de Lola; la música se corta un instante.
41. Un hueco de tres golpes.
   EN: A three-beat gap.
   → Tres notas musicales (`notaMusical`) flotando en el aire, y tres lugares vacíos.
42. En las trompetas, el mismo.
   EN: Same one in the trumpets.
   → Despacho, el mismo hueco.
43. En la polca. En el órgano. En todas.
   EN: The polka. The organ. All of them.
   → Tres planos rapidísimos.
44. Lo probé. Bajito.
   EN: I tried it. Quietly.
   → Lola frente a la ventana de la panadería, tímida.
45. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres golpecitos de pie en la vereda, bajito; cada huss cae justo en un lugar vacío del vals.] El vals se completa y arranca con ganas.
46. Y el vals se despertó.
   EN: And the waltz woke up.
   → Adentro, los músicos se paran de golpe y tocan con todo; el panadero gira.
47. Ahí entendí.
   EN: That's when I got it.
   → Lola sola en la calle, la cara iluminada por la ventana.
48. Mi música no me sigue a mí.
   EN: My music doesn't follow me.
   → Plano lento de Lola caminando sin banda.
49. Está adentro de la de ellos.
   EN: It's inside theirs.
   → Panorámica por las ventanas del pueblo: todas las bandas tocando.
50. Un poquito en cada una.
   EN: A little bit in every one.
   → Primer plano de cada músico, uno por ventana.
51. Fui a la plaza.
   EN: I went to the square.
   → Plaza de noche, faroles.
52. Y llamé a todas las bandas.
   EN: And I called all the bands.
   → Lola se sube al borde de la fuente y silba.
53. El vals. Las trompetas. La polca. El órgano.
   EN: The waltz. The trumpets. The polka. The organ.
   → Cuatro planos: cada banda entra a la plaza desde una calle distinta.
54. Todas mirándome. Esperando.
   EN: All of them looking at me. Waiting.
   → Plano desde atrás de Lola: decenas de músicos chiquitos con los instrumentos levantados.
55. Les marqué el compás.
   EN: I counted them in.
   → Lola levanta la soga como una batuta.
56. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres golpes de soga contra el piso como batuta; en el tercero arrancan todas las bandas juntas.] **La música de fondo entra a todo volumen** (Fallen Down subida + un golpe de orquesta).
57. Y el pueblo entero sonó.
   EN: And the whole town played.
   → Plaza: los vecinos salen de sus casas bailando, cada uno con su paso.
58. Ahora cuando entro a un lugar…
   EN: Now when I walk into a room…
   → Lola empuja la puerta de la panadería, como en la 13.
59. …no me suena una banda.
   EN: …I don't get a band.
   → Adentro, silencio de un segundo.
60. Me suena todo el pueblo.
   EN: I get the whole town.
   → Todas las bandas se meten por puertas y ventanas a la vez; la panadería explota de música.
61. Y en el medio, esto.
   EN: And right in the middle, this.
   → Lola mira a cámara entre los músicos. [A CÁMARA]
62. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga con un golpe de bombo de toda la banda en cada aterrizaje.] Silencio de 0,22 s antes; última nota de toda la banda en la cola.

**Revisión 11-dic (reglas de retención):** sigue con 62 frases (+~7 palabras ES / +~6 EN; tríos en las mismas frases 3, 31, 45, 56, 62).
- Regla 1: frase NUEVA 18 "Spoiler: sí la encontré. En el último lugar que te imaginas." a los ~28 s (sube la apuesta sin contar dónde). No había frases que invitaran a irse.
- Regla 2: préstamos (19-24): la 3.ª vuelta (silbato) pasó de 2 frases a 1, "Un silbato. Me lo confiscaron." (por eso la numeración 18-23 corrió +1 y desde la 25 sigue igual). Bandas apagadas (35-37): la 3.ª baja a "La polca, lentísima." Los ejemplos de bandas (6-12) ya cerraban con la más corta (órgano).
- Regla 3: la 16 "Los vecinos se ponen incómodos" → "Como cuando llegas y justo se callan todos." y [COMPARTIBLE 13-16].
- Regla 4: el corte de música de la 1 ahora tiene causa visible en el cuadro (los músicos se frenan al verla), para que un espectador nuevo no lo tome como falla de audio antes de que la 14-17 lo explique.

**Escenarios/personajes/utilería:** reutiliza calle, panaderia, despacho, plaza (fuente, atril, faroles de noche), bingo, `afueras`, `bordePueblo`, `notaMusical`. **Nuevo:** músicos chiquitos (avatares de bloques en escala ~0,4 con instrumento: acordeón, tuba, triángulo, trompeta, tambor; se instancian en grupos de 2-3 detrás de cada vecino; es el ítem más caro del episodio), órgano para el bingo, puerta de baño con cartel, libro gigante del pueblo, silbato, palo y tronco hueco en un bosque (árboles de `afueras`), cuna con cajita musical. **Sonido nuevo:** 4 jingles cortos propios (vals de acordeón, fanfarria de trompetas, polca, acorde de órgano), libres de derechos; cada uno con un hueco de tres tiempos en el mismo ritmo que el huss.

---

## 5. `itt_doble` — tu doble del pueblo de al lado (parte 12)

- **Título ES:** En este pueblo todos tienen un doble al lado… menos yo  (53)
- **Título EN:** In this town everybody has a double next door… except me  (56)
- **Descripción ES:** Cruzando el río hay un pueblo igual al mío, y cada vecino tiene ahí su copia. La mía nunca apareció.
- **Descripción EN:** Across the river there's a town just like mine, and everyone has a copy there. Mine never showed up.
- **Premisa:** cruzando el río hay un pueblo igual, con una copia de cada vecino; los domingos se encuentran en el puente. Lola no tiene doble, pero en la otra punta del puente siempre hay una nena sola, de pelo verde, que no se parece en nada (Mora). Se saludan de lejos (huss / pim). La alcaldesa no las deja cruzar: el puente es para los dobles. Un domingo Mora no viene; Lola entiende que los dobles no se parecen por fuera, cruza y la encuentra con fiebre. Las dos tenían lo mismo: llegaban solas.
- **Mora:** misma Mora de `itt_vecina` (pelo verde, "¡Pim pim pim!"). Acá NO narra: solo dice "Pim" (frase 57) y "¡Pim pim pim!" (28 y 61). Ver Notas (archivo `pim_mora.wav`).

1. En este pueblo todos tienen un doble en el pueblo de al lado… menos yo.
   EN: In this town everybody has a double in the town next door… except me.
   → Un puente de tablas sobre un río; en cada punta, vecinos idénticos saludándose como en un espejo (el panadero de bigote negro frente a un panadero de bigote azul). Corte seco a Lola sola en su punta. [A CÁMARA en "menos yo"]
2. Yo tengo el puente para mí sola.
   EN: I've got the bridge all to myself.
   → Lola con los brazos abiertos sobre las tablas.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos sobre las tablas del puente; cada tabla suena "toc" en el aterrizaje.]
4. Cruzando el río, otro pueblo. Igualito.
   EN: Across the river, another town. Identical.
   → Plano desde lo alto: dos pueblos espejados, el río en el medio.
5. Y cada uno tiene ahí su copia.
   EN: And everybody has a copy over there.
   → Dos casas iguales, de colores cambiados.
6. Los domingos se encuentran en el puente.
   EN: On Sundays they meet on the bridge.
   → El puente lleno de parejas de dobles abrazándose.
7. Los panaderos se cambian recetas.
   EN: The bakers swap recipes.
   → Los dos panaderos con un papel cada uno.
8. El de allá hace el pan cuadrado.
   EN: The other one bakes square bread.
   → Primer plano de una hogaza cúbica perfecta.
9. Las alcaldesas hablan a la vez.
   EN: The two mayors talk at once.
   → Dos atriles en el puente, uno frente al otro.
10. No se entiende nada. Pero se aplaude doble.
   EN: Nobody understands. But it's double applause.
   → Público de los dos lados aplaudiendo.
11. Los carteros, las bolsas.
   EN: The mailmen, their bags.
   → Los dos carteros en bici se cruzan y se tiran las bolsas.
12. Las cartas llegan al revés.
   EN: Mail arrives backwards.
   → Un vecino abre una carta al revés, espejada.
13. Hasta Tito tiene doble.
   EN: Even Tito has a double.
   → En la baranda, dos palomas iguales, una con bufanda de otro color.
14. Se miran. No hacen nada. Son felices.
   EN: They stare at each other. They do nothing. They're happy.
   → Las dos palomas quietas, una al lado de la otra, ladeando la cabeza a la vez.
15. Y yo, nada.
   EN: And me? Nothing.
   → Lola sentada en su punta del puente, piernas colgando.
16. Hasta el domingo que crucé. Y eso no se puede.
   EN: Until the Sunday I crossed. Which you're not allowed to do.
   → Flash de medio segundo: el cartel "SOLO DOBLES"/"DOUBLES ONLY" en el medio del puente; vuelta a Lola, que mira a cámara de reojo. [A CÁMARA]
17. Allá no hay ninguna niña de coletas.
   EN: There's no pigtail girl over there.
   → Lola con largavista de juguete, mirando la otra orilla.
18. Igual voy todos los domingos. A mi punta. Y miro.
   EN: I still go every Sunday. To my end. And I watch.
   → Montaje: tres domingos distintos (cambia la luz), Lola siempre en el mismo lugar; el último, de espaldas, con el puente largo enfrente.
19. Y en la otra punta…
   EN: And at the other end…
   → Cámara viaja por el puente hacia la otra orilla.
20. …siempre hay alguien. Sola. Lejos.
   EN: …there's always someone. Alone. Far away.
   → Figura chiquita sentada en la otra punta, se distingue un pelo verde.
21. No se parece en nada a mí.
   EN: She looks nothing like me.
   → Lola entrecierra los ojos.
22. Pelo verde. No salta. Baila.
   EN: Green hair. She doesn't jump. She dances.
   → Teleobjetivo: Mora haciendo pasitos sola.
23. Así que no cuenta.
   EN: So she doesn't count.
   → Lola baja el largavista.
24. Un domingo la saludé.
   EN: One Sunday I waved.
   → Lola levanta la mano, tímida.
25. Me contestó con un pasito.
   EN: She answered with a dance step.
   → Mora, lejos, hace un pasito exagerado.
26. Le contesté con lo mío.
   EN: I answered with my thing.
   → Lola se para y agarra la soga.
27. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga en la punta del puente.]
28. ¡Pim pim pim!
   EN: Pim pim pim!
   → **Voz de Mora** (archivo fijo `pim_mora.wav`), lejana. [Tres pasos de baile de Mora, uno por pim.]
29. Desde la orilla parecía una pelea.
   EN: From the riverbank it looked like a fight.
   → Vecinos de los dos lados mirando, preocupados.
30. Fue la mejor charla de mi vida.
   EN: Best conversation of my life.
   → Lola sonriendo sola en su punta.
31. Quise cruzar.
   EN: I wanted to cross.
   → Lola da el primer paso hacia el medio.
32. La alcaldesa me frenó.
   EN: The mayor stopped me.
   → La alcaldesa se pone delante con los brazos abiertos.
33. "El puente es solo para los dobles."
   EN: "The bridge is only for doubles."
   → Cartel en el medio del puente: "SOLO DOBLES"/"DOUBLES ONLY".
34. "No es tu doble. No se parecen."
   EN: "She's not your double. You don't look alike."
   → La alcaldesa señala a Mora con el pulgar por encima del hombro.
35. Allá, la otra alcaldesa le dijo lo mismo.
   EN: Over there, the other mayor said the same.
   → Plano espejado: la alcaldesa doble frente a Mora, mismo gesto.
36. Con la misma cara.
   EN: With the same face.
   → Pantalla partida: las dos alcaldesas, idénticas.
37. Cada domingo, cada una en su punta.
   EN: Every Sunday, each at our own end.
   → Plano largo del puente, Lola y Mora en los extremos.
38. Huss de este lado. Pim del otro.
   EN: Huss on this side. Pim on the other.
   → Lola salta, Mora baila, sin sonido de trío (solo los gestos y la música).
39. Hasta que un domingo, no vino.
   EN: Until one Sunday, she didn't come.
   → La otra punta del puente, vacía.
40. Ni el siguiente.
   EN: Or the next one.
   → La misma punta vacía, con hojas de otoño.
41. Ni el otro.
   EN: Or the one after that.
   → La misma punta vacía, con lluvia.
42. Me di cuenta de algo.
   EN: I realized something.
   → Lola sentada bajo la lluvia, mirando las parejas de dobles.
43. Los dobles no se parecen por fuera.
   EN: Doubles don't look alike on the outside.
   → Los dos panaderos de espaldas.
44. Los dos panaderos madrugan.
   EN: Both bakers get up at four.
   → Pantalla partida: dos despertadores sonando a la vez.
45. Las dos alcaldesas tienen miedo de hablar.
   EN: Both mayors are scared of speeches.
   → Pantalla partida: dos alcaldesas temblando detrás del atril.
46. Y ella y yo… llegábamos solas.
   EN: And she and I… both came alone.
   → Pantalla partida: Lola en su punta, Mora en la suya (domingos viejos).
47. Las dos mirando la otra punta.
   EN: Both staring at the other end.
   → Las dos miradas, una hacia la otra.
48. Las dos sin nadie igual.
   EN: Neither with anyone like us.
   → Plano general: el puente lleno de parejas, y dos nenas solas en los extremos.
49. Eso era lo que teníamos igual.
   EN: That's what we had in common.
   → Primerísimo plano de Lola.
50. Así que crucé.
   EN: So I crossed.
   → Lola se levanta y arranca a correr.
51. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres zancadas enormes sobre las tablas, por encima del cartel "SOLO DOBLES"; la alcaldesa gira la cabeza con cada una.]
52. "¡No se puede!", gritaron las dos alcaldesas.
   EN: "You can't!" yelled both mayors.
   → Las dos alcaldesas gritando desde las dos orillas, en sincronía.
53. El otro pueblo es igual al mío. Pero al revés.
   EN: The other town is just like mine. But backwards.
   → Lola corriendo por una calle espejada (la misma `calle`, invertida y con colores cambiados).
54. Y en mi casa al revés…
   EN: And in my backwards house…
   → Lola frente a una casaLola espejada, puerta verde.
55. …estaba ella. Con fiebre.
   EN: …there she was. With a fever.
   → Mora en la cama, termómetro en la boca, nariz roja.
56. Me miró. No dijo nada.
   EN: She looked at me. She didn't say anything.
   → Mora parpadea, sorprendida.
57. "Pim."
   EN: "Pim."
   → **Voz de Mora**: un pim suelto, bajito, ronco.
58. Me senté al lado.
   EN: I sat down next to her.
   → Lola en el borde de la cama; Tito se acomoda en la manta.
59. Se llama Mora. No nos parecemos en nada. Es mi doble.
   EN: Her name's Mora. We look nothing alike. She's my double.
   → Las dos de frente a cámara, una al lado de la otra: coletas violetas y pelo verde. **[COMPARTIBLE 46-49 + 59]** la mejor amiga que es tu opuesto y que conociste porque las dos andaban solas: para mandárselo a ESA amiga ("esta sos vos").
60. Ahora los domingos nos sentamos en el medio.
   EN: Now on Sundays we sit in the middle.
   → Plano general del puente al sol: Lola y Mora sentadas en el centro, sobre el cartel "SOLO DOBLES" tachado a mano.
61. ¡Pim pim pim!
   EN: Pim pim pim!
   → **Voz de Mora.** [Tres pasos de baile de Mora sentada (hombros), uno por pim.]
62. Y yo le contesto.
   EN: And I answer.
   → Lola mira a cámara, sonríe. [A CÁMARA]
63. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de Lola sentada que hacen rebotar la tabla; Mora rebota con cada uno.] Silencio de 0,22 s antes.

**Revisión 11-dic (reglas de retención):** sigue con 63 frases (+~8 palabras ES / +~10 EN; tríos y pims en las mismas frases; EN queda en el borde de 110 s: si pasa, ver Notas 2).
- Regla 1: frase NUEVA 16 "Hasta el domingo que crucé. Y eso no se puede." (~25 s): adelanta que va a romper una regla, sin decir qué encuentra. Para no sumar frases, la vieja 17 + 18 quedaron en una sola ("Igual voy todos los domingos. A mi punta. Y miro."). No había frases que invitaran a irse.
- Regla 2: parejas de dobles (7-12): la 3.ª (carteros) baja de 12 a 9 palabras y cambia la forma: "Los carteros, las bolsas." / "Las cartas llegan al revés." La 4.ª (Tito, 13-14) ya cambia de forma (quietos y felices). Los domingos vacíos (39-41) ya escalaban achicándose.
- Regla 3: la 59 suma "Es mi doble." (antes la conclusión quedaba implícita) y [COMPARTIBLE 46-49 + 59].
- Regla 4: no hay meta; Mora se entiende sin haber visto `itt_vecina` (se presenta en la 59).

**Escenarios/personajes/utilería:** reutiliza calle (versión espejada con `scale.x = -1` y paleta cambiada), casaLola (espejada, puerta verde), plaza/atril (dos atriles), `paloma` (doble de Tito con bufanda de otro color), Mora de `itt_vecina`, panadero/alcaldesa/cartero duplicados con colores cambiados (bigote azul, etc.), `lluvia`. **Nuevo:** `puente` de tablas sobre un río con barandas (escenario principal; necesita orillas con pasto y el borde de los dos pueblos al fondo), cartel "SOLO DOBLES"/"DOUBLES ONLY", hogaza cúbica, largavista de juguete, despertadores, cama con manta y termómetro para Mora. Pantallas partidas en 36 y 44-46.

---

## 6. `itt_deseos` — la lista de deseos (parte 13)

- **Título ES:** En este pueblo todos llevan su lista de deseos… menos yo  (56)
- **Título EN:** In this town everybody wears their wish list… except me  (55)
- **Descripción ES:** Todos llevan su lista de deseos colgada del cuello, larguísima. La mía está en blanco. Y esta noche pasa la estrella.
- **Descripción EN:** Everyone wears a huge wish list around their neck. Mine is blank. And tonight the star comes by.
- **Premisa:** todos llevan colgada su lista de deseos, que arrastra metros. Lola no tiene ninguno. Una vez por año pasa una estrella que cumple un solo deseo de una sola lista, y este año se para arriba de la hoja en blanco de Lola, con plazo hasta el amanecer. Ella va casa por casa leyendo listas para elegir uno que regalar, y termina cumpliéndolos a mano (cuida el horno para que el panadero vaya al mar, aplaude a la alcaldesa, le escribe una carta al cartero, baila con la señora del bingo). Al amanecer no tiene nada que pedir y la estrella se va. El pueblo le había escrito una lista a ella: un solo deseo.
- **Pregunta del gancho:** ¿por qué Lola no desea nada? Se contesta al final: porque lo que quiere ya lo tiene, y el pueblo lo pone por escrito.

1. En este pueblo todos llevan su lista de deseos colgada del cuello… menos yo.
   EN: In this town everybody wears their wish list around their neck… except me.
   → Calle: vecinos con rollos de papel colgando del cuello que se arrastran metros por el piso; dos se enredan. Corte seco a Lola, cuello libre. [A CÁMARA en "menos yo"]
2. Yo tengo el cuello libre. Para esto.
   EN: My neck's free. For this.
   → Lola se pasa la soga por detrás del cuello y la agarra.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga; la soga pasa limpia donde a los demás se les enredaría la lista.]
4. Si se cumple un deseo, lo tachas.
   EN: When a wish comes true, you cross it off.
   → Primer plano de un lápiz tachando un renglón.
5. Y la lista se achica. En teoría.
   EN: And the list gets shorter. In theory.
   → Una lista se enrolla un poquito sola; en "En teoría", se desenrolla de golpe hasta la esquina.
6. La del panadero llega hasta la esquina.
   EN: The baker's reaches the corner.
   → Plano largo: la lista del panadero dobla la esquina.
7. El primero: ir al mar.
   EN: Wish one: see the sea.
   → Primer plano del primer renglón, papel amarillento: "IR AL MAR"/"SEE THE SEA".
8. La de la alcaldesa rodea la plaza.
   EN: The mayor's circles the square.
   → Cenital de la plaza: la lista hace un círculo completo alrededor de la fuente.
9. Se tropieza en los discursos.
   EN: She trips on it mid-speech.
   → La alcaldesa en el atril se engancha y cae detrás.
10. El cartero la lleva enrollada en la bici.
   EN: The mailman keeps his rolled up on his bike.
   → Un rollo enorme en el manubrio, como un rollo de cocina.
11. Y la mía no existe.
   EN: And mine doesn't exist.
   → Lola se toca el cuello vacío, se encoge de hombros.
12. No se me ocurre nada.
   EN: I can't think of anything.
   → Lola mira hacia arriba, piensa, no le sale.
13. Tengo soga. Tengo a Tito. Tengo pan.
   EN: I've got a rope. I've got Tito. I've got bread.
   → Tres insertos rápidos: soga, Tito, una medialuna en la mano.
14. Y un viernes, eso casi arruina el año de todos.
   EN: And one Friday, that almost ruined everyone's year.
   → Flash de medio segundo: la plaza de noche con la estrella quieta sobre una hoja en blanco; vuelta a Lola, que traga saliva, a cámara. [A CÁMARA]
15. Los vecinos se preocuparon.
   EN: The neighbors got worried.
   → Vecinos rodeando a Lola, mirándola como a un enfermo.
16. "Una niña sin deseos no es normal."
   EN: "A girl with no wishes isn't normal."
   → La señora del bingo, con la mano en el pecho.
17. La alcaldesa me regaló un papel. Y un lápiz.
   EN: The mayor gave me a sheet of paper. And a pencil.
   → Ceremonia ridícula: la alcaldesa le entrega un papel en blanco como un diploma.
18. "Para el viernes, aunque sea uno."
   EN: "By Friday. At least one."
   → La alcaldesa señala un almanaque con el viernes marcado.
19. El viernes era la noche de la estrella.
   EN: Friday is the night of the star.
   → Plaza de noche, cielo estrellado, vecinos mirando arriba.
20. Una vez por año. Un solo deseo, de una sola lista.
   EN: Once a year. One wish, from one list.
   → Una estrella grande y brillante cruza el cielo despacio, baja y recorre a los vecinos como buscando.
21. Todos estiran su lista en la plaza.
   EN: Everybody spreads out their list.
   → Cenital: la plaza tapada de papeles estirados.
22. Y ese viernes la estrella bajó…
   EN: And that Friday the star came down…
   → La estrella pasa por encima de la lista del panadero, de la alcaldesa…
23. …y se paró arriba de mí.
   EN: …and stopped right over me.
   → La estrella se frena sobre Lola; luz dorada sobre su cara.
24. Arriba de mi hoja en blanco.
   EN: Over my blank sheet.
   → Cenital: el papel en blanco de Lola, iluminado.
25. Silencio.
   EN: Silence.
   → Todos los vecinos quietos, boca abierta.
26. Después, todos.
   EN: Then everyone.
   → Los vecinos se le vienen encima.
27. "¡El mar!" "¡Aplausos!" "¡Una carta!"
   EN: "The sea!" "Applause!" "A letter!"
   → Tres planos rápidos: panadero, alcaldesa, cartero, cada uno con su globo.
28. La estrella me dio hasta el amanecer.
   EN: The star gave me until sunrise.
   → La estrella muestra un reloj de luz (`relojMundo`) que empieza a correr.
29. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres golpecitos nerviosos del lápiz contra la hoja en blanco, uno por huss.]
30. Fui casa por casa. A leer listas.
   EN: I went house to house. Reading lists.
   → Lola corriendo por la calle de noche con el papel y el lápiz.
31. El panadero quería ir al mar.
   EN: The baker wanted to see the sea.
   → Panadería de noche, el panadero amasando con cara cansada.
32. Cuarenta años sin vacaciones. Por el horno.
   EN: Forty years, no vacation. Because of the oven.
   → Primer plano del horno encendido. **[COMPARTIBLE 31-34]** el papá/abuelo que nunca se tomó vacaciones por el negocio y alguien le cubre el día: para mandárselo a él (o al hermano, "cubrámoslo").
33. Le dije: "Ve. Yo te lo cuido."
   EN: I told him: "Go. I'll watch it."
   → Lola se pone el gorro de panadero, que le tapa los ojos.
34. Volvió mojado. Con arena en el bigote.
   EN: He came back soaked. Sand in his mustache.
   → El panadero entra empapado, sonriendo como un nene.
35. Tachó el primero.
   EN: He crossed off the first one.
   → Primer plano: tacha "IR AL MAR".
36. La alcaldesa quería aplausos sin pedirlos.
   EN: The mayor wanted applause without asking.
   → Despacho de noche, la alcaldesa sola practicando un discurso al espejo.
37. Le aplaudí en la puerta. A las cuatro.
   EN: I clapped at her door. At four a.m.
   → Lola sola en la vereda aplaudiendo; la ventana se ilumina.
38. Tachó uno. Y se secó un ojo.
   EN: She crossed one off. And wiped her eye.
   → La alcaldesa en la ventana, tachando, emocionada.
39. El cartero quería recibir una carta. Una.
   EN: The mailman wanted a letter. Just one.
   → Casa del cartero: un buzón vacío con telaraña.
40. Le escribí una.
   EN: I wrote him one.
   → Lola mete un sobre y se esconde detrás de un árbol.
41. La abrió temblando. Tachó uno.
   EN: He opened it shaking. Crossed one off.
   → El cartero en pijama, la carta en la mano, abraza la carta.
42. La del bingo quería alguien para bailar.
   EN: The bingo lady wanted a dance partner.
   → Bingo vacío, la señora sola en el medio de la pista.
43. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres pasos de baile de Lola con la señora (paso-paso-giro), uno por huss.]
44. Tachó uno. Y bailamos otro.
   EN: She crossed one off. And we danced another.
   → Las dos bailando, la señora riéndose.
45. Así toda la noche.
   EN: All night long.
   → Montaje rápido: Lola arreglando una bici, leyendo un cuento, subiendo un gato a un techo; listas tachándose.
46. Hasta que amaneció.
   EN: Until the sun came up.
   → Plaza al amanecer, cielo rosado. Lola vuelve caminando, cansada.
47. La estrella seguía ahí. Esperando.
   EN: The star was still there. Waiting.
   → La estrella, más pálida con la luz del día.
48. Y mi hoja seguía en blanco.
   EN: And my sheet was still blank.
   → Cenital: el papel en blanco en las manos de Lola.
49. No tenía nada que pedirle.
   EN: I had nothing to ask for.
   → Lola mira la estrella y niega con la cabeza, sonriendo.
50. Se fue. Despacito. Sin cumplir nada.
   EN: It left. Slowly. Without granting anything.
   → La estrella sube y se apaga en el cielo celeste.
51. Los vecinos me miraron.
   EN: The neighbors stared at me.
   → Fila de vecinos, serios, con sus listas (ahora con renglones tachados).
52. Pensé que estaban enojados.
   EN: I thought they were mad.
   → Lola traga saliva, retrocede un paso.
53. Pero el panadero sacó un papel. Chiquito.
   EN: But the baker pulled out a tiny note.
   → El panadero saca un papelito doblado del delantal.
54. Lo escribieron entre todos. Esa noche.
   EN: They all wrote it. That night.
   → Recuerdo rápido: los vecinos en la panadería, de madrugada, escribiendo con un solo lápiz, pasándoselo.
55. Arriba decía: "Deseos de Lola."
   EN: At the top it said: "Lola's wishes."
   → Primer plano del título del papel.
56. Tenía uno solo.
   EN: There was only one.
   → El papel se despliega: un renglón.
57. "Que nunca deje de hacer eso."
   EN: "That she never stops doing that."
   → Primer plano del renglón, letra de varios colores.
58. Me lo colgaron del cuello.
   EN: They hung it around my neck.
   → El panadero y la alcaldesa le cuelgan el papelito con un hilo.
59. Es la lista más corta del pueblo.
   EN: It's the shortest list in town.
   → Plano general: los vecinos con sus metros de lista y Lola con un papelito.
60. Y la única que se cumple todos los días.
   EN: And the only one that comes true every day.
   → Lola mira a cámara, el papelito en la mano. [A CÁMARA]
61. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga con el papelito rebotando en el pecho; en cada huss los vecinos levantan las listas al aire.] Silencio de 0,22 s antes.

**Revisión 11-dic (reglas de retención):** pasa de 62 a **61 frases** (~+4 palabras ES y EN; EN sigue ~112 s como antes: si al narrar pasa de 110, ver Notas 2). Tríos: 3, **29, 43, 61** (antes 30, 44, 62).
- Regla 1: frase NUEVA 14 "Y un viernes, eso casi arruina el año de todos." (~21 s, con flash de la estrella): convierte "no se me ocurre nada" en un problema con fecha. Para compensar, se juntaron "Y la lista se achica." + "En teoría." (ahora 5) y "Una vez por año…" + "De una lista. La elige ella." (ahora 20). No había frases que invitaran a irse.
- Regla 2: ya cumplía: listas (6-10) cierran con la más corta (cartero, 1 frase); deseos cumplidos: panadero 5 frases → alcaldesa 3 → cartero 3 más cortas → bingo cambia de forma (trío bailado + "y bailamos otro"). Sin cambios.
- Regla 3: la del panadero (ahora 31-34): "Nadie le cuidaba el horno." → "Cuarenta años sin vacaciones. Por el horno." y [COMPARTIBLE 31-34]. Para no repetir el dato, la 7 pierde "Desde hace cuarenta años." (el dato aparece ahora en la 32, donde pega).
- Regla 4: no hay meta; nada que cambiar.
- Numeración: 1-4 igual; 5 = viejas 5+6; 6-13 = vieja −1; 14 nueva; 15-19 iguales; 20 = viejas 20+21; desde la 21 = vieja −1.

**Escenarios/personajes/utilería:** reutiliza calle, plaza (fuente, atril, de noche y al amanecer), panaderia (de noche), despacho, bingo, casa del cartero (una casa de `cuadra` con buzón), `relojMundo`, `nubes`. **Nuevo:** listas de deseos colgantes (tira de papel larga y flexible que sigue al personaje y se arrastra por el piso; la pieza técnica del episodio: puede ser una cadena de segmentos como `sogaDe`), renglones tachándose, estrella grande con luz (punto brillante + halo + estela), gorro de panadero que tapa los ojos, papelito con hilo. Para el 35 basta el panadero mojado (shader más oscuro + gotas), no hace falta mostrar el mar.

---

## 7. `itt_ultimo` — el último huss (parte 14)

- **Título ES:** En este pueblo todos guardan su último huss… menos yo  (52)
- **Título EN:** In this town everybody saves their last huss… except me  (55)
- **Descripción ES:** Todos guardan un huss en un frasco para el momento más importante de su vida. Yo los digo todos. Hasta la noche de la niebla.
- **Descripción EN:** Everyone saves one huss in a jar for the most important moment of their life. I say them all. Until the night of the fog.
- **Premisa:** a los diez años cada vecino guarda un huss en un frasco: el último, para el momento más importante de su vida. Nadie lo abrió nunca. Lola no guardó ninguno: los dice todos, por cualquier cosa, y la alcaldesa le avisa que el día que lo necesite no va a tener. La noche de la niebla, el cartero se pierde en las lomas y hace falta un huss que se oiga de lejos. Abren los frascos: los husses guardados salen viejos, oxidados, y se apagan. Lola está ronca de tanto decirlos. Entonces les enseña: no se guarda, se dice. El pueblo entero lo dice por primera vez, junto y desafinado, y el cartero vuelve siguiendo el sonido.
- **Diferencia con `itt_contados`:** no hay números ni cantidades, no hay regalo entre dos. Es guardar contra usar; el que lo resuelve es el pueblo, no Lola sola; el final es colectivo. Lola acá se queda SIN voz (no sin husses).

1. En este pueblo todos guardan su último huss en un frasco… menos yo.
   EN: In this town everybody keeps their last huss in a jar… except me.
   → Calle: cada vecino con un frasco de vidrio en las manos, adentro una nubecita brillante que se mueve; etiquetas. Corte seco a Lola, manos vacías. [A CÁMARA en "menos yo"]
2. Yo los digo todos.
   EN: I say all of mine.
   → Lola agarra la soga, sonrisa de costado.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga; los vecinos aprietan el frasco contra el pecho con cada uno, como si les dolieran.]
4. Cuando cumples diez, guardas uno. El último.
   EN: When you turn ten, you save one. Your last one.
   → Recuerdo: un nene con gorrito de cumpleaños dice huss dentro de un frasco y lo tapa.
5. Para el momento más importante de tu vida.
   EN: For the most important moment of your life.
   → Primer plano: la nubecita dentro del frasco brilla.
6. El del panadero dice: "Para el pan perfecto."
   EN: The baker's says: "For the perfect bread."
   → Panadería: frasco en un estante alto, etiqueta, polvo.
7. Lo guarda hace cuarenta años. Como la vajilla buena.
   EN: He's been saving it for forty years. Like the good china.
   → El panadero mira un pan, lo mira al frasco, niega con la cabeza; en el estante, al lado del frasco, una pila de platos finos con polvo. **[COMPARTIBLE 6-8]** la mamá/abuela que guarda la vajilla buena (el perfume, la ropa nueva) "para una ocasión" que nunca llega: para mandárselo a ella.
8. Ningún pan le pareció tan perfecto.
   EN: No bread was ever perfect enough.
   → Tira de panes hermosos; el panadero los descarta uno por uno.
9. El de la alcaldesa: "Para inaugurar algo grande."
   EN: The mayor's: "For opening something big."
   → Despacho: frasco en una vitrina con candado.
10. Inauguró una plaza. Un puente. Un banco.
   EN: She opened a square. A bridge. A bench.
   → Tres planos rápidos de la alcaldesa cortando cintas sin abrir el frasco.
11. Nada fue tan grande.
   EN: Nothing was big enough.
   → La alcaldesa con la tijera, cara de "todavía no".
12. El del cartero: "Para la carta más importante."
   EN: The mailman's: "For the most important letter."
   → El frasco atado al manubrio de la bici con un pañuelo.
13. Todavía la está esperando.
   EN: He's still waiting for it.
   → El cartero revisa sobres, uno por uno, y los deja.
14. Y yo cumplí diez…
   EN: And when I turned ten…
   → Recuerdo: Lola con gorrito de cumpleaños, un frasco vacío enfrente, todos mirándola.
15. …y no guardé ninguno.
   EN: …I didn't save one.
   → Recuerdo: Lola salta y deja el frasco vacío en la mesa; la alcaldesa se tapa la cara.
16. Y un jueves, eso casi nos cuesta al cartero.
   EN: And one Thursday, that almost cost us the mailman.
   → Flash de un segundo: la niebla de la 26 y el faro de la bici perdido; vuelta a Lola, seria, a cámara. [A CÁMARA]
17. Los digo por un buen salto.
   EN: I say them for a good jump.
   → Lola aterriza un salto perfecto.
18. Por un martes con sol.
   EN: For a sunny Tuesday.
   → Lola en la plaza con la cara al sol.
19. Por el pan, aunque no sea perfecto.
   EN: For bread, even imperfect bread.
   → Lola muerde un pan medio torcido, feliz.
20. Porque sí.
   EN: Just because.
   → Lola de pie en el borde de la fuente.
21. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos sobre el borde de la fuente, de punta a punta.] Los vecinos se tapan los oídos.
22. La alcaldesa me paró en la plaza.
   EN: The mayor stopped me in the square.
   → La alcaldesa le corta el paso con el frasco en la mano.
23. "Algún día lo vas a necesitar."
   EN: "Someday you're going to need it."
   → Primer plano de la alcaldesa, dedo levantado.
24. "Y no vas a tener."
   EN: "And you won't have one."
   → La alcaldesa se va; Lola le saca la lengua por la espalda.
25. Ese día llegó un jueves.
   EN: That day came on a Thursday.
   → Plano general del pueblo; al fondo, sobre las lomas, una pared blanca que avanza.
26. La niebla más grande que vio el pueblo.
   EN: The biggest fog we'd ever seen.
   → La niebla traga la calle; los faroles se vuelven manchas.
27. No se veía ni la fuente.
   EN: You couldn't even see the fountain.
   → Plaza: solo se adivina la silueta de la fuente.
28. Y el cartero no había vuelto de las lomas.
   EN: And the mailman hadn't come back from the hills.
   → El buzón de la esquina con cartas sin repartir; nadie.
29. Se escuchaba su timbre. Lejos. Perdido.
   EN: We heard his bike bell. Far. Lost.
   → Plano de la niebla; un "ring" apagado que viene de distintos lados.
30. Hacía falta un sonido que se oyera desde las lomas.
   EN: We needed a sound loud enough for the hills.
   → Vecinos reunidos en la plaza con faroles; la alcaldesa mira a todos, seria.
31. Y todos pensaron lo mismo.
   EN: And everybody had the same idea.
   → Los vecinos miran sus frascos a la vez.
32. Los frascos.
   EN: The jars.
   → Primer plano: diez frascos levantándose al mismo tiempo.
33. El panadero abrió el suyo.
   EN: The baker opened his.
   → El panadero desenrosca la tapa, solemne.
34. "Hu…"
   EN: "Hu…"
   → **Voz débil, oxidada (no el archivo fijo):** la nubecita sale, tose y se deshace a dos pasos. Ver Notas.
35. Cuarenta años en un frasco. Se había olvidado de sonar.
   EN: Forty years in a jar. It forgot how to sound.
   → La nubecita se cae como polvo.
36. El de la alcaldesa, igual.
   EN: The mayor's, the same.
   → La alcaldesa abre la vitrina y el frasco: un "hu" mínimo, una pelusa.
37. Y el de la señora del bingo. Y todos.
   EN: And the bingo lady's. And everyone's.
   → Montaje: frascos que se abren y sueltan humito sin ruido.
38. Me miraron a mí.
   EN: They all looked at me.
   → Todos los vecinos giran la cabeza hacia Lola.
39. Yo no tenía frasco.
   EN: I didn't have a jar.
   → Lola con las manos vacías, en el centro.
40. Y estaba ronca. Los había dicho todos.
   EN: And I was hoarse. I'd used them all.
   → Lola se toca la garganta; Tito en su hombro la mira.
41. Lo intenté igual.
   EN: I tried anyway.
   → Lola toma aire, mira a la niebla.
42. No salió nada.
   EN: Nothing came out.
   → Primer plano de Lola con la boca abierta, sin sonido. Silencio de música.
43. La alcaldesa no dijo "te avisé".
   EN: The mayor didn't say "I told you so."
   → La alcaldesa baja la mirada; abraza el frasco vacío.
44. Bajó el frasco. Y me preguntó cómo se hace.
   EN: She set down her jar. And asked me how.
   → La alcaldesa deja el frasco en el borde de la fuente y se agacha a la altura de Lola.
45. Les dije, sin voz: no se guarda.
   EN: I mouthed it: you don't save it.
   → Lola habla moviendo los labios; el subtítulo aparece igual. (La voz de la narración sigue: es Lola contando.)
46. Se dice.
   EN: You say it.
   → Primer plano de Lola, decidida.
47. Yo marco. Ustedes lo dicen.
   EN: I keep the beat. You say it.
   → Lola levanta la soga.
48. Juntos. Aunque salga mal.
   EN: Together. Even if it comes out wrong.
   → Los vecinos se miran, se toman de las manos de a dos.
49. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres golpes de soga contra el piso de Lola, muda, marcando; **dicho por el CORO del pueblo**, desparejo y desafinado. Ver Notas.] La niebla se abre un poquito con cada huss.
50. Salió horrible.
   EN: It came out terrible.
   → El panadero desafinado, la alcaldesa a destiempo; caras de vergüenza.
51. Otra vez.
   EN: Again.
   → Lola levanta la soga de nuevo.
52. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: los mismos tres golpes de soga; el coro ahora más junto y más fuerte. El sonido viaja en anillos por la niebla.]
53. Y desde las lomas, un timbre.
   EN: And from the hills, a bell.
   → Niebla; un "ring" más cerca, ya de un solo lado.
54. Más cerca.
   EN: Closer.
   → Un faro de bicicleta aparece en la niebla.
55. Llegó el cartero. Lleno de barro.
   EN: The mailman made it back. Covered in mud.
   → El cartero entra a la plaza empujando la bici, embarrado, con el frasco todavía atado al manubrio.
56. "Los seguí a ustedes", dijo.
   EN: "I followed you," he said.
   → El cartero abraza a la alcaldesa, al panadero.
57. "Nunca los había escuchado."
   EN: "I'd never heard you all before."
   → El cartero mira a cada vecino; ellos se miran entre sí, sorprendidos.
58. Su frasco seguía cerrado. Ya no le hacía falta.
   EN: His jar was still sealed. He didn't need it anymore.
   → El cartero desata el frasco del manubrio, lo mira y lo deja en el borde de la fuente, sin abrir.
59. Al otro día, los frascos eran macetas.
   EN: The next day, the jars were flower pots.
   → Ventanas de todo el pueblo al sol: frascos con flores.
60. Y nadie guarda el último.
   EN: And nobody saves their last one.
   → Plaza de mañana, los vecinos saliendo de sus casas.
61. Se dice el primero. Todas las mañanas.
   EN: Everyone says the first one. Every morning.
   → Lola, con la voz de vuelta, mira a cámara en el medio de la plaza. [A CÁMARA]
62. Bueno. Algunos todavía desafinan.
   EN: Okay. Some of them are still off-key.
   → El panadero, al fondo, haciendo fuerza con la cara.
63. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga de Lola; todo el pueblo salta con ella en los mismos tres tiempos.] Voz de Lola (archivo fijo). Silencio de 0,22 s antes.

**Revisión 11-dic (reglas de retención):** sigue con 63 frases (+~10 palabras ES y EN; EN ~111 s: si al narrar pasa de 110, ver Notas 2). Tríos: 3, **21** (antes 20), 49*, 52*, 63.
- Regla 1: frase NUEVA 16 "Y un jueves, eso casi nos cuesta al cartero." (~25 s, con flash de la niebla): la amenaza de la alcaldesa (22-24) ahora llega con la apuesta ya puesta. Para no sumar frases, las viejas 29 + 30 quedaron en una ("Hacía falta un sonido que se oyera desde las lomas."). Por eso 17-29 corrieron +1; desde la 31 la numeración es la de antes (las Notas 4-5 siguen valiendo: 34, 45-47, 49, 52). No había frases que invitaran a irse.
- Regla 2: ya cumplía: frascos (6-13) cierran con el más corto (cartero, 2 frases); "Por un buen salto / martes con sol / el pan / Porque sí" se achica; frascos abiertos (33-37) se comprimen ("Y el de la señora del bingo. Y todos."); los dos tríos del coro escalan (desparejo → junto). Sin cambios.
- Regla 3: la 7 suma "Como la vajilla buena." y [COMPARTIBLE 6-8] (guardar lo bueno "para una ocasión").
- Regla 4: no hay meta; nada que cambiar.

**Escenarios/personajes/utilería:** reutiliza calle, plaza (fuente, faroles), panaderia, despacho (vitrina), bingo, `afueras`/`bordePueblo` para las lomas, la bici del cartero. **Nuevo:** frascos de vidrio con nubecita luminosa animada y etiqueta en el idioma del video (pieza principal; uno por vecino), gorrito de cumpleaños, tijera y cinta de inauguración, **niebla** densa animada (fog de la escena + planos de partículas; tiene que tapar la plaza sin dejar el cuadro gris liso: faroles como manchas de luz), anillos de sonido que atraviesan la niebla, faro de bici en la niebla, frascos-maceta con flores. El recuerdo de los 10 años (4, 14-15): filtro cálido, Lola y un nene en escala 0,8.

---

## Notas para el usuario

1. **Duración: usé la velocidad MEDIDA, no la del pedido.** El pedido decía contar ~2,4 palabras/s + 0,8 s por trío + pausas. Medí los 20 episodios ya narrados de Pueblo Huss (`anim3d/out/itt_*/timing.json`): Aoede habla a **3,15-3,38 palabras/s contando todo** (frases, pausas y tríos), y cada frase dura **~1,6 s** de promedio (36 frases ≈ 57 s). Con 2,4 palabras/s los guiones habrían salido de ~240 palabras y, narrados de verdad, durarían ~75 s (por debajo de los 90). Por eso cada largo tiene **62-63 frases y ~340-355 palabras en ES**, que a la velocidad medida dan **~99-108 s**. Con la fórmula del pedido darían ~155-160 s (no tiene sentido con lo medido).
2. **Duración por episodio:** ver la tabla del principio. El inglés sale ~3-5 % más largo (`itt_deseos` EN ~112 s). Si al narrar alguno pasa de 110 s, lo primero que se saca son frases o medias frases de ejemplos del tramo 4-12 (cada ficha tiene varias fáciles de sacar sin romper la historia), nunca del final; y si se saca una frase en un idioma, se saca la misma en el otro (mismo número de frases).
3. **Música de los largos:** Fallen Down en bucle (dato del 11-dic). En `itt_musica` la música de fondo se **corta de verdad** cuando entra Lola (1, 14) y entra a todo volumen en la 56: es el chiste del episodio, que producción lo respete. Ese episodio necesita **4 jingles propios** (vals, fanfarria, polca, órgano), cortos y libres de derechos; si no hay forma de hacerlos, se pueden armar con sfx de instrumentos que ya existan o con la propia Fallen Down en otro tempo.
4. **Voces que no son la de Lola (decisiones mías, cambiables):**
   - `itt_tito` 54 y 56: Tito dice UN "huss" suelto. Propuesta: primera sílaba de `huss_aoede.wav`, tono ×1,4, −6 dB. Es la única vez que Tito habla; si preferís otra voz (más de paloma, más grave), se cambia solo el archivo.
   - `itt_doble` 28, 57, 61: Mora dice "pim" / "¡Pim pim pim!". **`pim_mora.wav` todavía no existe** (no está en `anim3d/inthistown/`): hay que hacerlo con la receta del huss y la voz de Mora de `itt_vecina` (`Zephyr` o `Kore`). Si `itt_vecina` no se produjo antes, el doble lo necesita igual.
   - `itt_ultimo` 49 y 52: el trío lo dice **el CORO del pueblo**, no Lola. Rompe la regla "cada trío = archivo fijo"; propuesta: el mismo `huss_aoede.wav` apilado 5-6 veces con desfases de 20-60 ms, tonos ×0,8 a ×1,1 y el primero (49) desafinado/desparejo; el segundo (52) más junto. Así los tres ataques siguen cayendo en `golpesHuss(t0)` y la acción (la soga de Lola) queda sincronizada. 34: el "Hu…" oxidado lo dice la voz normal, como el "Ju…" cortado de `itt_espera`.
   - En todos los demás casos, las citas entre comillas las dice la voz de Lola citando, como en los cortos.
5. **`itt_ultimo` 45-47:** Lola está ronca pero la narración sigue con su voz: la narración es Lola contando después, y en imagen ella mueve los labios sin sonido. Si queda confuso, alternativa: que en 45-47 el subtítulo aparezca sin voz (texto en pantalla), y la voz vuelva en 61.
6. **Cómo diferencié los dos del "huss que se gasta":** `itt_contados` = números/cantidad, dar y recibir, secreto de Tito, final íntimo de a dos ("los que se regalan no se cuentan"). `itt_ultimo` = un frasco, guardar contra usar, Lola se queda sin VOZ (no sin husses), lo resuelve el pueblo, final colectivo con coro. Van en las puntas de la semana (partes 8 y 14).
7. **Premisas que inventé (los 4 que solo tenían título):**
   - cartas del futuro → todos reciben cartas de sí mismos de viejos con consejos; las de Lola existen pero dicen solo "huss"; la última: "No cambies nada".
   - la música de tu vida → a cada uno lo sigue una mini banda; Lola no tiene; su música es el hueco de tres golpes que hay dentro de la de todos.
   - tu doble del pueblo de al lado → pueblo espejado cruzando un puente; la "doble" de Lola es Mora, que no se le parece en nada pero también llegaba sola.
   - la lista de deseos → listas colgadas del cuello que arrastran metros; la estrella elige la hoja en blanco de Lola; ella cumple a mano los deseos de los demás; el pueblo le escribe la suya.
8. **Dudas que dejo abiertas:**
   - **Títulos EN de `itt_contados` y `itt_cartas`** pasan de 60 caracteres con la fórmula "In this town everybody…"; dejé al lado una versión corta ("Everybody here…") por si el límite es duro.
   - **`itt_doble` usa a Mora**, que se presenta en `itt_vecina` (parte 4 de la semana 1). Si `itt_vecina` se cae o se mueve, el episodio funciona igual (Lola la presenta por nombre recién en la 59), pero se pierde el guiño.
   - **`itt_tito` y `itt_teclado`** tienen animales que hablan; acá el ejemplo principal es un gato y un loro para que no se pise con los perros de `itt_teclado`.
   - **Desenlace al final (§10):** en `itt_cartas`, `itt_tito` e `itt_doble` el giro emocional cae 5-8 frases antes del final y lo que sigue es una coda de 3-4 frases que contesta la pregunta del gancho (está permitido por §10.2), pero es más larga que la regla dura de "dos frases". Si al ver la curva de retención se cae gente ahí, se acorta la coda.
   - **Producción:** los escenarios nuevos más caros son el `puente` (doble), los músicos chiquitos (música), las listas colgantes (deseos), la niebla y los frascos (último), y el `numeroCabeza` (contados). Todo lo demás reutiliza plaza, panadería, calle, casaLola, despacho, bingo, `concursoCanino`, `afueras`.
   - **Español neutro** (tú, niña, "a lo mejor"), como pide la dirección de voz de BRIEF.md; nada rioplatense en lo que se narra.
   - `itt_ultimo`: el cartero guardaba su frasco "para la carta más importante" (12-13); el pago es que vuelve con el frasco cerrado y ya no le hace falta (58). Si querés un pago más explícito de la carta, se puede sumar en la 58 ("La carta más importante era esa: la de vuelta.").
   - Ninguno es meta explícito (no se nombra "video", "guion", "comentarios"); el único guiño de cuarta pared fuerte es la música que se corta en `itt_musica` y los [A CÁMARA] del final. Si querés que los largos sean tan meta como los cortos, decime y les agrego una rotura en la frase 4-6.


---

# LARGOS CON FEATURING (brainrot)

Escritos el 11-dic-2026. Decisión del usuario: estos 3 **reemplazan a 3 de los 7 largos de la semana 2** (los ultracortos de la sección "BRAINROT × PUEBLO HUSS" de `GUIONES_META.md` quedan reemplazados por estas versiones). Propuesta de cuáles salen: `itt_musica`, `itt_doble` e `itt_deseos` (quedan `itt_contados`, `itt_cartas`, `itt_tito` e `itt_ultimo`); ver Notas F1.

| id | Gancho (igual al ultracorto) | Invitado | Tríos huss (frase) | Tríos tung (frase) | Frases | Palabras ES / EN | Duración estimada ES / EN |
|---|---|---|---|---|---|---|---|
| `itt_sahur` (reescrito 11-dic) | todos viven arriba de Tung Tung Tung Sahur | Sahur GIGANTE: cada cosa que hace es una catástrofe arriba; Lola lo arregla desde abajo | 4 (3, 30, 55, 62*) | 2 (15, 47) + golpes de madera en el trío 62 | 62 | ~359 / ~361 | ~99-109 s / ~109 s |
| `itt_tralalero` | todos tienen un Tralalero de mascota | Uno, un Tralalero sin dueño con una sola zapatilla | 4 (3, 23, 49, 62) | — | 62 | ~358 / ~366 | ~99-108 s / ~111 s |
| `itt_duelo` | Tung Tung Tung Sahur se mudó al pueblo… y ahora nadie dice huss | Sahur tamaño vecino (rival) | 4 (3, 23, 26, 63*) + 1 huss suelto (51) | 6 (24, 27, 36, 45**, 55***, 62***) | 63 | ~356 / ~359 | ~101-108 s / ~109 s |

\* trío compartido (ver la puesta en escena). \*\* solo dos golpes: el bate se parte. \*\*\* un solo "tung".

Duración: misma regla que los 7 (ES de "frases × 1,6 s" a "palabras ÷ 3,3"; EN = palabras ÷ 3,3).

## Reglas propias del formato FEATURING (además de "Reglas que cumplen los 7")

- **El invitado es parte del mundo desde el cuadro 1** (ya se ve en el plano del gancho) y tiene un arco propio: quiere algo, le pasa algo, cambia. No es cameo.
- **Hechos por nosotros, en bloques v4**: nunca imágenes, clips ni audios originales de los personajes brainrot. Diseño (de `GUIONES_META.md`): **Tung Tung Tung Sahur** = tronco de madera alto con ojos grandes, brazos y piernas finas, bate de béisbol; **Tralalero** = tiburón celeste parado en dos patas con zapatillas deportivas. Los nombres "Tung Tung Tung Sahur" y "Tralalero" no se traducen.
- **El "tung" de Sahur se sincroniza igual que el huss**: archivo fijo nuevo `tung_sahur.wav` (tres golpes de madera grave + voz grave propia de Gemini, p. ej. `Charon`, diciendo "tung… tung… tung…"), con sus tres ataques medidos una vez y expuestos como `golpesTung(t0)` en `lib/itt.js` (aditivo, igual que `golpesHuss`). Cada tung lleva UN golpe de bate contra el piso clavado en el ataque. Marcado como **[TUNG: …]**. Las variantes (bajito, fuerte, cortado en dos, uno solo) salen de ese mismo archivo: ver Notas F3.
- **Sahur habla poco** y con su voz (`Charon`): máximo 3 frases cortas por episodio, marcadas **(voz de Sahur)**. Todo lo demás entre comillas lo dice Lola citando, como siempre.
- **Tralalero no habla**: solo chirrido de zapatillas (sfx) y gestos.
- El trío de Lola sigue siendo `huss_aoede.wav` fijo con tres golpes de acción.

---

## 8. `itt_sahur` — el pueblo arriba de Sahur (featuring Tung Tung Tung Sahur)

- **Título ES:** Todos viven arriba de Tung Tung Tung Sahur… menos yo  (52)
- **Título EN:** Everybody lives on top of Tung Tung Tung Sahur… except me  (57)
- **Descripción ES:** Cada paso suyo es un terremoto y a las tres de la mañana despierta a todos. Arriba probaron de todo. La solución estaba abajo.
- **Descripción EN:** Every step he takes is an earthquake, and at 3 a.m. he wakes everyone up. Up top they tried everything. The fix was down below.
- **Premisa:** el pueblo entero vive sobre la cabeza de un Sahur GIGANTE que hace cosas de Sahur, y cada una es una catástrofe para los de arriba: cada paso es un terremoto, si mira para abajo la plaza se inclina, si gira la cabeza el pueblo da la vuelta, el bate al hombro peina los techos y a las tres de la mañana su "tung tung tung" despierta a todos menos a él. Y si algún día se sienta, el pueblo se da vuelta entero. Arriba prueban de todo (carteles en su cabeza, sogas, rezar) y nada sirve. Lola, desde abajo, se da cuenta de que Sahur nunca mira para arriba: **mira al piso, donde vive ella**. Así que le pinta carteles de tránsito gigantes en el pasto ("DESPACIO", "PARE", "SIGA", "BATE ABAJO"), que Sahur obedece al pie de la letra. Para las tres de la mañana, donde no se ven los carteles, junta las almohadas del pueblo y las apila donde golpea el bate. Y cuando Sahur se quiere sentar, le pinta una silla en una loma: se sienta en la pendiente y la cabeza queda derechita.
- **Pregunta del gancho:** ¿cómo es vivir arriba de Sahur (y por qué Lola no)? Desde la 13: ¿qué pasa si se sienta? Se contesta en 52-58.
- **Motor:** problemas causados por Sahur → ingenio de Lola. Sahur no es malo ni sabe lo que causa; no habla en todo el episodio (solo su tung y, al final, un cartel).
- **Diferencia con `itt_duelo`:** allá hay rivalidad, un duelo de sonidos y el cierre es hacer ritmo juntos. Acá no hay competencia ni ritmo compartido: Lola resuelve con **cosas del mundo físico** (pintura, almohadas, una loma), aprovechando que es la única que está a la altura de lo que Sahur mira. Con los otros largos no comparte nada (no hay husses que se gasten ni se pierdan).

1. En este pueblo todos viven arriba de Tung Tung Tung Sahur… menos yo.
   EN: In this town everybody lives on top of Tung Tung Tung Sahur… except me.
   → Campo verde, plano general: Sahur GIGANTE camina lento, bate al hombro; sobre su cabeza plana, el pueblo entero (casas, fuente, panadería, faroles); los vecinos saludan desde el borde. Cada paso, un "tung" grave de madera (sfx, no voz). Corte seco a Lola abajo, al lado de su carpa naranja, a la altura del tobillo de Sahur. [A CÁMARA en "menos yo"]
2. Yo vivo en una carpa.
   EN: I live in a tent.
   → Lola frente a la carpa, chiquita junto al pie de Sahur; agarra la soga.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga; los pies tocan el pasto en cada huss.] Al fondo, el pie de Sahur baja y Lola rebota un poquito.
4. Vivir arriba tiene un problema.
   EN: Living up there has one problem.
   → Arriba: el pueblo a color, tranquilo… un segundo.
5. Sahur hace cosas de Sahur.
   EN: Sahur does Sahur things.
   → Plano de Sahur desde abajo, enorme, cara de nada.
6. Camina. Y cada paso es un terremoto.
   EN: He walks. Every step, an earthquake.
   → Arriba: tazas saltando, un vecino rebota en su silla; "tung" de paso y temblor de cámara.
7. Al panadero se le cae la torta. Todos los días.
   EN: The baker drops the cake. Every day.
   → Panadería: torta de tres pisos que se desarma en cámara lenta; el panadero ya ni grita.
8. Mira abajo: se inclina la plaza.
   EN: He looks down: the square tilts.
   → La cabeza de Sahur baja; la plaza queda en rampa; vecinos resbalando agarrados de los bancos.
9. La fuente se vacía sobre el cartero.
   EN: The fountain empties onto the mailman.
   → Ola de agua por la calle; el cartero pasa surfeando sobre la bolsa de cartas.
10. Gira la cabeza. Y el pueblo da la vuelta.
   EN: He turns his head. The town spins.
   → Plano cenital: el pueblo entero girando como un plato.
11. La alcaldesa empieza de frente. Termina de espaldas.
   EN: The mayor starts facing us. Ends facing away.
   → Atril: la alcaldesa habla quieta y el público gira detrás de ella.
12. El bate al hombro peina los techos.
   EN: His bat combs the rooftops.
   → El bate pasa rozando: chimeneas que se doblan, una antena que sale volando.
13. Y si un día se sienta… se da vuelta todo.
   EN: And if he ever sits down… everything flips.
   → Flash de un segundo: Sahur doblando las rodillas, la plaza de costado, los vecinos colgando de los faroles (es la 52). Vuelta a Lola, seria. [A CÁMARA]
14. Lo peor es a las tres de la mañana.
   EN: The worst is at three a.m.
   → Noche, pueblo dormido, luna; un reloj en la torre marca las 3:00.
15. "Tung… tung… tung…"
   EN: "Tung… tung… tung…"
   → (voz de Sahur, `tung_sahur.wav`) [TUNG: tres golpes del bate contra el piso; con cada golpe, arriba, se prende una fila de ventanas y un vecino se cae de la cama.]
16. Es su despertador. Todas las noches.
   EN: It's his alarm clock. Every night.
   → Vecinos en piyama, despeinados, en las ventanas.
17. Se despiertan todos. Menos él.
   EN: Everyone wakes up. Except him.
   → Primer plano de Sahur con los ojos cerrados, roncando parado.
18. Como tu hermano con la alarma: la pone él, la escuchan todos.
   EN: Like your brother's alarm: he sets it, we hear it.
   → La señora del bingo con la almohada apretada en la cabeza, ojos rojos. **[COMPARTIBLE 16-18]** el hermano (o compañero de cuarto) que pone la alarma y es el único que no se despierta: para mandárselo a él.
19. Arriba probaron de todo.
   EN: Up top, they tried everything.
   → Reunión de vecinos en la plaza, de madrugada, con ojeras.
20. La alcaldesa puso carteles.
   EN: The mayor put up signs.
   → Carteles clavados por todo el pueblo (EN: "SLOW", "CAREFUL").
21. Arriba de su cabeza. Donde no ve.
   EN: On his head. Where he can't see.
   → Plano abierto: los carteles arriba de la cabeza, mirando al cielo; Sahur camina tranquilo.
22. El panadero ató las casas.
   EN: The baker tied the houses down.
   → El panadero hace nudos de casa en casa, orgulloso.
23. Al primer paso, eran hamacas.
   EN: First step, they were swings.
   → Las casas se balancean colgadas de las sogas; el panadero adentro de una, mareado.
24. El cartero rezó.
   EN: The mailman prayed.
   → Plano cortísimo: el cartero de rodillas, manos juntas, la bici al lado.
25. Yo, desde abajo, lo miraba.
   EN: I watched him from below.
   → Lola sentada en la puerta de la carpa, mentón en la mano, mirando hacia arriba.
26. Y me di cuenta.
   EN: And I noticed.
   → Primer plano de Lola: se le iluminan los ojos.
27. Sahur nunca mira para arriba.
   EN: Sahur never looks up.
   → Los ojos gigantes de Sahur, siempre apuntando al pasto.
28. Mira el piso. Donde vivo yo.
   EN: He looks at the ground. Where I live.
   → Contraplano: el pasto, la carpa, Lola. [A CÁMARA]
29. Así que agarré pintura.
   EN: So I grabbed some paint.
   → Lola sale de la carpa con un balde de pintura blanca y una escoba como brocha.
30. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres escobazos gigantes de pintura sobre el pasto, uno por huss; en cada uno aparece un pedazo de la palabra: "DES" · "PA" · "CIO" (EN: "S" · "LO" · "W").]
31. Un cartel gigante. En el piso.
   EN: A giant sign. On the ground.
   → Plano cenital: "DESPACIO" (EN "SLOW") del tamaño de una cancha; el pie de Sahur en el aire.
32. Lo leyó. Y siguió en puntitas.
   EN: Sahur read it. And tiptoed.
   → El pie baja despacito; Sahur camina de puntitas, brazos levantados como bailarina.
33. Arriba, la torta sobrevivió.
   EN: Up top, the cake survived.
   → El panadero abraza la torta de bodas entera, llorando.
34. Pinté "PARE".
   EN: I painted "STOP."
   → Lola pinta "PARE" (EN "STOP") en el camino.
35. Y se paró. En un pie. Una hora.
   EN: And he stopped. On one foot. An hour.
   → Sahur congelado en un pie, tambaleando; arriba todos quietos; Lola mira un reloj.
36. Tuve que pintar "SIGA".
   EN: I had to paint "GO."
   → Lola pinta "SIGA" (EN "GO") apurada; Sahur apoya el pie, aliviado.
37. "BATE ABAJO." Lo bajó.
   EN: "BAT DOWN." He put it down.
   → Cartel en el pasto; Sahur baja el bate del hombro y lo lleva colgando, como un paraguas cerrado.
38. Arriba se asomaban a leerlos.
   EN: Up top, they leaned over to read them.
   → Fila de vecinos asomados al borde por primera vez, mirando el pasto.
39. Pero de noche no se ven.
   EN: But at night, you can't see them.
   → El pasto a oscuras; el cartel "DESPACIO" invisible.
40. Para las tres necesitaba otra cosa.
   EN: For three a.m., I needed something else.
   → Lola, de noche, mirando el bate de Sahur apoyado en el pasto.
41. Pedí todas las almohadas.
   EN: I asked for all their pillows.
   → Lola grita hacia arriba con las manos en la boca.
42. "¿Y con qué nos tapamos las orejas?"
   EN: "What do we cover our ears with?"
   → La señora del bingo asomada, abrazando su almohada.
43. Confíen.
   EN: Trust me.
   → Lola, brazos cruzados. [A CÁMARA]
44. Llovieron almohadas.
   EN: It rained pillows.
   → Cientos de almohadas cayendo del pueblo, en cámara lenta.
45. Las apilé donde golpea el bate.
   EN: I piled them where the bat hits.
   → Montaña de almohadas al lado del pie de Sahur; Lola acomoda la última arriba de todo.
46. Las tres de la mañana.
   EN: Three a.m.
   → El reloj de la torre: 3:00. Silencio.
47. "tung… tung… tung…"
   EN: "tung… tung… tung…"
   → (voz de Sahur, `tung_sahur.wav` con paso-bajo y −10 dB: suena "puf") [TUNG: tres golpes del bate sobre la montaña de almohadas; con cada golpe, una nube de plumas; ni temblor ni ventanas.]
48. Plumas. Ni un ruido.
   EN: Feathers. Not a sound.
   → Plumas cayendo sobre la carpa de Lola, como nieve.
49. Por primera vez, el pueblo durmió.
   EN: For once, the town slept.
   → Arriba, ventanas apagadas; el panadero ronca abrazado a la torta.
50. Quedaba lo peor.
   EN: The worst was left.
   → Amanecer; Sahur bosteza enorme.
51. El viernes, Sahur se quiso sentar.
   EN: On Friday, Sahur wanted to sit.
   → Sahur se frota los ojos, mira alrededor buscando dónde.
52. Dobló las rodillas. Y la plaza quedó de costado.
   EN: He bent his knees. The square went sideways.
   → El plano completo del flash de la 13: plaza de costado, vecinos colgando de los faroles, gritos.
53. Corrí con la pintura hasta la loma.
   EN: I ran with the paint to the hill.
   → Lola corriendo con el balde; la loma empinada al costado del camino.
54. Una flecha. Y una silla.
   EN: An arrow. And a chair.
   → Lola en la ladera, escoba en mano.
55. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres escobazos en la ladera, uno por huss: respaldo, asiento, patas; queda una silla gigante pintada en la loma.]
56. Sahur la vio. Y se sentó.
   EN: Sahur saw it. And sat.
   → Sahur gira, se sienta en la pendiente, despacio.
57. Con la loma en bajada, la cabeza quedó derecha.
   EN: On the slope, his head stayed level.
   → Plano lateral (el "diagrama" del chiste): el cuerpo inclinado por la pendiente, la cabeza horizontal; arriba, la plaza vuelve a quedar plana.
58. Arriba no se cayó ni una taza.
   EN: Up top, not a single cup fell.
   → Una taza que tambalea en una mesa… y se queda. Los vecinos festejan.
59. Al otro día, junto a mi carpa, había un cartel.
   EN: The next day, by my tent, there was a sign.
   → Lola sale de la carpa y se frena: algo escrito en la tierra.
60. Rayado con el bate: "GRACIAS".
   EN: Scratched with a bat: "THANKS."
   → Letras torcidas y enormes rayadas en el pasto (EN "THANKS"); a lo lejos, Sahur camina en puntas de pie con el bate colgando.
61. Ahora me piden que suba. Pero alguien tiene que pintar los carteles.
   EN: Now they ask me to come up. But someone has to paint the signs.
   → Lola con el balde y la escoba al hombro; arriba, los vecinos le tiran una escalera de soga. [A CÁMARA]
62. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO compartido: tres saltos de soga de Lola y tres pasos en puntas de pie de Sahur en los mismos tres tiempos (`golpesHuss(t0)`); debajo, SOLO los golpes de madera de `tung_sahur.wav`, suaves, sin voz. Arriba, nada se mueve.] Silencio de 0,22 s antes.

**Cumplimiento de reglas:**
- Gancho igual al ultracorto; Sahur y el pueblo arriba se ven en el cuadro 1; frase 2 = qué hace Lola; primer huss en la 3.
- Retención 1 (subir la apuesta en el primer tercio): frase 13 "Y si un día se sienta… se da vuelta todo." con flash (~20 s); se paga en 51-58. Ninguna frase invita a irse.
- Retención 2 (repetición que escala): las cosas de Sahur (6-12) escalan de un temblor a que el pueblo gire; los intentos de arriba (20-24) se achican hasta el cortísimo "El cartero rezó."; los carteles de Lola cambian de forma (funciona / funciona demasiado: "PARE" en un pie una hora / el tercero en una sola frase cortada: "BATE ABAJO." Lo bajó.); los tres tung cambian de forma (15 despierta a todos / 47 "puf" en las almohadas / 62 pasitos en puntas de pie).
- Retención 3: [COMPARTIBLE 16-18].
- Retención 4: no hay meta.
- §10: la última catástrofe (sentarse, prometida en la 13) se resuelve en 51-58; 59-62 es la coda (el "GRACIAS" y por qué Lola sigue abajo) + trío.
- Sahur no habla: solo su tung (15, 47, y los golpes de madera del trío final) y el cartel "GRACIAS".

**Escenarios/personajes/utilería:** reutiliza el pueblo (casas, fuente, panadería, atril, faroles, torre con reloj: como **maqueta encima de la cabeza** de Sahur, escala reducida), `afueras`/`bordePueblo` para el campo, el camino y la loma, `paloma({tito:true})` opcional. **Nuevo:** `sahur({escala})` (tronco alto de bloques v4 con ojos grandes, brazos y piernas finas, bate; acá gigante, ~30× Lola, cabeza plana como plataforma; tiene que caminar, caminar en puntas de pie, quedarse en un pie, girar la cabeza, mirar abajo, doblar rodillas y sentarse en una pendiente), carpa naranja, balde de pintura y escoba-brocha, **carteles pintados en el pasto** (texturas planas gigantes "DESPACIO / PARE / SIGA / BATE ABAJO" y EN "SLOW / STOP / GO / BAT DOWN", más la silla pintada en la loma y "GRACIAS"/"THANKS" rayado), carteles clavados arriba ("DESPACIO", "CUIDADO" / "SLOW", "CAREFUL"), sogas entre casas, torta de bodas de tres pisos, montaña de almohadas y nube de plumas, escalera de soga, `tung_sahur.wav` + `golpesTung(t0)`. Ojo producción: la física "pueblo que se inclina/gira" se resuelve rotando el grupo de la maqueta, no con física real.

*Reescrita 11-dic por feedback del usuario* ("problemas causados por Sahur → ingenio de Lola"; reemplaza la versión "faltabas tú").

---

## 9. `itt_tralalero` — Uno, el Tralalero de una zapatilla (featuring Tralalero Tralala)

- **Título ES:** En este pueblo todos tienen un Tralalero… menos yo  (50)
- **Título EN:** In this town everybody has a pet Tralalero… except me  (53)
- **Descripción ES:** Todos pasean tiburones con zapatillas. Yo tengo una paloma. Hasta que en mi puerta apareció uno con una sola zapatilla.
- **Descripción EN:** Everyone walks a shark in sneakers. I have a pigeon. Until one showed up at my door wearing just one sneaker.
- **Premisa:** todos tienen de mascota un Tralalero (tiburón en dos patas con zapatillas) que hace todo corriendo; se ríen de Tito, que solo come migas. Un lunes aparece en la puerta de Lola un Tralalero flaco, sin dueño, con una sola zapatilla: Lola lo echa tres veces y a la tercera ya está en su cama. Le pone Uno. Tito se pone celoso y, la mañana de la Gran Carrera, desaparece. Lola corre igual con Uno, que salta en un pie, último. En la primera curva Uno se frena: Tito vuelve del cielo con la otra zapatilla, que buscó toda la noche en las lomas. Con las dos, Uno pasa a todos… y se frena antes de la cinta para volver a buscar a Tito. Pierden. A Uno nunca le importó ganar.
- **Pregunta del gancho:** ¿qué tiene Tito que no tenga un Tralalero? Se contesta al final (44-58): Tito no corre, pero es el que vuela toda la noche por un amigo.
- **Diferencia con los otros largos y con `itt_sombra`:** `itt_tito` es "Tito no habla y al final dice huss"; acá Tito no dice nada: el arco es **los celos con la mascota nueva** y Tito se va de casa. `itt_sombra` (mascotas gigantes, Tito lo resuelve volando, todos quieren una paloma) es parecido en la superficie: por eso acá **NO** se usa el final del ultracorto ("ahora todos quieren una paloma") ni la carrera ganada por Tito; el que corre es Uno y pierden a propósito. Ver Notas F5.

1. En este pueblo todos tienen un Tralalero de mascota… menos yo.
   EN: In this town everybody has a Tralalero as a pet… except me.
   → Calle a color: vecinos paseando con correa tiburones celestes parados en dos patas, con zapatillas deportivas de colores; chirrido de suelas. Corte seco a Lola con Tito en el hombro. [A CÁMARA en "menos yo"]
2. Yo tengo a Tito.
   EN: I have Tito.
   → Tito en el hombro; tres Tralaleros lo miran de arriba abajo.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: Tito da tres aleteos, uno por huss, y Lola marca con tres palmadas.] Nadie se impresiona.
4. Se rieron de él.
   EN: They laughed at him.
   → Tiburones riéndose con todos los dientes, zapatillas pataleando.
5. Un Tralalero hace todo corriendo.
   EN: A Tralalero does everything running.
   → Un Tralalero cruza el cuadro como una bala; el sombrero de un vecino gira en el aire.
6. El del panadero reparte el pan. En tres segundos.
   EN: The baker's delivers bread in three seconds.
   → Sale disparado con una canasta; vuelve derrapando; el panadero ni levantó la vista.
7. El de la alcaldesa le abre paso.
   EN: The mayor's clears her way.
   → Tralalero con zapatillas doradas apartando vecinos; la alcaldesa detrás, frente en alto.
8. El del cartero lleva las cartas en la boca.
   EN: The mailman's carries mail in its mouth.
   → Tralalero con un fajo de sobres entre los dientes.
9. Llegan un poco mojadas.
   EN: They arrive a bit wet.
   → Un vecino abre un sobre babeado; cara de asco.
10. Tito no corre. Come migas.
   EN: Tito doesn't run. He eats crumbs.
   → Tito picoteando una miga en la vereda, tranquilísimo.
11. El domingo era la Gran Carrera.
   EN: Sunday was the Big Race.
   → Plaza: cartel "GRAN CARRERA — DOMINGO" (EN: "BIG RACE — SUNDAY"), banderines, cinta de llegada.
12. El que gana corta la cinta.
   EN: The winner cuts the ribbon.
   → La alcaldesa muestra una tijera gigante.
13. Y ese domingo, casi pierdo a Tito para siempre.
   EN: And that Sunday, I almost lost Tito forever.
   → Flash de un segundo: un puntito gris volando lejos sobre las lomas; Lola gritando en la plaza vacía. Vuelta a Lola, seria. [A CÁMARA]
14. El lunes, en mi puerta, había uno.
   EN: Monday, there was one at my door.
   → Puerta de casaLola, lluvia: un Tralalero flaco, sentado, mojado.
15. Sin dueño. Una zapatilla sola.
   EN: No owner. Just one sneaker.
   → Primer plano de los pies: una zapatilla rota y un pie descalzo.
16. Le dije que no. Ya tengo mascota.
   EN: I said no. I already have a pet.
   → Lola le cierra la puerta despacio, con culpa.
17. Lo dejé en la plaza. Volvió. En el bingo. Volvió.
   EN: I left him at the square. He came back. The bingo hall. Back again.
   → Dos planos rápidos: Lola lo deja y se va; Lola abre la puerta y ahí está.
18. A la tercera, estaba en mi cama.
   EN: The third time, he was in my bed.
   → Cuarto de Lola: el Tralalero acostado con la cabeza en la almohada, la zapatilla en la mesa de luz.
19. Le puse Uno. Por la zapatilla.
   EN: I named him Uno. Because of the sneaker.
   → Lola le escribe "UNO" en la zapatilla con un marcador. (EN igual: "UNO" es su nombre, ver Notas F6.)
20. Tito no dijo nada. Se mudó a la ventana.
   EN: Tito said nothing. He moved to the windowsill.
   → Tito de espaldas en el marco de la ventana, las plumas infladas.
21. Como tu hermano cuando llegó el bebé.
   EN: Like your big brother when the baby came.
   → Uno le pasa la aleta por la cabeza a Tito; Tito se corre un paso, ofendido. **[COMPARTIBLE 20-21]** los celos del hermano mayor (o del perro de la casa) con el que llega nuevo: para mandárselo al hermano.
22. Uno no sabía correr con una zapatilla. Igual entrenamos.
   EN: Uno couldn't run in one sneaker. We trained anyway.
   → Uno intenta arrancar y se tambalea; Lola en la línea de largada dibujada con tiza, con la soga.
23. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga de Lola; al lado, Uno los copia con tres saltitos torcidos en un pie.] Tito mira desde la ventana, de reojo.
24. Primer intento: dio vueltas en círculo.
   EN: First try: he ran in circles.
   → Uno pivotea sobre la zapatilla y gira como trompo.
25. Segundo: de cabeza a la fuente.
   EN: Second: headfirst into the fountain.
   → Splash; Uno sale feliz del agua (es tiburón); Lola empapada.
26. Tercero, mejor no cuento.
   EN: The third, don't ask.
   → Plano cortísimo: Uno estampado contra la vidriera de la panadería; el panadero detrás del vidrio.
27. "Ese no corre ni con dos", dijo la alcaldesa.
   EN: "That one couldn't run with two," said the mayor.
   → La alcaldesa pasa con su Tralalero de zapatillas doradas; los vecinos se ríen.
28. La noche antes, Uno se durmió en mi almohada.
   EN: The night before, Uno fell asleep on my pillow.
   → Cuarto de noche: Uno ocupa toda la almohada; Lola lo deja.
29. Donde duerme Tito.
   EN: Where Tito sleeps.
   → Tito llega desde la ventana, ve el lugar ocupado y se queda quieto.
30. A la mañana, la ventana estaba vacía.
   EN: In the morning, the window was empty.
   → El marco de la ventana: dos plumas, nada más.
31. Tito se había ido.
   EN: Tito was gone.
   → Lola en camisón, mirando el cielo por la ventana.
32. Lo busqué por todo el pueblo.
   EN: I searched the whole town.
   → Tres planos rápidos; Lola cada vez más despeinada.
33. Nada.
   EN: Nothing.
   → Lola sola en el techo, el viento.
34. Y era domingo.
   EN: And it was Sunday.
   → Plaza llena; banderines; Tralaleros estirando las patas.
35. Fui igual. Con Uno.
   EN: I went anyway. With Uno.
   → Lola y Uno llegan a la largada; Uno con la zapatilla sola.
36. Preguntaron por Tito. Dije que estaba en casa.
   EN: They asked about Tito. I said home.
   → La señora del bingo pregunta; Lola sonríe forzado.
37. Mentira.
   EN: I lied.
   → Lola mira el cielo vacío. [A CÁMARA]
38. Largaron.
   EN: They were off.
   → La alcaldesa baja el banderín; Tralaleros disparados, nube de polvo, chirridos.
39. Uno saltaba en un pie. Último.
   EN: Uno hopped on one foot. Dead last.
   → Uno a los saltitos; los demás ya doblan la esquina.
40. Todos se reían.
   EN: Everybody was laughing.
   → Público señalando; el panadero llora de risa.
41. Y en la primera curva, Uno se frenó.
   EN: At the first turn, Uno stopped.
   → Uno clava el pie y se queda quieto.
42. Miraba para arriba.
   EN: He was looking up.
   → Uno con la cabeza alzada, la aleta señalando el cielo.
43. Algo bajaba del cielo. Chiquito.
   EN: Something tiny was coming down from the sky.
   → Un punto gris en el cielo con algo blanco colgando.
44. Era Tito.
   EN: It was Tito.
   → Lola se lleva las manos a la boca.
45. Traía una zapatilla. La otra.
   EN: Carrying a sneaker. The other one.
   → Tito baja agotado con una zapatilla rota en las patas, igual a la de Uno.
46. La había buscado toda la noche. En las lomas.
   EN: He'd searched all night. In the hills.
   → Inserto (el flash de la 13, ahora entero): Tito de noche, bajo la luna, tirando de un cordón enganchado en un arbusto de las lomas.
47. La soltó en mi mano. Y se durmió.
   EN: He dropped it in my hand. And fell asleep.
   → Tito aterriza en el hombro de Lola y se duerme de una.
48. Se la até a Uno.
   EN: I tied it on Uno.
   → Lola de rodillas frente al pie descalzo de Uno.
49. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: Lola tira del cordón tres veces, una por huss: nudo, nudo, moño.]
50. Y Uno corrió.
   EN: And Uno ran.
   → Uno sale disparado con las dos zapatillas: chirrido doble.
51. Pasó a todos. Al del panadero. Al de la alcaldesa.
   EN: He passed everybody. The baker's. The mayor's.
   → Uno adelanta a uno, a dos, a cinco; las zapatillas doradas quedan atrás.
52. Llegó a la cinta…
   EN: He reached the ribbon…
   → La cinta de llegada a un metro; la alcaldesa con la tijera, boquiabierta.
53. …y se frenó.
   EN: …and stopped.
   → Uno clava los frenos a centímetros; los demás pasan de largo y cortan la cinta.
54. Se dio vuelta y volvió. Hasta nosotros.
   EN: He turned around and came back. To us.
   → Uno desanda la pista contra la corriente; llega frente a Lola.
55. Se agachó. Y Tito se subió a su cabeza.
   EN: He crouched. And Tito climbed on his head.
   → Tito, despierto, salta del hombro de Lola a la cabeza de Uno.
56. Perdimos. Últimos.
   EN: We lost. Dead last.
   → Los tres cruzan la línea caminando, entre el confeti que ya cae al piso.
57. La alcaldesa no entendía.
   EN: The mayor didn't get it.
   → La alcaldesa con la tijera, mirándolos pasar.
58. Uno no quería llegar primero. Quería llegar con Tito.
   EN: Uno didn't want to finish first. He wanted to finish with Tito.
   → Primer plano: Uno y Tito, Tito acomodado en la aleta.
59. Ahora Tito duerme en la almohada.
   EN: Now Tito sleeps on the pillow.
   → Cuarto de noche: Tito en la almohada.
60. Y Uno, a los pies. Con las dos zapatillas.
   EN: And Uno at our feet. Both sneakers on.
   → Plano general de la cama: Lola en el medio, Uno a los pies con las zapatillas. [A CÁMARA, Lola desde la almohada]
61. Bueno. Casi siempre Tito termina arriba de Uno.
   EN: Well. Tito usually ends up on top of Uno.
   → Tito se pasa en puntas de pata y se acurruca sobre la cabeza de Uno.
62. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres golpes a la vez: Lola salta en la cama, Tito aletea y Uno pisa con las dos zapatillas (un chirrido por huss).] Silencio de 0,22 s antes.

**Cumplimiento de reglas:**
- Gancho igual al ultracorto; los Tralaleros se ven en el cuadro 1; frase 2 = qué hace Lola (Tito); primer huss en la 3.
- Retención 1: frase 13 "Y ese domingo, casi pierdo a Tito para siempre." con flash (~21 s). Ninguna frase invita a irse.
- Retención 2: mascotas del pueblo (6-9), la 3.ª (cartero) cambia de forma y remata corta ("Llegan un poco mojadas."); echar a Uno (16-18) escala y la 3.ª es la más corta; entrenamientos (24-26) con la 3.ª cortada ("mejor no cuento"); búsqueda de Tito (32-33) se achica a "Nada.".
- Retención 3: [COMPARTIBLE 20-21].
- Retención 4: no hay meta.
- §10: el desenlace (vuelve Tito, Uno se frena antes de la cinta, "quería llegar con Tito") está en 44-58; 59-62 es la coda de la cama + trío.

**Escenarios/personajes/utilería:** reutiliza calle, plaza (fuente, banderines), panaderia (vidriera), bingo, casaLola (puerta, cuarto, cama, ventana, techo), `afueras`/lomas de noche, `paloma({tito:true})`, `lluvia`. **Nuevo:** `tralalero({zapatillas, correa})` (tiburón celeste en dos patas, bloques v4, zapatillas de colores; variantes: doradas para la alcaldesa, con canasta para el panadero, con sobres en la boca para el cartero; 6-8 en total), **Uno** (Tralalero más flaco y gris-celeste, una zapatilla rota escrita "UNO", un pie descalzo; al final con las dos), cartel de la Gran Carrera, cinta de llegada y tijera gigante, silbato, línea de tiza, confeti, arbusto con cordón enganchado. Sfx: chirrido de zapatillas (simple y doble).

---

## 10. `itt_duelo` — huss contra tung (featuring Tung Tung Tung Sahur)

- **Título ES:** Tung Tung Tung Sahur se mudó al pueblo y nadie dice huss  (56)
- **Título EN:** Tung Tung Tung Sahur moved in and now nobody says huss  (54)
- **Descripción ES:** Llegó con un bate y una valija, y en una semana todo el pueblo hacía tung. Duelo en la plaza: el que pierde se va.
- **Descripción EN:** He showed up with a bat and a suitcase, and within a week the whole town went tung. A duel in the square: the loser leaves.
- **Premisa:** Sahur (tamaño vecino) se muda al pueblo y en una semana todos cambian el huss por "tung": el panadero amasa a batazos, la alcaldesa abre las sesiones con un tronco, hasta Tito picotea de a tres. Al panadero el huss le parece "medio viejo". La alcaldesa organiza un duelo de sonidos: el que pierde se va del pueblo. Tres rondas que escalan, empate. La noche antes del desempate, Lola encuentra a Sahur practicando con el bate envuelto en una media: de donde viene, su tung "molestaba" y se fue antes de que lo echaran. A ella también le dijeron ruido. En la ronda final a Sahur se le parte el bate en el segundo golpe; si no termina, se va. Lola, que ganaba con solo hacer su trío, pone ella el tercer golpe: "¡jus!". Sahur contesta "tung", ella "huss", y la plaza termina bailando el ritmo de los dos. Nadie sabe quién ganó; nadie se va.
- **Pregunta del gancho:** ¿quién gana, el huss o el tung? Queda abierta a propósito (61-63: "Empate no. Gané yo." / "Tung."): equipo huss vs equipo tung en los comentarios, sin pedirlo.
- **Diferencia con los otros largos y con `itt_sahur`:** es el único con **rival** y competencia; el único donde el huss está en peligro de desaparecer del pueblo (no de gastarse como en `itt_contados`/`itt_ultimo`). Sahur acá es tamaño vecino, recién llegado, y al principio el "malo"; en `itt_sahur` es gigante, el pueblo vive en él y es amigo secreto desde siempre. Cierre: ritmo compartido (no coro del pueblo como `itt_ultimo`).

1. Tung Tung Tung Sahur se mudó al pueblo… y ahora nadie dice huss.
   EN: Tung Tung Tung Sahur moved into town… and now nobody says huss.
   → Plaza a color, cuadro 1: Sahur (tronco alto, el doble que Lola, ojos grandes, bate) contento en el centro; alrededor, los vecinos golpean palos de escoba contra el piso: tung tung tung (sfx de madera, sin voz). Detrás, el camión de mudanza abierto.
2. Bueno. Yo sí.
   EN: Well. I do.
   → Lola entra al centro de la plaza con la soga.
3. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga.] Nadie se da vuelta; un vecino sigue con su "tung".
4. Llegó el lunes. Con bate y valija.
   EN: He came Monday. Bat and suitcase.
   → Recuerdo del lunes: Sahur baja del camión, valija en una mano, bate en la otra; saluda tímido.
5. Y en una semana, todos hacían tung.
   EN: Within a week, everyone went tung.
   → Montaje rápido de calles: vecinos golpeando cosas de a tres.
6. El panadero amasa a batazos.
   EN: The baker kneads with a bat.
   → Panadería: el panadero aplasta la masa con un bate, tres golpes; harina por el aire.
7. El cartero cambió el timbre por un tronquito.
   EN: The mailman swapped his bell for a log.
   → Manubrio con un tronquito atado; el cartero lo golpea al pasar: tung.
8. La alcaldesa abre las sesiones a tronco.
   EN: The mayor opens meetings with a log.
   → Despacho: en vez de martillo, un tronco contra el escritorio: tung tung tung; aplausos.
9. Hasta Tito picotea de a tres.
   EN: Even Tito pecks in threes.
   → Tito picoteando la ventana: toc, toc, toc. Lola lo mira traicionada.
10. Y yo, sola con mi huss.
   EN: And me, alone with my huss.
   → Lola sentada en el borde de la fuente, la soga en el regazo.
11. Como tu mejor amiga con su amiga nueva. Ya habla como ella.
   EN: Like your best friend with her new friend. Already talking like her.
   → Dos vecinas del bingo diciendo "tung" a la vez, muertas de risa; Lola al costado con la mano a medio levantar. **[COMPARTIBLE 10-11]** la amiga que se hace amiga nueva y se le pega el modo de hablar: para mandárselo a esa amiga.
12. "El huss es medio viejo", me dijo el panadero.
   EN: "Huss is kind of old," the baker told me.
   → El panadero, bate al hombro, se encoge de hombros.
13. Medio viejo. El huss.
   EN: Kind of old. Huss.
   → Lola, ofendidísima. [A CÁMARA]
14. Así que la alcaldesa organizó un duelo.
   EN: So the mayor set up a duel.
   → La alcaldesa clava un cartel en la plaza: "DUELO — SÁBADO" (EN: "DUEL — SATURDAY").
15. El sábado. En la plaza. Sonido contra sonido.
   EN: Saturday. In the square. Sound against sound.
   → Plano del cartel: un huss dibujado contra un bate dibujado.
16. Y el que pierde… se va del pueblo.
   EN: And whoever loses… leaves town.
   → La alcaldesa: tung con el tronco. Plano de la valija de Sahur y la mochila de Lola, una al lado de la otra.
17. Sahur me miró. Yo lo miré.
   EN: Sahur looked at me. I looked at him.
   → Cara a cara a diez metros; viento; una hoja cruza.
18. Habla poco. Dijo una cosa.
   EN: He doesn't say much. Just one thing.
   → Sahur se acerca dos pasos.
19. "Suerte."
   EN: "Good luck."
   → (voz de Sahur) Sahur le da la mano, educadísimo.
20. Muy amable. Lo odié.
   EN: Very polite. I hated it.
   → Lola le da la mano con los ojos entrecerrados. [A CÁMARA]
21. Llegó el sábado. Media plaza de cada lado.
   EN: Saturday came. Half the square on each side.
   → Banderines celestes "HUSS" de un lado y marrones "TUNG" del otro; la alcaldesa en el medio, en una tarima.
22. Primera ronda.
   EN: Round one.
   → Lola se pone en posición.
23. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres saltos de soga; con cada huss flamean los banderines celestes.]
24. "Tung… tung… tung…"
   EN: "Tung… tung… tung…"
   → (voz de Sahur) [TUNG: tres golpes del bate contra el piso; con cada golpe saltan las palomas de la fuente.]
25. Empate. Segunda ronda. Más fuerte.
   EN: Tie. Round two. Louder.
   → La alcaldesa levanta dos dedos.
26. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO: tres pisotones de Lola sobre la tarima; con cada huss vibran los vidrios de las ventanas; temblor de cámara chico.]
27. "TUNG… TUNG… TUNG…"
   EN: "TUNG… TUNG… TUNG…"
   → (voz de Sahur) [TUNG: tres golpes con las dos manos en el bate; con cada uno salta el pan de la vidriera de la panadería; temblor de cámara grande.]
28. Se rajó una ventana. Empate.
   EN: A window cracked. Tie.
   → Ventana rajada; la alcaldesa con los pelos parados.
29. La tercera no se escuchó: se cayó la campana del bingo.
   EN: Round three, nobody heard: the bingo bell fell.
   → Plano cortísimo: la campana del bingo cae con estruendo sobre los dos sonidos; todos tapándose los oídos.
30. "Desempate mañana", dijo la alcaldesa.
   EN: "Tiebreak tomorrow," said the mayor.
   → La alcaldesa, sorda, gritando.
31. Esa noche salí a practicar.
   EN: That night I went out to practice.
   → Calle de noche, Lola con la soga, faroles.
32. Y detrás de la panadería, alguien ya practicaba.
   EN: Behind the bakery, someone was already at it.
   → Lola asoma la cabeza por la esquina.
33. Sahur. Solo.
   EN: Sahur. Alone.
   → Sahur bajo un farol, de espaldas.
34. Con el bate envuelto en una media.
   EN: With his bat wrapped in a sock.
   → Detalle: el bate metido en una media a rayas.
35. Para no despertar a nadie.
   EN: So he wouldn't wake anyone up.
   → Sahur mira las ventanas oscuras antes de golpear.
36. "tung… tung… tung…"
   EN: "tung… tung… tung…"
   → (voz de Sahur, susurrada) [TUNG: tres golpes apagados contra el piso; las palomas ni se despiertan.]
37. Le pregunté por qué tan bajito.
   EN: I asked him why so quiet.
   → Lola sale de la esquina; Sahur se da vuelta, sorprendido.
38. "De donde vengo, molestaba."
   EN: "Where I come from, it bothered people."
   → (voz de Sahur) Sahur mira el bate envuelto.
39. "Me fui antes de que me echaran."
   EN: "I left before they kicked me out."
   → (voz de Sahur) Plano de la valija, ya hecha, al lado del farol.
40. Al huss también le dijeron ruido. Mucho tiempo.
   EN: People called huss noise too. For a long time.
   → Recuerdo: Lola más chica saltando en la plaza; los vecinos tapándose los oídos y cerrando ventanas.
41. Nos sentamos en el cordón. Sin decir nada.
   EN: We sat on the curb. Saying nothing.
   → Los dos sentados, la soga y el bate en el piso, la luna.
42. Al otro día, la plaza explotaba.
   EN: The next day, the square was packed.
   → Plaza llena, banderines, gritos de los dos lados.
43. Última ronda. El que pierde se va.
   EN: Final round. Loser leaves.
   → La valija de Sahur y la mochila de Lola en la tarima.
44. Empezaba él.
   EN: He went first.
   → Sahur levanta el bate (ya sin media).
45. "TUNG… TUNG…"
   EN: "TUNG… TUNG…"
   → (voz de Sahur: solo los dos primeros tercios de `tung_sahur.wav`, cortado seco) [TUNG: dos golpes enormes; en el segundo, CRAC.]
46. Crac. El bate se partió al medio.
   EN: Crack. The bat snapped in half.
   → Sahur con medio bate en cada mano; la punta rueda por la plaza.
47. Le faltaba uno. Y no tenía con qué.
   EN: One hit short. Nothing to hit with.
   → Silencio total; Sahur mira las dos mitades.
48. Si no terminaba, perdía. Y se iba.
   EN: If he didn't finish, he'd lose. And leave.
   → La alcaldesa mira el reloj; zoom lento a la valija de Sahur.
49. Me bastaba mi trío para ganar.
   EN: My three was all I needed to win.
   → Lola con la soga lista; el equipo huss festeja bajito.
50. Tomé aire.
   EN: I took a breath.
   → Primer plano de Lola; mira la valija de Sahur.
51. ¡Jus!
   EN: Huss!
   → Huss SUELTO: solo la primera sílaba de `huss_aoede.wav`, clavada en el tiempo exacto donde iba el tercer tung. UN pisotón de Lola en el ataque. Ver Notas F3.
52. Su tercer golpe lo puse yo.
   EN: I gave him his third hit.
   → Lola, el pie todavía en el piso, mirando a Sahur.
53. La plaza no sabía qué hacer.
   EN: The square didn't know what to do.
   → Los dos equipos se miran; banderines a media asta.
54. Sahur me miró. Y golpeó con medio bate.
   EN: Sahur looked at me. And hit with half a bat.
   → Sahur levanta una mitad.
55. "Tung."
   EN: "Tung."
   → (voz de Sahur: solo el primer golpe de `tung_sahur.wav`) [TUNG: un golpe.]
56. Yo: huss. Él: tung. Cada vez más rápido.
   EN: Me: huss. Him: tung. Faster and faster.
   → Alternancia acelerando (sílabas sueltas de los dos archivos sobre el ritmo de la música, cada una con su golpe: pisotón de Lola / medio bate de Sahur). Ver Notas F3.
57. Y la plaza empezó a bailar. Los dos equipos.
   EN: And the square started dancing. Both teams.
   → Banderines celestes y marrones mezclados; el panadero baila con la alcaldesa; Tito aletea a tiempo.
58. "¿Y quién ganó?", preguntó la alcaldesa.
   EN: "So who won?" the mayor asked.
   → La alcaldesa con el banderín, perdida.
59. Nadie supo contestar. Y nadie se fue.
   EN: Nobody could say. And nobody left.
   → Sahur deshace la valija en una casa de la plaza; Lola cuelga la mochila en su perchero.
60. Ahora el panadero amasa a batazos… y dice huss.
   EN: Now the baker kneads with a bat… and says huss.
   → Panadería: tres batazos a la masa; en cada uno el panadero mueve la boca diciendo huss (sin sonido propio: se oye la música).
61. Empate no. Gané yo.
   EN: Not a tie. I won.
   → Lola, brazos cruzados, primer plano. [A CÁMARA]
62. "Tung."
   EN: "Tung."
   → (voz de Sahur, detrás de ella, un solo golpe de bate nuevo) Lola revolea los ojos sin darse vuelta.
63. ¡Jus jus jus!
   EN: Huss huss huss!
   → [TRÍO compartido: el huss fijo de Lola con los golpes de madera de `tung_sahur.wav` (sin voz) alineados con `golpesHuss(t0)`: tres saltos de Lola y tres golpes del bate nuevo de Sahur en los mismos tres tiempos; la plaza salta con ellos.] Silencio de 0,22 s antes.

**Cumplimiento de reglas:**
- Gancho igual al ultracorto (no usa "En este pueblo todos… menos yo": es el gancho que ya funciona en el nicho, decisión del usuario); Sahur en la plaza en el cuadro 1; frase 2 = qué hace Lola; primer huss en la 3. No es meta.
- Retención 1: frase 16 "Y el que pierde… se va del pueblo." (~26 s), con la valija y la mochila; se re-sube en 43 y 48. Ninguna frase invita a irse.
- Retención 2: el duelo escala de forma en cada ronda (banderines → vidrios/pan → campana) y la 3.ª ronda es una sola frase sin trío (29); el tung cambia de forma 5 veces (normal / fuerte / susurrado / cortado en dos / uno solo); ejemplos del pueblo (6-9) rematan con el más corto (Tito).
- Retención 3: [COMPARTIBLE 10-11].
- Retención 4: no hay meta.
- §10: el desenlace (el bate se parte, Lola pone el tercer golpe, ritmo juntos, nadie se va) está en 45-59; 60-63 es la coda + el empate discutido + trío compartido.
- Sin ganador claro: la alcaldesa no decide (58-59), Lola dice "Gané yo" y Sahur contesta "Tung." (equipo huss / equipo tung).

**Escenarios/personajes/utilería:** reutiliza plaza (fuente, palomas, tarima/atril), panaderia (vidriera), despacho, calle de noche con faroles, bingo (campana: si no existe, sumarla al techo del bingo), bici del cartero, `paloma({tito:true})`. **Nuevo:** `sahur({escala: ~2× Lola})` (el mismo helper de `itt_sahur` a tamaño vecino), camión de mudanza (bloques simples), valija, bate envuelto en media a rayas, bate partido en dos + bate nuevo, palos de escoba y tronquitos para los vecinos, banderines celestes "HUSS" y marrones "TUNG", cartel "DUELO — SÁBADO" (EN "DUEL — SATURDAY"), ventana rajada, campana que cae. Sfx: madera (golpes de los vecinos, sin voz), crac del bate.

---

## Notas (LARGOS CON FEATURING)

F1. **Cuáles reemplazan.** El usuario dijo "reemplazan a 3 de los 7" sin decir cuáles. Propongo sacar `itt_musica`, `itt_doble` e `itt_deseos` (quedan `itt_contados`, `itt_cartas`, `itt_tito` e `itt_ultimo`, que son los que se dieron como referencia para diferenciar). Motivo extra: `itt_doble` necesita el `pim_mora.wav` que todavía no existe y el `puente`, y `itt_musica` 4 jingles propios: son los tres más caros de producir. Orden sugerido de la semana 2 (alternando featuring con propios y separando los dos de Sahur): contados · **sahur** · cartas · **tralalero** · tito · **duelo** · último. Si el usuario elige otros, las fichas no dependen del orden (salvo F7). Las fichas de los 7 originales NO se tocaron.
F2. **Numeración de partes:** dejé los encabezados como 8, 9 y 10 de esta sección sin asignarles número de parte de la fila (las partes 8-14 ya están asignadas a los 7 originales); el orden final lo define quien arme `publicacion.json`.
F3. **El tung es un archivo fijo nuevo**, como el huss: hay que hacer `tung_sahur.wav` (tres golpes de madera grave + voz `Charon` diciendo "tung", ~0,6-0,8 s) y medir sus tres ataques una vez (`golpesTung(t0)`). Variantes que piden los guiones, todas sacadas del MISMO archivo para no romper la sincronía: fuerte (27, +3 dB y temblor de cámara; el archivo no cambia), susurrado (36, −10 dB y paso-bajo), cortado en dos (45, cortar seco antes del 3.er ataque), uno solo (55, 62, `itt_duelo`; solo el primer ataque). El huss suelto de Lola en `itt_duelo` 51 es la primera sílaba de `huss_aoede.wav` (la misma receta que el huss de Tito). La alternancia de 56 se arma con sílabas sueltas de los dos archivos; si queda caótica, alternativa: 56 sin sílabas, solo la narración sobre un plano de los dos golpeando a tiempo y la plaza empezando a moverse.
F4. **Tríos compartidos** (`itt_sahur` 62, `itt_duelo` 63): el audio es el huss fijo de Lola + SOLO los golpes de madera de Sahur (sin su voz) puestos en `golpesHuss(t0)`, para que no se pisen dos voces. Si los golpes de madera se comen el huss, bajarlos −6 dB.
F5. **`itt_tralalero` se aparta del ultracorto aprobado** más que los otros dos: el ultracorto era "Tito gana la carrera volando → ahora todos quieren una paloma", que es casi el final de `itt_sombra` (mascotas gigantes; Tito lo resuelve volando; todos quieren una paloma). Para el largo armé otra historia (Uno, el Tralalero de una zapatilla; los celos de Tito; pierden a propósito). Mantiene el gancho, la frase 2, el trío con aleteos, "se rieron de él", la carrera y el vuelo de Tito. Si el usuario prefiere el final del ultracorto, se puede cambiar 50-58 por "Tito llega primero volando y la alcaldesa no sabe a quién darle la tijera", pero se pisaría con `itt_sombra`.
F6. **Nombre "Uno"**: en EN queda "Uno" (es nombre propio, escrito en la zapatilla; en EN suena a nombre y al juego de cartas). La frase 19 EN dice "Because of the sneaker" y se entiende por la imagen (una sola zapatilla con "UNO"). Alternativa si no convence: "Solo" en ES y EN.
F7. **Dos episodios con Sahur en la misma semana** con escalas distintas (gigante en `itt_sahur`, tamaño vecino en `itt_duelo`): son universos sueltos, como el resto de los episodios; no se explica. Si molesta, separarlos lo más posible en la semana (orden de F1) o pasar `itt_duelo` a la semana 3.
F8. **Voces de Sahur:** en `itt_sahur` (reescrito) Sahur NO habla: solo tung y el cartel "GRACIAS". En `itt_duelo`: 19, 38, 39 (3 frases cortas), voz `Charon`, dirección grave, lenta y tímida (no amenazante). Todas las otras comillas las dice Lola citando, como siempre (incluidos el panadero y la alcaldesa).
F9. **Duración:** ver tabla de la sección. Si alguno pasa de 110 s al narrar, sacar primero frases de ejemplos (`itt_sahur` 9 u 11; `itt_tralalero` 7-9 o 17; `itt_duelo` 7-8), nunca del final, y la misma frase en los dos idiomas.
F10. **Derechos:** los personajes brainrot son memes de internet sin dueño claro; los hacemos nosotros en bloques v4 y no usamos ningún audio ni imagen original (regla del usuario). El nombre va en el título porque es el gancho del nicho. Si alguna plataforma marca algo, lo primero a cambiar es el título (sacar el nombre y dejar "el tronco del bate").
F11. **Español neutro** (tú, "Corre", "a lo mejor") como en los demás largos.
