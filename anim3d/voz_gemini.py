"""Voz de Gemini (Google) para los animados: más natural y expresiva que edge-tts (elegida por el usuario el
7-dic-2026, voz "Puck"). Edge-tts da tiempos por palabra; Gemini no, así que se sintetiza el guion ENTERO en una
sola llamada (también rinde mejor la cuota gratis) y los tiempos salen de Whisper, alineados palabra por palabra
contra el guion.

    sintetizar(texto, voz) -> wav mono 24 kHz
    alinear(tokens_guion, palabras_asr) -> [(inicio, fin)] por cada token del guion
"""
from __future__ import annotations

import base64
import difflib
import os
import re
import subprocess
import unicodedata
from pathlib import Path

MODELOS = ("gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts")
# Escrita de "tú" a propósito: en voseo ("Narrá…") la voz salía rioplatense ("shalvara") aunque pidiera neutro.
# Elegida por el usuario el 8-dic (muestras revision/muestras_voz/6_neutra_*). Puck = faceless/historia, Sadachbia = misterios.
DIRECCION = (
    "Eres un narrador profesional de documentales cortos para YouTube, con acento latinoamericano neutro de doblaje: "
    "sin ningún rasgo regional. Pronuncia la 'll' y la 'y' suaves, como en México o Colombia, nunca como 'sh'. "
    "Cuenta la historia con mucha expresividad: la voz sube y baja todo el tiempo, enfatiza las palabras clave, "
    "baja el tono y el ritmo para crear intriga, sube con sorpresa en los datos increíbles y deja una pausa "
    "dramática antes de cada revelación. Ritmo ágil, como quien cuenta algo fascinante. Lee SOLO este texto:")


def _claves() -> list[str]:
    try:
        from reddit_pipeline.env import load_env
        load_env()
    except Exception:
        pass
    claves = []
    for var in ("GEMINI_API_KEY", "GEMINI_API_KEY_2"):
        claves += [c.strip() for c in (os.environ.get(var) or "").split(",") if c.strip()]
    return claves


def sintetizar(texto: str, voz: str, salida: Path, direccion: str | None = None) -> Path:
    """Una sola llamada para todo el guion. Prueba cada clave y cada modelo antes de rendirse.
    `direccion` reemplaza a DIRECCION (inthistown: Lola, nena, ES/EN)."""
    import requests
    errores = []
    # GEMINI_TTS_SOLO_PRINCIPAL=1: los modelos de respaldo leen más lento (2,8 palabras/s, uvb76 8-dic); mejor esperar la cuota
    modelos = MODELOS[:1] if os.environ.get("GEMINI_TTS_SOLO_PRINCIPAL") == "1" else MODELOS
    for modelo in modelos:
        for clave in _claves():
            r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent",
                              params={"key": clave}, timeout=300, json={
                                  "contents": [{"parts": [{"text": f"{direccion or DIRECCION}\n\n{texto}"}]}],
                                  "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {
                                      "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voz}}}}})
            if r.status_code != 200:
                errores.append(f"{modelo}: HTTP {r.status_code}")
                continue
            cand = (r.json().get("candidates") or [{}])[0]
            try:
                dato = cand["content"]["parts"][0]["inlineData"]
            except (KeyError, IndexError):           # bloqueado (SAFETY/OTHER) o vacío: probar el siguiente
                errores.append(f"{modelo}: sin audio ({cand.get('finishReason', '?')})")
                continue
            m = re.search(r"rate=(\d+)", dato.get("mimeType", ""))
            pcm = salida.with_suffix(".pcm")
            pcm.write_bytes(base64.b64decode(dato["data"]))
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", m.group(1) if m else "24000",
                            "-ac", "1", "-i", str(pcm), str(salida)], check=True)
            pcm.unlink()
            print(f"voz gemini: {modelo}")
            return salida
    raise RuntimeError("Gemini TTS no respondió (" + "; ".join(errores[-3:]) + ")")


def _norm(t: str) -> str:
    t = unicodedata.normalize("NFD", t.lower())
    return re.sub(r"[^a-z0-9ñ]", "", "".join(c for c in t if unicodedata.category(c) != "Mn"))


def alinear(tokens: list[str], asr: list) -> list[tuple[float, float]]:
    """Tiempos para cada token del guion. Empareja por igualdad (sin tildes ni signos) con difflib y reparte en
    proporción los tramos sin pareja (números que Whisper escribe en cifras, palabras partidas o juntadas)."""
    a = [_norm(t) for t in tokens]
    b = [_norm(w.text) for w in asr]
    tiempos: list[tuple[float, float] | None] = [None] * len(tokens)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    bloques = sm.get_matching_blocks()
    for blk in bloques:
        for k in range(blk.size):
            w = asr[blk.b + k]
            tiempos[blk.a + k] = (w.start, w.end)
    # Tramos sin pareja: se reparten entre el fin del anterior y el inicio del siguiente emparejado.
    i, n = 0, len(tokens)
    t_ini = asr[0].start if asr else 0.0
    t_fin = asr[-1].end if asr else 0.0
    while i < n:
        if tiempos[i] is not None:
            i += 1
            continue
        j = i
        while j < n and tiempos[j] is None:
            j += 1
        desde = tiempos[i - 1][1] if i > 0 else t_ini
        hasta = tiempos[j][0] if j < n else t_fin
        hasta = max(hasta, desde)
        paso = (hasta - desde) / (j - i)
        for k in range(i, j):
            tiempos[k] = (desde + (k - i) * paso, desde + (k - i + 1) * paso)
        i = j
    return tiempos  # type: ignore[return-value]
