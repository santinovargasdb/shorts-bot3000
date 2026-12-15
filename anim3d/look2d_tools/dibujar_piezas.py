# Piezas 2D de los laburantes, v4 (mas sombreado interno: cara, ruedo del abrigo, panza de la bufanda) sobre v3 (v2 + sombreado dentro de la ropa + bufanda al viento): calco del estilo de referencia. Cabeza blanca redonda con contorno de fibron,
# ojos de puntito, cuerpo de campana, brazos y piernas de palito (se dibujan aparte, como trazos).
#   py -3.12 dibujar_pj2d_v2.py <carpeta>
import math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
S = 3
INK = (24, 20, 32, 255)
L = 30                                   # contorno exterior (px finales)
F = 17                                   # trazo de los rasgos de la cara

def lienzo(w, h): return Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0))
def k(v): return [int(round(x * S)) for x in v]
def guardar(im, nombre): im.resize((im.width // S, im.height // S), Image.LANCZOS).save(f"{OUT}/{nombre}.png")

def forma(im, dibujar, luz, sombra, corr=(-0.05, -0.05), borde=L):
    """dibujar(draw, fill, dx, dy) pinta la silueta. Contorno parejo alrededor + relleno liso con una sombra dura."""
    W, H = im.size
    m = Image.new("L", im.size, 0); dibujar(ImageDraw.Draw(m), 255, 0, 0)
    if borde:
        gordo = m.filter(ImageFilter.GaussianBlur(borde * S * 0.5)).point(lambda v: 255 if v > 14 else 0)
        gordo = gordo.filter(ImageFilter.GaussianBlur(S * 0.6))
        im.paste(Image.new("RGBA", im.size, INK), (0, 0), gordo)
    im.paste(Image.new("RGBA", im.size, sombra + (255,)), (0, 0), m)
    m2 = Image.new("L", im.size, 0); dibujar(ImageDraw.Draw(m2), 255, corr[0] * W / S, corr[1] * H / S)
    im.paste(Image.new("RGBA", im.size, luz + (255,)), (0, 0), ImageChops.multiply(m, m2))
    return im

def linea(d, pts, ancho=F, color=INK):
    d.line(k([c for p in pts for c in p]), fill=color, width=int(ancho * S), joint="curve")
    r = ancho / 2
    for x, y in (pts[0], pts[-1]): d.ellipse(k((x - r, y - r, x + r, y + r)), fill=color)

# ---------------- cabezas ----------------
def cabeza(cara):
    """Cara calcada del estilo de referencia: el ojo es una raya gruesa (parpado) con media luna negra colgando;
    sin cejas sueltas (la raya inclinada hace de ceja); boca en D con dientes arriba, o una linea curva."""
    W = H = 520; im = lienzo(W, H); d = ImageDraw.Draw(im); p = 26
    forma(im, lambda dr, f, dx, dy: dr.ellipse(k((p + dx, p + dy, W - p + dx, H - p + dy)), fill=f), (253, 252, 250), (198, 202, 224), (-0.062, -0.05))
    cx, ey, sep, G = W / 2 + 6, 252, 78, 20          # centro, altura de ojos, separacion, grosor del trazo
    def ojo(x, ang=0, largo=118, r=36, corr=0):       # ang > 0: la raya baja hacia la derecha
        a = math.radians(ang); dx, dy = math.cos(a) * largo / 2, math.sin(a) * largo / 2
        mx, my = x + corr, ey + math.sin(a) * corr
        d.chord(k((mx - r, my - r, mx + r, my + r)), 0, 180, fill=INK)
        linea(d, [(x - dx, ey - dy), (x + dx, ey + dy)], G)
    def ojo_feliz(x, r=44):                           # ojo cerrado de risa: arco hacia arriba
        d.arc(k((x - r, ey - r * 0.7, x + r, ey + r * 1.1)), 200, 340, fill=INK, width=int(G * S))
    def ojo_abierto(x, r=24):                         # sorpresa: punto redondo con la raya levantada
        d.ellipse(k((x - r, ey - r + 8, x + r, ey + r + 8)), fill=INK); linea(d, [(x - 44, ey - 52), (x + 44, ey - 52)], G)
    def boca_d(x, y, w=150, h=74):                    # abierta: D acostada, dientes arriba, lengua abajo
        caja = k((x - w / 2, y - h, x + w / 2, y + h)); d.chord(caja, 0, 180, fill=INK)
        ins = G * 0.8; caja2 = k((x - w / 2 + ins, y - h + ins, x + w / 2 - ins, y + h - ins))
        m = Image.new("L", im.size, 0); ImageDraw.Draw(m).chord(caja2, 0, 180, fill=255)
        t = Image.new("RGBA", im.size, (112, 22, 36, 255)); td = ImageDraw.Draw(t)
        td.ellipse(k((x - w * 0.26, y + h * 0.50, x + w * 0.30, y + h * 1.4)), fill=(214, 86, 98, 255))
        td.rectangle(k((x - w / 2, y, x + w / 2, y + h * 0.36)), fill=(255, 255, 255, 255))
        im.paste(t, (0, 0), m); linea(d, [(x - w / 2 + G / 2, y), (x + w / 2 - G / 2, y)], G)
    def boca_o(x, y, w=74, h=50):
        d.ellipse(k((x - w / 2, y - h / 2, x + w / 2, y + h / 2)), fill=INK); d.ellipse(k((x - w / 2 + G * 0.8, y - h / 2 + G * 0.8, x + w / 2 - G * 0.8, y + h / 2 - G * 0.6)), fill=(112, 22, 36, 255))
    def sonrisita(x, y):                              # linea curva con un tic en la punta
        d.arc(k((x - 60, y - 84, x + 72, y + 12)), 24, 120, fill=INK, width=int(G * S)); linea(d, [(x + 56, y - 22), (x + 68, y - 42)], G)
    def arco_triste(x, y, w=110): d.arc(k((x - w / 2, y, x + w / 2, y + 70)), 205, 335, fill=INK, width=int(G * S))
    my = 356
    def punto(x, w=40, h=54, dy=0): d.ellipse(k((x - w / 2, ey - h / 2 + dy, x + w / 2, ey + h / 2 + dy)), fill=INK)   # ojo normal
    def ceja(x, ang, largo=84, alto=58):
        a = math.radians(ang); dx, dy = math.cos(a) * largo / 2, math.sin(a) * largo / 2; linea(d, [(x - dx, ey - alto - dy), (x + dx, ey - alto + dy)], G)
    def sonrisa_cerrada(x, y, w=120): d.arc(k((x - w / 2, y - 70, x + w / 2, y + 10)), 25, 155, fill=INK, width=int(G * S))
    # parpado caido SOLO en las caras que lo piden (canchero, serio/aburrido, enojado); el resto lleva ojos normales de punto
    if cara == "canchero": ojo(cx - sep); ojo(cx + sep); sonrisita(cx + 4, my + 26)
    elif cara == "serio": ojo(cx - sep); ojo(cx + sep); linea(d, [(cx - 44, my + 30), (cx + 50, my + 30)], G)
    elif cara == "enojado": ojo(cx - sep, 16, corr=10); ojo(cx + sep, -16, corr=-10); boca_o(cx + 4, my + 26)
    elif cara == "normal": punto(cx - sep); punto(cx + sep); sonrisa_cerrada(cx + 4, my + 30)
    elif cara == "sonrisa": punto(cx - sep); punto(cx + sep); boca_d(cx + 4, my - 4)
    elif cara == "feliz": ojo_feliz(cx - sep); ojo_feliz(cx + sep); boca_d(cx + 4, my - 4, 160, 82)
    elif cara == "sorpresa": punto(cx - sep, 44, 58, 6); punto(cx + sep, 44, 58, 6); ceja(cx - sep, -8, 76, 70); ceja(cx + sep, 8, 76, 70); boca_o(cx + 4, my + 24, 62, 78)
    elif cara == "triste": punto(cx - sep, dy=6); punto(cx + sep, dy=6); ceja(cx - sep, -20, 80, 52); ceja(cx + sep, 20, 80, 52); arco_triste(cx + 4, my + 14)
    else: punto(cx - sep); punto(cx + sep); linea(d, [(cx - 44, my + 30), (cx + 50, my + 30)], G)      # neutro
    guardar(im, f"cabeza_{cara}")
for c in ("normal", "sonrisa", "feliz", "sorpresa", "triste", "neutro", "canchero", "serio", "enojado"): cabeza(c)

# ---------------- cuerpo de campana ----------------
def campana(dr, f, dx, dy, W, H, arriba=150, abajo=205, r=56):
    pts = [(W / 2 - arriba + r + dx, 30 + r + dy), (W / 2 + arriba - r + dx, 30 + r + dy), (W / 2 + abajo - r + dx, H - 30 - r + dy), (W / 2 - abajo + r + dx, H - 30 - r + dy)]
    dr.polygon(k([c for p in pts for c in p]), fill=f)
    dr.line(k([c for p in pts + pts[:1] for c in p]), fill=f, width=int(2 * r * S))
    for x, y in pts: dr.ellipse(k((x - r, y - r, x + r, y + r)), fill=f)
def cuerpo(nombre, luz, sombra, detalle, tipo="campera"):
    W, H = 500, 600; im = lienzo(W, H); d = ImageDraw.Draw(im)
    forma(im, lambda dr, f, dx, dy: campana(dr, f, dx, dy, W, H), luz, sombra, (-0.115, -0.035))
    mc = Image.new("L", im.size, 0); campana(ImageDraw.Draw(mc), 255, 0, 0, W, H)
    me = Image.new("L", im.size, 0); ImageDraw.Draw(me).ellipse(k((W / 2 - 190, -60, W / 2 + 225, 172)), fill=255)
    im.paste(Image.new("RGBA", im.size, sombra + (255,)), (0, 0), ImageChops.multiply(mc, me))
    # ruedo tejido: franja mas oscura abajo con rayitas, se ve aunque la bufanda tape el costado
    mr = Image.new("L", im.size, 0); ImageDraw.Draw(mr).rectangle(k((0, H - 118, W, H)), fill=255)
    im.paste(Image.new("RGBA", im.size, sombra + (255,)), (0, 0), ImageChops.multiply(mc, mr))
    rr = Image.new("RGBA", im.size, (0, 0, 0, 0)); rd = ImageDraw.Draw(rr); osc = tuple(int(c * 0.78) for c in sombra) + (255,)
    for x in range(int(W / 2 - 180), int(W / 2 + 190), 40): rd.line(k((x, H - 104, x, H - 46)), fill=osc, width=6 * S)
    im.paste(rr, (0, 0), ImageChops.multiply(mc, rr.split()[3]))
    if tipo == "campera":      # solapas claras, cierre y dos bolsillos
        for s in (-1, 1):
            d.polygon(k((W / 2 + s * 104, 34, W / 2 + s * 8, 34, W / 2 + s * 8, 190)), fill=detalle + (255,))
            linea(d, [(W / 2 + s * 104, 40), (W / 2 + s * 8, 190)], 9)
            linea(d, [(W / 2 + s * 84, 372), (W / 2 + s * 124, 470)], 10)
        linea(d, [(W / 2, 40), (W / 2, H - 44)], 10)
    elif tipo == "mameluco":   # pechera con tiradores y bolsillo
        d.rounded_rectangle(k((W / 2 - 116, 196, W / 2 + 116, H - 34)), radius=26 * S, fill=detalle + (255,), outline=INK, width=9 * S)
        for s in (-1, 1):
            d.line(k((W / 2 + s * 86, 40, W / 2 + s * 86, 204)), fill=INK, width=44 * S); d.line(k((W / 2 + s * 86, 44, W / 2 + s * 86, 204)), fill=detalle + (255,), width=26 * S)
            d.ellipse(k((W / 2 + s * 86 - 15, 190, W / 2 + s * 86 + 15, 220)), fill=(236, 200, 80, 255), outline=INK, width=5 * S)
        d.rounded_rectangle(k((W / 2 - 54, 270, W / 2 + 54, 350)), radius=10 * S, outline=INK, width=8 * S)
    else:                      # camisa: botones y bolsillo
        linea(d, [(W / 2, 40), (W / 2, H - 44)], 8)
        for y in (120, 230, 340, 450): d.ellipse(k((W / 2 - 12, y - 12, W / 2 + 12, y + 12)), fill=detalle + (255,), outline=INK, width=4 * S)
        d.rounded_rectangle(k((W / 2 + 50, 150, W / 2 + 130, 230)), radius=8 * S, outline=INK, width=8 * S)
    guardar(im, f"cuerpo_{nombre}")
cuerpo("azul", (44, 132, 158), (30, 100, 128), (232, 226, 204))
cuerpo("rojo", (190, 66, 50), (148, 44, 36), (238, 226, 198))
cuerpo("verde", (90, 134, 72), (64, 102, 54), (224, 218, 186))
cuerpo("mameluco", (216, 214, 206), (176, 174, 168), (44, 88, 156), "mameluco")
cuerpo("camisa", (226, 206, 160), (190, 168, 124), (120, 84, 50), "camisa")
cuerpo("gris", (104, 108, 120), (76, 80, 92), (60, 62, 72), "camisa")

# ---------------- gorra y casco: calzados en la cabeza (siguen su curva y bajan hasta la frente) ----------------
# Lienzo propio con el centro de la cabeza en (HX, HY): la pieza se pega con ese punto sobre el centro de la cabeza.
HW, HH, HX, HY, HR = 660, 560, 330, 300, 234
def forma_m(im, mascara, luz, sombra, corr=(-0.04, -0.05), borde=L):
    """Como forma(), pero la silueta llega como funcion mascara(dx, dy) -> imagen L (permite recortes)."""
    W, H = im.size; m = mascara(0, 0)
    if borde:
        gordo = m.filter(ImageFilter.GaussianBlur(borde * S * 0.5)).point(lambda v: 255 if v > 14 else 0).filter(ImageFilter.GaussianBlur(S * 0.6))
        im.paste(Image.new("RGBA", im.size, INK), (0, 0), gordo)
    im.paste(Image.new("RGBA", im.size, sombra + (255,)), (0, 0), m)
    im.paste(Image.new("RGBA", im.size, luz + (255,)), (0, 0), ImageChops.multiply(m, mascara(corr[0] * W / S, corr[1] * H / S)))
def domo(extra, frente, lados_ry=150):
    """Casquete que envuelve la cabeza: el circulo de la cabeza (un poco mas grande) cortado por una curva
    que baja en el medio de la frente y sube hacia las sienes."""
    def m(dx, dy):
        a = Image.new("L", (HW * S, HH * S), 0); r = HR + extra
        ImageDraw.Draw(a).ellipse(k((HX - r + dx, HY - r + dy, HX + r + dx, HY + r + dy)), fill=255)
        b = Image.new("L", (HW * S, HH * S), 0)
        ImageDraw.Draw(b).ellipse(k((HX - 330, frente - 2 * lados_ry, HX + 330, frente)), fill=255)
        return ImageChops.multiply(a, b)
    return m
def gorra(nombre, luz, sombra):
    im = lienzo(HW, HH); d = ImageDraw.Draw(im); frente = 204
    forma_m(im, domo(13, frente), luz, sombra)
    d.ellipse(k((HX - 20, HY - HR - 28, HX + 20, HY - HR + 10)), fill=INK)            # boton de arriba
    # visera: media luna pegada a la frente, un poco mas ancha que la cabeza
    vis = tuple(int(c * 0.80) for c in sombra)
    def visera(dx, dy):
        a = Image.new("L", (HW * S, HH * S), 0); ImageDraw.Draw(a).ellipse(k((HX - 236 + dx, frente - 96 + dy, HX + 236 + dx, frente + 30 + dy)), fill=255)
        b = Image.new("L", (HW * S, HH * S), 255); ImageDraw.Draw(b).ellipse(k((HX - 300, frente - 190, HX + 300, frente - 34)), fill=0)
        return ImageChops.multiply(a, b)
    forma_m(im, visera, sombra, vis, (-0.02, -0.02))
    guardar(im, f"gorra_{nombre}")
gorra("marron", (156, 104, 62), (118, 76, 42)); gorra("gris", (122, 124, 134), (88, 90, 102)); gorra("azul", (56, 78, 130), (38, 54, 96))
def casco():
    im = lienzo(HW, HH); d = ImageDraw.Draw(im); frente = 200
    forma_m(im, domo(22, frente, 170), (253, 198, 40), (216, 152, 22))
    forma(im, lambda dr, f, dx, dy: dr.rounded_rectangle(k((HX - 34 + dx, HY - HR - 34 + dy, HX + 34 + dx, frente - 44 + dy)), radius=30 * S, fill=f), (255, 220, 96), (230, 172, 36), (-0.02, 0), borde=10)
    # ala del casco: sigue la curva de la frente y sobresale a los costados
    def ala(dx, dy):
        a = Image.new("L", (HW * S, HH * S), 0); ImageDraw.Draw(a).ellipse(k((HX - 300 + dx, frente - 120 + dy, HX + 300 + dx, frente + 26 + dy)), fill=255)
        b = Image.new("L", (HW * S, HH * S), 255); ImageDraw.Draw(b).ellipse(k((HX - 380, frente - 250, HX + 380, frente - 26)), fill=0)
        return ImageChops.multiply(a, b)
    forma_m(im, ala, (246, 186, 34), (206, 146, 20), (-0.02, -0.02))
    guardar(im, "casco")
casco()
def bufanda(nombre, luz, sombra):
    W, H = 440, 470; im = lienzo(W, H); d = ImageDraw.Draw(im)
    forma(im, lambda dr, f, dx, dy: dr.rounded_rectangle(k((W - 176 + dx, 70 + dy, W - 80 + dx, H - 30 + dy)), radius=24 * S, fill=f), luz, sombra, (-0.03, 0))
    for y in range(150, H - 50, 30): d.line(k((W - 166, y, W - 90, y + 8)), fill=sombra + (255,), width=7 * S)
    for y in (H - 92, H - 62): d.line(k((W - 172, y, W - 84, y)), fill=INK, width=5 * S)
    forma(im, lambda dr, f, dx, dy: dr.rounded_rectangle(k((34 + dx, 30 + dy, W - 34 + dx, 132 + dy)), radius=50 * S, fill=f), luz, sombra, (-0.02, -0.03))
    guardar(im, f"bufanda_{nombre}")
def bufanda_viento(nombre, luz, sombra):
    """Misma vuelta al cuello, con la punta volando en onda hacia la derecha. El cuello queda en el mismo pixel que en bufanda()."""
    W, H = 800, 470; im = lienzo(W, H); d = ImageDraw.Draw(im); N = 90
    def pt(t): return (296 + 420 * t, 98 + 96 * t + 46 * math.sin(2 * math.pi * 1.12 * t - 0.3) * min(1, t * 3))
    def ancho(t): return 84 + 16 * t                      # se abre un poco hacia la punta
    def tira(dr, f, dx, dy):
        for n in range(N + 1):
            t = n / N; x, y = pt(t); r = ancho(t) / 2
            dr.ellipse(k((x - r + dx, y - r + dy, x + r + dx, y + r + dy)), fill=f)
    forma(im, tira, luz, sombra, (-0.004, -0.062))
    for n, t in enumerate((0.26, 0.37, 0.48, 0.59, 0.70, 0.81, 0.90, 0.96)):   # rayas del tejido, cruzadas a la tira; las dos ultimas son el fleco
        (x0, y0), (x1, y1) = pt(t - 0.01), pt(t + 0.01); lar = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / lar, (y1 - y0) / lar
        x, y = pt(t); r = ancho(t) / 2 - 8; col, an = (INK, 5) if n >= 6 else (sombra + (255,), 7)
        d.line(k((x + uy * r, y - ux * r, x - uy * r, y + ux * r)), fill=col, width=an * S)
    forma(im, lambda dr, f, dx, dy: dr.rounded_rectangle(k((34 + dx, 30 + dy, 406 + dx, 132 + dy)), radius=50 * S, fill=f), luz, sombra, (-0.011, -0.03))
    guardar(im, f"bufanda_{nombre}_viento")
for _n, _l, _s in (("amarilla", (248, 192, 40), (208, 148, 24)), ("roja", (216, 62, 54), (172, 40, 36)), ("blanca", (242, 240, 232), (202, 202, 198))):
    bufanda(_n, _l, _s); bufanda_viento(_n, _l, _s)

# ---------------- guante y bota ----------------
def mano():
    W = H = 140; im = lienzo(W, H); d = ImageDraw.Draw(im)
    forma(im, lambda dr, f, dx, dy: (dr.ellipse(k((30 + dx, 28 + dy, 112 + dx, 112 + dy)), fill=f), dr.ellipse(k((22 + dx, 22 + dy, 62 + dx, 62 + dy)), fill=f)), (150, 94, 56), (112, 68, 38), (-0.06, -0.06), borde=18)
    for a in (-25, 5, 35):
        r = math.radians(a); linea(d, [(74 + 14 * math.cos(r), 72 + 14 * math.sin(r)), (74 + 34 * math.cos(r), 72 + 34 * math.sin(r))], 6)
    guardar(im, "mano")
mano()
def bota():
    W, H = 180, 170; im = lienzo(W, H); d = ImageDraw.Draw(im)
    forma(im, lambda dr, f, dx, dy: (dr.rounded_rectangle(k((46 + dx, 24 + dy, 134 + dx, 120 + dy)), radius=22 * S, fill=f), dr.rounded_rectangle(k((34 + dx, 96 + dy, 150 + dx, 142 + dy)), radius=20 * S, fill=f)), (128, 80, 46), (96, 58, 32), (-0.05, -0.04), borde=18)
    d.rounded_rectangle(k((34, 124, 150, 142)), radius=9 * S, fill=(60, 38, 22, 255))
    for y in (46, 74):
        linea(d, [(72, y), (108, y + 20)], 6, (244, 234, 214, 255)); linea(d, [(108, y), (72, y + 20)], 6, (244, 234, 214, 255))
    guardar(im, "bota")
bota()
print("ok", len(os.listdir(OUT)))
