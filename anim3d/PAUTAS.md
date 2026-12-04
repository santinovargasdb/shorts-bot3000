# Pautas para producir un episodio animado (estilo aprobado el 26-nov-2026)

El episodio modelo es **la Torre Eiffel**: `anim3d/eiffel.js` + `anim3d/episodes/eiffel/guion.json`. El usuario lo
aprobó ("perfecto, este me gustó bastante") después de varias rondas de correcciones. Todo lo de abajo sale de esas
correcciones: no son sugerencias, son lo que el usuario pidió. Leé `eiffel.js` entero antes de escribir tu escena.

Referencia visual: el canal **@WeirdLittleFactsydk** (shorts en español de 5-10 M de vistas). Personajes de
caricatura con contorno grueso, fondos con textura, sombras largas, cámara siempre en movimiento.

## Qué NO hacer (cada punto fue una queja concreta del usuario)

- **Nada de cortinillas ni transiciones que tapen la pantalla** ("molestan y son al pedo"). Cambio de lugar = corte directo.
- **Nada de cortes secos dentro del mismo lugar**: ahí se usa el zoom de un tirón (toma sin `cut`) o el viaje (`glide`).
- **Ojos de rayita como ojo normal** ("todos parecen chinos"). La librería ya lo resuelve: el gesto `neutral` usa ojo
  redondo con pupila. Usá `sly`/`angry` (entrecerrado) solo cuando el personaje desconfía, trama o se enoja.
- **Partículas u objetos gigantes que tapan media pantalla** (pasó en barcos y en el pez payaso, 30-nov): una malla
  hecha con geometría de tamaño 1 y achicada con `scale.set(...)`, que después se anima con `scale.setScalar(k)`, pierde
  el achique y se dibuja de un metro. Creá la geometría del tamaño real (ej. `SphereGeometry(0.04)`) o multiplicá por el
  tamaño base al animar. Revisá burbujas, gotas, chispas, polvo y flechas en los cuadros.
- **Bocas o caras "cortadas" o manchas negras**: no escales ni muevas a mano las piezas de la cara; todo sale de `mood`.
- **Elementos que se pisan** (personaje delante de un objeto que le tapa media cara, un objeto atravesando a otro,
  dos personajes encimados, un cartel tapando una cara). Separá a los personajes al menos 0,6 m y revisalo en los cuadros.
- **Escenas pobres** ("la torre quedó poco detallada"): el objeto clave de la historia tiene que tener detalle
  (como la torre con enrejado, plataformas y bandera). Nada de fondos de un color liso.
- **Cosas quietas**: ningún plano sin movimiento. Personajes duros = mal.
- **Música de Kevin MacLeod**: prohibida en cualquier video.
- **Sonidos fabricados por código** (senos, ruido): prohibidos; armar.py usa grabaciones.
- **Narración en segunda persona** ("vos hacés..."): NO. Tercera persona, con dinamismo.

## Guion (`anim3d/episodes/<ep>/guion.json`)

```json
{
  "canal": "historia" | "misterios" | "faceless",
  "orden": 1,
  "titulo": "título interno corto",
  "resumen": "una línea, en minúsculas, con números en palabras",
  "pregunta": "¿pregunta del cierre?",
  "fuente": "URL1 ; URL2 (leídas el 27-nov-2026)",
  "rate": "+14%",
  "caption": { "margin_v": 250 },
  "musica": "music/explicativo/numbers_temporex_instrumental.mp3",
  "publicar": { "titulo": "Gancho con UNA palabra en MAYÚSCULAS… y remate", "resumen": "2 frases para la descripción, con cifras en dígitos" },
  "lote": "lote-2",
  "notas": ["dato dudoso o simplificado, en una línea", "defecto visual que sabés que quedó, con el segundo"],
  "frases": ["...", "..."]
}
```

- **`lote`** decide la carpeta de `revision/` y **`notas`** (2-4 renglones cortos) aparecen en la página de revisión
  que mira el usuario: poné ahí lo que tiene que saber (datos discutidos, licencias visuales, defectos que quedaron).
