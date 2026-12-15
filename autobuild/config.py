"""Config declarativa del auto-refill. Un canal sin entrada en REFILL no se
auto-rellena (opt-in explícito). Ver docs/.../2026-10-16-auto-refill-infinito-design.md."""
from __future__ import annotations

PLATFORM_MAP = {"yt": "youtube", "ig": "instagram", "tt": "tiktok"}

# gen: "clips" -> streamers.build.build_backlog | "whatonearth" -> whatonearth.build.build_video
#      "reddit" -> reddit_pipeline cmd_rewrite | "script" -> autoscripts.build.build
#      (faceless = lista de datos; historia/misterios = relato narrado, mismo generador LLM)
_CLIPS = {"target_days": 14, "critical_days": 2, "posts_per_day": 2,
          "yield": 0.27, "max_attempts": 25, "batch": 5, "gen": "clips"}

REFILL: dict[str, dict] = {
    # 10-dic-2026: canales de clips EN PAUSA (YouTube dejó de distribuirlos tras una baja por copyright);
    # sin refill para no gastar PC ni cuota Gemini. Descomentar al reactivar.
    # "streamers_a": dict(_CLIPS),
    # streamers_b fuera del refill (5-nov): sus streamers hacen IRL/charla, rinde ~0 y gasta 3-4h + cuota
    # Gemini por corrida. Volver a sumarlo cuando tenga streamers con gameplay.
    # "streamers_c": dict(_CLIPS),
    # 10-dic-2026: whatonearth EN PAUSA (recortes que no muestran lo que dice la voz + material ajeno;
    # ver memoria whatonearth-pausado-10dic). Descomentar al reactivar.
    # "whatonearth": {"target_days": 14, "critical_days": 2, "posts_per_day": 2,
    #                 "yield": 0.40, "max_attempts": 25, "batch": 3, "gen": "whatonearth"},
    # 15-dic-2026: soyelmalo EN PAUSA (YT en ~0 vistas, fuente de historias seca; el usuario lo
    # dio de baja). Descomentar al reactivar.
    # "soyelmalo":   {"target_days": 14, "critical_days": 2, "posts_per_day": 2,
    #                 "yield": 0.80, "max_attempts": 20, "batch": 3, "gen": "reddit"},
    # faceless/historia/misterios FUERA del refill desde el 7-dic-2026: publican solo animados
    # (channels_registry "solo_animados") y el formato viejo ya no se usa. Para reactivar el generador
    # LLM, volver a poner sus entradas:
    #   "faceless":  {"target_days": 14, "critical_days": 2, "posts_per_day": 2, "yield": 0.25, "max_attempts": 15, "batch": 3, "gen": "script"},
    #   "historia":  {"target_days": 14, "critical_days": 2, "posts_per_day": 2, "yield": 1.0, "max_attempts": 5, "batch": 1, "gen": "script"},
    #   "misterios": {"target_days": 14, "critical_days": 2, "posts_per_day": 2, "yield": 1.0, "max_attempts": 5, "batch": 1, "gen": "script"},
}
