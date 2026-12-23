# Lote L2D-2 (22-dic-2026): el MOLDE DEL CABLE

Todo lo del lote anterior sigue valiendo: **leé primero `anim3d/BRIEF_L2D1.md` entero y seguilo** (lecturas, guion con
fuentes, voz, escena con el look nuevo, control, render, prohibiciones, respuesta final). Este archivo solo agrega lo
nuevo y, si choca con L2D-1, manda este. Campo `"lote": "l2d-2"`.

## Por qué existe este lote
`cablecaido` (faceless, look nuevo) hizo **27.900 vistas en 21 h** en YouTube (el canal hace ~1.500), con el **81 %** que
se quedó a mirar. `sarten`, con el mismo look, se quedó en 2.577 y 70 %: su curva se desploma en los primeros 5 s.
El look no explica la diferencia: **el guion sí**. Leé los dos guiones (`episodes/cablecaido/guion.json` y
`episodes/sarten/guion.json`) y mirá la escena del cable (`cablecaido.js`) antes de escribir nada.

## El molde (obligatorio)
1. **Frase 1 = paradoja abierta con peligro concreto y cotidiano**, que el espectador pueda imaginarse viviendo:
   "Un cable eléctrico cayó sobre su auto, y lo único que podía matarlo era bajarse." Lo que haría cualquiera por
   instinto (o lo obvio) es lo que mata/hunde/condena. Crea una pregunta ("¿cómo va a ser eso?") que solo se paga al final.
2. **NUNCA spoilear el desenlace en la frase 1** ni volver atrás con "Todo empieza cuando…". El error de la sartén:
   "…y el fuego llegó hasta el techo" + flashback. En el cable todo pasa **en presente, en orden, en una sola situación**.
3. **Alguien que duda o se burla** (el vecino: "¡Baje tranquilo, hombre!") en los primeros ~8 s: pone en voz alta el
   instinto equivocado que tiene el espectador.
4. **Escalada que obliga a actuar** a mitad del video (el humo del motor): la regla "quedate quieto" ya no alcanza y hay
   que hacer lo difícil. Encadenar con "pero / así que / entonces", nunca "y además".
5. **La explicación ES la acción**: cada dato se cuenta mientras el protagonista lo usa para sobrevivir (las ondas en el
   charco → pasitos de pingüino). Nada de clase aparte ni listas de datos.
6. **El que dudaba cambia** (el vecino retrocede igual que él) y la **última frase devuelve la frase 1 dada vuelta**:
   "No lo iba a matar el cable. Lo iba a matar un paso." Después de eso, nada.
7. Título con la misma forma: `Le pasó X… y lo único que podía [matarlo/salvarlo] era Y` (variá el verbo, mantené la
   paradoja y una palabra en MAYÚSCULAS).
8. Largo como el cable: 50-60 s, ~16-18 frases cortas. `tonos`: tensión/intriga arriba, `remate` al final.

## Temas
- **faceless**: situación de peligro real con conducta contraintuitiva documentada por una autoridad (bomberos, guardia
  costera, cruz roja, servicio de parques). Ideas (verificá que no estén en `anim3d/episodes`, elegí una y reservala
  creando su carpeta enseguida): corriente de resaca (nadar hacia la orilla te agota → nadar paralelo),
  auto que cae al agua (esperar o llamar te hunde → bajar la ventanilla ya), hielo que se rompe en un lago (pararse te
  hunde → arrastrarse acostado), encuentro con un oso o un perro bravo (correr te convierte en presa),
  puerta caliente en un incendio (abrirla mata). Personajes inventados, como en el cable; los datos, con fuente.
- **historia**: un caso REAL donde lo obvio habría matado o condenado y alguien hizo lo contrario. Misma forma: frase 1
  paradoja, escéptico documentado o plausible (sin inventar citas de personas reales), escalada, remate que da vuelta
  la frase 1 (ver `telegrafo`, que ya la usa: "Por eso había vuelto a entrar").
- **misterios**: un enigma real donde la explicación obvia era la equivocada y la verdadera aparece recién al final; la
  frase 1 plantea lo imposible sin resolverlo (modelo: `minamata` / `dormidos`, que ya cierran dando vuelta la frase 1).

## Escena
- Cuadro 0: el peligro YA está en pantalla (el cable chispeando sobre el auto), cámara moviéndose, protagonista visible.
- El escéptico y la escalada tienen que **verse** (personaje distinto, humo/agua/grietas reales en la escena).
- Planos de 1,5-2,5 s desde el arranque; nadie cortado contra el borde (el cable tuvo al vecino cortado a los 26 s).
- **Escenario lleno (desde el 23-dic, el usuario los vio vacíos):** usar `relleno()` de `lib/look2d_kit.js` (ejemplo en
  `cablecaido.js`, bloque "relleno"). En vertical las veredas de los costados casi no entran en cuadro: lo que se ve es
  **el piso cercano, el cordón y el fondo detrás de los personajes**. Por eso, siempre:
  `RL.suelo(...)` sobre el piso que mira la cámara (hojas/papeles/piedras; en interiores `{ hojas: 0, papeles: 0.03, piedras: 0 }`),
  `RL.fila(...)` sobre el cordón con faroles (`postes: 7`) y contra la pared del fondo, `RL.pared(...)` en esa pared,
  y en interiores `fila`/`pared`/`sobre`/`techo` con las zonas `casa`, `negocio`, `oficina` o `taller`.
  Dejar `libre` donde se paran los personajes, puertas y ventanas. Hay 55 objetos más en `assets/look2d/models`
  (lista y medidas: `catalogo_l2d.html`; para sumar otros de Poly Haven: `python look2d_tools/bajar_glb.py <id>`).
- **Proporciones desde el personaje (mide ~2,6 m):** el kit ya escala todo ×1,25; muebles clave pensados desde él (un sillón
  donde entre acostado = 3 m). Personajes a la misma profundidad que los muebles con los que se comparan. Techos de 3,7 m o más.
- **Texto de carteles 3D (desde el 23-dic):** `texto(txt, alto, color, { ancho, familia })`. SIEMPRE pasar `ancho` = el ancho
  del cartel menos el margen (si no entra, se achica; nunca sobresale). Tipografía Fredoka por defecto; `familia: 'mano'`
  (Patrick Hand) para pizarrones, menús y carteles pintados a mano. Montserrat queda solo para los subtítulos.
- **Lo justo, no saturar:** la vida sale de pocas cosas cotidianas bien elegidas (plaza: faroles, un par de tachos, un bebedero,
  bancos y árboles). Nada amontonado (lámparas separadas). Ciudades: `lib/look2d_ciudad.js` (fachadas con relieve, autos, buzón...).

## Respuesta final
La de L2D-1, más: la frase 1, el escéptico, la escalada y la frase final, para que se vea el molde.