- **Datos reales y verificados.** Cada dato del guion sale de una fuente que LEÍSTE en esta sesión (WebSearch +
  WebFetch; Wikipedia en español o inglés vale, mejor si además hay otra fuente seria). No inventes detalles
  (nombres, cifras, fechas, diálogos). Si algo es leyenda o está discutido, decilo así ("según la leyenda", "nunca se
  supo"). Si no pudiste confirmar un dato, sacalo. NO uses el navegador Playwright (lo comparten varios agentes).
- **Estructura**: primera frase = gancho fuerte que resume lo increíble (ej. "En 1925, un estafador vendió la Torre
  Eiffel. Y no era suya."). Después pasos cortos encadenados con "pero… así que…", cada frase una acción que se
  pueda dibujar. Cierre con remate y la `pregunta`.
- **Los primeros 10 segundos (MEDIDO, 2-dic-2026)**: la curva de retención de YouTube del primer animado
  ("ventanas") muestra que el gancho funciona (la gente lo vuelve a ver) pero se pierde casi un tercio entre el seg 4 y
  el 13, justo cuando el guion frena a dar contexto ("El Comet es el primer avión…", "la cabina se presuriza…"). Reglas:
  - La frase 2 SUBE la apuesta, no explica: agrega algo más raro, más grave o una pregunta abierta ("Y nadie sabía por
    qué." / "Pero eso no es lo más raro." / "Y el culpable estaba en un detalle que nadie miraba."). Explicar viene
    después del segundo 10.
  - Antes del segundo 10: NADA de listas de nombres propios, fechas de contexto, cargos ni química/técnica. Un nombre
    solo si es EL protagonista y va con una acción.
  - El primer cuadro (0 s) ya muestra la imagen más fuerte del episodio, en movimiento, con el cartel grande: el avión
    partiéndose, el faro apagado, la ola. Nada de plano tranquilo de presentación.
  - Al menos 4 cambios de imagen en los primeros 10 s.
  - Re-gancho a mitad del video: en el 40-50% una frase que reabra la intriga ("Pero ahí aparece lo más raro.").
- **Lo que hacen los referentes de millones de vistas (comparado el 2-dic-2026: WeirdLittleFacts "82 agujeros",
  11,6 M, y HastaQueFunciona "búnker", 36,8 M, contra nuestro "ventanas")**:
  - **La explicación va AL FINAL.** "Hizo 82 agujeros en una tabla mientras un ejército se acercaba": para qué servían
    recién se revela en el segundo 63. Todo el medio son acciones cada vez más raras ("Pero la cosa se puso todavía más
    rara…"). Nosotros damos la respuesta o la explicación técnica al principio y ya no queda motivo para quedarse.
    La frase 1 plantea el MISTERIO (algo raro que alguien hace o que pasa) y el porqué se paga al final.
  - **Cadena "pero… así que…"**: cada 3-5 s un problema nuevo y una respuesta nueva (búnker: llueve → hormigón → sin aire
    → tubo → entra agua → cuello de cisne…). Cada "pero" reabre la intriga.
  - **En la voz NO van fechas ni nombres propios** (los dos referentes no dicen ninguno en todo el video: "él", "su
    comandante", "un soldado"). La fecha y el lugar van en el cartel grande; en la voz, solo si son el gancho mismo.
  - **Una reacción con diálogo o humor** al menos una vez: el comandante que se burla ("¿Vamos a luchar o a rallar
    queso?"), el manotazo al que toca lo que no debe. Personajes que reaccionan, no solo un narrador que informa.
  - **El cuadro 0 es acción con peligro**, no gente sonriendo: el referente arranca con el protagonista taladrando
    mientras le caen flechas al lado y el ejército avanza.
  - **El final conecta con el principio** (loop): la última imagen o frase remata la de arranque, así el que vuelve a
    empezar lo entiende como continuación.
  - Lo que ya hacemos bien y hay que mantener: cambio de plano cada ~2 s (el referente va cada 3,1 s), carteles,
    subtítulos palabra por palabra, efectos de sonido y título con UNA palabra en MAYÚSCULAS y "…".
- **Tercera persona**, frases cortas, verbos en presente, tono de contar algo increíble a un amigo.
- **Números en palabras** en `frases` (la voz los lee mejor): "mil novecientos once", "veintisiete horas". En carteles
  y en `publicar` van en dígitos.
- **Largo**: historia y misterios 45-58 s (unas 150-180 palabras). En 60 Segundos (`faceless`) 30-42 s (unas 95-130
  palabras), UN solo dato curioso explicado paso a paso, al estilo ZackDFilms.
- **Sube y baja de la voz (`tonos`, desde el 2-dic-2026)**: vidIQ marcó que la voz suena igual en "se partieron en el
  aire" que en todo lo demás. El guion lleva `"tonos": [...]`, alineado con `frases` (lo que falta es "normal"):
  `tension` (se acelera: el gancho, los "pero…", la amenaza), `intriga` (más lenta y grave: "Nadie entendía qué
  pasaba"), `impacto` (silencio de ~0,45 s antes y más fuerza: LA revelación, una o dos por episodio), `remate` (cierre
  pausado) y `normal`. Que no haya dos frases seguidas con el mismo tono especial. El silencio del `impacto` está DENTRO
  de la frase (su `start` lo incluye): poné ahí el `riser_to` que termina justo cuando arranca la voz.
- **Serie en 2ª persona (SOLO faceless, prueba aprobada el 2-dic-2026)**: la regla de tercera persona tiene UNA
  excepción. Episodios marcados `"serie": "si-te-pasa"` cuentan un problema real en segunda persona, en cadena de
  "pero… así que…" ("Si te quedás encerrado en un ascensor… Pero… Así que…"), con datos verificados, a 60-70 s. Es un
  formato propio: no copies títulos, series ni situaciones de otros canales (nada de "Cómo un X se convierte en Y" ni de
  "Entran ladrones en casa y te escondes…").
- Comprobá el largo con `python -m anim3d.narrar <ep>` (dice segundos y palabras/s; apuntá a 3,1-3,5 palabras/s).

## Escena (`anim3d/<ep>.html` + `anim3d/<ep>.js`)

- HTML: copiá `anim3d/plantilla.html` como `<ep>.html` y cambiá `/EPISODIO.js` por `/<ep>.js`. Para misterios podés
  oscurecer la viñeta (`#post`).
- JS: usá `lib/scene.js` (leé su comentario de arriba). Esqueleto:

```js
import * as THREE from 'three';
import { setup, PI, V, lerp, prog, lin, win, back, settle, hop, popIn, go, moodAt, alive, talk, blinkAt, breathe, makeToon, flat, outlined } from '/lib/scene.js';
import { block } from '/lib/toon.js';
import { tex, surface, picture, facade, painting, windowPic, tree, lamp, hills } from '/lib/decor.js';
const k = await setup('<ep>');                       // misterios: setup('<ep>', { sky: [[0,'#1b2140'],[1,'#4a3a6a']], light: { ambient: 1.3, sun: 1.6 } })
const { scene, c, at, END, sfx, tag, BIG } = k;
// decorados lado a lado en x (0, 40, 80, 120...), personajes, objetos
k.shots([...]);
k.run(t => { /* posar todo en el instante t */ });
```

- **Piezas disponibles**
  - `makeToon({ shirt, skin, hair, hat: { type: 'fedora'|'boater'|'bowler'|'top'|'kepi', color, band }, mustache, detail: ['collar','tie','buttons','apron','stripes','badge','belt'], trim })`
    → `.root` (agregar a la escena), `.head`, `.hand(0|1, vec)`, `.headTop(vec)`, `.pose({...})`.
    Pose: `x, y, z, face (giro), walk, phase, stride, squash, lean, crouch, bob, handL/handR (Vector3 del mundo), wL/wR (0..1), look (Vector3), tilt, mood, mood2, mix, blink`.
    Gestos: `neutral, happy, surprised, angry, worried, effort, sly`. Usá `moodAt(t, [[t0,'neutral'],[t1,'surprised']])`.
  - `lib/decor.js`: `tex.bricks|tiles|planks|stripes|grass|cobble(opciones, repX, repY)` + `surface(...)` (recibe
    sombra), `facade`, `painting`, `windowPic`, `picture` (dibujo libre en canvas), `tree`, `lamp`, `hills`.
  - `lib/scene.js` (en `k`): `plane, stroke, poly, sign, glyph + glyphAt, wheel, cloud, tree, birds, walker, puffs, tag, sfx, shots, run, follow`.
  - `block(parent, color, x0,x1, y0,y1, z0,z1)` de `lib/toon.js`: caja con contorno (muebles, edificios, cajas).
  - Animales u objetos que no existan: armalos con esferas/cápsulas/cilindros `flat(color)` + `outlined(...)`, con
    cara simple (dos ojos blancos con pupila), igual de cuidados que los personajes.
- **Cámara (`k.shots`)**: una toma nueva cada 1,5-3 s. Dentro de un lugar: tomas sin `cut` (zoom de un tirón,
  acercando a la acción) y `glide` para seguir a alguien. `cut: true` SOLO al cambiar de decorado. Planos cerrados de
  cara en los momentos de reacción. Los personajes que hablan miran a cámara o a 3/4 (los `look` llevan z ≈ 2,6 hacia
  la cámara); nunca de perfil puro mientras pasa algo importante.
- **Movimiento constante** (lo que más acercó al estilo de referencia):
  - gente de fondo con `k.walker(...)` en los lugares con gente; `k.cloud`, `k.tree`, `k.birds` en exteriores;
  - partículas en los momentos clave: monedas que llueven, destellos (`glyph('✦')`), signos `? ! ✓` sobre cabezas,
    gotas de sudor, líneas de velocidad, polvo (`k.puffs`) al arrancar o caer algo;
  - TODOS los personajes posados con `alive(pose, t, k)`; el que "habla" gesticula con `talk(...)`; reacciones con
    `hop`, `settle` (aplastar y rebotar), cambios de gesto con `moodAt`;
  - los objetos aparecen con `popIn`/`back` (rebote), nunca de golpe.
- **Carteles (`k.tag`)**: grandes y amarillos (`big: true, off: BIG`) para la fecha/lugar del gancho, cifras y remates;
  chicos con flecha (`at: () => vector`) para nombrar personajes y objetos. Uno nuevo cada pocos segundos, sin tapar caras.
- **Subtítulos**: los pone armar.py abajo (`margin_v: 250`). No pongas nada importante en la franja inferior (y > 1600 px).
- **Sonido (`k.sfx(t, nombre, vol)`)**: ya salen solos el soplido de cada toma y el pop de cada cartel. Agregá pocos
  tipos: `riser_to` (sube y TERMINA en el instante) + `boom` en cada revelación; `thud` cuando algo cae o golpea; `tap`
  para clics; literales (`drill, splash, hiss, puff, roll, clang`) solo en 1-3 momentos clave. Nada de pasos repetidos.
  Disponibles: whoosh, pop, tap, clang, boom, riser, riser_to, thud, drill, splash, hiss, puff, roll, step.
- La música y el volumen los pone armar.py (Numbers instrumental, 15 dB bajo la voz, -15 LUFS). No los toques.

## Comandos (PowerShell, desde la raíz `C:\Users\accsoc\Desktop\yt short`; antes `$env:PYTHONIOENCODING='utf-8'`)

1. `python -m anim3d.narrar <ep>` → voz, tiempos y subtítulos en `anim3d/out/<ep>/` (se puede repetir si cambiás frases).
2. `python -m anim3d.render <ep> stills 1 3.5 6 ...` → cuadros sueltos en `anim3d/out/<ep>/hoja.jpg` (máx. 12 tiempos
   por hoja; usá `--cols 6`). Espera su turno si otro episodio está sacando cuadros. MIRÁ la hoja con Read y corregí.
   Si la página tira error, sale en la salida del comando.
3. `python -m anim3d.render <ep> full` → encola el render completo (tarda ~6 s por segundo de video + la espera de
   la cola, que va por orden de llegada) y vuelve enseguida. Después `python -m anim3d.render <ep> wait` (bloquea
   hasta ~9 min; si dice que no terminó, correlo de nuevo). Corré `wait` en primer plano, NO en segundo plano: con
   muchos episodios a la vez el sistema mata por memoria las esperas en segundo plano. Al terminar deja el video en
   `revision/<lote>/<canal>/`, la medición de ritmo y
   `anim3d/out/<ep>/hoja_final.jpg` (12 cuadros del video final, con subtítulos): miralo.

## Control de calidad antes de dar el episodio por terminado

- Al menos TRES rondas de cuadros (12+ tiempos repartidos por todo el episodio) revisadas y corregidas antes del render:
  el render completo es lo caro (unos 8 minutos y de a uno para todos los episodios), los cuadros sueltos son baratos.
- Medición del render final: igual o mejor que el Eiffel aprobado (movimiento 9,3, quieto 0 %, cambio cada 3,3 s,
  8 cortes en 53 s; medido el 27-nov) y apuntando a la referencia (movimiento 18, cambio cada 1,9 s, 2 cortes): `movimiento` ≥ 9,
  `quieto_pct` < 1, `cambio_cada_s` ≤ 2,5, `cortes_fuertes` ≤ 8 por minuto. UN SOLO render completo por episodio: renderizá de nuevo
  SOLO si `movimiento` < 8, `quieto_pct` ≥ 1, o en `hoja_final.jpg` hay un error grave (cara tapada, algo roto, texto
  ilegible). Si no llega a los números pero se ve bien, dejalo y anotalo en `notas`.
- En `hoja_final.jpg`: caras visibles y legibles, nada encimado, carteles legibles, el objeto clave con detalle.

## Prohibido

No publicar nada, no commitear, no tocar `daily_post.py`, `automation_state.json`, tareas programadas, `.env`,
`secrets/`, ni los archivos de `anim3d/lib/` (los usan los demás episodios a la vez: si necesitás algo, hacelo dentro
de tu `<ep>.js`). No toques episodios de otros. No uses Playwright.
