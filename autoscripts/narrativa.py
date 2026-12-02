"""Genera UN episodio NARRATIVO (historia/misterios) con el LLM (Groq). A diferencia de faceless
(lista de datos sueltos), acá cada episodio es UN relato: gancho -> momentos -> remate. Devuelve el
episodio en el formato EXACTO de series_historia/series_misterios: {pregunta, titulo, resumen, topic,
segments:[{text, imgs}]}. build.py lo ensambla (agrega kind='fact') y lo guarda si el juez aprueba."""
from __future__ import annotations

import json
import re
import unicodedata

from reddit_pipeline.rewrite import _chat  # cliente compat-OpenAI (reuso, igual que generate.py)
from autoscripts.generate import _reserva   # max_tokens que entra en el tope por minuto de Groq

# Canal -> módulo de serie + instrucciones de estilo (generador) + consignas del juez.
MODULE = {"historia": "series_historia", "misterios": "series_misterios"}

INSTR = {
    "historia": (
        "Es una HISTORIA REAL (un hecho verídico y verificable del pasado: un personaje, un suceso, "
        "un episodio asombroso pero cierto). Narrala con arco: un gancho intrigante en las primeras "
        "frases, después los momentos del relato en orden, y un remate que cierra con un dato que deja "
        "pensando. NO inventes nombres, fechas ni cifras; si no sabés un número exacto, contá el hecho "
        "sin el número. Preferí historias MENOS trilladas, no las cuatro o cinco de siempre."
    ),
    "misterios": (
        "Es un MISTERIO o caso REAL (una desaparición, un enigma sin resolver, un fenómeno inexplicable). "
        "Narralo con arco: gancho de intriga, desarrollo del caso, y un remate que deja la pregunta abierta. "
        "REGLA CLAVE: si el caso es una leyenda o algo no confirmado, narralo COMO leyenda ('se cuenta', "
        "'según la leyenda', 'no hay registros oficiales que lo confirmen'); las explicaciones posibles van "
        "SIEMPRE como teorías ('se cree', 'la hipótesis más aceptada'), nunca como hechos probados. El caso "
        "en sí tiene que ser real y verificable. Elegí casos lo bastante DOCUMENTADOS como para no tener que "
        "inventar datos: ni los cuatro o cinco de siempre, ni tan oscuros que no tengas información confiable. "
        "Si no estás seguro de una fecha, un nombre o una cifra, dejala afuera o contala como 'se cree'/'se "
        "cuenta' en vez de arriesgar un dato que un verificador estricto pueda rechazar."
    ),
}

# Pista corta del tipo de SUJETO a proponer para el grounding (paso 1: antes de traer los hechos).
SUBJECT_HINT = {
    "historia": "El sujeto es un hecho, personaje o episodio HISTORICO real y asombroso.",
    "misterios": ("El sujeto es un MISTERIO o caso real: una desaparicion, un enigma sin resolver, "
                  "un fenomeno inexplicable."),
}

_PROMPT_SUBJECT = """Sos el editor de un canal de shorts narrativos. {hint}

Proponé UN solo sujeto REAL y bien documentado para el proximo episodio: un nombre propio que tenga
articulo en Wikipedia (una persona, un hecho, un caso, un lugar). Ni los cuatro o cinco de siempre,
ni algo tan oscuro que no haya info. NO repitas estos ya usados: {avoid}.

Respondé SOLO el título exacto del artículo de Wikipedia (en español o inglés), en una sola linea,
sin comillas ni explicacion."""


def propose_subject(client, model, hint: str, avoid_subjects: list) -> str:
    """Paso 1 del grounding: el LLM propone un sujeto (nombre propio) para buscar en Wikipedia."""
    prompt = _PROMPT_SUBJECT.format(
        hint=hint, avoid="; ".join(sorted(avoid_subjects)) or "(ninguno)")
    # gpt-oss razona antes de responder: sin tope bajo, a veces gastaba toda la salida pensando y
    # devolvía VACÍO (dic-2026). Para elegir un nombre alcanza con razonamiento bajo.
    extra = {"max_tokens": 1500}
    if "gpt-oss" in str(model):
        extra["reasoning_effort"] = "low"
    raw = _chat(client, model, prompt, **extra)
    for line in (raw or "").splitlines():
        s = line.strip().strip('"\'').lstrip("-*0123456789. ").strip()
        if s:
            return s[:80]
    raise ValueError("propose_subject: respuesta vacia")


