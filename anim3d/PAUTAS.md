# Pautas para producir un episodio animado (estilo aprobado el 26-nov-2026)

El episodio modelo es **la Torre Eiffel**: `anim3d/eiffel.js` + `anim3d/episodes/eiffel/guion.json`. El usuario lo
aprobó ("perfecto, este me gustó bastante") después de varias rondas de correcciones. Todo lo de abajo sale de esas
correcciones: no son sugerencias, son lo que el usuario pidió. Leé `eiffel.js` entero antes de escribir tu escena.

Referencia visual: el canal **@WeirdLittleFactsydk** (shorts en español de 5-10 M de vistas). Personajes de
caricatura con contorno grueso, fondos con textura, sombras largas, cámara siempre en movimiento.

## LOOK DEFINITIVO (15-dic-2026): fondo 3D pulido + personajes 2D de fibrón — manda sobre la sección "Escena" y sobre el episodio modelo

El usuario comparó el mismo episodio en los dos looks y eligió este ("quedó muchísimo mejor… a partir de ahora que se
generen de esta manera"). **Todo episodio nuevo de faceless, historia y misterios se escribe con `lib/look2d.js`.** No se
usa más `lib/scene.js` ni `makeToon` para episodios nuevos. Pueblo Huss / Huss Town NO cambian: tienen su propio estilo
(`lib/itt.js`). Lo que ya está en la cola se publica como está.

Lo que NO cambia: todo lo de guion, tema, gancho, largo, título, voz, música y subtítulos (secciones de abajo), y los
comandos `narrar` / `render stills` / `render full`. Cambia solo cómo se escribe la escena.

**Episodio modelo: `anim3d/l2d_harina.js`** (+ `l2d_harina.html`). Leelo entero antes de escribir el tuyo. Imagen de
referencia del look: `Downloads\Blender_prueba\intento21_calle.png` (la "21").

### ESCENARIOS DEFINITIVOS (23-dic-2026) — aprobados: "a partir de acá los episodios tienen que salir así"
Referencias aprobadas, leelas antes de armar el escenario: `escenarios_demo.js` (ciudad, living, almacén, oficina, taller,
plaza) y `escenarios_demo2.js` (cocina, aula, bar, sala de espera, andén, esquina con kiosco). Las imágenes están en
`Downloads\escenarios_demo\` y `Downloads\escenarios_demo2\`. Herramientas: `relleno()` y `OBJETOS` de `lib/look2d_kit.js`
(objetos CC0, suelo con hojas/papeles/piedras, filas, paredes, sobre mesas, techo, `cuadro()`), `kitInterior()` de
`lib/look2d_interior.js` (cuarto, baldosas, franja de pintura, ventana, puerta con cartel, sillas, mesas, banquetas,
estantes con botellas, tubos de luz, luces) y `kitCiudad()` de `lib/look2d_ciudad.js` (fachadas con relieve, autos, motos,
buzón, señales, semáforos, carteles de calle, tachos, árboles de vereda, cables). Reglas, cada una salida de una corrección:
1. **Encuadre vertical:** solo entra lo que está a menos de ~2 m del eje de cámara. Lo que llena la imagen es el piso
   cercano, el cordón y **la pared del fondo con sus esquinas**. Nada importante contra las paredes laterales ni pegado a la
   cámara de costado (no entra). En diagonal, apuntá la toma a lo que querés mostrar.
2. **Interiores poco profundos:** la pared del fondo a ~5,5 m de la cámara y cargada; luces de `kitInterior().luces()`
   (sin la luz sobre la pared del fondo, las paredes se ven marrones).
3. **Proporciones desde el personaje (~2,6 m con la cabeza):** el kit ya escala todo ×1,25. Techos de 3,7 m o más; los
   muebles clave, pensados desde él (en un sillón tiene que entrar acostado = 3 m). Los personajes van a la misma
   profundidad que los muebles con los que se comparan.
4. **Lo justo:** pocas cosas cotidianas que digan "dónde estoy" (bandera en el aula, imanes en la heladera, fútbol en la
   tele del bar, turnero en el consultorio), bien separadas. No saturar (plaza = faroles, un par de tachos, un bebedero).
5. **Nada plano:** las fachadas con relieve y vida (balcones, rejas, persianas, macetas, aires, caños); autos estacionados
   y lo cotidiano de la calle. Si una pared quedó lisa, se le pone lo que tendría en la realidad.
6. **Luz a favor:** afuera, orientá el sol para que lo que mira la cámara no quede a contraluz ni tapado por la sombra de
   los edificios.
7. **Carteles:** `texto(..., { ancho })` siempre, con el ancho del cartel (nunca sobresale). Fredoka por defecto;
   `familia: 'mano'` para pizarrones, menús y carteles pintados a mano.

### Cómo se escribe la escena
- HTML: copiá `anim3d/plantilla_l2d.html` como `<ep>.html` y cambiá `/EPISODIO.js` por `/<ep>.js`.
- JS:
```js
import * as THREE from 'three';
import { montar, rad, POSES, PIERNAS, PIEZAS, mezclar } from '/lib/look2d.js';
import { efectos, decorado, back, popIn, hop, settle, vivo, camina, habla, ARRIBA, TAPA, OIDOS, ENCOGE, ACERCA, SENALA_IZQ, SOPLA } from '/lib/look2d_kit.js';
const k = await montar('<ep>');
const { L, c, at, END, sfx, tag, BIG } = k;                       // c[i], at('palabra', desde): igual que antes
const { mundo, camera, caja, cil, liso, toon, plano, cable, texto, traer, personaje, en } = L;
// materiales -> await L.cargarPiezas() y L.cargarObjetos([...]) -> decorados -> personajes -> k.shots -> carteles -> sfx
k.run(t => { /* posar todo en el instante t */ });
```
- **Coordenadas de Blender**: x = derecha, **y = hacia el fondo**, z = arriba. La cámara mira hacia +y. Metros.
- **Un grupo por decorado**, lado a lado en x (0, 60, -60, 120…): `const g = en(new THREE.Group()); mundo.add(g);` y todo
  lo que se crea después cae ahí. En `k.run` se prende solo el decorado donde está la cámara (`g.visible = ...`):
  con todos prendidos el render tarda mucho más. Al final de los decorados, `en(null)`.
- **Materiales**: `await L.pbr(carpeta, repeticiones_por_metro, tinte)` para piso y paredes (carpetas en
  `assets/look2d/tex`: cobblestone_01, asphalt_02, brick_wall_001, factory_wall, corrugated_iron, brown_planks_05,
  beige_wall_001); `liso(color)` para metal/vidrio; **`toon(color, sombra)` para todo lo que tiene que leerse como
  dibujo** (objetos clave, costales, piedras, árboles): a la sombra, un material `pbr` o `liso` queda casi negro.
  Colores en lineal, de 0 a 1.
- **Piezas**: `caja([ancho_x, fondo_y, alto_z], [x, y, z], mat, [giros])`, `cil(radio, alto, [x, y, z], mat)` (eje
  vertical; para acostarlo `.rotation.y = Math.PI / 2`), `cable(a, b)`, `texto('TEXTO', alto_m, '#color')`,
  `traer('Barrel_01', [x, y, z], giro, escala)` (objetos reales: Barrel_01, wooden_crate_01, old_military_crate,
  metal_trash_can, fire_hydrant, hand_truck, modular_electricity_poles, industrial_wall_lamp, wooden_bucket_01).
  De `decorado(L, { marco, vidrio, repisa })`: `ventana`, `arbol(x, y, alto, paleta, grupo)`, `mecer(t)`.
- **Interiores**: piso + pared del fondo CON huecos de ventana + paredes laterales + techo (el techo tapa el sol; la luz
  entra por las ventanas y deja manchas en el piso, con las sombras de los personajes adentro). Sin pared de adelante.
- **Personajes**: `const P = personaje({ ropa, sombrero, bufanda })` una vez; en cada cuadro
  `P.posar(vivo({ x, y, cara, brazos, piernas, alto, aplastar, ladeo, inclina, sinSombrero }, t, desfase))`, o
  `P.posar({ visible: false })`. Siempre miran a cámara solos.
  - ropa: azul, rojo, verde, gris, camisa, mameluco · sombrero: gorra_marron, gorra_gris, gorra_azul, casco, null ·
    bufanda: amarilla, roja, blanca (+ `_viento`; para que flamee, cargar los cuadros `bufanda_<color>_viento_f0..7`).
  - cara: normal, sonrisa, feliz, sorpresa, triste, neutro, canchero, serio, enojado. Cambiarla según el momento.
  - brazos: nombre de `POSES` (quieto, saludo, jarras, senala, abierto), una pose del kit (ARRIBA, TAPA, OIDOS, ENCOGE,
    ACERCA, SENALA_IZQ, SOPLA) o `mezclar(a, b, k)`. Caminar: `{ ...camina(t, t0, t1, x0, x1, y), cara }`.
  - **Vestuario** (aprobado por el usuario el 15-dic-2026; hoja en `Downloads\Look2D_noface\vestuario_hoja.jpg`).
    `await L.cargarPiezas()` sin lista carga todo. Se arma con
    `personaje({ ropa, sombrero, extras: [...], manos: 'mano_clara', calzado: 'zapato' })`:
    - ropa (además de las de obrero): traje, traje_marron, bata, militar, capitan, explorador, astronauta, policia,
      tunica, rey, campesino, vestido, vestido_verde, vestido_delantal, remera, remera_celeste, buzo.
      De época (historias del laburo, 21-dic-2026; hoja `Downloads\Look2D_noface\vestuario_laburo_hoja.jpg`):
      blusa_falda, blusa_falda_marron (obrera 1880-1915), chaleco, chaleco_marron (obrero de época), delantal_cuero
      (herrero, fundición), descamisado (camisa abierta con tiradores, 1945).
    - sombrero o pelo (van en el mismo lugar): pelo_marron|negro|rubio|gris, pelo_largo_marron|negro|rubio|rojo (la
      melena se pone sola detrás de la cabeza), pelo_rodete_marron|gris, galera, bombin, fedora, fedora_gris,
      casco_militar, gorra_capitan, gorra_policia, laurel, salacot, corona, casco_astronauta; de época: panuelo_rojo,
      panuelo_azul (obrera), casco_minero, casco_minero_amarillo (con lámpara), boina, kepi (vigilante 1900-1910),
      canotier (rancho de paja: capataz, patrón de verano). Chicos: el mismo personaje con `escala` ~0,55-0,6.
    - extras de cara: anteojos, bigote, bigote_blanco, barba[_blanca|_negra|_gris|_roja] (sin bigote),
      barba_bigote[_blanca|_negra|_gris|_roja] (completa), barba_larga, barba_larga_blanca.
    - manos: `mano` (guante marrón: obreros, soldado, explorador, campesino) o `mano_clara` (todos los demás).
      calzado: bota, zapato, zapato_marron, bota_blanca (astronauta).
    - Si hace falta algo que no está, se dibuja en `anim3d/look2d_tools/dibujar_vestuario.py` (o `dibujar_vestuario_laburo.py`, las de época), se arma la hoja con
      `hoja_vestuario.py` y se le MUESTRA al usuario antes de usarlo (corrigió el pelo, las barbas, la melena y el
      casco: nada de bloques ni de aros sueltos; tiene que leerse como lo que es). No improvisar un personaje con cajas.
- **Efectos** (`efectos(L)`): dibujos que miran a cámara. `figura(llamaTex | chispaTex | aroTex | cruzTex | bolaTex, color)`
  una vez; por cuadro `llamaEn(m, t, x, y, z, tamaño)` o `ver(m, on, x, y, z, tamaño, alto, opacidad)`. Explosión =
  `explosion(...)` (humo) + llamas que entran con rebote + escombros + `k.destello(t)` + `k.sacudir(t)`. Las bolas
  suaves, chicas y oscuras (humo, polvo): grandes y brillantes quedan como un disco plano.
- **Cámara (`k.shots`)**: mismas reglas de siempre (toma nueva cada 1,5-3 s; `cut: true` SOLO al cambiar de decorado;
  `glide` para seguir). Además:
  - **Regla del horizonte**: cámara a la altura de los ojos (z ≈ 2,1-2,3; los personajes miden ~2,2) y apenas picada.
  - El fondo se desenfoca solo según la distancia al punto que se mira. **Planos generales: `des: 0.3`-`0.4`** (si no,
    los personajes salen borrosos). Primerísimos planos de algo chico: `foco: metros` y `des: 2.2`.
  - Revisar en los cuadros que nadie quede cortado contra el borde: es el error más común.
- **Carteles**: `tag({ text, en: [x, y, z] | () => P.punto(0, 1.95), off: [dx, dy], from, to })`; grandes con
  `big: true, off: BIG` (máximo 3, ninguno antes de 2,5 s).

### Assets (no van al repo: `anim3d/assets/look2d/`)
Si faltan (PC nueva), se rehacen con `anim3d/look2d_tools/`: `bajar_polyhaven.py` (texturas, cielo y objetos CC0),
`dibujar_piezas.py <carpeta>` (piezas de los personajes), `preparar_assets.py <piezas> <blender_assets> <destino>` y
`exportar_glb.py` (con Blender, pasa los objetos a .glb). Blender NO se usa para renderizar: solo para esa conversión.

### Tiempos
El render completo tarda **~40 s por segundo de video** en esta PC (un episodio de 56 s = 40 min; el look viejo, 6 min).
Un render a la vez. `render wait` hay que repetirlo 4-5 veces. Por eso: más rondas de cuadros sueltos antes, y un
solo render completo.

## FORMATO DEFINITIVO (4-dic-2026) — manda sobre cualquier regla de abajo que lo contradiga

Sale de dos estudios:
- `matriz/competencia-animados-2026-12-04.md`: 10 canales del formato, ~520 Shorts y 20 outliers contra videos medianos del mismo canal.
- `matriz/retro-animados-2026-12-04.md`: nuestros 21 animados con métricas de IG y de YT.

Leé los dos antes de elegir un tema. La conclusión central: **dentro de un mismo canal y con la misma ejecución, lo que separa un video de 99x de uno de 0,3x es la PREMISA.** La ejecución (planos, carteles, voz) es el piso, y el nuestro ya está.

### 1. Elegir el tema (es lo que más pesa)
- **Peligro o apuesta física**: algo que puede matar, hundir, explotar, arruinar o perder una guerra. Si no, un "don nadie" que resuelve con ingenio lo que la autoridad no pudo. Pregunta de control: *¿qué pierde el protagonista si falla?* Si la respuesta es "nada grave", el tema se descarta. Ejemplos: búnker 99,6x contra sótano 0,3x, con la misma primera frase; supervivencia 6-99x contra comodidad 0,3-0,5x.
- **Nada repetido.**
  - No repetir un tema propio: `ls anim3d/episodes`.
  - No copiar la premisa exacta de otro canal del nicho. La copia se desploma: "lo RECUPERABA" pasó de 18,5x a 0,5x y después a 0,1x.
  - Antes de guionar, buscá el tema: `yt-dlp "ytsearch10:<tema> short" --flat-playlist -J`. Si ya hay un Short del nicho con la misma mecánica, cambiá el ángulo o el tema.
- **Nada de "clásicos con nombre" contados como "cómo lo hicieron"** (Alcatraz 0,2x, la Gran Evasión 0,4x). Un lugar famoso vale solo con un ángulo que contradiga lo esperado: la torre de Pisa ENDEREZADA, 79x.
- **Misterios**: preferí **enigmas que se RESUELVEN al final** ("nadie entendía por qué… hasta que"). Los 14 de 14 respaldos de competencia son así. Un caso abierto vale solo si el final deja una pista física concreta. Nuestro otzi retuvo 0,64, así que no está prohibido; es la minoría del lote.

### 2. Primera frase (gancho)
- Va **verbo en pasado (o presente narrativo) + acción concreta y rara + objeto, idealmente con un número**. Sin nombre propio y con **≤20 palabras**. Ejemplos: "Hizo 82 agujeros en una tabla mientras un ejército se acercaba." / "Le sacó tierra a la torre de Pisa y la torre se enderezó."
- Lo medido en nuestros videos: los ganchos con una IMAGEN física retienen 0,57-0,66 (camarón, Ötzi, ventanas). Los abstractos o con dos ideas, 0,27-0,45 (piedras, hielo).
- La frase 2 sube la apuesta con "Y…" o "Pero…". No explica.

### 3. Desarrollo
- **Cadena de "pero… así que…" con 5 a 9 eslabones.** Cada eslabón **SUMA ALGO VISIBLE** a la escena: una pieza nueva, un objeto que crece, un peligro que se acerca. El búnker de 37 M de vistas cambia de plano cada ~4,8 s, pero el búnker crece en cada paso.
- **Una burla o reacción en diálogo** de alguien con autoridad antes del segundo 15 ("¿Vamos a luchar o a rallar queso?"). Está en todos los referentes: es el piso.
- **Una analogía casera** para la explicación ("es como una mesa coja", "como apretar una esponja").
- **El porqué va en el último 15-20 %.** Antes, solo acciones cada vez más raras.

### 4. Cierre
- **NUNCA una pregunta en la voz.** Ningún outlier de 20 cierra con pregunta ni con "comentá".
- La última frase tiene **≤8 palabras** y es una de estas:
  - un remate o revelación ("Burros.", "Ni siete días.");
  - la consecuencia para el que se burló;
  - un loop que vuelve a la primera imagen.
- **Un hecho real de anclaje** justo antes del remate: el año, el lugar o la cifra real, en cartel. Ejemplo: "Así se salvaron casi todos los niños de Kamaishi en 2011."
- La `pregunta` del guion SÍ se escribe, pero **va al texto del post**. `anim3d/publicar.py` la pone primera, con "Te leo en los comentarios 👇". Hacela **fácil de contestar**, de sí/no o elegir entre dos: "¿Vos hubieras avisado?", "¿Le creías al caballo?". Nada de preguntas abiertas de examen.

### 5. Largo
- **Historia y misterios: 55-70 s** (unas 180-230 palabras).
- **Faceless: 45-60 s** (unas 150-200 palabras). Antes era 30-42 s.

Por qué: los segundos vistos crecen con la duración (nuestro faceless de 40 s suma 15-27 s vistos; historia y misterios de 55 s, 25-37 s), y 11 de 13 outliers 3D duran 60-75 s. **No alargar con contexto**: el lugar extra es para 2-3 eslabones más de la cadena. Voz a 3,1-3,5 palabras/s.

### 6. Pantalla
- **Las cifras, como objetos de la escena**: "600 t" pintado en la caja, una regla con "1 m", un número en el cartel de una puerta.
- **Máximo 4 carteles grandes por video**: el del cuadro 0 más hasta 3 para las cifras del remate. Los referentes que pegan usan 0-3; un mediano de HQF usa 7.
- **Bandos por color fijo**: el protagonista de un color de ropa y el rival o la autoridad de otro, estables todo el video.
- Lo de siempre se mantiene: el cuadro 0 con el protagonista y el objeto clave ya en acción, plano cada ≤2,5 s salvo que el plano largo muestre algo creciendo, y subtítulo de una palabra.

### 7. Título (`publicar.titulo`)
Va con este formato: **"[Verbo en pasado] [objeto con cifra]… y [consecuencia que contradice]"**. Ejemplos: "Pintó sus BARCOS como cebras… y los submarinos fallaban", "Le pusieron una MALLA a una llama… y dejaron de volar las minas".

Lo medido en ~370 Shorts: el contraste ("…y", "pero", "hasta que") da 1,68x y el verbo en pasado 1,31x. La MAYÚSCULA casi no suma (1,06x); se puede mantener una.

### 8. Prueba de compartir (lote 4, campo `"variante"`)
- `"variante": "compartir"`: en los **últimos 1,5 s**, DESPUÉS del remate, aparece un cartel en pantalla, sin voz: "Mandáselo a alguien que…", completado según el tema ("…no le cree a los ingenieros", "…ama a los perros"). Tiene que ser grande, legible y sin tapar la cara del protagonista.
- `"variante": "control"`: sin ese cartel.
- Se mide con los compartidos y guardados de IG. Hoy los dos están en ~0.

### 9. El primer segundo (7-dic-2026) — manda sobre §6 y sobre "Los primeros 10 segundos"
Sale de comparar 12 outliers con 45 animados nuestros (`matriz/primer-segundo-2026-12-07.md`). El problema: en YouTube solo el **53 %** de las vistas "se queda a mirar"; la mitad desliza en el primer segundo o dos, antes del gancho. Faceless es el laboratorio: este paquete se prueba ahí primero.
- **Ningún cartel superpuesto antes de los 2,5 s.** En el segundo 0 solo va el subtítulo, que dice lo mismo que la voz. Los outliers tienen 0 de 12 carteles en el cuadro 0; nosotros teníamos cartel en 26 de 30. El cartel del gancho (si va) aparece desde los 2,5 s; la fecha y el lugar, nunca al principio.
- **Cámara y acción YA en movimiento en el cuadro 0**: la toma arranca con la cámara viajando o con el personaje en plena acción, nunca desde el reposo. Medido: los outliers tienen movimiento 5,8 en 0-1 s, nosotros 3,5 (2,8 en el lote 4).
- **Voz:** desde el 8-dic el guion lleva `"voz": "gemini:Puck"` en faceless e historia, y `"voz": "gemini:Sadachbia"` en misterios. Son voces de Google elegidas por el usuario, con acento neutro y expresivas (la indicación de cómo hablar está en `voz_gemini.DIRECCION`; no la pases a voseo). `narrar` se encarga de todo (ver `anim3d/voz_gemini.py`). `tonos` puede quedar, pero con Gemini no se usa. NO fuerces el tono de edge-tts: el 7-dic sonó a video roto.
- **Gancho a velocidad normal:** el `rate` del guion va en +8 a +12 %, no +20 %.
- **Música: SIEMPRE `music/explicativo/numbers_temporex_instrumental.mp3`.** Es decisión del usuario (8-dic): probó otra pista y dijo "la música fue un error terrible, necesito que esté con numbers sí o sí". NO la rotes. Nunca Kevin MacLeod.
- **Premisa "mandable":** que el que lo reenvía tenga una frase para decir ("mirá lo que hacían con los canarios", "esto es lo que te decía"). Gustan la admiración por el ingenio, un plan que uno se imagina haciendo y las ganas de corregir.
- **Color y volumen** los pone `anim3d/publicar.py` al preparar el video: saturación ×1,2 y -14 LUFS. No hace falta hacer nada en la escena.

### 10. Dónde se va la gente: curvas de retención de Instagram (9-dic-2026) — manda sobre §3 y §4 si los contradice
Sale de las curvas "Durante cuánto tiempo las personas vieron tu reel" de cuatro animados de En 60 Segundos (capturas del usuario del 9-dic; los porcentajes están leídos a ojo del gráfico).

| Video | Duración | A los ~5 s | A los ~13 s | Antes del final | Forma de la curva |
|---|---|---|---|---|---|
| `canarios` | 60 s | ~70 % | ~55 % | ~40 % | Meseta casi plana de ~50 % durante 40 s. La mejor. |
| `ballenas` | 60 s | ~80 % | ~63 % | ~20 % | Aguanta ~60 % hasta el segundo 29 y ahí cae un escalón a ~42 % en tres segundos; después sigue bajando. |
| camarón | 40 s | ~85 % | ~58 % | ~40 % | Pareja, sin caídas bruscas. |
| `abejas` | 37 s | ~50 % | ~28 % | ~14 % | Pierde la mitad en 5 s. La peor. |

Entre el 91 y el 96 % de las vistas vienen de la pestaña Reels: gente que no sigue la cuenta y decide en dos segundos.

**Qué pasó en cada caída (con el guion al lado):**
- **`ballenas`, segundo 29.** De 25,9 a 28,8 s la voz dice "Al rato, la foca escapa nadando a otro témpano": la historia SE RESUELVE. En 28,8 s arranca "Y no fue la única: un estudio juntó ciento quince encuentros de jorobadas con orcas" y siguen 10 s de estadísticas. El que ya sabe cómo terminó no tiene motivo para quedarse.
- **`abejas`, primeros 5 s.** Abre con "Una abeja vuelve a la colmena y baila. Y las demás salen volando derecho a las flores. Pero no baila por diversión. Cada movimiento esconde un dato", sobre un esquema con cronómetro y ángulos. Describe un fenómeno; no hay nada en juego. Parece una clase.

**Qué funcionó en los que retuvieron bien (con el guion al lado):**

`canarios` (meseta de ~50 % durante 40 s):
- **Gancho con una imagen física y una vida en juego en la misma frase** (0-5,4 s): "Bajó a la mina con una jaula, y adentro llevaba un pajarito amarillo para que le salvara la vida." Se ve (jaula, pajarito, mina) y plantea una pregunta: ¿cómo te salva un pajarito?
- **La frase 2 sube la apuesta con una amenaza invisible** (5,4-9,3 s): "Y lo que lo podía matar no se veía, ni tenía olor."
- **Burla de la autoridad antes del segundo 13** (9,3-12,1 s): "El capataz se ríe: ¿Un pajarito nos va a salvar?" Deja una deuda abierta: el espectador quiere ver al capataz equivocarse.
- **Peligro que crece sin que los personajes lo sepan** (15,8-23,8 s): el gas se junta y "nadie se da cuenta". El espectador sabe más que los mineros; eso sostiene la meseta.
- **Frases cortísimas en el pico** (26,8-28,4 s): "Y se cae."
- **Cada alivio trae un problema nuevo pegado**: corren a la salida, "pero el pajarito no se queda atrás".
- **Después del desenlace (39 s) sigue reteniendo**, a diferencia de `ballenas`. La diferencia: lo que viene contesta la pregunta que el gancho dejó abierta ("El truco: …", el CÓMO), con una analogía casera (la gota de tinta en un vaso y en un balde). No son datos sueltos al costado de la historia.
- **La última frase paga la burla del segundo 9**: "Al final, sí: un pajarito los salvaba." Cierra el loop, con ≤8 palabras.
- Lo único que afloja la curva (leve baja desde el segundo ~50) es la frase con fecha: "En Gran Bretaña los usaron hasta que, en mil novecientos ochenta y seis…". Confirma que el dato de anclaje tiene que ser UNA frase y lo más corta posible.

camarón (40 s, baja pareja y termina en ~40 %):
- **Gancho con una acción cotidiana que todos hicieron y una consecuencia inesperada** (0-3,7 s): "Cuando alguien le saca la cabeza a un camarón, también le saca el corazón." El espectador se reconoce en la escena.
- **Promesa de que viene algo mejor, dos veces**: "Y no es lo más raro…" (3,7 s) y "Pero lo más raro es el cerebro…" (15,4 s). Cada una renueva el motivo para quedarse.
- **Una rareza nueva cada 3-5 s**, cada una con su imagen (corazón, estómago, cerebro entre los ojos, cola que dispara, sangre azulada). No hay una historia que se pueda "terminar" a mitad de camino, así que no hay punto de fuga.
- **La pregunta que se hace el espectador, dicha en voz alta** en el segundo 19,5: "¿Y la cola que se come?"
- **Cierre que da vuelta lo cotidiano** y vuelve a la primera imagen: "la cabeza que se tira es casi todo el camarón. Lo que se come es su motor."
- **Dura 40 s y no se estira**: el tema daba para eso.

**Lo que tienen en común los dos buenos y no tienen los dos malos:**
- Una **imagen física concreta en la primera frase** (jaula con pajarito; sacarle la cabeza al camarón), frente a un esquema (`abejas`).
- Una **pregunta abierta desde el segundo 0 que recién se contesta al final** (¿cómo salva un pajarito?; ¿qué más hay en la cabeza?). En `ballenas` la pregunta (¿se salva la foca?) se contesta en el segundo 29 y no queda ninguna otra.
- **Renovación del interés cada pocos segundos**: un problema nuevo o un "y no es lo más raro".
- **La última frase vuelve al principio** (la burla del capataz; la cabeza que se tira).

**Reglas (obligatorias en todo guion nuevo, de cualquier canal):**
0. **Abrir una pregunta en la primera frase y no contestarla del todo hasta la última.** Es lo que tienen los dos que funcionaron. Si el video tiene historia Y explicación, la explicación tiene que contestar esa pregunta (el cómo o el porqué); si no la contesta, sobra.
1. **El desenlace va AL FINAL, siempre.** Que el protagonista se salve, gane, escape o lo logre es lo último que se cuenta. Si la historia se resuelve antes del último 15 % del video, el guion está mal armado.
2. **Después del desenlace solo puede venir lo que contesta la pregunta del gancho** (el "truco" de `canarios`, con analogía casera). **Los datos sueltos, estudios y cifras que no contestan esa pregunta van ANTES del desenlace o intercalados en la acción, nunca después.** "Y no fue la única…", "un estudio encontró…", "hoy se sabe que…" después del desenlace son 10-30 s que nadie mira. El hecho real de anclaje del §4 sigue valiendo, pero es UNA frase corta pegada al remate, no un bloque.
3. **Nada que suene a cierre antes del último tramo**: "…y escapó", "…y se salvó", "…y así terminó", "al rato…", "al final…". Si hace falta contar un paso que salió bien, que venga atado a un problema nuevo en la misma frase ("escapa… pero la orca la sigue").
4. **El gancho plantea algo en juego, no describe.** Tiene que haber un peligro, una pelea, una apuesta o algo raro que resolver en la primera frase. "Tres orcas rodean a una foca y aparece una ballena" engancha; "una abeja vuelve a la colmena y baila" no.
5. **El cuadro 0 no puede parecer una clase**: nada de esquemas, diagramas, cronómetros ni flechas en el primer plano. Primero el personaje en una situación; el esquema, si hace falta, después del segundo 13.
6. **El esfuerzo va a los primeros 10-13 s.** En los cuatro videos la curva queda casi plana después de ese punto: el que pasa el arranque se queda. La diferencia entre el mejor y el peor es cuánta gente sobrevive al comienzo (55 % contra 28 %).

**Chequeo antes de dar por bueno un guion:** marcar en qué frase se resuelve la historia; si después de esa frase quedan más de dos frases, reordenar.

**Qué falta medir:** `canarios` es además el primer video con la voz de Gemini, así que con un solo caso no se puede separar voz, tema y gancho. Se vuelve a medir el 12-dic con más videos.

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
  pueda dibujar. Cierre con remate (la `pregunta` NO va en la voz: ver FORMATO DEFINITIVO §4).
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
- **Largo** (actualizado 4-dic-2026, ver FORMATO DEFINITIVO §5): historia y misterios 55-70 s (unas 180-230
  palabras). En 60 Segundos (`faceless`) 45-60 s (unas 150-200 palabras), UN solo dato explicado paso a paso.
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

> **REEMPLAZADA el 15-dic-2026** por "LOOK DEFINITIVO" (arriba). Lo de abajo describe el look viejo (`lib/scene.js`) y
> queda solo para entender o retocar episodios ya hechos. Siguen valiendo las ideas de ritmo: movimiento constante,
> tomas cortas, carteles, pocos tipos de sonido.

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
- Escenario (ver "ESCENARIOS DEFINITIVOS"): en cada toma, ¿el fondo está cargado y se lee el lugar? ¿Hay alguna pared lisa
  o algún tercio de pantalla vacío? ¿Algo se ve chico o gigante al lado del personaje? ¿Hay algo amontonado? ¿Algún texto
  sobresale de su cartel? ¿Algo importante quedó a contraluz?

## Prohibido

No publicar nada, no commitear, no tocar `daily_post.py`, `automation_state.json`, tareas programadas, `.env`,
`secrets/`, ni los archivos de `anim3d/lib/` (los usan los demás episodios a la vez: si necesitás algo, hacelo dentro
de tu `<ep>.js`). No toques episodios de otros. No uses Playwright.
