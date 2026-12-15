"""Motor anim3d para inthistown: idioma y dirección de voz por guion, carpetas de revisión."""
import json
from pathlib import Path

from anim3d import narrar, render, voz_gemini
from src import config as cfg


def test_carpetas_de_revision_por_idioma():
    assert render.CARPETA["inthistown_es"] == "es"
    assert render.CARPETA["inthistown_en"] == "en"


def test_canales_de_motor_existen():
    for c in ("inthistown_es", "inthistown_en"):
        ch = cfg.load_channel(c)
        assert ch["tts_rate"]


def test_sintetizar_usa_la_direccion_del_guion(monkeypatch, tmp_path):
    pedido = {}

    class R:
        status_code = 429

    def post(url, params, timeout, json):
        pedido["texto"] = json["contents"][0]["parts"][0]["text"]
        return R()

    monkeypatch.setattr("requests.post", post)
    monkeypatch.setattr(voz_gemini, "_claves", lambda: ["x"])
    monkeypatch.setenv("GEMINI_TTS_SOLO_PRINCIPAL", "1")
    try:
        voz_gemini.sintetizar("hola", "Leda", tmp_path / "a.wav", direccion="DIR LOLA")
    except RuntimeError:
        pass
    assert pedido["texto"].startswith("DIR LOLA\n\nhola")


def test_whisper_recibe_el_idioma_del_guion(monkeypatch, tmp_path):
    visto = {}
    monkeypatch.setattr(voz_gemini, "sintetizar", lambda t, v, s, direccion=None: (visto.update(dir=direccion), s)[1])

    def fake_asr(path, language=None, **kw):
        visto["lang"] = language
        from src.transcribe import Word
        return [Word(start=i * 0.3, end=i * 0.3 + 0.25, text=w) for i, w in enumerate("in this town".split())]

    monkeypatch.setattr("src.transcribe.transcribe_words", fake_asr)
    monkeypatch.setattr(narrar.subprocess, "run", lambda *a, **k: None)
    monkeypatch.setattr(narrar, "_dur", lambda p: 1.0)
    g = {"frases": ["in this town"], "voz": "gemini:Leda", "idioma": "en", "direccion": "DIR"}
    narrar._narrar_gemini(g, tmp_path, 0.0)
    assert visto == {"dir": "DIR", "lang": "en"}