JUDGE_INSTR = {
    "historia": (
        "Es una historia presentada como HECHO HISTÓRICO real. Rechazá (ok=false) si algún dato es falso, "
        "inventado, exagerado, un mito disfrazado de hecho, o si nombres/fechas/cifras son dudosos."
    ),
    "misterios": (
        "Es un caso de misterio. Rechazá (ok=false) si: el caso no es real; una leyenda o algo no confirmado "
        "se afirma como verdad literal en vez de narrarse como leyenda/hipótesis; o si una explicación teórica "
        "se presenta como hecho probado. También rechazá si algún dato verificable (lugar, fecha, nombre) es falso."
    ),
}

_REQUIRED = ("pregunta", "titulo", "resumen", "topic", "segments")

MIN_WORDS, MAX_WORDS = 100, 165
MIN_SEGS, MAX_SEGS = 4, 7
# Palabras con mayúscula que no identifican a un sujeto (no sirven para detectar un repetido).
_GENERICAS = {"great", "battle", "event", "incident", "woman", "murders", "island", "children", "disappearance",
              "mystery", "earthquake", "explosion", "massacre", "expedition", "plague", "flood", "guerra", "batalla",
              "desaparicion", "terremoto", "masacre", "expedicion", "incidente", "misterio", "plaga", "london",
              "county", "killer", "party", "girls", "revolt", "triangle"}
_ANIO_ROTO = re.compile(r"\bmil (dos|tres|cuatro|cinco|seis|siete|ocho|nueve) "
                        r"(diez|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)\b")

_PROMPT = """Sos guionista del canal de shorts narrativos (ESPAÑOL NEUTRO). Escribís con la MISMA
calidad y estilo que estos episodios REALES del canal (son tu estándar de oro: igualá su tono, su
estructura de relato, su precisión histórica y su naturalidad hablada):

{examples}

{instr}

ESCRIBÍ EL EPISODIO SOBRE ESTE SUJETO, y SOLO sobre él (no sobre otro caso parecido que conozcas): {subject}
Estos son sus HECHOS REALES (de Wikipedia, tu ÚNICA fuente de verdad):
\"\"\"{source}\"\"\"

Escribí UNO NUEVO. Devolvé SOLO un objeto JSON con claves exactas: "pregunta", "titulo", "resumen",
"topic", "segments".

- "titulo": título gancho del episodio (puede incluir dígitos; va en pantalla, no se narra).
- "pregunta": una pregunta corta y binaria para el remate en pantalla. DEBE terminar en signo de pregunta.
- "resumen": UNA línea que resume el caso, para la descripción.
- "topic": dos a cuatro palabras que nombran el SUJETO del relato (ej. "Mary Celeste", "Hiroo Onoda").
- "segments": EXACTAMENTE {n} momentos del relato, en orden. Cada momento = objeto con:
  - "text": 1-2 frases habladas, naturales. NÚMEROS SIEMPRE EN PALABRAS en el texto hablado
    (ej. "mil novecientos setenta y cuatro", NUNCA "1974"). Nada de dígitos en el texto.
  - "imgs": EXACTAMENTE 2 términos de búsqueda en inglés. Las imágenes salen de WIKIPEDIA, así que
    cada término debe nombrar un SUJETO con artículo propio: una persona ("Benito Juarez"), un lugar
    ("Tenochtitlan"), o un hecho/cosa con nombre ("Execution of Emperor Maximilian", "Caravel"). NADA
    de escenas genéricas ("old man in desert", "firing squad") — Wikipedia no las encuentra. Si el
    momento no tiene un sujeto con nombre propio, usá el sujeto principal del relato (el "topic").

REGLA DURA 1 (exactitud): NO inventes ni exageres. Un verificador estricto RECHAZA el episodio ENTERO
si UN solo dato es falso, exagerado o dudoso. Jugá a lo seguro: contá solo lo comprobable.

REGLA DURA 2 (remate): el ÚLTIMO momento NO lleva llamado a la acción hablado (nada de "Seguime",
"suscribite", etc.); cierra con el relato mismo. El cierre a cámara es la "pregunta" en pantalla.

REGLA DURA 3 (sujeto fijo): el relato es SOBRE {subject} —el de la fuente—. NO inventes ni cambies a
otro caso parecido. El "topic" que devuelvas tiene que ser ese sujeto.

REGLA DURA 4 (arranque in-medias-res): abrí SIEMPRE en la anomalía o el gancho, NUNCA con la fecha
o el año ("En mil...", "En el año...", "En el siglo..."). Si el año importa, va MÁS ADELANTE en el
relato, jamás en la primera frase.

REGLA DURA 5 (grounding, LA MÁS IMPORTANTE): el relato tiene que poder verificarse FRASE POR FRASE
contra los HECHOS de arriba. NO agregues NADA que no esté explícito en esa fuente: ni cifras
(cantidades, fechas, medidas), ni nombres, ni lugares, ni detalles técnicos, por más que creas
saberlos. Si la fuente no lo dice, NO va. Ante la duda, preferí una frase general y cierta antes que
una específica y arriesgada. No completes huecos con tu memoria: contá SOLO lo que la fuente respalda.

El relato completo (sumando los momentos) debe tener entre cien y ciento sesenta y cinco palabras.
Devolvé SOLO el JSON del episodio nuevo."""


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip().lower())


