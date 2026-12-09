"""Sube y baja de la voz de los animados: `tonos` en el guion -> velocidad/tono/volumen por frase."""
import pytest

from anim3d.narrar import TONOS, cola_de, prosodia, tonos_de


def test_prosodia_suma_al_rate_del_guion():
    p = prosodia("+14%", "intriga")
    assert p["rate"] == "+6%" and p["pitch"] == "-6Hz" and p["volume"] == "-4%"


def test_normal_deja_la_voz_como_estaba():
    p = prosodia("+14%", "normal")
    assert p == {"rate": "+14%", "pitch": "+0Hz", "volume": "+0%", "antes": 0.0}


def test_impacto_lleva_silencio_antes():
    assert prosodia("+10%", "impacto")["antes"] > 0.3


def test_tono_desconocido_falla():
    with pytest.raises(ValueError):
        prosodia("+10%", "gritando")


def test_tonos_de_completa_con_normal():
    g = {"frases": ["a", "b", "c"], "tonos": ["impacto"]}
    assert tonos_de(g) == ["impacto", "normal", "normal"]


def test_guion_sin_tonos_queda_igual_que_antes():
    assert tonos_de({"frases": ["a", "b"]}) == ["normal", "normal"]


def test_mas_tonos_que_frases_falla():
    with pytest.raises(ValueError):
        tonos_de({"frases": ["a"], "tonos": ["normal", "impacto"]})


def test_todos_los_tonos_dan_parametros_validos_para_edge_tts():
    for t in TONOS:
        p = prosodia("+0%", t)
        assert p["rate"].endswith("%") and p["pitch"].endswith("Hz") and p["volume"].endswith("%")


def test_variante_compartir_deja_cola_para_el_cartel():
    assert cola_de({"variante": "compartir"}) == 1.8


def test_sin_variante_no_hay_cola():
    assert cola_de({}) == 0.0 and cola_de({"variante": "control"}) == 0.0


def test_cola_s_del_guion_manda():
    assert cola_de({"variante": "compartir", "cola_s": 1.6}) == 1.6
