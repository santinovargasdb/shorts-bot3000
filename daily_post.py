#!/usr/bin/env python
"""Job diario multi-canal: publica la próxima parte del canal en sus plataformas.

Cada canal (ver channels_registry.py) y cada plataforma llevan su propio
contador, así una no bloquea a la otra. Genera el video si no existe.
Pensado para el Programador de tareas de Windows (run_daily*.bat).

  python daily_post.py                       # canal 1 (faceless) — compatibilidad
  python daily_post.py --channel historia    # canal 2
  python daily_post.py --channel historia --dry-run
  python daily_post.py --only yt             # o --only ig / --only tt
"""
from __future__ import annotations

import json
import os
import sys
from datetime import datetime
from pathlib import Path

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except (AttributeError, ValueError):
        pass

from channels_registry import CHANNELS, get_channel, load_series

ROOT = Path(__file__).resolve().parent
STATE = ROOT / "automation_state.json"

# ─── Configuración ───────────────────────────────────────────────
YT_PRIVACY = "public"     # "public" (auto viral) | "unlisted" | "private"
TT_PRIVACY = "SELF_ONLY"  # ensayo del direct post; pasar a "PUBLIC_TO_EVERYONE"
                          # tras validar el primer run (spec 2026-10-04)
# ─────────────────────────────────────────────────────────────────

_PLATAFORMAS = ("youtube", "instagram", "tiktok")


def _log(ctx: dict, msg: str) -> None:
    print(f"[{datetime.now():%Y-%m-%d %H:%M}][{ctx['name']}] {msg}", flush=True)


def _default_channel_state() -> dict:
    return {p: {"next_part": 1, "posted": []} for p in _PLATAFORMAS}


def _load_state() -> dict:
    s = {name: _default_channel_state() for name in CHANNELS}
    if STATE.exists():
        old = json.loads(STATE.read_text(encoding="utf-8"))
        if "youtube" in old:                 # formato plano viejo = canal 1
            old = {"faceless": old}
        if "next_part" in old:               # formato prehistórico (solo YT)
            old = {"faceless": {"youtube": old}}
        for canal, plats in old.items():
            s.setdefault(canal, _default_channel_state())
            for plat, v in plats.items():
                s[canal].setdefault(plat, {"next_part": 1, "posted": []}).update(v)
    return s


