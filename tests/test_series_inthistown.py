"""Pueblo Huss / Huss Town: fila de publicación (anim3d/inthistown/publicacion.json) + orden estricto en daily_post."""
import json
import types
from pathlib import Path

import pytest

import daily_post
from anim3d.inthistown import publicacion as pub
from autobuild.healthcheck import monitored_pairs

ORDEN = ["itt_espera", "itt_teclado", "itt_npc", "itt_presupuesto", "itt_vecina", "itt_comentarios", "itt_otrovideo",
         "itt_contados", "itt_cartas", "itt_tito", "itt_navidad", "itt_sahur", "itt_tralalero", "itt_ultimo",
         "itt_huss", "itt_patron", "itt_reinicio", "itt_perro", "itt_voz", "itt_celular", "itt_pan",
         "itt_letgo", "itt_pueblos", "itt_sombra"]   # microtendencias por carril rápido (adelantar)
# 13-dic: semana 2 cargada (olvido/jefe/parte2 sin producir, a reserva); itt_reinicio queda en la parte 17 (ya posteado en YT ES)


# ─── el archivo real ───────────────────────────────────────────────────────────

def test_archivo_real_orden_decidido_por_el_usuario():
    datos = pub.leer()
    assert [e["ep"] for e in datos["episodios"]] == ORDEN
    assert "itt_lluvia" not in [e["ep"] for e in datos["episodios"]]   # no se publica


@pytest.mark.parametrize("idioma", ["es", "en"])
def test_archivo_real_metadatos_validos(idioma):
    for e in pub.leer()["episodios"]:
        meta = e[idioma]
        assert 0 < len(meta["titulo"]) <= 60, f"{e['ep']} {idioma}: título de {len(meta['titulo'])} caracteres"
        assert meta["descripcion"].strip()
        assert len(meta["descripcion"].splitlines()) <= 2


def test_archivo_real_sin_roblox():
    texto = pub.ARCHIVO.read_text(encoding="utf-8").lower()
    assert "roblox" not in texto


def test_archivo_real_canales():
    c = pub.leer()["canales"]
    assert c["pueblohuss"]["idioma"] == "es" and c["husstown"]["idioma"] == "en"
    assert c["pueblohuss"]["hashtags"] == ["#huss", "#pueblohuss", "#animacion", "#shorts"]
    assert c["husstown"]["hashtags"] == ["#huss", "#husstown", "#animation", "#shorts"]
    assert c["pueblohuss"]["primer_comentario"] and c["husstown"]["primer_comentario"]


def test_series_reales_cargan():
    import series_husstown
    import series_pueblohuss
    for s in (series_pueblohuss, series_husstown):
        assert s.ORDEN_ESTRICTO is True
        assert set(s.PARTS) <= set(range(1, len(ORDEN) + 1))
    assert series_pueblohuss.LANGUAGE == "es" and series_husstown.LANGUAGE == "en"


# ─── loader con datos de prueba ────────────────────────────────────────────────

def _fixture(tmp_path, existentes_es=("itt_a", "itt_c"), partes=(1, 2, 3)):
    eps = ["itt_a", "itt_b", "itt_c"]
    datos = {"canales": {"pueblohuss": {"idioma": "es", "carpeta": "videos/es",
                                        "hashtags": ["#huss", "#pueblohuss"], "primer_comentario": "¿Lo dijiste? 👇"}},
             "episodios": [{"parte": p, "ep": ep, "es": {"titulo": f"Título {ep}", "descripcion": f"Desc {ep}."},
                            "en": {"titulo": f"Title {ep}", "descripcion": f"Desc {ep}."}}
                           for p, ep in zip(partes, eps)]}
    archivo = tmp_path / "publicacion.json"
    archivo.write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")
    carpeta = tmp_path / "videos" / "es"
    carpeta.mkdir(parents=True)
    for i, ep in enumerate(existentes_es, start=7):
        (carpeta / f"{i}_{ep}_es.mp4").write_bytes(b"\x00")
    return archivo


