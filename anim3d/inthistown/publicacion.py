"""Fila de publicación de Pueblo Huss (es) y Huss Town (en): lee publicacion.json y arma las "partes" que
consume daily_post (misma interfaz que series_whatonearth / series_streamers_*: video PRE-RENDERIZADO).

Regla del orden: PARTS trae las partes cuyo mp4 ya existe, y la serie declara ORDEN_ESTRICTO = True: daily_post
(_next_available_part) toma EXACTAMENTE la parte que toca; si su mp4 todavía no existe, saltea el turno en vez de
adelantar una parte posterior. Cuando aparece el mp4, sigue solo.

Carril rápido (tendencias): una entrada con "adelantar": "AAAA-MM-DD" (se agrega al FINAL con la parte siguiente,
como cualquier otra) sale en el primer turno de cada plataforma desde esa fecha, apenas existe su mp4, sin mover
el contador de la fila; cuando la fila llega a su número, ya está posteada y se saltea. Sin fecha válida, no adelanta.
ANTES de guardar un cambio en publicacion.json: correr `python daily_post.py --channel <canal> --dry-run` en los dos
canales y comprobar qué parte sale en el próximo turno. Usa el mismo mecanismo de prioridad que
daily_post tiene para los clips (priority + prio_rank).
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ARCHIVO = Path(__file__).with_name("publicacion.json")


def leer(path: Path = ARCHIVO) -> dict:
    datos = json.loads(Path(path).read_text(encoding="utf-8"))
    partes = [e["parte"] for e in datos["episodios"]]
    if partes != list(range(1, len(partes) + 1)):
        raise ValueError(f"{path}: las partes tienen que ir 1, 2, 3... sin huecos ni repetidos (hay {partes})")
    return datos


def adelantar_activo(e: dict, hoy: date | None = None) -> bool:
    """El carril rápido exige FECHA: "adelantar": "AAAA-MM-DD" (sale desde ese día). Un "adelantar": true sin fecha
    no hace nada: el 11-dic-2026 un true suelto hizo que un ultracorto saliera ANTES que la parte 1 del lanzamiento."""
    valor = e.get("adelantar")
    if not isinstance(valor, str):
        return False
    try:
        desde = date.fromisoformat(valor)
    except ValueError:
        return False
    return (hoy or date.today()) >= desde


def video_de(ep: str, idioma: str, carpeta: Path) -> Path | None:
    """mp4 del episodio en la carpeta: '<n>_<ep>_<idioma>.mp4' (el número del render no importa) o
    '<ep>_<idioma>.mp4'. Si hay varios (re-render), el más nuevo."""
    candidatos = list(carpeta.glob(f"*_{ep}_{idioma}.mp4"))
    exacto = carpeta / f"{ep}_{idioma}.mp4"
    if exacto.exists():
        candidatos.append(exacto)
    candidatos = [c for c in candidatos if c.stat().st_size > 0]
    return max(candidatos, key=lambda c: c.stat().st_mtime) if candidatos else None


class Fila:
    """Una fila por canal. Expone lo que el módulo `series` necesita."""

    def __init__(self, canal: str, path: Path = ARCHIVO, root: Path = ROOT):
        datos = leer(path)
        cfg = datos["canales"][canal]
        self.canal = canal
        self.idioma: str = cfg["idioma"]
        self.hashtags: list[str] = list(cfg["hashtags"])
        self.primer_comentario: str = cfg["primer_comentario"]
        self.carpeta = Path(root) / cfg["carpeta"]
        self.episodios: list[dict] = datos["episodios"]
        self.parts: dict[int, dict] = {}
        for e in self.episodios:
            video = video_de(e["ep"], self.idioma, self.carpeta) if self.carpeta.exists() else None
            if video is None:                          # todavía sin render: no se ofrece (y no se adelanta otra)
                continue
            meta = e[self.idioma]
            self.parts[e["parte"]] = {"ep": e["ep"], "titulo": meta["titulo"], "descripcion": meta["descripcion"],
                                      "resumen": meta["descripcion"], "video_path": str(video)}
            if adelantar_activo(e):                     # carril rápido: sale antes que la fila sin renumerarla
                self.parts[e["parte"]].update(priority=True, prio_rank=0)
            portada = meta.get("portada_s")             # segundo del cuadro de portada del Reel (opcional)
            if portada is not None:
                self.parts[e["parte"]]["portada_ms"] = round(float(portada) * 1000)

    def descripcion(self, parte: int) -> str:
        return f"{self.parts[parte]['descripcion']}\n\n{' '.join(self.hashtags)}"

    def video_path_for(self, parte: int) -> str:
        """Ruta del mp4 + su .json hermano (lo leen upload_from_folder y _ig_caption). El .json se reescribe
        siempre desde publicacion.json, así un título corregido llega aunque el mp4 ya exista."""
        video = Path(self.parts[parte]["video_path"])
        info = {"title": self.parts[parte]["titulo"], "description": self.descripcion(parte),
                "hashtags": self.hashtags, "language": self.idioma}
        if "portada_ms" in self.parts[parte]:
            info["portada_ms"] = self.parts[parte]["portada_ms"]
        meta = video.with_suffix(".json")
        nuevo = json.dumps(info, ensure_ascii=False)
        if not meta.exists() or meta.read_text(encoding="utf-8") != nuevo:
            meta.write_text(nuevo, encoding="utf-8")
        return str(video)

    def sin_parte_msg(self, want: int) -> str:
        e = next((x for x in self.episodios if x["parte"] == want), None)
        if e is None:
            return (f"No hay parte {want} en anim3d/inthistown/publicacion.json: la fila se terminó. "
                    f"Sumá episodios al final del archivo.")
        return (f"La parte {want} ({e['ep']}) todavía no tiene mp4 en {self.carpeta}: salteo el turno "
                f"(el orden de publicación no se adelanta).")
