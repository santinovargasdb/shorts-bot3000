# Hoja de vestuario: arma personajes completos con las piezas de una carpeta, con las mismas medidas que la escena.
#   python hoja_vestuario.py <carpeta_piezas> <salida.jpg>
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

PJ, OUT = sys.argv[1], sys.argv[2]
PPM = 500; INK = (24, 20, 32, 255)
META = json.load(open(f"{PJ}/piezas.json", encoding="utf-8")).get("centro", {}) if os.path.exists(f"{PJ}/piezas.json") else {}
POSES = {
    "quieto": [[(-0.27, 1.02), (-0.44, 0.62), (-0.40, 0.22)], [(0.27, 1.02), (0.44, 0.62), (0.40, 0.22)]],
    "saludo": [[(-0.27, 1.02), (-0.46, 0.62), (-0.40, 0.24)], [(0.27, 1.02), (0.64, 1.10), (0.72, 1.58)]],
    "jarras": [[(-0.27, 1.02), (-0.62, 0.70), (-0.34, 0.42)], [(0.27, 1.02), (0.62, 0.70), (0.34, 0.42)]],
    "senala": [[(-0.27, 1.02), (-0.44, 0.62), (-0.40, 0.24)], [(0.27, 1.02), (0.66, 0.92), (1.02, 0.98)]],
}
def personaje(lienzo, ox, suelo, cara, ropa, sombrero=None, extras=(), bufanda=None, pose="quieto", mano="mano", calzado="bota"):
    d = ImageDraw.Draw(lienzo)
    def P(x, z): return (ox + x * PPM, suelo - z * PPM)
    def pegar(nombre, x, z, piv=None, abajo=None):
        im = Image.open(f"{PJ}/{nombre}.png"); px, py = P(x, z)
        if abajo is not None: lienzo.alpha_composite(im, (int(px - im.width / 2), int(py - (im.height - abajo))))
        else: lienzo.alpha_composite(im, (int(px - piv[0] * im.width), int(py - (1 - piv[1]) * im.height)))
    def palito(pts, ancho=26):
        (x0, y0), (x1, y1), (x2, y2) = [P(x, z) for x, z in pts]; cx, cy = 2 * x1 - (x0 + x2) / 2, 2 * y1 - (y0 + y2) / 2; mid = []
        for i in range(25):
            t = i / 24; mid.append(((1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y2))
        d.line([c for p in mid for c in p], fill=INK, width=ancho, joint="curve")
        for x, y in (mid[0], mid[-1]): d.ellipse((x - ancho / 2, y - ancho / 2, x + ancho / 2, y + ancho / 2), fill=INK)
    H = 0.95
    for s in (-1, 1): palito([(s * 0.14, 1.02), (s * 0.16, 0.58), (s * 0.15, 0.16)])
    brazos = POSES[pose]
    for b in brazos: palito([(x, z + H) for x, z in b])
    pegar(f"cuerpo_{ropa}", 0, H + 0.58, (0.5, 0.5))
    for s in (-1, 1): pegar(calzado, s * 0.16, 0.10, (0.5, 0.3))
    if bufanda: pegar(f"bufanda_{bufanda}", 0.05, H + 1.10, (0.5, 0.85))
    if sombrero and os.path.exists(f"{PJ}/{sombrero}_atras.png"): pegar(f"{sombrero}_atras", 0, H + 1.16 + 0.48, abajo=META.get(f"{sombrero}_atras", 260))
    pegar(f"cabeza_{cara}", 0, H + 1.16 + 0.48, (0.5, 0.5))
    for e in extras: pegar(e, 0, H + 1.16 + 0.48, (0.5, 0.5))
    if sombrero: pegar(sombrero, 0, H + 1.16 + 0.48, abajo=META.get(sombrero, 260))
    for b in brazos: pegar(mano, b[-1][0], b[-1][1] + H, (0.5, 0.5))

ELENCO = [
    ("Obrero (el aprobado)", "canchero", "azul", "gorra_marron", (), "amarilla", "jarras"),
    ("Traje y galera", "serio", "traje", "galera", ("bigote",), None, "quieto"),
    ("Detective", "canchero", "traje_marron", "fedora", (), None, "jarras"),
    ("Científico", "sonrisa", "bata", "pelo_gris", ("anteojos", "bigote_blanco"), None, "senala"),
    ("Científica", "normal", "bata", "pelo_rodete_marron", ("anteojos",), None, "quieto"),
    ("Soldado", "serio", "militar", "casco_militar", (), None, "quieto"),
    ("Capitán", "normal", "capitan", "gorra_capitan", ("barba_bigote_blanca",), None, "saludo"),
    ("Explorador", "sonrisa", "explorador", "salacot", ("barba_gris",), None, "senala"),
    ("Astronauta", "feliz", "astronauta", "casco_astronauta", (), None, "saludo"),
    ("Policía", "enojado", "policia", "gorra_policia", (), None, "senala"),
    ("Romano", "canchero", "tunica", "laurel", (), None, "jarras"),
    ("Rey", "serio", "rey", "corona", ("barba_bigote",), None, "quieto"),
    ("Campesino", "triste", "campesino", "pelo_negro", ("barba_negra",), None, "quieto"),
    ("Mujer, vestido", "sonrisa", "vestido", "pelo_largo_marron", (), None, "saludo"),
    ("Mujer, vestido verde", "sorpresa", "vestido_verde", "pelo_largo_rubio", (), None, "quieto"),
    ("Cocinera / de época", "feliz", "vestido_delantal", "pelo_rodete_gris", (), None, "jarras"),
    ("Hoy: remera", "normal", "remera", "pelo_negro", (), None, "quieto"),
    ("Sabio / anciano", "serio", "tunica", "pelo_gris", ("barba_larga_blanca",), None, "senala"),
    ("Hoy: buzo y barba", "sonrisa", "buzo", "pelo_rubio", ("anteojos", "barba_bigote_roja"), None, "jarras"),
    ("Bombín", "feliz", "traje", "bombin", ("bigote",), None, "saludo"),
    ("Mujer, pelo negro", "canchero", "vestido", "pelo_largo_negro", (), None, "jarras"),
]
POR_FILA, ANCHO, ALTO = 7, 760, 1900
def armar(elenco, salida):
    """Cada entrada: (título, cara, ropa, sombrero, extras, bufanda, pose[, {mano, calzado, escala}]). escala < 1 = chico."""
    filas = -(-len(elenco) // POR_FILA)
    hoja = Image.new("RGBA", (POR_FILA * ANCHO, filas * ALTO), (112, 168, 222, 255)); dh = ImageDraw.Draw(hoja)
    try: fuente = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 56)
    except OSError: fuente = ImageFont.load_default()
    for i, (titulo, cara, ropa, sombrero, extras, bufanda, pose, *op) in enumerate(elenco):
        op = op[0] if op else {}
        f, c = divmod(i, POR_FILA); suelo = f * ALTO + 1720
        dh.rectangle((c * ANCHO, suelo - 20, (c + 1) * ANCHO, f * ALTO + ALTO), fill=(120, 110, 100, 255))
        guantes = ropa in ('azul', 'rojo', 'verde', 'gris', 'camisa', 'mameluco', 'militar', 'explorador', 'campesino')
        calz = "bota" if guantes else "bota_blanca" if ropa == "astronauta" else "zapato_marron" if ropa in ("traje_marron", "tunica", "vestido_delantal") else "zapato"
        args = (cara, ropa, sombrero, extras, bufanda, pose, op.get("mano", "mano" if guantes else "mano_clara"), op.get("calzado", calz))
        esc = op.get("escala", 1)
        if esc == 1: personaje(hoja, c * ANCHO + ANCHO // 2 - 30, suelo, *args)
        else:                                       # chico: se dibuja entero aparte y se achica, con los pies en el mismo suelo
            tmp = Image.new("RGBA", (ANCHO, ALTO), (0, 0, 0, 0)); personaje(tmp, ANCHO // 2 - 30, 1720, *args)
            tmp = tmp.resize((int(ANCHO * esc), int(ALTO * esc)), Image.LANCZOS)
            hoja.alpha_composite(tmp, (int(c * ANCHO + ANCHO * (1 - esc) / 2), int(suelo - 1720 * esc)))
        dh.text((c * ANCHO + 30, f * ALTO + ALTO - 110), titulo, fill=(255, 255, 255, 255), font=fuente)
    hoja = hoja.convert("RGB"); hoja = hoja.resize((hoja.width * 2 // 5, hoja.height * 2 // 5), Image.LANCZOS)
    hoja.save(salida, quality=90); print(salida, hoja.size)

if __name__ == "__main__":
    armar(ELENCO, OUT)