def test_partes_solo_con_mp4_y_numero_del_render_no_importa(tmp_path):
    fila = pub.Fila("pueblohuss", path=_fixture(tmp_path), root=tmp_path)
    assert sorted(fila.parts) == [1, 3]                       # itt_b sin mp4
    assert fila.parts[1]["video_path"].endswith("7_itt_a_es.mp4")
    assert fila.parts[3]["titulo"] == "Título itt_c"


def test_no_confunde_episodios_con_prefijo_parecido(tmp_path):
    archivo = _fixture(tmp_path, existentes_es=())
    (tmp_path / "videos" / "es" / "1_itt_ab_es.mp4").write_bytes(b"\x00")   # no es itt_a
    (tmp_path / "videos" / "es" / "1_itt_a_en.mp4").write_bytes(b"\x00")    # otro idioma
    assert pub.Fila("pueblohuss", path=archivo, root=tmp_path).parts == {}


def test_mp4_vacio_no_cuenta(tmp_path):
    archivo = _fixture(tmp_path, existentes_es=())
    (tmp_path / "videos" / "es" / "1_itt_a_es.mp4").write_bytes(b"")
    assert pub.Fila("pueblohuss", path=archivo, root=tmp_path).parts == {}


def test_partes_con_hueco_o_repetidas_fallan(tmp_path):
    with pytest.raises(ValueError):
        pub.leer(_fixture(tmp_path, partes=(1, 3, 4)))


def test_descripcion_y_json_hermano(tmp_path):
    fila = pub.Fila("pueblohuss", path=_fixture(tmp_path), root=tmp_path)
    assert fila.descripcion(1) == "Desc itt_a.\n\n#huss #pueblohuss"
    video = fila.video_path_for(1)
    meta = json.loads((tmp_path / "videos" / "es" / "7_itt_a_es.json").read_text(encoding="utf-8"))
    assert video.endswith("7_itt_a_es.mp4")
    assert meta == {"title": "Título itt_a", "description": "Desc itt_a.\n\n#huss #pueblohuss",
                    "hashtags": ["#huss", "#pueblohuss"], "language": "es"}


def test_json_hermano_se_actualiza_si_cambia_el_titulo(tmp_path):
    archivo = _fixture(tmp_path)
    pub.Fila("pueblohuss", path=archivo, root=tmp_path).video_path_for(1)
    datos = json.loads(archivo.read_text(encoding="utf-8"))
    datos["episodios"][0]["es"]["titulo"] = "Título corregido"
    archivo.write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")
    pub.Fila("pueblohuss", path=archivo, root=tmp_path).video_path_for(1)
    meta = json.loads((tmp_path / "videos" / "es" / "7_itt_a_es.json").read_text(encoding="utf-8"))
    assert meta["title"] == "Título corregido"


def test_mensaje_de_turno_salteado(tmp_path):
    fila = pub.Fila("pueblohuss", path=_fixture(tmp_path), root=tmp_path)
    assert "itt_b" in fila.sin_parte_msg(2) and "salteo el turno" in fila.sin_parte_msg(2)
    assert "se terminó" in fila.sin_parte_msg(4)


# ─── daily_post: orden estricto (aditivo) ──────────────────────────────────────

def _serie(parts, estricto=True):
    s = types.SimpleNamespace(PARTS={k: {"titulo": f"t{k}"} for k in parts})
    if estricto:
        s.ORDEN_ESTRICTO = True
    return s


def test_estricto_toma_la_que_toca():
    assert daily_post._next_available_part(1, _serie([1, 3])) == 1


def test_estricto_saltea_turno_sin_adelantar():
    assert daily_post._next_available_part(2, _serie([1, 3])) is None


def test_sin_estricto_sigue_saltando_huecos_como_siempre():
    assert daily_post._next_available_part(2, _serie([1, 3], estricto=False)) == 3


# ─── carril rápido ("adelantar") ───────────────────────────────────────────────