def parse_story(raw: str) -> dict:
    text = (raw or "").strip()
    if text.startswith("```"):
        text = text.split("```", 2)[1]
        if text.startswith("json"):
            text = text[4:]
        text = text.strip()
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end == -1:
        raise ValueError(f"No se encontró JSON: {raw[:120]!r}")
    data = json.loads(text[start:end + 1])
    missing = [k for k in _REQUIRED if k not in data]
    if missing:
        raise ValueError(f"Faltan claves: {missing}")
    return data


def validate_story(st: dict) -> None:
    for k in ("titulo", "resumen", "topic"):
        if not str(st.get(k, "")).strip():
            raise ValueError(f"'{k}' vacío")
    if not str(st.get("pregunta", "")).strip().endswith("?"):
        raise ValueError("'pregunta' no termina en signo de pregunta")
    segs = st.get("segments")
    if not isinstance(segs, list) or not (MIN_SEGS <= len(segs) <= MAX_SEGS):
        raise ValueError(f"segments debe tener entre {MIN_SEGS} y {MAX_SEGS} momentos")
    for s in segs:
        if not str(s.get("text", "")).strip():
            raise ValueError("momento sin texto")
        if not isinstance(s.get("imgs"), list) or len(s["imgs"]) != 2:
            raise ValueError(f"momento sin exactamente 2 imágenes: {s.get('imgs')}")
        if re.search(r"\d", s["text"]):          # el texto hablado lleva números en palabras
            raise ValueError(f"momento con dígitos en el texto: {s['text'][:60]!r}")
        if _ANIO_ROTO.search(s["text"].lower()):  # "mil ocho treinta" por 1830: la voz lo lee tal cual
            raise ValueError(f"año mal formado en el texto: {s['text'][:60]!r}")
    if "eguime" in segs[-1]["text"]:              # sin CTA hablada en el remate (fórmula §7/§9)
        raise ValueError("el remate tiene un llamado a la acción hablado")
    # §2/§9.7 in-medias-res: NUNCA abrir con la fecha; la anomalía/gancho va primero. El judge
    # factual no mira el formato, así que este guard determinista lo corta en generación (mismo
    # criterio que tests/test_formula.py::test_aperturas_in_medias_res).
    primera = segs[0]["text"]
    if (primera.startswith(("En el año", "En el siglo", "En 19", "En 20"))
            or " mil " in f" {primera[:70].lower()}"):
        raise ValueError(f"abre con fecha/año (viola in-medias-res §2/§9.7): {primera[:50]!r}")
    palabras = sum(len(s["text"].split()) for s in segs)
    if not (MIN_WORDS <= palabras <= MAX_WORDS):
        raise ValueError(f"{palabras} palabras (fuera de {MIN_WORDS}-{MAX_WORDS})")


