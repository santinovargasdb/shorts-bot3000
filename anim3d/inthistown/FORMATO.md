# inthistown — formato a replicar (medido sobre el video de referencia, 9-dic-2026)

Decisión del usuario (9-dic): "fijate qué formato usa el video que te pasé y replicalo, no me interesa si es un poco descarado".
Se replica el **formato** (estructura, ritmo, duración, estilo de subtítulo y de cámara). La historia, los personajes, el sonido-firma y los escenarios son propios.

Referencia: HUSS HERO, `instagram.com/reel/DgTQdoMg9Us` (260 mil likes). Medido con Whisper y detección de cortes de ffmpeg.

## Números
| Qué | Referencia | Objetivo nuestro |
|---|---|---|
| Duración | 60,8 s | 55-62 s |
| Frases | ~38, muy cortas (3-10 palabras) | 34-40 |
| Ritmo de voz | ~250 palabras en 60 s ≈ 4 palabras/s en los tramos hablados | 3,6-4 palabras/s |
| Cortes de plano | 36 en 60 s → uno cada **1,7 s** | uno cada 1,5-2 s (casi uno por frase) |
| Cuadros por segundo | 24 | los de `capture.mjs` (no bajar de 24) |
| Subtítulo | UNA palabra, minúscula, blanca con borde oscuro, **chica**, al centro de la pantalla | igual |
| Música | de fondo, baja | "Fallen Down" (Undertale), elegida por el usuario |

## Estructura (un "golpe" por frase, un plano por golpe)
| Tramo | Qué pasa en la referencia | Plantilla |
|---|---|---|
| 0-2 s | "In this town everybody goes out partying, except me." | **Gancho**: "En este pueblo todos ___… menos yo." Plano 1: el pueblo haciéndolo. Corte seco a la protagonista sola. |
| 2-7 s | Sonido-firma ×5 + "mientras ellos están de fiesta, yo entreno. Todas las noches hasta las 5." | **Qué hago yo en cambio** + sonido-firma (aparece ya en el segundo 2) |
| 7-16 s | La casa de la fiesta está pegada a mi cancha; un vecino me grita que me calle; "así que lo hice más fuerte" | **Choque** con el pueblo: alguien me enfrenta y yo redoblo |
| 16-24 s | La música para; el DJ me filma y sonríe; a la noche siguiente pone mi sonido con un beat | **Giro 1**: mi rareza le gusta a alguien con poder |
| 24-32 s | Sonido-firma ×6 con beat, "la fiesta entera enloqueció" (8 s casi sin voz: montaje rápido, 3 cortes en medio segundo) | **Montaje musical**: el sonido-firma con base, todos bailando |
| 32-47 s | "Para el viernes era la canción n.º 1": la radio, el panadero, la abuela en el bingo, el alcalde, hasta los perros | **Escalada en lista**: 5-6 vecinos distintos, un plano y un escenario por frase |
| 47-53 s | Todos me ruegan que vaya; "así que por primera vez en mi vida, fui" | **Me buscan** |
| 53-60 s | "Entré. La música paró. Todos se dieron vuelta. Nadie dijo nada. Esperaban una sola cosa. Así que les di lo que querían." + sonido-firma | **Final**: 6 frases de 2-4 palabras, un plano cada una, silencio, y el sonido-firma como remate |

## Reglas que salen de ahí
- **Sonido-firma de la protagonista**: corto, repetible (3-6 veces seguidas), aparece en el segundo 2, vuelve en el choque, en el montaje y es el remate final. **Decidido por el usuario (9-dic): Lola usa "huss huss huss"**, dicho con su propia voz (es un meme público: ~60 canales de YouTube lo usan en remixes y variantes). Se repite en TODOS los episodios y es el remate final.
- **Un plano por frase.** Casi ningún plano dura más de 2,5 s. La cámara se mueve dentro de cada plano (se acerca, gira o sigue al personaje).
- **Variedad de escenarios en la escalada**: cada vecino en su lugar (panadería, bingo, plaza, radio…). Por eso el kit pueblo necesita muchos escenarios chicos, no pocos grandes.
- **Frases finales cada vez más cortas** → ritmo que se acelera hacia el remate.
- **Voz**: primera persona, seca, sin adornos. Conectores: "Así que…", "Una noche…", "Para el viernes…", "Hasta los…".
- **El episodio cierra el círculo**: el pueblo termina haciendo lo de la protagonista, o la protagonista entra al mundo del pueblo en sus propios términos.

## Qué NO se copia
La historia (entrenar/fiesta/DJ), el AUDIO original de HUSS (la grabación), el protagonista (vincha roja, remera roja), sus escenarios tal cual, ni frases textuales.


## REGLA 21-dic: promesa al principio, resolución al final (OBLIGATORIA)
- En los primeros ~5 s se plantea UN problema o promesa concreta para Lola ("¿cómo va a hacer para…?") que dura TODO el video y se paga recién en el final. Después del pago no se agrega nada.
- Nada de cambiar de tema a mitad: cada escena es un intento, un costo o una vuelta de ese mismo problema.
- El meta (narradores, cuarta pared) puede ser la herramienta para resolverlo, pero no reemplaza al problema ni arranca antes de establecer el pueblo raro.
- Evidencia: itt_vecina (YT parte 5) retenía ~100 % hasta el seg 3 y caía a ~50 % al seg 10, justo cuando el pueblo raro se abandonaba por una pelea entre narradoras sin problema que tirara hasta el final; cerraba en ~15 %.
