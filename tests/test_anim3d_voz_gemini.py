"""Alineación guion -> tiempos de Whisper para la voz de Gemini (anim3d/voz_gemini.py)."""
from anim3d.voz_gemini import alinear
from src.transcribe import Word


def _w(texto, s):
    return Word(start=s, end=s + 0.3, text=texto)


def test_conteo_igual_usa_los_tiempos_de_whisper():
    asr = [_w("Dos", 0.0), _w("aviones", 0.4), _w("cayeron.", 0.9)]
    assert alinear(["Dos", "aviones", "cayeron."], asr) == [(0.0, 0.3), (0.4, 0.7), (0.9, 1.2)]


def test_ignora_tildes_mayusculas_y_signos():
    asr = [_w("¿Por", 0.0), _w("que", 0.4)]
    assert alinear(["por", "qué?"], asr) == [(0.0, 0.3), (0.4, 0.7)]


def test_numero_en_cifras_se_reparte_entre_vecinos():
    # el guion dice "mil novecientos" y Whisper escribe "1900": esas dos palabras caen entre "en" y "cayó"
    asr = [_w("en", 0.0), _w("1900", 0.5), _w("cayó", 1.5)]
    t = alinear(["en", "mil", "novecientos", "cayó"], asr)
    assert t[0] == (0.0, 0.3) and t[3] == (1.5, 1.8)
    assert 0.3 <= t[1][0] < t[2][0] < 1.5 and t[2][1] <= 1.5


def test_tiempos_nunca_retroceden():
    asr = [_w("a", 0.0), _w("b", 0.5), _w("x", 1.0), _w("d", 1.5)]
    t = alinear(["a", "b", "c", "d", "e"], asr)
    inicios = [s for s, _ in t]
    assert inicios == sorted(inicios)
