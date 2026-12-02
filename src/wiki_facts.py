# src/wiki_facts.py
"""Trae el resumen (intro) de un articulo de Wikipedia como texto plano, para GROUNDING de los
relatos de historia/misterios: el LLM escribe sobre hechos reales en vez de inventar. Reusa el
mismo trato de Wikipedia que src/stock.py (User-Agent, pacing anti-429, reintentos, cache)."""
from __future__ import annotations

import time

import requests

_UA = {"User-Agent": "shorts-bot/1.0 (https://github.com/santinovargasdb/shorts-bot3000)"}
_API = "https://{lang}.wikipedia.org/w/api.php"
_MIN_INTERVAL = 0.4          # seg minimos entre pedidos (cortesia anti-429)
_last_req = [0.0]
_CACHE: dict = {}            # subject -> resumen (o None)
_MIN_SOURCE_CHARS = 700      # ~110 palabras: el relato pide 100+; con menos, el modelo rellena inventando


def _pace() -> None:
    elapsed = time.monotonic() - _last_req[0]
    if elapsed < _MIN_INTERVAL:
        time.sleep(_MIN_INTERVAL - elapsed)
    _last_req[0] = time.monotonic()


def _extract_from_response(data: dict) -> str | None:
    """Texto del intro (prop=extracts) de la 1a pagina, o None si vacio."""
    pages = (data or {}).get("query", {}).get("pages", {})
    for pg in pages.values():
        extract = (pg.get("extract") or "").strip()
        if extract:
            return extract
    return None


def _query(lang: str, params: dict) -> dict | None:
    """Pedido a la API de Wikipedia con pacing y reintentos. None si falla."""
    url = _API.format(lang=lang)
    for attempt in range(4):
        try:
            _pace()
            r = requests.get(url, params=params, timeout=30, headers=_UA)
            if r.status_code == 429:
                time.sleep(2.0 * (attempt + 1)); continue
            r.raise_for_status()
            return r.json()
        except requests.RequestException:
            time.sleep(1.0 * (attempt + 1))
    return None


def _fetch_one(subject: str, lang: str) -> str | None:
    """Pide el intro de Wikipedia en UN idioma. None si no hay articulo/extract o si falla."""
    params = {"action": "query", "format": "json", "prop": "extracts",
              "exintro": 1, "explaintext": 1, "redirects": 1,
              "generator": "search", "gsrsearch": subject, "gsrlimit": 1}
    return _extract_from_response(_query(lang, params))


def _fetch_exact(subject: str, lang: str, intro: bool = True) -> str | None:
    """Intro del articulo cuyo TITULO es `subject` (sigue redirecciones). None si no existe, si es
    una desambiguacion o si falla. No busca: el 1er resultado de una busqueda puede ser otra cosa.
    intro=False trae el articulo entero (texto plano)."""
    params = {"action": "query", "format": "json", "prop": "extracts|pageprops",
              "ppprop": "disambiguation", "explaintext": 1, "redirects": 1,
              "titles": subject}
    if intro:
        params["exintro"] = 1
    pages = ((_query(lang, params) or {}).get("query") or {}).get("pages") or {}
    for pg in pages.values():
        if "missing" not in pg and "disambiguation" not in pg.get("pageprops", {}):
            return (pg.get("extract") or "").strip() or None
    return None


def fetch_summary(subject: str, lang: str = "es", max_chars: int = 2000) -> str | None:
    """Resumen (intro) de Wikipedia para `subject`, texto plano capeado a `max_chars`. Prueba
    `lang` (es por defecto) y cae a ingles. None si no hay articulo en ninguno. Cachea el resultado."""
    subject = (subject or "").strip()
    if not subject:
        return None
    if subject in _CACHE:
        return _CACHE[subject]
    result = _fetch_one(subject, lang)
    if not result and lang != "en":
        result = _fetch_one(subject, "en")
    if result:
        result = result[:max_chars].strip()
    _CACHE[subject] = result
    return result


def fetch_source(subject: str, max_chars: int = 2000) -> str | None:
    """Fuente para un relato de historia/misterios: el intro mas largo entre el articulo de titulo
    exacto en es y en en. None si no hay ninguno o si es tan corto que el relato tendria que inventar."""
    subject = (subject or "").strip()
    if not subject:
        return None
    key = f"source:{subject}"
    if key in _CACHE:
        return _CACHE[key]
    intros = {lang: _fetch_exact(subject, lang) for lang in ("es", "en")}
    best = max((t for t in intros.values() if t), key=len, default="")
    # Muchos casos reales tienen un intro de 3-4 frases (Villisca axe murders: 461 caracteres) y se
    # descartaban: misterios agotaba los 5 sujetos y no generaba nada. Ahí se lee el cuerpo del
    # articulo: más hechos reales para el relato, no menos.
    if len(best) < _MIN_SOURCE_CHARS:
        for lang in ("en", "es"):
            if intros[lang]:
                full = _fetch_exact(subject, lang, intro=False) or ""
                if len(full) > len(best):
                    best = full
    result = best[:max_chars].strip() if len(best) >= _MIN_SOURCE_CHARS else None
    _CACHE[key] = result
    return result
