"""Qué música usa el formato "in this town everybody… except me" / "en este pueblo todos… menos yo".
    python -m anim3d.inthistown.musica
Baja SOLO la metadata (sin video) de los Shorts más vistos de cada búsqueda y cuenta la canción que YouTube
detecta ("track"/"artist" en la info de yt-dlp). Deja revision/inthistown/musica/relevamiento.md."""
import collections
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "revision" / "inthistown" / "musica"
BUSQUEDAS = ["in this town everybody except me", "in this town everyone except me animation",
             "en este pueblo todos menos yo", "en esta ciudad todos menos yo animacion"]

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    DEST.mkdir(parents=True, exist_ok=True)
    filas, cuenta = [], collections.Counter()
    for q in BUSQUEDAS:
        r = subprocess.run([sys.executable, "-m", "yt_dlp", "-j", "--skip-download", "--no-warnings",
                            f"ytsearch15:{q} #shorts"], capture_output=True, text=True, encoding="utf-8", errors="replace")
        for ln in r.stdout.splitlines():
            j = json.loads(ln)
            if (j.get("duration") or 999) > 90:
                continue
            tema = f"{j.get('track') or '?'} — {j.get('artist') or j.get('creator') or '?'}"
            cuenta[tema] += 1
            filas.append((j.get("view_count") or 0, j.get("channel"), j.get("title"), tema, j.get("webpage_url")))
    filas.sort(reverse=True)
    md = ["# Relevamiento de música del formato\n", "| canción detectada | veces |", "|---|---|"]
    md += [f"| {t} | {n} |" for t, n in cuenta.most_common()]
    md += ["\n| vistas | canal | título | canción | link |", "|---|---|---|---|---|"]
    md += [f"| {v:,} | {c} | {t} | {m} | {u} |" for v, c, t, m, u in filas[:40]]
    (DEST / "relevamiento.md").write_text("\n".join(md), encoding="utf-8")
    print(DEST / "relevamiento.md")
