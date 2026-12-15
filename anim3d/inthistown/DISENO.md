# inthistown — diseño (9-dic-2026)

Canal nuevo del tier seguro, en dos idiomas. Videos animados del formato *"En este pueblo todos ___… menos yo"* / *"In this town everybody ___… except me"*.

Ejemplo de referencia: reel de HUSS HERO, `instagram.com/reel/DgTQdoMg9Us`, con unos 260 mil likes.

## Alcance de esta etapa
- **Solo producción de videos de prueba.** Sin cuentas, sin `channels_registry`, sin encolar y sin posteo.
- Si los videos convencen, el usuario crea las cuentas (2 YT + 2 IG, en español y en inglés; TikTok en pausa como el resto) y recién ahí se integra al posteo.
- **Ritmo:** primero unos 10 episodios hechos a medida (1 por día por canal). Si el formato pega, se pasa a un generador con plantillas (2 por día). El kit pueblo de esta etapa es la base de esa plantilla.

## Protagonista: Lola
- **Look:** nena de cubos con coletas altas violetas, curitas en las rodillas y mochila naranja.
- **Personalidad:** picante y rebelde, siempre tiene un plan.
- **Narra en primera persona,** es siempre la misma y la voz no cambia entre videos.
- **Debe ser original:** nada de nombrar Roblox, nada parecido al protagonista de HUSS (vincha roja, pelo marrón, remera roja) y nada de sus escenarios exactos.

## Fórmula del episodio
> **Actualizado 9-dic:** el usuario pidió replicar el formato de la referencia. Manda `FORMATO.md` (60 s, 34-40 frases cortas, un plano por frase, sonido-firma). Lo de abajo queda como idea general.

1. **Gancho (0-2 s):** "En este pueblo todos ___… menos yo". La cámara se mueve desde el cuadro 0 (PAUTAS §9).
2. **Cadena (2-35 s):** 3 o 4 escenarios del pueblo. El pueblo hace lo suyo, Lola hace lo contrario y cada acción dispara la siguiente ("…así que…").
3. **Giro (últimos ~5 s):** un remate absurdo, que dé ganas de volver a verlo o de mandarlo.

**Estilo:**
- subtítulo palabra por palabra, grande y centrado;
- corte de plano cada 2-3 s;
- colores saturados.

## Producción
- **Motor:** `anim3d` (escenas 3D por código, render, Whisper, música y efectos), más un **kit pueblo** nuevo:
  - Lola;
  - vecinos de cubos reutilizables;
  - escenarios: casas, calle, plaza, fiesta, panadería, cancha, etc.
- **Guion:** un agente lo escribe en español y en inglés. No es una traducción literal: el chiste se adapta a cada idioma.
- **Una animación, dos renders:** misma escena, y en cada render cambian la voz Gemini y los subtítulos.
- **Voz:** Gemini, femenina y joven, la misma en los dos idiomas. Se elige de oído entre 3-4 muestras (candidatas: Leda, Kore, Aoede) **antes** de producir episodios.
- **Música (decidida 9-dic): "Fallen Down" de Undertale**, en `music/inthistown/`. Lo que sigue fue el plan original:
- **Música:** la que usa la competencia, porque la canción compartida asocia el formato y engancha.
  - Primero se relevan 10-15 videos top del formato (en inglés y en español) y se arma la lista de canciones repetidas.
  - Se decide canción por canción según la licencia: con copyright de sello hay riesgo de silenciado o reclamo, y el posteo por API no deja usar audio de la app.
  - Si aparece Kevin MacLeod, decide el usuario (regla: nunca usarlo).
  - No se usa numbers: esa pista es de los canales de datos e historia.
- **Salida:** `revision/inthistown/es/` y `revision/inthistown/en/`, más un `index.html` para revisar.

## Orden de trabajo (cada paso tiene un OK del usuario)
1. **Kit pueblo + Lola:** imagen de Lola y de 2-3 escenarios. OK del look.
2. **Muestras de voz + relevamiento de música:** el usuario elige.
3. **Piloto** en los dos idiomas: se mira y se ajusta.
4. **Los otros ~9 episodios,** uno por vez.

## Límites
- **Un solo agente a la vez** (PC de 8 GB).
- **Fila de render compartida con la re-voz** (desde el 9-dic a las 13:00, unos 1-2 días): los renders de Lola esperan su turno. El paso 1 casi no renderiza, así que puede ir en paralelo.
- **Repo público:** este diseño y el kit no se commitean sin que el usuario lo pida.
