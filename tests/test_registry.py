import pytest

import channels_registry as reg


def test_canales_registrados():
    assert set(reg.CHANNELS) == {"faceless", "historia", "misterios", "soyelmalo", "whatonearth",
                                 "streamers_a", "streamers_b", "streamers_c", "pueblohuss", "husstown"}


def test_contexto_whatonearth():
    ctx = reg.get_channel("whatonearth")
    assert ctx["display"] == "What On Earth Is This"
    assert ctx["series"] == "series_whatonearth"
    assert ctx["platforms"] == ("yt", "ig", "tt")   # YT activado 2026-10-15 (Cloud propio "riskyshortvids")
    assert ctx["ig_creds"] == "secrets/whatonearth/instagram.json"
    assert ctx["tt_token"] == "secrets/whatonearth/tiktok_token.json"


def test_contexto_soyelmalo():
    ctx = reg.get_channel("soyelmalo")
    assert ctx["display"] == "¿Soy el Malo?"
    assert ctx["series"] == "series_reddit"       # adaptador dinámico (lee stories.sqlite)
    assert ctx["platforms"] == ("yt", "ig")   # TikTok pausado 2026-10-30 (sacado de platforms)
    assert ctx["yt_token"] == "secrets/soyelmalo/token.json"
    assert ctx["ig_creds"] == "secrets/soyelmalo/instagram.json"
    assert ctx["tt_token"] == "secrets/soyelmalo/tiktok_token.json"
    assert ctx["music"] == "music/lofi"


def test_contexto_historia():
    ctx = reg.get_channel("historia")
    assert ctx["display"] == "Historia en 60 Segundos"
    assert ctx["platforms"] == ("yt", "ig")   # TikTok pausado 2026-10-28 (sacado de platforms)
    assert ctx["yt_token"] == "secrets/historia/token.json"
    assert ctx["ig_creds"] == "secrets/historia/instagram.json"
    assert ctx["tt_token"] == "secrets/historia/tiktok_token.json"
    assert ctx["music"] == "music/cinematic"


def test_contexto_faceless_legacy():
    ctx = reg.get_channel("faceless")
    assert ctx["yt_token"] is None      # usa secrets/token.json (legacy)
    assert ctx["ig_creds"] is None      # usa .env (legacy)
    assert ctx["platforms"] == ("yt", "ig")   # TikTok pausado 2026-10-28 (sacado de platforms)
    assert ctx["tt_token"] is None      # usa el token global secrets/tiktok_token.json
    assert ctx["music"] == "music/lofi"


def test_contexto_misterios():
    ctx = reg.get_channel("misterios")
    assert ctx["display"] == "Misterios en 60 Segundos"
    assert ctx["platforms"] == ("yt", "ig")   # TikTok pausado 2026-10-28 (sacado de platforms)
    assert ctx["yt_token"] == "secrets/misterios/token.json"
    assert ctx["ig_creds"] == "secrets/misterios/instagram.json"
    assert ctx["tt_token"] == "secrets/misterios/tiktok_token.json"
    assert ctx["music"] == "music/dark_ambient"


def test_canal_inexistente():
    with pytest.raises(KeyError):
        reg.get_channel("reddit")


def test_series_cargan():
    for name in reg.CHANNELS:
        mod = reg.load_series(reg.get_channel(name))
        for attr in ("PARTS", "KEYWORDS", "title_for", "descripcion", "background_for"):
            assert hasattr(mod, attr), f"{name}: falta {attr}"


def test_perfil_motor_existe():
    from src import config as cfg
    ch = cfg.load_channel("historia")
    assert ch.get("tts_voice", "").startswith("es-")
    ch_misterios = cfg.load_channel("misterios")
    assert ch_misterios.get("tts_voice", "").startswith("es-")


def test_contexto_pueblohuss():
    ctx = reg.get_channel("pueblohuss")
    assert ctx["display"] == "Pueblo Huss"
    assert ctx["series"] == "series_pueblohuss"     # pre-renderizado, orden en anim3d/inthistown/publicacion.json
    assert ctx["platforms"] == ("yt", "ig")
    assert ctx["yt_token"] == "secrets/pueblohuss/token.json"
    assert ctx["ig_creds"] == "secrets/pueblohuss/instagram.json"
    assert ctx["healthcheck"] is True               # lanzado el 11-dic-2026 (tarea 18:30 habilitada)


def test_contexto_husstown():
    ctx = reg.get_channel("husstown")
    assert ctx["display"] == "Huss Town"
    assert ctx["series"] == "series_husstown"
    assert ctx["platforms"] == ("yt", "ig")         # cuentas conectadas el 11-dic-2026
    assert ctx["yt_token"] == "secrets/husstown/token.json"
    assert ctx["ig_creds"] == "secrets/husstown/instagram.json"
    assert ctx["healthcheck"] is True               # lanzado el 11-dic-2026 (tarea 19:00 habilitada)


def test_canales_existentes_se_vigilan():
    # el flag es opt-out: los canales activos no lo declaran
    for name in ("faceless", "historia", "misterios"):
        assert reg.CHANNELS[name].get("healthcheck", True) is True
    assert reg.CHANNELS["soyelmalo"]["healthcheck"] is False     # en pausa desde el 15-dic-2026
    assert reg.CHANNELS["whatonearth"]["healthcheck"] is False   # en pausa desde el 10-dic-2026
    # canales de clips en pausa desde el 10-dic-2026 (tareas deshabilitadas): no se vigilan
    for name in ("streamers_a", "streamers_b", "streamers_c"):
        assert reg.CHANNELS[name]["healthcheck"] is False
