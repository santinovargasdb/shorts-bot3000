# Vista rapida (sin Blender) de los personajes 2D armados con las mismas medidas que usa la escena.
#   py -3.12 armar_vista.py <carpeta_piezas> <salida.png>
import sys
from PIL import Image, ImageDraw

PJ, OUT = sys.argv[1], sys.argv[2]
PPM = 500; INK = (24, 20, 32, 255)
POSES = {
    "quieto": [[(-0.27, 1.02), (-0.44, 0.62), (-0.40, 0.22)], [(0.27, 1.02), (0.44, 0.62), (0.40, 0.22)]],
    "saludo": [[(-0.27, 1.02), (-0.46, 0.62), (-0.40, 0.24)], [(0.27, 1.02), (0.64, 1.10), (0.72, 1.58)]],
    "jarras": [[(-0.27, 1.02), (-0.62, 0.70), (-0.34, 0.42)], [(0.27, 1.02), (0.62, 0.70), (0.34, 0.42)]],
    "senala": [[(-0.27, 1.02), (-0.44, 0.62), (-0.40, 0.24)], [(0.27, 1.02), (0.66, 0.92), (1.02, 0.98)]],
}
def personaje(lienzo, ox, suelo, cara, ropa, sombrero, bufanda, pose):
    d = ImageDraw.Draw(lienzo)
    def P(x, z): return (ox + x * PPM, suelo - z * PPM)
    def pegar(nombre, x, z, piv):
        im = Image.open(f"{PJ}/{nombre}.png"); px, py = P(x, z)
        lienzo.alpha_composite(im, (int(px - piv[0] * im.width), int(py - (1 - piv[1]) * im.height)))
    def palito(pts, ancho=34):
        q = [P(x, z) for x, z in pts]; mid = []
        # curva suave por los tres puntos (bezier cuadratica que pasa por el codo)
        (x0, y0), (x1, y1), (x2, y2) = q; cx, cy = 2 * x1 - (x0 + x2) / 2, 2 * y1 - (y0 + y2) / 2
        for i in range(25):
            t = i / 24; mid.append(((1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y2))
        d.line([c for p in mid for c in p], fill=INK, width=ancho, joint="curve")
        for x, y in (mid[0], mid[-1]): d.ellipse((x - ancho / 2, y - ancho / 2, x + ancho / 2, y + ancho / 2), fill=INK)
    H = 0.95                                                   # cadera
    for s in (-1, 1):
        palito([(s * 0.14, 1.02), (s * 0.16, 0.58), (s * 0.15, 0.16)])
    brazos = POSES[pose]
    for b in brazos: palito([(x, z + H) for x, z in b])
    pegar(f"cuerpo_{ropa}", 0, H + 0.58, (0.5, 0.5))
    for s in (-1, 1): pegar("bota", s * 0.16, 0.10, (0.5, 0.3))
    if bufanda: pegar(f"bufanda_{bufanda}", 0.05, H + 1.10, (220 / 800 if bufanda.endswith("_viento") else 0.5, 0.85))
    pegar(f"cabeza_{cara}", 0, H + 1.16 + 0.48, (0.5, 0.5))
    if sombrero: pegar(sombrero, 0, H + 1.16 + 0.48, (0.5, 1 - 300 / 560))
    for b in brazos: pegar("mano", b[-1][0], b[-1][1] + H, (0.5, 0.5))

lienzo = Image.new("RGBA", (4900, 1750), (112, 168, 222, 255))
ImageDraw.Draw(lienzo).rectangle((0, 1620, 4900, 1750), fill=(120, 110, 100, 255))
ELENCO = [("normal", "azul", "gorra_marron", "amarilla", "saludo"), ("sonrisa", "mameluco", "casco", None, "jarras"),
          ("triste", "gris", "gorra_gris", None, "quieto"), ("sorpresa", "rojo", "gorra_azul", "blanca", "quieto"),
          ("canchero", "azul", "gorra_marron", "amarilla_viento", "jarras"), ("serio", "camisa", None, None, "quieto"),
          ("enojado", "verde", "gorra_gris", "roja_viento", "senala")]
for i, e in enumerate(ELENCO): personaje(lienzo, 380 + i * 690, 1640, *e)
lienzo.convert("RGB").save(OUT)