def _write_atomic(path: Path, text: str) -> None:
    """Escribe text en path de forma atómica (tmp hermano + os.replace)."""
    tmp = path.with_suffix(".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)


def _save_state(state: dict, channel: str) -> None:
    """Persiste SOLO la clave del canal, preservando las demás tal como están en disco."""
    if STATE.exists():
        fresh = json.loads(STATE.read_text(encoding="utf-8"))
    else:
        fresh = {}
    fresh[channel] = state[channel]
    _write_atomic(STATE, json.dumps(fresh, ensure_ascii=False, indent=2))


def _ensure_video(part: int, ctx: dict, series) -> Path:
    """Devuelve el mp4 de la parte, generándolo si no existe."""
    # Episodio animado aprobado (anim3d/cola.py): ya está armado, con su .json de título y descripción.
    animado = getattr(series, "PARTS", {}).get(part, {}).get("video")
    if animado:
        return Path(animado)
    # Canales con video PRE-RENDERIZADO (streamers, whatonearth) exponen video_path_for:
    # daily_post postea ese mp4 tal cual, sin pasar por curiosidades.generate. El render NO
    # deja el .json de metadatos, así que lo escribimos acá con el título REAL de la serie
    # (si no, upload_from_folder / _ig_caption / _tt_caption caían al nombre del archivo).
    if hasattr(series, "video_path_for"):
        video = Path(series.video_path_for(part))
        meta = video.with_suffix(".json")
        if not meta.exists() and hasattr(series, "title_for"):
            info = {"title": series.title_for(part), "hashtags": list(getattr(series, "KEYWORDS", []))}
            try:
                info["description"] = series.descripcion(part, series.PARTS[part].get("resumen", ""))
            except Exception:
                info["description"] = ""
            meta.write_text(json.dumps(info, ensure_ascii=False), encoding="utf-8")
        return video
    from src.curiosidades import generate
    from src.faceless import _slug

    if not (ROOT / ctx["music"]).exists():
        _log(ctx, f"⚠️ Falta la pista {ctx['music']} — el video saldría sin música y con crédito equivocado. Abortando generación.")
        raise FileNotFoundError(ctx["music"])

    title = series.title_for(part)
    # El archivo se nombra con un título ESTABLE si la serie lo provee (faceless: el título
    # publicado ahora es el gancho del episodio, pero el mp4 sigue siendo ..._pt_N).
    file_title = getattr(series, "file_title_for", series.title_for)(part)
    video = ROOT / "output" / ctx["engine_channel"] / f"{_slug(file_title)}.mp4"
    if not video.exists():
        _log(ctx, f"Generando parte {part}...")
        segments = series.PARTS[part]["segments"]
        # Cierre: adelanto de la próxima parte (el motivo para suscribirse) pegado al último dato.
        teaser = series.teaser_for(part) if hasattr(series, "teaser_for") else ""
        if teaser:
            import copy
            segments = copy.deepcopy(segments)
            ultimo = next(s for s in reversed(segments) if s["kind"] == "fact")
            ultimo["text"] = f"{ultimo['text']} {teaser}"
        generate(segments,
                 channel_name=ctx["engine_channel"],
                 background=series.background_for(part),
                 music=ctx["music"],
                 title_meta=file_title,
                 description=series.descripcion(part, series.PARTS[part]["resumen"]),
                 hashtags=series.KEYWORDS,
                 sfx_style=ctx.get("sfx_style", "datos"),
                 question=series.PARTS[part].get("pregunta"),
                 # Voz/sfx opcionales por parte (canal de Reddit: Jorge/Dalia según
                 # el narrador). Las series estáticas no los declaran -> None/whoosh,
                 # es decir, el comportamiento de siempre (cae al tts_voice del yaml).
                 voice=series.PARTS[part].get("voice"),
                 sfx=series.PARTS[part].get("sfx", "sfx/whoosh.wav"),
                 # Tarjeta de post de Reddit en la apertura (solo canales que la proveen).
                 intro_card=(series.intro_card_for(part)
                             if hasattr(series, "intro_card_for") else None),
                 # Golpe de ritmo cada 3er dato: solo las series que lo declaran (faceless).
                 ritmo=getattr(series, "RITMO", False),
                 pixabay=ctx.get("pixabay", True),
                 # Titular fijo arriba (solo las series con layout documental lo declaran).
                 headline=(series.headline_for(part)
                           if hasattr(series, "headline_for") else None),
                 verbose=False)
    # El render guarda title_meta (el título del archivo) en el .json; el que se publica es
    # title_for. Se re-sincroniza siempre, así un título-gancho nuevo llega aunque el mp4 ya exista.
    meta = video.with_suffix(".json")
    if title != file_title and meta.exists():
        info = json.loads(meta.read_text(encoding="utf-8"))
        lang = getattr(series, "LANGUAGE", None)
        if info.get("title") != title[:100] or (lang and info.get("language") != lang):
            info["title"] = title[:100]
            if lang:
                info["language"] = lang
            meta.write_text(json.dumps(info, ensure_ascii=False), encoding="utf-8")
    return video


def _ig_caption(video: Path) -> str:
    """Caption corto para IG: título + gancho + hasta 5 hashtags (sin #shorts,
    que es de YouTube) + crédito de música (CC-BY, obligatorio conservarlo).
    El bloque SEO completo queda solo para la descripción de YouTube."""
    meta = video.with_suffix(".json")
    if not meta.exists():
        return video.stem
    data = json.loads(meta.read_text(encoding="utf-8"))
    lineas = data.get("description", "").splitlines()
    partes = [data.get("title", video.stem)]
    gancho = next((ln.strip() for ln in lineas if ln.strip()), "")
    if gancho:
        partes.append(gancho)
    idx = next((i for i, ln in enumerate(lineas) if ln.strip().startswith("#")), None)
    if idx is not None:
        tags = [t for t in lineas[idx].split() if t != "#shorts"][:5]
        if tags:
            partes.append(" ".join(tags))
        credito = "\n".join(ln for ln in lineas[idx + 1:] if ln.strip())
        if credito:
            partes.append(credito)
    return "\n\n".join(partes)


def _tt_caption(video: Path) -> str:
    """Caption para TikTok: título + línea de hashtags, sin el bloque SEO
    (la descripción completa queda spammy visible bajo el video)."""
    meta = video.with_suffix(".json")
    if not meta.exists():
        return video.stem
    data = json.loads(meta.read_text(encoding="utf-8"))
    title = data.get("title", video.stem)
    # La línea de hashtags no siempre es la última: el crédito de música
    # puede venir después. Se busca la primera línea que empieza con '#'.
    hashtags = next((ln.strip() for ln in data.get("description", "").splitlines()
                     if ln.strip().startswith("#")), "")
    return f"{title}\n\n{hashtags}" if hashtags else title


def _next_available_part(next_part: int, series, posted=(), solo_prio: bool = False) -> int | None:
    """Primera parte DISPONIBLE >= next_part. Los backlogs de clips (streamers) tienen HUECOS en
    los seq aprobados (los rechazados por el QC consumen número), así que no alcanza con next_part
    exacto: hay que saltar al siguiente disponible. Para numeración contigua (faceless/historia/
    misterios/soyelmalo) devuelve next_part sin cambios. None si no queda ninguna parte.

    Las partes PRIORITARIAS (clips del juego del momento, PARTS[k]['priority']) saltean la fila:
    si hay alguna sin postear en esta plataforma (`posted` = historial del estado) sale primero, y
    cuando la fila normal llega a su número ya está posteada y se la saltea. Entre prioritarias manda
    `prio_rank` (menor primero; los animados "adelantados" van en 0) y después el número.

    `solo_prio` (canales con `solo_animados`, 7-dic-2026): sin prioritaria pendiente devuelve None
    en vez de caer a la fila del formato viejo."""
    ya = {p.get("part") for p in posted}
    prio = {k for k, v in series.PARTS.items() if v.get("priority")}
    pendientes = prio - ya
    if pendientes:
        return min(pendientes, key=lambda k: (series.PARTS[k].get("prio_rank", 1), k))
    if solo_prio:
        return None
    # ORDEN_ESTRICTO (Pueblo Huss / Huss Town, 10-dic-2026): el orden de publicación importa. Sale EXACTAMENTE la
    # parte que toca; si su mp4 todavía no existe se saltea el turno, sin adelantar una posterior.
    if getattr(series, "ORDEN_ESTRICTO", False):
        while next_part in ya:                           # ya salió (p. ej. adelantada): la fila la saltea
            next_part += 1
        return next_part if next_part in series.PARTS else None
    disponibles = [k for k in series.PARTS if k >= next_part and not (k in prio and k in ya)]
    return min(disponibles) if disponibles else None


def _sin_parte(plat: str, want: int, ctx: dict, series=None) -> str:
    if series is not None and hasattr(series, "sin_parte_msg"):    # la serie explica su propio hueco
        return f"[{plat}] {series.sin_parte_msg(want)}"
    if ctx.get("solo_animados"):
        return (f"[{plat}] ⚠️ Cola animada vacía: salteo el turno (el formato viejo está apagado en este canal). "
                f"Hay que encolar más animados (python -m anim3d.cola agregar <ep>).")
    return f"[{plat}] No hay parte {want} o posterior en el backlog. Agregá más partes."


def _advance(next_part: int, part: int, series) -> int:
    """Contador tras postear `part`. Una parte prioritaria se posteó salteando la fila, así que
    no lo mueve: la fila normal sigue donde estaba."""
    return next_part if series.PARTS[part].get("priority") else part + 1


def do_youtube(st: dict, ctx: dict, series) -> None:
    if ctx["yt_token"] is not None and not (ROOT / ctx["yt_token"]).exists():
        _log(ctx, "[YT] No configurado (sin token), lo salteo.")
        return
    want = st["youtube"]["next_part"]
    part = _next_available_part(want, series, st["youtube"]["posted"], solo_prio=ctx.get("solo_animados", False))
    if part is None:
        _log(ctx, _sin_parte("YT", want, ctx, series))
        return
    video = _ensure_video(part, ctx, series)
    from uploaders.youtube_upload import upload_from_folder
    _log(ctx, f"[YT] Subiendo parte {part} ({YT_PRIVACY})...")
    try:
        vid = upload_from_folder(video, privacy=YT_PRIVACY, token_file=ctx["yt_token"])
    except Exception as e:
        _log(ctx, f"[YT] ⚠️  No se pudo subir (reintenta la próxima): {e}")
        return
    st["youtube"]["next_part"] = _advance(want, part, series)
    st["youtube"]["posted"].append({"part": part, "video_id": vid, "date": f"{datetime.now():%Y-%m-%d %H:%M}"})
    _log(ctx, f"[YT] ✅ Parte {part}: https://youtube.com/shorts/{vid}")


def _ig_creds(ctx: dict) -> dict | None:
    """{'user_id','access_token'} del canal, o None si no está configurado."""
    if ctx["ig_creds"] is None:              # canal 1: variables del .env (legacy)
        if not all(os.environ.get(k) or _in_env(k) for k in ("IG_USER_ID", "IG_ACCESS_TOKEN")):
            return None
        from src.gh_release import _load_env
        _load_env()
        return {"user_id": os.environ["IG_USER_ID"],
                "access_token": os.environ["IG_ACCESS_TOKEN"]}
    f = ROOT / ctx["ig_creds"]
    if not f.exists():
        return None
    return json.loads(f.read_text(encoding="utf-8"))


def _refresh_ig_token_env(st: dict, ctx: dict) -> None:
    """Renovación semanal del token del canal 1 (vive en .env). Sin cambios."""
    import re

    import requests
    last = st["instagram"].get("token_refreshed", "")
    if last and (datetime.now() - datetime.strptime(last, "%Y-%m-%d")).days < 7:
        return
    env_path = ROOT / ".env"
    txt = env_path.read_text(encoding="utf-8")
    m = re.search(r"^IG_ACCESS_TOKEN=(.+)$", txt, re.M)
    if not m:
        return
    try:
        r = requests.get("https://graph.instagram.com/refresh_access_token",
                         params={"grant_type": "ig_refresh_token",
                                 "access_token": m.group(1).strip()}, timeout=60)
        data = r.json()
        if "access_token" in data:
            txt = re.sub(r"^IG_ACCESS_TOKEN=.+$", f"IG_ACCESS_TOKEN={data['access_token']}",
                         txt, flags=re.M)
            _write_atomic(env_path, txt)
            os.environ["IG_ACCESS_TOKEN"] = data["access_token"]
            st["instagram"]["token_refreshed"] = f"{datetime.now():%Y-%m-%d}"
            _log(ctx, f"[IG] Token renovado (+{round(data.get('expires_in', 0) / 86400)} días).")
        else:
            _log(ctx, f"[IG] ⚠️  No se pudo renovar el token: {data}")
    except Exception as e:
        _log(ctx, f"[IG] ⚠️  Error renovando token (sigo igual): {e}")


def _refresh_ig_token(st: dict, ctx: dict) -> None:
    """Renueva el token de IG del canal (vence a los 60 días) una vez por semana."""
    if ctx["ig_creds"] is None:
        _refresh_ig_token_env(st, ctx)
        return
    import requests
    f = ROOT / ctx["ig_creds"]
    if not f.exists():
        return
    d = json.loads(f.read_text(encoding="utf-8"))
    last = d.get("token_refreshed", "")
    if last and (datetime.now() - datetime.strptime(last, "%Y-%m-%d")).days < 7:
        return
    try:
        r = requests.get("https://graph.instagram.com/refresh_access_token",
                         params={"grant_type": "ig_refresh_token",
                                 "access_token": d["access_token"]}, timeout=60)
        data = r.json()
        if "access_token" in data:
            d["access_token"] = data["access_token"]
            d["token_refreshed"] = f"{datetime.now():%Y-%m-%d}"
            _write_atomic(f, json.dumps(d, indent=2))
            _log(ctx, f"[IG] Token renovado (+{round(data.get('expires_in', 0) / 86400)} días).")
        else:
            _log(ctx, f"[IG] ⚠️  No se pudo renovar el token: {data}")
    except Exception as e:
        _log(ctx, f"[IG] ⚠️  Error renovando token (sigo igual): {e}")


def _ig_portada_ms(video: Path) -> int | None:
    """Cuadro de portada del Reel en ms, si el .json hermano del mp4 lo trae ("portada_ms"; lo escribe la fila de
    Pueblo Huss / Huss Town desde publicacion.json). Sin dato, None: Instagram elige como siempre."""
    meta = Path(video).with_suffix(".json")
    if not meta.exists():
        return None
    try:
        valor = json.loads(meta.read_text(encoding="utf-8")).get("portada_ms")
    except (OSError, ValueError):
        return None
    return int(valor) if valor is not None else None


def _first_comment(ctx: dict, series) -> str | None:
    """Primer comentario del Reel: el de la serie si lo declara (FIRST_COMMENT, Pueblo Huss / Huss Town lo leen de
    publicacion.json); si no, el del registro (todos los demás canales, sin cambios)."""
    return getattr(series, "FIRST_COMMENT", None) or ctx.get("first_comment")


def do_instagram(st: dict, ctx: dict, series) -> None:
    if not (os.environ.get("GITHUB_TOKEN") or _in_env("GITHUB_TOKEN")):
        _log(ctx, "[IG] Falta GITHUB_TOKEN en .env (hosting del mp4), lo salteo.")
        return
    creds = _ig_creds(ctx)
    if not creds:
        _log(ctx, "[IG] No configurado (sin credenciales), lo salteo.")
        return
    _refresh_ig_token(st, ctx)
    creds = _ig_creds(ctx)   # releer por si el refresh cambió el token
    want = st["instagram"]["next_part"]
    # IG postea INDEPENDIENTE de YouTube: un fallo/traba de YT (ej. token vencido)
    # no debe frenar Instagram. Cada plataforma avanza su propio contador.
    part = _next_available_part(want, series, st["instagram"]["posted"], solo_prio=ctx.get("solo_animados", False))
    if part is None:
        _log(ctx, _sin_parte("IG", want, ctx, series))
        return
    video = _ensure_video(part, ctx, series)
    try:
        from src.gh_release import upload as gh_upload
        from uploaders.instagram_upload import publish_reel
        _log(ctx, f"[IG] Parte {part}: subiendo mp4 a hosting...")
        url = gh_upload(video)
        _log(ctx, "[IG] Publicando Reel...")
        extra = {}
        portada = _ig_portada_ms(video)
        if portada is not None:              # solo Pueblo Huss / Huss Town la declaran; el resto, como siempre
            extra["thumb_offset_ms"] = portada
        media_id = publish_reel(url, caption=_ig_caption(video),
                                ig_user_id=creds["user_id"],
                                access_token=creds["access_token"], **extra)
    except Exception as e:
        _log(ctx, f"[IG] ⚠️  No se pudo publicar (reintenta la próxima): {e}")
        return
    st["instagram"]["next_part"] = _advance(want, part, series)
    st["instagram"]["posted"].append({"part": part, "media_id": media_id, "date": f"{datetime.now():%Y-%m-%d %H:%M}"})
    _log(ctx, f"[IG] ✅ Parte {part}: Reel {media_id}")
    comentario = _first_comment(ctx, series)
    if comentario:
        try:
            from uploaders.instagram_upload import post_comment
            post_comment(media_id, comentario, access_token=creds["access_token"])
            _log(ctx, "[IG] Primer comentario publicado 💬")
        except Exception as e:
            _log(ctx, f"[IG] ⚠️  No salió el primer comentario (el Reel quedó publicado igual; "
                      f"si es de permisos, el token necesita instagram_business_manage_comments): {e}")


def _tt_wait_status(ctx: dict, publish_id: str, token_file=None, timeout: int = 90) -> None:
    """Poll corto del estado de la publicación, solo informativo: el contador
    ya avanzó con la subida OK (mismo criterio optimista que siempre)."""
    import time

    from uploaders.tiktok_upload import fetch_status
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            status = fetch_status(publish_id, token_file=token_file).get("data", {}).get("status")
        except Exception as e:
            _log(ctx, f"[TT] (status) No se pudo consultar: {e}")
            return
        if status == "PUBLISH_COMPLETE":
            _log(ctx, "[TT] PUBLISH_COMPLETE 🎉")
            return
        if status and "FAILED" in status:
            _log(ctx, f"[TT] ⚠️  TikTok reportó {status} (revisá la app).")
            return
        time.sleep(5)
    _log(ctx, f"[TT] Sigue procesando; consultá luego: python -m uploaders.tiktok_upload status {publish_id}")


def do_tiktok(st: dict, ctx: dict, series) -> None:
    """Publica la próxima parte en TikTok. Intenta direct post con el caption
    embebido; si falla (app SIN auditar no puede direct post a cuenta pública:
    unaudited_client_can_only_post_to_private_accounts) o la privacidad pedida
    no está disponible, cae a borradores para no perder el día (el video llega
    al inbox y se completa desde la app en 2 toques). Cuando la app pase la
    auditoría, el direct post se reactiva solo. Usa el token del canal
    (ctx['tt_token']) o el global de secrets/ si es None (faceless, legacy)."""
    from uploaders.tiktok_upload import TOKEN_FILE
    tt_token = (ROOT / ctx["tt_token"]) if ctx.get("tt_token") else TOKEN_FILE
    if not tt_token.exists():
        _log(ctx, "[TT] No configurado (sin token), lo salteo.")
        return
    want = st["tiktok"]["next_part"]
    # TikTok postea INDEPENDIENTE de YouTube (igual que IG): un fallo de YT no lo frena.
    part = _next_available_part(want, series, st["tiktok"]["posted"], solo_prio=ctx.get("solo_animados", False))
    if part is None:
        _log(ctx, _sin_parte("TT", want, ctx, series))
        return
    video = _ensure_video(part, ctx, series)
    try:
        from uploaders.tiktok_upload import creator_info, publish_direct, upload_draft
        opciones = creator_info(token_file=tt_token).get("privacy_level_options", [])
        modo = "borrador"
        if TT_PRIVACY in opciones:
            try:
                _log(ctx, f"[TT] Publicando parte {part} directo ({TT_PRIVACY})...")
                publish_id = publish_direct(video, title=_tt_caption(video),
                                            privacy_level=TT_PRIVACY, token_file=tt_token)
                modo = "directo"
            except Exception as e:
                # App sin auditar no puede direct post a cuenta pública; cae a borradores.
                _log(ctx, f"[TT] Direct post no disponible ({e}); subo a borradores.")
                publish_id = upload_draft(video, token_file=tt_token)
        else:
            _log(ctx, f"[TT] ⚠️  La cuenta no permite {TT_PRIVACY} (opciones: {opciones}). Subo a borradores.")
            publish_id = upload_draft(video, token_file=tt_token)
    except Exception as e:
        _log(ctx, f"[TT] ⚠️  No se pudo subir (reintenta la próxima): {e}")
        return
    st["tiktok"]["next_part"] = _advance(want, part, series)
    st["tiktok"]["posted"].append({"part": part, "publish_id": publish_id, "modo": modo,
                                   "date": f"{datetime.now():%Y-%m-%d %H:%M}"})
    if modo == "directo":
        _log(ctx, f"[TT] ✅ Parte {part} publicada directo ({TT_PRIVACY}).")
        _tt_wait_status(ctx, publish_id, token_file=tt_token)
    else:
        _log(ctx, f"[TT] ✅ Parte {part} en borradores de TikTok (publicala desde la app).")


def _in_env(key: str) -> bool:
    env = ROOT / ".env"
    if not env.exists():
        return False
    return any(line.strip().startswith(f"{key}=") for line in env.read_text(encoding="utf-8").splitlines())


def _dry_run_detalle(st: dict, ctx: dict, series, only: str | None) -> None:
    """Solo --dry-run, solo informativo (10-dic-2026): por plataforma (respeta --only), qué parte saldría DE VERDAD
    (misma elección que do_youtube/do_instagram) con el título, la descripción y el caption que se mandarían.
    No sube nada ni toca el estado; un error acá se loguea y no corta el dry-run."""
    for plat, clave, label in (("yt", "youtube", "YT"), ("ig", "instagram", "IG")):
        if only not in (None, plat):
            continue
        try:
            activa = "activa" if plat in ctx["platforms"] else "NO activa en platforms (no postearía)"
            want = st[clave]["next_part"]
            part = _next_available_part(want, series, st[clave]["posted"],
                                        solo_prio=ctx.get("solo_animados", False))
            if part is None:
                _log(ctx, f"[DRY-RUN] {_sin_parte(label, want, ctx, series)} ({activa})")
                continue
            video = _ensure_video(part, ctx, series)
            meta_path = video.with_suffix(".json")
            meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}
            _log(ctx, f"[DRY-RUN][{label}] Saldría la parte {part} ({activa}) · video: {video}")
            if plat == "yt":
                _log(ctx, f"[DRY-RUN][YT] Título: {meta.get('title', video.stem)}")
                _log(ctx, f"[DRY-RUN][YT] Descripción:\n{meta.get('description', '')}")
                _log(ctx, f"[DRY-RUN][YT] Tags: {meta.get('hashtags')} · idioma: {meta.get('language')} · "
                          f"privacidad: {YT_PRIVACY} · selfDeclaredMadeForKids: False")
            else:
                _log(ctx, f"[DRY-RUN][IG] Caption:\n{_ig_caption(video)}")
                _log(ctx, f"[DRY-RUN][IG] Primer comentario: {_first_comment(ctx, series)}")
        except Exception as e:
            _log(ctx, f"[DRY-RUN][{label}] (no se pudo armar el detalle: {e})")