def _subject_of(ep: dict) -> str:
    """Sujeto corto de un episodio hardcodeado para el ejemplo (no hay campo 'topic' a mano)."""
    base = (ep.get("resumen") or ep.get("titulo") or "").split(",")[0]
    return " ".join(base.split()[:8])


def _fewshot(series_module, k: int = 2) -> str:
    """Bloque few-shot con los episodios hardcodeados reales (estándar de oro), serializados en el
    MISMO formato de salida que el modelo debe producir."""
    parts = getattr(series_module, "PARTS", {})
    ejemplos = []
    for key in sorted(parts)[:k]:
        ep = parts[key]
        segs = [{"text": s["text"], "imgs": list(s.get("imgs", []))}
                for s in ep.get("segments", [])]
        ejemplos.append(json.dumps(
            {"pregunta": ep.get("pregunta", "¿?"), "titulo": ep.get("titulo", ""),
             "resumen": ep.get("resumen", ""), "topic": _subject_of(ep), "segments": segs},
            ensure_ascii=False))
    return "\n\n".join(ejemplos)


def hardcoded_subjects(series_module) -> set:
    return {norm(ep["titulo"]) for ep in getattr(series_module, "PARTS", {}).values()
            if ep.get("titulo")}


def used_subjects(channel: str, series_module) -> set:
    from autoscripts import db
    return hardcoded_subjects(series_module) | db.story_topics_db(channel)


def _palabras(s: str) -> list:
    sin_acentos = "".join(ch for ch in unicodedata.normalize("NFKD", s or "") if not unicodedata.combining(ch))
    return re.findall(r"[^\W\d_]+", sin_acentos)


def _nombre_propio(topic: str) -> str:
    """La última palabra con mayúscula que identifica al sujeto ("Dyatlov" en "Dyatlov Pass incident",
    "Earhart" en "Amelia Earhart"), en minúscula. Vacío si no hay ninguna."""
    nombres = [p.lower() for p in _palabras(topic)
               if p[0].isupper() and len(p) >= 5 and p.lower() not in _GENERICAS]
    return nombres[-1] if nombres else ""


def is_duplicate(topic: str, used: set) -> bool:
    t = norm(topic)
    if not t:
        return True
    usados = {norm(u) for u in used} - {""}
    if any(t in u or u in t for u in usados):
        return True
    # El tema suele venir en inglés y los títulos curados en español: "Isdal Woman" no calza con "La
    # mujer de Isdal" como frase, pero sí por su nombre propio.
    nombre = _nombre_propio(topic)
    return bool(nombre) and any(nombre in _palabras(u) for u in usados)


def generate_story(client, model, series_module, instr: str, avoid_subjects: list,
                   n_segs: int = 5, hint: str = "", max_subject_tries: int = 5,
                   max_parse_tries: int = 2) -> tuple[dict, str]:
    """Grounded: propone un sujeto, trae sus hechos de Wikipedia y escribe el relato pegado a ellos.
    Devuelve (story, source). RuntimeError si no encuentra un sujeto con articulo tras varios intentos."""
    from src.wiki_facts import fetch_source
    used = set(avoid_subjects)
    avoid = list(avoid_subjects)
    for _ in range(max_subject_tries):
        try:
            subject = propose_subject(client, model, hint, avoid)
        except ValueError:
            continue                       # respuesta vacía -> otro intento, no cortar el episodio
        if is_duplicate(subject, used):
            continue
        used.add(norm(subject))            # no reproponer/re-buscar este sujeto en los siguientes intentos
        avoid.append(subject)
        source = fetch_source(subject)
        if not source:
            continue                       # sin articulo -> probar otro sujeto
        prompt = _PROMPT.format(examples=_fewshot(series_module), instr=instr, n=n_segs,
                                subject=subject, source=source)
        for _ in range(max_parse_tries):       # el modelo a veces devuelve JSON roto -> reintentar
            try:
                # temperature baja = se pega mas a la fuente y rompe menos el JSON
                st = parse_story(_chat(client, model, prompt, temperature=0.4, **_reserva(prompt)))
                validate_story(st)
                return st, source
            except ValueError:
                continue
    raise RuntimeError("no se pudo generar un relato valido con fuente de Wikipedia")
