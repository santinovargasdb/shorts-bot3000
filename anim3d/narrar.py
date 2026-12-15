"""Voz + tiempos + subtítulos de un episodio 3D. La animación se arma DESPUÉS, sobre estos
tiempos: cada frase del guion es un "paso" de la escena y dura lo que dura su audio.

    python -m anim3d.narrar alcatraz

Lee anim3d/episodes/<ep>/guion.json y deja en anim3d/out/<ep>/:
  narration.m4a   la voz completa (voz del canal; velocidad = "rate" del guion o la del canal)
  timing.json     inicio/fin de cada frase y de cada palabra (lo lee la escena)
  captions.ass    subtítulos de UNA palabra, blancos, al medio (como los canales de referencia)

Ritmo (medido contra @hastaquefuncione3d el 26-nov-2026: 3,3 palabras/s, pausa máxima 0,6 s):
la voz de edge-tts deja más de un segundo en cada punto, así que acá toda pausa se recorta a
MAX_GAP. Sin eso el primer episodio quedó en 2,66 palabras/s y "muy pausado".
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

from src import config as cfg
from src.subtitles import build_ass
from src.transcribe import Word

HERE = Path(__file__).resolve().parent
MAX_GAP = 0.36          # ninguna pausa dentro de una frase dura más que esto
PAUSE = 0.16            # aire entre una frase y la siguiente

# Sube y baja de la voz (2-dic-2026: vidIQ marcó que la voz suena igual en "se partieron en el aire" que en
# todo lo demás). edge-tts no acepta SSML, pero sí velocidad/tono/volumen por llamada, y cada frase es una
# llamada: el guion puede marcar `tonos` (lista alineada con `frases`; lo que falta es "normal").
# rate y volume en %, pitch en Hz (sobre la voz del canal), antes = silencio dramático previo en segundos.
# 7-dic-2026: se probó AMPLIAR el pitch (±12-20 Hz) para imitar el rango de los outliers y el usuario lo rechazó:
# "suena a slowed, antinatural, como si el video estuviera roto". Forzar el tono de una voz plana no sirve; lo que
# tienen los outliers es una voz de IA que ya es expresiva. No volver a subir estos valores.
TONOS = {
    "normal":  {"rate": 0,   "pitch": 0,  "volume": 0,  "antes": 0.0},
    "intriga": {"rate": -8,  "pitch": -6, "volume": -4, "antes": 0.12},   # suspenso: más lenta y grave
    "tension": {"rate": 6,   "pitch": 3,  "volume": 4,  "antes": 0.0},    # se acelera: "pero…", la amenaza
    "impacto": {"rate": -6,  "pitch": 8,  "volume": 10, "antes": 0.45},   # la revelación: silencio y fuerza
    "remate":  {"rate": -10, "pitch": -3, "volume": 2,  "antes": 0.35},   # cierre, pausado
}


def _pct(v: str) -> int:
    return int(str(v).strip().rstrip("%") or 0)


def prosodia(base_rate: str, tono: str) -> dict:
    """Parámetros de edge-tts + silencio previo para una frase con ese tono."""
    if tono not in TONOS:
        raise ValueError(f"tono desconocido: {tono!r} (usá {', '.join(TONOS)})")
    t = TONOS[tono]
    return {"rate": f"{_pct(base_rate) + t['rate']:+d}%", "pitch": f"{t['pitch']:+d}Hz",
            "volume": f"{t['volume']:+d}%", "antes": t["antes"]}


def tonos_de(guion: dict) -> list[str]:
    """Un tono por frase (lista alineada con `frases`; si falta, "normal")."""
    tonos = list(guion.get("tonos") or [])
    n = len(guion["frases"])
    if len(tonos) > n:
        raise ValueError(f"`tonos` tiene {len(tonos)} elementos y hay {n} frases")
    return [t or "normal" for t in tonos] + ["normal"] * (n - len(tonos))


def cola_de(guion: dict) -> float:
    """Silencio al final (segundos) para el cartel de cierre sin voz: `cola_s` del guion, o 1,8 s si el
    episodio es de la prueba "compartir" (4-dic-2026; antes había que pegarlo a mano tras cada narrar)."""
    if "cola_s" in guion:
        return float(guion["cola_s"])
    return 1.8 if guion.get("variante") == "compartir" else 0.0


CAPTION = {"font": "Montserrat Black", "font_size": 84, "margin_v": 720, "outline": 6, "shadow": 2,
           "uppercase": False, "highlight_color": "&H00FFFFFF"}


def _dur(path: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def _synth_words(text: str, mp3: Path, voice: str, rate: str, pitch: str = "+0Hz",
                 volume: str = "+0%") -> list[Word]:
    """Como src.tts.synthesize pero pidiendo los tiempos por PALABRA: las versiones nuevas de
    edge-tts dan tiempos por oración salvo que se pida boundary='WordBoundary' (sin eso el
    subtítulo salía vacío). El resto del motor no lo nota porque alinea con Whisper."""
    import asyncio
    import edge_tts

    async def run() -> list[Word]:
        try:
            com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume=volume,
                                       boundary="WordBoundary")
        except TypeError:                           # edge-tts viejo: ya da palabras por defecto
            com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume=volume)
        ws: list[Word] = []
        with open(mp3, "wb") as f:
            async for chunk in com.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    s = chunk["offset"] / 1e7
                    ws.append(Word(start=s, end=s + chunk["duration"] / 1e7, text=chunk["text"]))
        return ws
    return asyncio.run(run())


def tighten(words: list[Word], max_gap: float = MAX_GAP) -> tuple[list[tuple[float, float]], list[Word]]:
    """Qué tramos del audio se conservan y dónde queda cada palabra después de recortar las
    pausas largas (se deja max_gap/2 de aire a cada lado del corte)."""
    keep, out, cut = [], [], 0.0
    seg_start = max(0.0, words[0].start - 0.04)
    offset = seg_start                              # cuánto audio se quitó antes de la palabra actual
    for i, w in enumerate(words):
        out.append(Word(start=w.start - offset, end=w.end - offset, text=w.text))
        nxt = words[i + 1] if i + 1 < len(words) else None
        if nxt and nxt.start - w.end > max_gap:
            a, b = w.end + max_gap / 2, nxt.start - max_gap / 2
            keep.append((seg_start, a)); seg_start = b; offset += b - a
    keep.append((seg_start, words[-1].end + 0.06))
    return keep, out


PPS_OBJETIVO = 3.35    # palabras/s a las que se lleva la voz de Gemini (habla más lento que edge-tts)
ATEMPO_MAX = 1.25      # más rápido que esto ya se nota acelerado


def _narrar_gemini(guion: dict, out: Path, cola: float) -> tuple[list[dict], list[Word]]:
    """Voz de Gemini ("voz": "gemini:Puck"): todo el guion en una llamada, tiempos por Whisper alineados al guion,
    pausas largas recortadas como con edge-tts y ritmo llevado a ~3,35 palabras/s. Deja out/narration.m4a."""
    from anim3d.render import candado
    from anim3d.voz_gemini import alinear, sintetizar
    from src.transcribe import transcribe_words

    textos = guion["frases"]
    crudo = sintetizar(" ".join(textos), guion["voz"].split(":", 1)[1], out / "gemini.wav",
                       direccion=guion.get("direccion"))
    tokens = [t for f in textos for t in f.split()]
    with candado("whisper"):                         # dos Whisper a la vez + un render revientan los 8 GB
        asr = transcribe_words(crudo, language=guion.get("idioma", "es"))
    tiempos = alinear(tokens, asr)
    keep, ws = tighten([Word(start=s, end=e, text=t) for t, (s, e) in zip(tokens, tiempos)])
    habla = ws[-1].end - ws[0].start
    sel = "+".join(f"between(t\\,{a:.3f}\\,{b:.3f})" for a, b in keep)
    # atempo multiplica la velocidad: si habla a 2,8 palabras/s, 3,35/2,8 = 1,2. Nunca más lento, tope 1,25.
    tempo = min(max(PPS_OBJETIVO * habla / len(ws), 1.0), ATEMPO_MAX) if habla > 0 else 1.0
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(crudo), "-af",
                    f"aselect='{sel}',asetpts=N/SR/TB,atempo={tempo:.4f},apad=pad_dur={cola + 0.1}",
                    "-ar", "44100", "-ac", "2", "-c:a", "aac", "-b:a", "160k", str(out / "narration.m4a")], check=True)
    crudo.unlink(missing_ok=True)
    words = [Word(start=w.start / tempo, end=w.end / tempo, text=w.text) for w in ws]
    duracion = _dur(out / "narration.m4a")
    frases, k = [], 0
    tonos = tonos_de(guion)
    for i, texto in enumerate(textos):
        n = len(texto.split())
        ini = 0.0 if i == 0 else words[k].start - 0.05
        frases.append({"start": round(max(ini, 0.0), 3), "text": texto, "tono": tonos[i]})
        k += n
    for i, f in enumerate(frases):
        f["end"] = frases[i + 1]["start"] if i + 1 < len(frases) else round(duracion, 3)
    return frases, words


def narrar(episode: str) -> dict:
    guion = json.loads((HERE / "episodes" / episode / "guion.json").read_text(encoding="utf-8"))
    channel = cfg.load_channel(guion["canal"])
    rate = guion.get("rate") or channel["tts_rate"]
    out = HERE / "out" / episode
    out.mkdir(parents=True, exist_ok=True)

    cola = cola_de(guion)
    frases, words, wavs, t = [], [], [], 0.0
    n = len(guion["frases"])
    if str(guion.get("voz", "")).startswith("gemini:"):
        frases, words = _narrar_gemini(guion, out, cola)
    for i, (text, tono) in enumerate(zip(guion["frases"], tonos_de(guion)) if not frases else ()):
        p = prosodia(rate, tono)
        mp3 = out / f"f{i:02d}.mp3"
        raw = _synth_words(text, mp3, voice=channel["tts_voice"], rate=p["rate"], pitch=p["pitch"], volume=p["volume"])
        if not raw:
            raise RuntimeError(f"edge-tts no devolvió tiempos de palabra para la frase {i + 1}")
        keep, ws = tighten(raw)
        sel = "+".join(f"between(t\\,{a:.3f}\\,{b:.3f})" for a, b in keep)
        wav = out / f"f{i:02d}.wav"
        antes = p["antes"] if i else 0.0           # el gancho arranca sin silencio
        delay = f"adelay=delays={int(antes * 1000)}:all=1," if antes else ""
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(mp3), "-af",
                        f"aselect='{sel}',asetpts=N/SR/TB,{delay}apad=pad_dur={PAUSE + (cola if i == n - 1 else 0)}",
                        "-ar", "44100", "-ac", "2", str(wav)], check=True)
        d = _dur(wav)
        # La frase arranca con su silencio (la escena puede usarlo para el "riser" antes de la revelación).
        frases.append({"start": round(t, 3), "end": round(t + d, 3), "text": text, "tono": tono})
        words += [Word(start=t + antes + w.start, end=t + antes + w.end, text=w.text) for w in ws]
        wavs.append(wav)
        t += d

    if wavs:                                        # edge-tts: una pista por frase; Gemini ya dejó narration.m4a
        (out / "alist.txt").write_text("".join(f"file '{w.name}'\n" for w in wavs), encoding="utf-8")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "alist.txt",
                        "-c:a", "aac", "-b:a", "160k", "narration.m4a"], cwd=str(out), check=True)
    duration = _dur(out / "narration.m4a")

    # Una palabra por vez, con mayúscula inicial (el guion va en minúsculas salvo nombres).
    shown = [Word(start=w.start, end=w.end, text=w.text[:1].upper() + w.text[1:]) for w in words]
    if guion.get("subtitulo_minuscula"):            # inthistown: como el formato de referencia ("next", "partying")
        shown = [Word(start=w.start, end=w.end, text=w.text.lower().strip(".,;:!?…¿¡\"«»")) for w in words]
    build_ass(shown, out / "captions.ass", caption={**channel["caption"], **CAPTION, **guion.get("caption", {})},
              target_width=1080, target_height=1920, clip_duration=duration, max_words=1,
              boundaries=[f["start"] for f in frases])

    timing = {"duration": round(duration, 3), "frases": frases,
              "words": [{"start": round(w.start, 3), "end": round(w.end, 3), "text": w.text} for w in words]}
    if cola:                                        # fin de la voz: ahí entra el cartel sin voz (variante "compartir")
        timing["voz_fin"] = round(min(words[-1].end + 0.15, duration), 3)
    (out / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1), encoding="utf-8")
    for f in [*out.glob("f*.mp3"), *wavs, out / "alist.txt"]:
        f.unlink(missing_ok=True)
    return timing


if __name__ == "__main__":
    for _st in (sys.stdout, sys.stderr):
        try:
            _st.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass
    tm = narrar(sys.argv[1] if len(sys.argv) > 1 else "alcatraz")
    for i, f in enumerate(tm["frases"], 1):
        print(f"{i:2}. {f['start']:6.2f} -> {f['end']:6.2f}  ({f['end'] - f['start']:.1f}s)  {f['text'][:60]}")
    ws = tm["words"]
    gaps = [b["start"] - a["end"] for a, b in zip(ws, ws[1:])]
    print(f"total: {tm['duration']:.1f}s | {len(ws)} palabras = {len(ws) / tm['duration']:.2f} palabras/s | pausa máxima {max(gaps):.2f}s")