def test_adelantar_marca_la_parte_como_prioritaria(tmp_path):
    archivo = _fixture(tmp_path)
    datos = json.loads(archivo.read_text(encoding="utf-8"))
    datos["episodios"][2]["adelantar"] = "2000-01-01"         # itt_c, parte 3, con fecha ya cumplida
    archivo.write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")
    fila = pub.Fila("pueblohuss", path=archivo, root=tmp_path)
    assert fila.parts[3]["priority"] is True and fila.parts[3]["prio_rank"] == 0
    assert "priority" not in fila.parts[1]


def test_adelantar_exige_fecha_y_respeta_desde():
    from datetime import date
    hoy = date(2026, 12, 11)
    assert pub.adelantar_activo({"adelantar": True}, hoy) is False            # 11-dic: un true suelto rompió el lanzamiento
    assert pub.adelantar_activo({"adelantar": "mañana"}, hoy) is False
    assert pub.adelantar_activo({}, hoy) is False
    assert pub.adelantar_activo({"adelantar": "2026-12-12"}, hoy) is False    # todavía no
    assert pub.adelantar_activo({"adelantar": "2026-12-11"}, hoy) is True
    assert pub.adelantar_activo({"adelantar": "2026-12-10"}, hoy) is True


def test_archivo_real_ningun_adelantar_sin_fecha():
    for e in pub.leer()["episodios"]:
        if "adelantar" in e:
            assert isinstance(e["adelantar"], str), f"{e['ep']}: adelantar necesita fecha AAAA-MM-DD"


def _serie_con_adelantada(parts, adelantada):
    s = _serie(parts)
    s.PARTS[adelantada].update(priority=True, prio_rank=0)
    return s


def test_adelantada_sale_primero_y_no_mueve_el_contador():
    s = _serie_con_adelantada([1, 2, 3, 4], adelantada=4)
    assert daily_post._next_available_part(2, s, posted=[{"part": 1}]) == 4
    assert daily_post._advance(2, 4, s) == 2                  # la fila sigue en la 2


def test_fila_estricta_saltea_la_adelantada_ya_posteada():
    s = _serie_con_adelantada([1, 2, 3, 4, 5], adelantada=4)
    posted = [{"part": 1}, {"part": 4}, {"part": 2}, {"part": 3}]
    assert daily_post._next_available_part(4, s, posted) == 5
    assert daily_post._advance(4, 5, s) == 6


def test_fila_estricta_con_adelantada_posteada_y_siguiente_sin_mp4_saltea_turno():
    s = _serie_con_adelantada([1, 2, 3, 4], adelantada=4)
    posted = [{"part": 1}, {"part": 4}, {"part": 2}, {"part": 3}]
    assert daily_post._next_available_part(4, s, posted) is None


def test_fila_estricta_nunca_repostea_una_parte_ya_posteada_aunque_ya_no_sea_adelantada():
    s = _serie([1, 2, 17])                                    # 17 salió adelantada y después se le sacó la marca
    assert daily_post._next_available_part(17, s, posted=[{"part": 17}, {"part": 1}, {"part": 2}]) is None
    assert daily_post._next_available_part(1, s, posted=[{"part": 17}]) == 1


def test_sin_parte_usa_el_mensaje_de_la_serie():
    s = _serie([1])
    s.sin_parte_msg = lambda want: f"falta {want}"
    assert daily_post._sin_parte("YT", 2, {}, s) == "[YT] falta 2"
    # sin hook: el mensaje de siempre
    assert "No hay parte 2" in daily_post._sin_parte("YT", 2, {}, _serie([1]))
    assert "No hay parte 2" in daily_post._sin_parte("YT", 2, {})


def test_do_youtube_saltea_turno_sin_subir_ni_avanzar(monkeypatch):
    import uploaders.youtube_upload as ytu
    monkeypatch.setattr(ytu, "upload_from_folder",
                        lambda *a, **k: (_ for _ in ()).throw(AssertionError("no debería subir")))
    st = {"youtube": {"next_part": 2, "posted": [{"part": 1}]}}
    ctx = {"name": "pueblohuss", "yt_token": None}
    daily_post.do_youtube(st, ctx, _serie([1, 3]))
    assert st["youtube"]["next_part"] == 2 and len(st["youtube"]["posted"]) == 1