def main() -> int:
    channel = "faceless"
    if "--channel" in sys.argv:
        idx = sys.argv.index("--channel")
        if idx + 1 >= len(sys.argv):
            print("Error: --channel requiere un nombre de canal como argumento.")
            return 1
        channel = sys.argv[idx + 1]
    only = None
    if "--only" in sys.argv:
        idx = sys.argv.index("--only")
        if idx + 1 >= len(sys.argv):
            print("Error: --only requiere un valor (yt, ig o tt) como argumento.")
            return 1
        only = sys.argv[idx + 1]
    dry = "--dry-run" in sys.argv

    try:
        ctx = get_channel(channel)
    except KeyError as e:
        print(str(e))
        return 1
    series = load_series(ctx)
    # Episodios animados aprobados: salen primero (partes prioritarias), sin mover la fila normal.
    try:
        from anim3d.cola import inyectar
        n = inyectar(series, channel)
        if n:
            _log(ctx, f"Cola animada: {n} episodio(s) aprobados disponibles.")
    except Exception as e:
        _log(ctx, f"⚠️ No se pudo leer la cola animada (sigo con la fila normal): {e}")
    state = _load_state()
    st = state[channel]

    if dry:
        yt, ig = st["youtube"]["next_part"], st["instagram"]["next_part"]
        _log(ctx, f"[DRY-RUN] Próxima en YouTube: pt.{yt} · en Instagram: pt.{ig}. No publica.")
        # sin pre-renderizar pt.{yt}/pt.{ig} de la fila normal: con la cola animada no salen, y en el formato viejo
        # eso era un render entero de gusto (21-dic). _dry_run_detalle arma solo la parte que saldría de verdad.
        _dry_run_detalle(st, ctx, series, only)
        return 0

    # Cada plataforma es INDEPENDIENTE: si una falla (p.ej. render/edge-tts caído),
    # se loguea y se sigue con las otras, y SIEMPRE se guarda el estado DESPUÉS DE CADA
    # UNA. Así una falla tardía no borra lo ya posteado -> no se re-postea el mismo video
    # en la próxima corrida (bug del triple-upload de misterios, 2026-10-13).
    plan = []
    if "yt" in ctx["platforms"] and only in (None, "yt"):
        plan.append(("YT", do_youtube))
    if "ig" in ctx["platforms"] and only in (None, "ig"):
        plan.append(("IG", do_instagram))
    if "tt" in ctx["platforms"] and only in (None, "tt"):
        plan.append(("TT", do_tiktok))
    for label, fn in plan:
        try:
            fn(st, ctx, series)
        except Exception as e:
            _log(ctx, f"[{label}] ERROR, se saltea esta plataforma por hoy: {e}")
        finally:
            _save_state(state, channel)
    return 0


if __name__ == "__main__":
    sys.exit(main())
