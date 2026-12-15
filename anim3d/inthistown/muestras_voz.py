"""Muestras de voz para Lola (inthistown): 4 voces de Gemini x 2 idiomas, el mismo texto en cada una.
    python -m anim3d.inthistown.muestras_voz
Deja revision/inthistown/muestras_voz/<idioma>_<voz>.mp3 para que el usuario elija de oído."""
import subprocess
import sys
from pathlib import Path

from anim3d.voz_gemini import sintetizar

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "revision" / "inthistown" / "muestras_voz"
VOCES = ("Leda", "Kore", "Aoede", "Zephyr")
DIRECCION_LOLA = {
    "es": ("Eres Lola, una nena de diez años, picante y divertida, que le cuenta a la cámara algo absurdo de su pueblo. "
           "Español latinoamericano neutro, de tú, sin rasgos regionales. Voz joven y con mucha energía, sarcástica cuando "
           "dice 'menos yo', con cambios de tono rápidos, risas contenidas y pausas cómicas antes del remate. Lee SOLO este texto:"),
    "en": ("You are Lola, a sassy ten-year-old girl telling the camera something absurd about her town. American English. "
           "Young, high-energy voice, deadpan and sarcastic on 'except me', quick changes in tone, comic pause before the punchline. "
           "Read ONLY this text:"),
}
TEXTO = {
    "es": "En este pueblo todos se levantan a las cinco de la mañana para correr… menos yo. Así que pusieron una alarma en la plaza. Así que yo puse una más fuerte.",
    "en": "In this town everybody wakes up at 5 a.m. to go running… except me. So they put an alarm in the town square. So I got a louder one.",
}

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    DEST.mkdir(parents=True, exist_ok=True)
    for idioma, texto in TEXTO.items():
        for voz in VOCES:
            mp3 = DEST / f"{idioma}_{voz}.mp3"
            if mp3.exists():
                continue                                   # retomable: la cuota gratis es chica
            wav = sintetizar(texto, voz, DEST / f"{idioma}_{voz}.wav", direccion=DIRECCION_LOLA[idioma])
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-b:a", "128k", str(mp3)], check=True)
            wav.unlink()
            print("ok", mp3.name)