# ─── healthcheck ───────────────────────────────────────────────────────────────

def test_healthcheck_ignora_canales_sin_tarea():
    channels = {"faceless": {"platforms": ("yt",)},
                "pueblohuss": {"platforms": ("yt", "ig"), "healthcheck": False}}
    assert monitored_pairs(channels) == [("faceless", "youtube")]


def test_healthcheck_registro_real_vigila_los_canales_lanzados():
    from channels_registry import CHANNELS
    canales = {c for c, _ in monitored_pairs(CHANNELS)}
    assert "pueblohuss" in canales and "husstown" in canales   # lanzados el 11-dic-2026 (tareas habilitadas)
    assert "faceless" in canales


# ─── dry-run ───────────────────────────────────────────────────────────────────

def test_dry_run_detalle_muestra_titulo_y_caption(tmp_path, monkeypatch, capsys):
    fila = pub.Fila("pueblohuss", path=_fixture(tmp_path), root=tmp_path)
    serie = types.SimpleNamespace(PARTS=fila.parts, ORDEN_ESTRICTO=True, FIRST_COMMENT="¿Lo dijiste? 👇",
                                  title_for=lambda p: fila.parts[p]["titulo"],
                                  video_path_for=fila.video_path_for, sin_parte_msg=fila.sin_parte_msg)
    st = {"youtube": {"next_part": 1, "posted": []}, "instagram": {"next_part": 2, "posted": []}}
    ctx = {"name": "pueblohuss", "platforms": ("yt", "ig")}
    daily_post._dry_run_detalle(st, ctx, serie, None)
    out = capsys.readouterr().out
    assert "Saldría la parte 1" in out and "Título itt_a" in out and "selfDeclaredMadeForKids: False" in out
    assert "[IG] La parte 2 (itt_b) todavía no tiene mp4" in out          # IG en la parte 2: turno salteado
    daily_post._dry_run_detalle(st, ctx, serie, "yt")
    out = capsys.readouterr().out
    assert "[YT]" in out and "[IG]" not in out


# ─── portada del Reel ──────────────────────────────────────────────────────────

def test_portada_pasa_de_publicacion_al_json_y_a_daily_post(tmp_path):
    import json as _json
    from daily_post import _ig_portada_ms
    datos = _json.loads(_fixture(tmp_path).read_text(encoding="utf-8"))
    datos["episodios"][0]["es"]["portada_s"] = 4.3
    ruta = tmp_path / "pub_portada.json"
    ruta.write_text(_json.dumps(datos, ensure_ascii=False), encoding="utf-8")
    fila = pub.Fila("pueblohuss", path=ruta, root=tmp_path)
    parte = min(fila.parts)
    video = Path(fila.video_path_for(parte))
    assert _ig_portada_ms(video) == 4300
    otra = [p for p in fila.parts if p != parte]
    if otra:
        assert _ig_portada_ms(Path(fila.video_path_for(otra[0]))) is None


def test_publish_reel_manda_thumb_offset_solo_si_hay(monkeypatch):
    import uploaders.instagram_upload as ig
    enviados = []

    class R:
        def __init__(self, j): self._j = j
        def raise_for_status(self): pass
        def json(self): return self._j

    def post(url, data=None, timeout=None):
        enviados.append(dict(data))
        return R({"id": "1"})

    monkeypatch.setattr(ig.requests, "post", post)
    monkeypatch.setattr(ig.requests, "get", lambda *a, **k: R({"status_code": "FINISHED"}))
    ig.publish_reel("http://x/v.mp4", "c", ig_user_id="u", access_token="t", thumb_offset_ms=4300)
    ig.publish_reel("http://x/v.mp4", "c", ig_user_id="u", access_token="t")
    assert enviados[0]["thumb_offset"] == "4300"
    assert "thumb_offset" not in enviados[2]
