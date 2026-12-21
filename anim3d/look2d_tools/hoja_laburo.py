# Hoja del vestuario de época para las historias del laburo (piezas de dibujar_vestuario_laburo.py).
#   python hoja_laburo.py <carpeta_piezas> <salida.jpg>
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hoja_vestuario as HV

CLARA = {"mano": "mano_clara", "calzado": "zapato_marron"}
OBRERO = {"mano": "mano", "calzado": "bota"}
CHICO = {"mano": "mano_clara", "calzado": "zapato_marron", "escala": 0.66}
ELENCO = [
    ("Fosforera (1888)", "triste", "blusa_falda", "panuelo_rojo", (), None, "quieto", CLARA),
    ("Obrera textil (1912)", "canchero", "blusa_falda_marron", "pelo_rodete_marron", (), None, "jarras", CLARA),
    ("Costurera (1911)", "sorpresa", "blusa_falda", "pelo_largo_negro", (), None, "quieto", CLARA),
    ("Inquilina (1907)", "enojado", "vestido_delantal", "panuelo_azul", (), None, "senala", CLARA),
    ("Chico (1907)", "sonrisa", "camisa", "boina", (), None, "saludo", CHICO),
    ("Patrón", "canchero", "traje", "galera", ("barba_bigote_gris",), None, "jarras", {"mano": "mano_clara", "calzado": "zapato"}),
    ("Vigilante (1907)", "serio", "policia", "kepi", ("bigote",), None, "quieto", {"mano": "mano_clara", "calzado": "zapato"}),
    ("Nena (1912)", "feliz", "blusa_falda_marron", "panuelo_rojo", (), None, "quieto", CHICO),
    ("Capataz", "enojado", "traje_marron", "canotier", ("bigote",), None, "senala", CLARA),
    ("Obrero, chaleco", "normal", "chaleco", "boina", ("bigote",), None, "jarras", OBRERO),
    ("Obrero, chaleco marrón", "sonrisa", "chaleco_marron", "gorra_gris", ("barba_bigote_negra",), None, "saludo", OBRERO),
    ("Herrero / fundición", "serio", "delantal_cuero", "pelo_negro", ("bigote",), None, "jarras", OBRERO),
    ("Descamisado (1945)", "feliz", "descamisado", "pelo_negro", ("bigote",), None, "saludo", {"mano": "mano_clara", "calzado": "zapato_marron"}),
    ("Minero (2010)", "feliz", "mameluco", "casco_minero", (), None, "saludo", OBRERO),
    ("Minero, casco amarillo", "triste", "gris", "casco_minero_amarillo", ("barba_negra",), None, "quieto", OBRERO),
]
HV.armar(ELENCO, sys.argv[2])
