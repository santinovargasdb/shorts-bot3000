"""Adaptador del canal Huss Town (inglés, @lolahusstown): video PRE-RENDERIZADO en revision/inthistown/en,
en el orden de anim3d/inthistown/publicacion.json. Igual que series_pueblohuss, con la otra mitad del archivo."""
from __future__ import annotations

from anim3d.inthistown.publicacion import Fila

_FILA = Fila("husstown")

PARTS: dict = _FILA.parts
KEYWORDS: list = _FILA.hashtags
LANGUAGE: str = _FILA.idioma
FIRST_COMMENT: str = _FILA.primer_comentario
ORDEN_ESTRICTO = True      # si la parte que toca no tiene mp4, se saltea el turno (no se adelanta otra)


def title_for(part: int) -> str:
    return PARTS[part]["titulo"]


def descripcion(parte: int, resumen: str = "") -> str:
    return _FILA.descripcion(parte)


def background_for(part: int) -> str:
    return ""   # video pre-renderizado; daily_post usa video_path_for


def video_path_for(part: int) -> str:
    return _FILA.video_path_for(part)


def sin_parte_msg(want: int) -> str:
    return _FILA.sin_parte_msg(want)
