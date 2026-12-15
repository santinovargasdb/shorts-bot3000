"""Muestras de voz 2 para Lola (inthistown): 7 voces de Gemini en español con acento mexicano explícito.
    python -m anim3d.inthistown.muestras_voz2
Retomable (saltea las que ya están). Recorta con Whisper la dirección que la voz lee en voz alta.
Deja revision/inthistown/muestras_voz2/es_gemini_<voz>.mp3 para que el usuario elija de oído."""
import subprocess
import sys
from pathlib import Path

from anim3d.render import candado
from anim3d.voz_gemini import _norm, sintetizar
from src.transcribe import transcribe_words

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "revision" / "inthistown" / "muestras_voz2"
VOCES = ("Leda", "Zephyr", "Autonoe", "Laomedeia", "Callirrhoe", "Sadachbia", "Despina")
# sin palabras del texto: la voz lee la dirección y hay que poder recortarla
DIRECCION = ("Interpreta a una chica de catorce años, pícara y segura de sí misma, que relata una anécdota propia. "
             "Acento mexicano de Ciudad de México, nada rioplatense. Ritmo rápido, tono seco y sarcástico, sin cantar.")
TEXTO = ("En este pueblo todos tienen perro… menos yo. Yo tengo una paloma. Se llama Tito. Y cuando lo llamo, viene volando. "
         "La alcaldesa me miró. Nadie dijo nada. Y al otro día, todo el pueblo quería una paloma.")
INICIO = ["en", "este", "pueblo"]

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    DEST.mkdir(parents=True, exist_ok=True)
    for voz in VOCES:
        mp3 = DEST / f"es_gemini_{voz}.mp3"
        if mp3.exists():
            continue
        try:
            wav = sintetizar(TEXTO, voz, DEST / f"es_gemini_{voz}.wav", direccion=DIRECCION)
        except RuntimeError as e:
            print(voz, "sin cuota:", str(e)[-60:])
            break
        with candado("whisper"):
            ws = transcribe_words(wav, language="es")
        n = [_norm(w.text) for w in ws]
        i = next((k for k in range(len(n) - 2) if n[k:k + 3] == INICIO), 0)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(ws[i].start - 0.12, 0):.2f}", "-i", str(wav),
                        "-b:a", "128k", str(mp3)], check=True)
        wav.unlink()
        print("ok", mp3.name, f"(recortados {ws[i].start:.1f} s)")
