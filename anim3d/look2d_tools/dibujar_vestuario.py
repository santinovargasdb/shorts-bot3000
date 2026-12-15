# Vestuario extra para los personajes 2D (además de los obreros de dibujar_piezas.py): cuerpos, pelo, sombreros y
# accesorios de cara, con las mismas reglas de estilo (contorno de fibrón, relleno liso + una sombra dura, campana).
#   python dibujar_vestuario.py <carpeta>      (dibuja TODO: primero las piezas base, después estas)
# Deja además <carpeta>/piezas.json: la lista de piezas ("todas") y a qué altura (px desde abajo) queda el centro de la
# cabeza en los sombreros que no siguen la regla de 260 px ("centro").
import json, math, os, sys
from PIL import Image, ImageDraw, ImageChops

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dibujar_piezas as P                      # al importarlo dibuja las piezas base en la misma carpeta

OUT, S, INK, k, linea = P.OUT, P.S, P.INK, P.k, P.linea
HW, HX, HR = P.HW, P.HX, P.HR
META = {}
osc = lambda c, f=0.78: tuple(int(v * f) for v in c)

# ---------------- cuerpos ----------------
W, H, CX = 500, 600, 250
def base(luz, sombra, ruedo=False, arriba=150, abajo=205):
    im = P.lienzo(W, H); d = ImageDraw.Draw(im)
    forma = lambda dr, f, dx, dy: P.campana(dr, f, dx, dy, W, H, arriba, abajo)
    P.forma(im, forma, luz, sombra, (-0.115, -0.035))
    mc = Image.new("L", im.size, 0); P.campana(ImageDraw.Draw(mc), 255, 0, 0, W, H, arriba, abajo)
    me = Image.new("L", im.size, 0); ImageDraw.Draw(me).ellipse(k((CX - 190, -60, CX + 225, 172)), fill=255)
    im.paste(Image.new("RGBA", im.size, sombra + (255,)), (0, 0), ImageChops.multiply(mc, me))     # sombra de la cabeza en los hombros
    if ruedo:
        mr = Image.new("L", im.size, 0); ImageDraw.Draw(mr).rectangle(k((0, H - 118, W, H)), fill=255)
        im.paste(Image.new("RGBA", im.size, sombra + (255,)), (0, 0), ImageChops.multiply(mc, mr))
        rr = Image.new("RGBA", im.size, (0, 0, 0, 0)); rd = ImageDraw.Draw(rr)
        for x in range(CX - 180, CX + 190, 40): rd.line(k((x, H - 104, x, H - 46)), fill=osc(sombra) + (255,), width=6 * S)
        im.paste(rr, (0, 0), ImageChops.multiply(mc, rr.split()[3]))
    return im, d, mc
def recortado(im, mc, pintar):
    """Pinta un detalle que no puede salirse de la silueta (cinturón, banda, cuello)."""
    capa = Image.new("RGBA", im.size, (0, 0, 0, 0)); pintar(ImageDraw.Draw(capa))
    im.paste(capa, (0, 0), ImageChops.multiply(mc, capa.split()[3]))
def boton(d, x, y, r=13, color=(236, 200, 80)): d.ellipse(k((x - r, y - r, x + r, y + r)), fill=color + (255,), outline=INK, width=5 * S)
def cinturon(im, mc, y, color=(70, 48, 30), hebilla=(236, 200, 80)):
    def p(dr):
        dr.rectangle(k((0, y, W, y + 50)), fill=color + (255,))
        for yy in (y, y + 50): dr.line(k((0, yy, W, yy)), fill=INK, width=8 * S)
        dr.rounded_rectangle(k((CX - 34, y - 6, CX + 34, y + 56)), radius=8 * S, fill=hebilla + (255,), outline=INK, width=7 * S)
        dr.rectangle(k((CX - 12, y + 12, CX + 12, y + 38)), fill=color + (255,), outline=INK, width=5 * S)
    recortado(im, mc, p)
def cuello(d, color, ancho=96, bajo=118):
    for s in (-1, 1):
        d.polygon(k((CX + s * 6, 32, CX + s * ancho, 32, CX + s * 38, bajo)), fill=color + (255,))
        linea(d, [(CX + s * ancho, 36), (CX + s * 38, bajo), (CX + s * 6, 40)], 9)
def bolsillo(d, x0, y0, x1, y1, tapa=True):
    d.rounded_rectangle(k((x0, y0, x1, y1)), radius=8 * S, outline=INK, width=8 * S)
    if tapa: linea(d, [(x0 + 4, y0 + 26), (x1 - 4, y0 + 26)], 7)

def traje(nombre, luz, sombra, corbata):
    im, d, mc = base(luz, sombra)
    d.polygon(k((CX - 80, 30, CX + 80, 30, CX, 238)), fill=(250, 250, 246, 255))
    d.rounded_rectangle(k((CX - 22, 46, CX + 22, 86)), radius=8 * S, fill=corbata + (255,), outline=INK, width=6 * S)
    d.polygon(k((CX - 16, 84, CX + 16, 84, CX + 24, 196, CX, 230, CX - 24, 196)), fill=corbata + (255,), outline=INK)
    linea(d, [(CX - 16, 84), (CX - 24, 196), (CX, 230), (CX + 24, 196), (CX + 16, 84)], 6)
    for s in (-1, 1): linea(d, [(CX + s * 80, 36), (CX, 238)], 10)
    linea(d, [(CX, 238), (CX, H - 44)], 9)
    for y in (318, 404): boton(d, CX + 30, y, 12, (26, 26, 36))
    linea(d, [(CX + 78, 262), (CX + 138, 262)], 8, (250, 250, 246, 255))
    P.guardar(im, f"cuerpo_{nombre}")
def bata():
    im, d, mc = base((244, 244, 240), (204, 208, 220))
    d.polygon(k((CX - 72, 30, CX + 72, 30, CX, 204)), fill=(118, 172, 214, 255))
    for s in (-1, 1): linea(d, [(CX + s * 72, 36), (CX, 204)], 10)
    linea(d, [(CX, 204), (CX, H - 44)], 9)
    for i, c in enumerate(((220, 60, 50), (40, 110, 200), (30, 30, 40))): d.line(k((CX + 68 + i * 22, 226, CX + 68 + i * 22, 268)), fill=c + (255,), width=9 * S)
    bolsillo(d, CX + 48, 252, CX + 138, 340, False)
    for s in (-1, 1): linea(d, [(CX + s * 150, 440), (CX + s * 62, 440)], 8)
    for y in (300, 400): boton(d, CX - 26, y, 11, (230, 230, 226))
    P.guardar(im, "cuerpo_bata")
def militar():
    im, d, mc = base((112, 122, 74), (82, 92, 54))
    cuello(d, (88, 98, 58)); linea(d, [(CX, 118), (CX, H - 44)], 9)
    bolsillo(d, CX - 152, 150, CX - 62, 236); bolsillo(d, CX + 62, 150, CX + 152, 236)
    cinturon(im, mc, 316)
    for y in (160, 250, 420, 500): boton(d, CX, y)
    P.guardar(im, "cuerpo_militar")
def vestido(nombre, luz, sombra, delantal=False):
    im, d, mc = base(luz, sombra, arriba=128, abajo=226)
    recortado(im, mc, lambda dr: (dr.rectangle(k((0, 236, W, 274)), fill=osc(sombra, 0.86) + (255,)), dr.line(k((0, 236, W, 236)), fill=INK, width=7 * S), dr.line(k((0, 274, W, 274)), fill=INK, width=7 * S)))
    for o in (-150, -74, 74, 150): linea(d, [(CX + o * 0.62, 286), (CX + o, H - 42)], 7, osc(sombra, 0.82) + (255,))
    if delantal:
        d.rounded_rectangle(k((CX - 104, 262, CX + 104, H - 62)), radius=22 * S, fill=(246, 244, 236, 255), outline=INK, width=9 * S)
        bolsillo(d, CX - 44, 380, CX + 44, 456, False)
    for s in (-1, 1):
        d.pieslice(k((CX + s * 52 - 60, -10, CX + s * 52 + 60, 110)), 0, 180, fill=(248, 246, 238, 255))
        d.arc(k((CX + s * 52 - 60, -10, CX + s * 52 + 60, 110)), 0, 180, fill=INK, width=9 * S)
    P.guardar(im, f"cuerpo_{nombre}")
def tunica():
    im, d, mc = base((240, 234, 218), (200, 192, 172))
    for x, y0 in ((CX - 120, 150), (CX + 40, 250), (CX + 130, 130)): linea(d, [(x, y0), (x - 14, H - 60)], 7, (176, 168, 148, 255))
    def banda(dr):
        pts = [(CX - 196, 16), (CX - 66, 16), (CX + 226, 574), (CX + 96, 574)]
        dr.polygon(k([c for p in pts for c in p]), fill=(156, 40, 64, 255))
        for a, b in ((pts[0], pts[3]), (pts[1], pts[2])): dr.line(k((*a, *b)), fill=INK, width=9 * S)
        dr.line(k((CX - 140, 30, CX + 150, 560)), fill=(214, 168, 60, 255), width=9 * S)
    recortado(im, mc, banda)
    boton(d, CX - 132, 78, 22)
    P.guardar(im, "cuerpo_tunica")
def capitan():
    im, d, mc = base((40, 56, 104), (26, 38, 74))
    d.polygon(k((CX - 60, 30, CX + 60, 30, CX, 156)), fill=(250, 250, 246, 255))
    for s in (-1, 1): linea(d, [(CX + s * 60, 36), (CX, 156)], 10)
    linea(d, [(CX, 156), (CX, H - 44)], 9)
    for y in (214, 304, 394):
        for s in (-1, 1): boton(d, CX + s * 50, y)
    def hombreras(dr):
        for s in (-1, 1): dr.rounded_rectangle(k((CX + s * 136 - 44, 26, CX + s * 136 + 44, 64)), radius=10 * S, fill=(236, 200, 80, 255), outline=INK, width=7 * S)
    recortado(im, mc, hombreras)
    for y in (520, 546): recortado(im, mc, lambda dr, y=y: dr.line(k((0, y, W, y)), fill=(236, 200, 80, 255), width=8 * S))
    P.guardar(im, "cuerpo_capitan")
def explorador():
    im, d, mc = base((202, 176, 118), (166, 140, 90))
    cuello(d, (224, 202, 150)); linea(d, [(CX, 118), (CX, H - 44)], 9)
    bolsillo(d, CX - 152, 156, CX - 62, 246); bolsillo(d, CX + 62, 156, CX + 152, 246)
    cinturon(im, mc, 372)
    for y in (160, 250, 330): boton(d, CX, y, 11, (120, 84, 50))
    P.guardar(im, "cuerpo_explorador")
def astronauta():
    im, d, mc = base((238, 240, 244), (198, 202, 214))
    recortado(im, mc, lambda dr: (dr.rectangle(k((0, 0, W, 78)), fill=(150, 156, 172, 255)), dr.line(k((0, 78, W, 78)), fill=INK, width=9 * S)))
    d.rounded_rectangle(k((CX - 92, 168, CX + 92, 300)), radius=14 * S, fill=(74, 84, 106, 255), outline=INK, width=9 * S)
    d.rounded_rectangle(k((CX - 74, 186, CX - 4, 240)), radius=6 * S, fill=(120, 210, 230, 255), outline=INK, width=5 * S)
    for i, c in enumerate(((228, 60, 50), (248, 200, 50), (80, 190, 90))): boton(d, CX + 28 + i * 0, 196 + i * 34, 12, c)
    for i in range(3): d.rectangle(k((CX - 72 + i * 26, 258, CX - 54 + i * 26, 282)), fill=(236, 238, 242, 255), outline=INK, width=4 * S)
    recortado(im, mc, lambda dr: [dr.line(k((0, y, W, y)), fill=c + (255,), width=w * S) for y, c, w in ((366, (24, 20, 32), 26), (366, (214, 60, 50), 12))])
    for s in (-1, 1): linea(d, [(CX + s * 96, 420), (CX + s * 104, H - 46)], 8, (170, 176, 190, 255))
    P.guardar(im, "cuerpo_astronauta")
def policia():
    im, d, mc = base((54, 84, 156), (36, 60, 120))
    cuello(d, (40, 64, 126)); linea(d, [(CX, 118), (CX, H - 44)], 9)
    est = [(CX - 96 + 44 * math.cos(math.radians(-90 + i * 36)) * (1 if i % 2 == 0 else 0.45), 200 + 44 * math.sin(math.radians(-90 + i * 36)) * (1 if i % 2 == 0 else 0.45)) for i in range(10)]
    d.polygon(k([c for p in est for c in p]), fill=(246, 204, 70, 255)); linea(d, est + est[:1], 7)
    bolsillo(d, CX + 62, 156, CX + 152, 246)
    cinturon(im, mc, 372, (30, 30, 40), (200, 204, 214))
    for y in (160, 250, 330): boton(d, CX, y, 11)
    P.guardar(im, "cuerpo_policia")
def remera(nombre, luz, sombra):
    im, d, mc = base(luz, sombra)
    recortado(im, mc, lambda dr: dr.ellipse(k((CX - 92, -58, CX + 92, 84)), fill=osc(sombra, 0.84) + (255,)))
    d.arc(k((CX - 92, -58, CX + 92, 84)), 20, 160, fill=INK, width=9 * S)
    recortado(im, mc, lambda dr: dr.line(k((0, H - 72, W, H - 72)), fill=osc(sombra) + (255,), width=7 * S))
    P.guardar(im, f"cuerpo_{nombre}")
def buzo(nombre, luz, sombra):
    im, d, mc = base(luz, sombra, ruedo=True)
    recortado(im, mc, lambda dr: dr.ellipse(k((CX - 100, -64, CX + 100, 92)), fill=osc(sombra, 0.84) + (255,)))
    d.arc(k((CX - 100, -64, CX + 100, 92)), 20, 160, fill=INK, width=9 * S)
    for s in (-1, 1):
        linea(d, [(CX + s * 30, 86), (CX + s * 34, 186)], 8, (244, 244, 240, 255)); d.ellipse(k((CX + s * 34 - 11, 178, CX + s * 34 + 11, 204)), fill=(244, 244, 240, 255), outline=INK, width=4 * S)
    linea(d, [(CX - 112, 356), (CX + 112, 356), (CX + 146, 470), (CX - 146, 470), (CX - 112, 356)], 9)
    P.guardar(im, f"cuerpo_{nombre}")
def campesino():
    im, d, mc = base((150, 112, 72), (114, 82, 50))
    d.polygon(k((CX - 44, 30, CX + 44, 30, CX, 170)), fill=(232, 216, 180, 255))
    for s in (-1, 1): linea(d, [(CX + s * 44, 36), (CX, 170)], 9)
    for y in (70, 104, 138): linea(d, [(CX - 26 + (y - 70) * 0.28, y), (CX + 26 - (y - 70) * 0.28, y)], 6)
    def soga(dr):
        dr.rectangle(k((0, 330, W, 360)), fill=(214, 184, 120, 255))
        for yy in (330, 360): dr.line(k((0, yy, W, yy)), fill=INK, width=7 * S)
        for x in range(10, W, 34): dr.line(k((x, 332, x + 16, 358)), fill=(160, 128, 76, 255), width=6 * S)
    recortado(im, mc, soga)
    for dx in (-10, 22): linea(d, [(CX + 40, 352), (CX + 40 + dx, 452)], 13, (214, 184, 120, 255))
    for o in (-130, 130): linea(d, [(CX + o * 0.9, 400), (CX + o, H - 44)], 7, (92, 64, 38, 255))
    P.guardar(im, "cuerpo_campesino")
def rey():
    im, d, mc = base((184, 44, 52), (140, 28, 38))
    def armiño(dr):
        dr.rectangle(k((CX - 56, 0, CX + 56, H)), fill=(250, 250, 246, 255))
        for x in (CX - 56, CX + 56): dr.line(k((x, 0, x, H)), fill=INK, width=9 * S)
        for i, y in enumerate(range(60, H - 30, 74)): dr.ellipse(k((CX - 30 + (i % 2) * 36, y, CX - 12 + (i % 2) * 36, y + 34)), fill=INK)
    recortado(im, mc, armiño)
    d.arc(k((CX - 150, -40, CX + 150, 250)), 25, 155, fill=INK, width=20 * S); d.arc(k((CX - 150, -40, CX + 150, 250)), 25, 155, fill=(246, 204, 70, 255), width=10 * S)
    boton(d, CX, 250, 26); boton(d, CX, 250, 10, (214, 60, 50))
    recortado(im, mc, lambda dr: (dr.rectangle(k((0, H - 96, W, H)), fill=(250, 250, 246, 255)), dr.line(k((0, H - 96, W, H - 96)), fill=INK, width=9 * S)))
    P.guardar(im, "cuerpo_rey")

traje("traje", (62, 66, 90), (42, 46, 66), (196, 48, 48)); traje("traje_marron", (126, 92, 62), (94, 66, 42), (44, 88, 60))
bata(); militar(); tunica(); capitan(); explorador(); astronauta(); policia(); campesino(); rey()
vestido("vestido", (156, 54, 78), (116, 36, 56)); vestido("vestido_verde", (62, 140, 128), (42, 104, 96)); vestido("vestido_delantal", (86, 112, 168), (60, 82, 132), True)
remera("remera", (240, 136, 52), (200, 100, 34)); remera("remera_celeste", (96, 176, 222), (62, 138, 188)); buzo("buzo", (128, 132, 146), (96, 100, 114))

# ---------------- pelo y sombreros ----------------
# Lienzo de 660 de ancho; el centro de la cabeza queda a 260 px del borde de abajo (como la gorra), salvo META.
def lienzo_s(alto): return P.lienzo(HW, alto)
def mascara(alto, pintar):
    def m(dx, dy):
        a = Image.new("L", (HW * S, alto * S), 0); pintar(ImageDraw.Draw(a), dx, dy); return a
    return m
def domo(alto, cy, extra, frente, ry=150):
    """Casquete que envuelve la cabeza y baja hasta `frente` (px sobre el centro de la cabeza) en el medio."""
    def m(dx, dy):
        a = Image.new("L", (HW * S, alto * S), 0); r = HR + extra
        ImageDraw.Draw(a).ellipse(k((HX - r + dx, cy - r + dy, HX + r + dx, cy + r + dy)), fill=255)
        b = Image.new("L", (HW * S, alto * S), 0); ImageDraw.Draw(b).ellipse(k((HX - 330, cy - frente - 2 * ry, HX + 330, cy - frente)), fill=255)
        return ImageChops.multiply(a, b)
    return m
def unir(*ms): return lambda dx, dy: __import__("functools").reduce(ImageChops.lighter, [m(dx, dy) for m in ms])
def ala(alto, cy, frente, ancho=300, grosor=146, hueco=224):
    """Ala que sigue la curva de la frente y sobresale a los costados (como la del casco)."""
    def m(dx, dy):
        a = Image.new("L", (HW * S, alto * S), 0); ImageDraw.Draw(a).ellipse(k((HX - ancho + dx, cy - frente - grosor + 26 + dy, HX + ancho + dx, cy - frente + 26 + dy)), fill=255)
        b = Image.new("L", (HW * S, alto * S), 255); ImageDraw.Draw(b).ellipse(k((HX - ancho - 80, cy - frente - hueco - 26, HX + ancho + 80, cy - frente - 26)), fill=0)
        return ImageChops.multiply(a, b)
    return m

def pelo(nombre, luz, sombra, largo=False, rodete=False):
    """Casquete pegado a la cabeza con la línea del pelo barrida hacia un costado. Con largo=True dibuja además
    pelo_<nombre>_atras: la melena, que la escena pone DETRÁS de la cabeza (se ve a los lados y sobre los hombros)."""
    alto = 660 if rodete else 560; cy = alto - 260; im = lienzo_s(alto); d = ImageDraw.Draw(im)
    def casquete(dx, dy):
        a = Image.new("L", (HW * S, alto * S), 0); r = HR + 10
        ImageDraw.Draw(a).ellipse(k((HX - r + dx, cy - r + dy, HX + r + dx, cy + r + dy)), fill=255)
        b = Image.new("L", (HW * S, alto * S), 0); db = ImageDraw.Draw(b)
        if largo or rodete:                       # raya al medio: dos caídas
            for sx in (-1, 1): db.ellipse(k((HX + sx * 150 - 250, cy - 520, HX + sx * 150 + 250, cy - 118)), fill=255)
        else:                                     # raya al costado: baja de un lado y sube del otro
            db.ellipse(k((HX - 420, cy - 500, HX + 250, cy - 126)), fill=255); db.ellipse(k((HX + 60, cy - 420, HX + 330, cy - 176)), fill=255)
        return ImageChops.multiply(a, b)
    partes = [casquete]
    if rodete: partes.append(mascara(alto, lambda dr, dx, dy: dr.ellipse(k((HX - 82 + dx, cy - HR - 124 + dy, HX + 82 + dx, cy - HR + 40 + dy)), fill=255)))
    P.forma_m(im, unir(*partes), luz, sombra, (-0.035, -0.04))
    for x0, x1, y in ((-150, -20, -214), (-60, 90, -226), (60, 170, -206)): d.arc(k((HX + x0, cy + y - 40, HX + x1, cy + y + 70)), 200, 300, fill=osc(sombra, 0.8) + (255,), width=7 * S)
    P.guardar(im, f"pelo_{nombre}")
    if largo:
        at = lienzo_s(700); cy2 = 700 - 400; META[f"pelo_{nombre}_atras"] = 400
        # melena: sigue la curva de la cabeza y cae en DOS mechones a los costados, con la punta hacia afuera. Abajo del
        # mentón queda hueco (un bloque redondeado entero se veía como un cuadrado alrededor de la cabeza).
        def melena(dr, dx, dy):
            dr.pieslice(k((HX - 258 + dx, cy2 - 258 + dy, HX + 258 + dx, cy2 + 258 + dy)), 170, 370, fill=255)
            for sx in (-1, 1):
                dr.rounded_rectangle(k((HX + sx * 206 - 54 + dx, cy2 - 30 + dy, HX + sx * 206 + 54 + dx, cy2 + 292 + dy)), radius=52 * S, fill=255)
                dr.ellipse(k((HX + sx * 238 - 44 + dx, cy2 + 232 + dy, HX + sx * 238 + 44 + dx, cy2 + 320 + dy)), fill=255)
        P.forma_m(at, mascara(700, melena), sombra, osc(sombra, 0.84), (-0.03, -0.02))
        P.guardar(at, f"pelo_{nombre}_atras")
for _n, _l, _s in (("marron", (124, 82, 50), (90, 56, 32)), ("negro", (58, 54, 66), (38, 34, 46)), ("rubio", (236, 196, 96), (200, 156, 60)), ("gris", (190, 192, 200), (150, 152, 164))): pelo(_n, _l, _s)
for _n, _l, _s in (("largo_marron", (124, 82, 50), (90, 56, 32)), ("largo_negro", (58, 54, 66), (38, 34, 46)), ("largo_rubio", (236, 196, 96), (200, 156, 60)), ("largo_rojo", (200, 88, 44), (158, 60, 28))): pelo(_n, _l, _s, largo=True)
pelo("rodete_marron", (124, 82, 50), (90, 56, 32), rodete=True); pelo("rodete_gris", (190, 192, 200), (150, 152, 164), rodete=True)

def galera():
    alto = 820; cy = alto - 260; im = lienzo_s(alto); luz, sombra = (72, 72, 92), (48, 48, 64)
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.rounded_rectangle(k((HX - 164 + dx, cy - 500 + dy, HX + 164 + dx, cy - 150 + dy)), radius=20 * S, fill=255)), luz, sombra, (-0.04, -0.01))
    ImageDraw.Draw(im).rectangle(k((HX - 164, cy - 250, HX + 164, cy - 186)), fill=(170, 40, 50, 255)); d = ImageDraw.Draw(im)
    for y in (cy - 250, cy - 186): linea(d, [(HX - 162, y), (HX + 162, y)], 8)
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.ellipse(k((HX - 280 + dx, cy - 206 + dy, HX + 280 + dx, cy - 116 + dy)), fill=255)), luz, sombra, (-0.02, -0.02))
    P.guardar(im, "galera")
def bombin():
    alto = 600; cy = alto - 260; im = lienzo_s(alto); luz, sombra = (84, 70, 62), (58, 46, 40)
    P.forma_m(im, domo(alto, cy, 22, 110, 170), luz, sombra)
    d = ImageDraw.Draw(im); d.arc(k((HX - 250, cy - 420, HX + 250, cy - 136)), 22, 158, fill=(34, 28, 30, 255), width=22 * S)
    P.forma_m(im, ala(alto, cy, 112, 286, 120, 200), luz, sombra, (-0.02, -0.02))
    P.guardar(im, "bombin")
def fedora(nombre, luz, sombra, cinta):
    alto = 680; cy = alto - 260; im = lienzo_s(alto)
    def copa(dr, dx, dy):
        dr.rounded_rectangle(k((HX - 176 + dx, cy - 380 + dy, HX + 176 + dx, cy - 130 + dy)), radius=70 * S, fill=255)
        dr.ellipse(k((HX - 60 + dx, cy - 404 + dy, HX + 60 + dx, cy - 352 + dy)), fill=0)                       # hendidura de arriba
    P.forma_m(im, mascara(alto, copa), luz, sombra, (-0.04, -0.02))
    ImageDraw.Draw(im).rectangle(k((HX - 176, cy - 236, HX + 176, cy - 180)), fill=cinta + (255,)); d = ImageDraw.Draw(im)
    for y in (cy - 236, cy - 180): linea(d, [(HX - 174, y), (HX + 174, y)], 8)
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.ellipse(k((HX - 310 + dx, cy - 204 + dy, HX + 310 + dx, cy - 108 + dy)), fill=255)), luz, sombra, (-0.02, -0.03))
    P.guardar(im, nombre)
def casco_militar():
    alto = 560; cy = 300; im = lienzo_s(alto); luz, sombra = (106, 118, 72), (76, 88, 50)
    P.forma_m(im, domo(alto, cy, 26, 92, 176), luz, sombra)
    P.forma_m(im, ala(alto, cy, 94, 284, 104, 200), osc(luz, 0.9), osc(sombra, 0.9), (-0.02, -0.02))
    P.guardar(im, "casco_militar")
def gorra_plato(nombre, banda, plato):
    alto = 640; cy = alto - 260; im = lienzo_s(alto)
    P.forma_m(im, domo(alto, cy, 14, 96, 150), *banda)
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.ellipse(k((HX - 262 + dx, cy - 352 + dy, HX + 262 + dx, cy - 176 + dy)), fill=255)), *plato, (-0.03, -0.04))
    d = ImageDraw.Draw(im); d.ellipse(k((HX - 34, cy - 206, HX + 34, cy - 138)), fill=(246, 204, 70, 255), outline=INK, width=7 * S)
    linea(d, [(HX, cy - 192), (HX, cy - 152)], 7); linea(d, [(HX - 16, cy - 164), (HX, cy - 152), (HX + 16, cy - 164)], 7)
    P.forma_m(im, ala(alto, cy, 96, 232, 126, 156), (30, 30, 42), (18, 18, 28), (-0.02, -0.02))
    P.guardar(im, nombre)
def laurel():
    alto = 600; cy = alto - 260; im = lienzo_s(alto)
    def hojas(dr, dx, dy):
        for i in range(13):
            a = math.radians(176 + i * 15.6); r = HR + 4 + (i % 2) * 20; x, y = HX + r * math.cos(a), cy + r * math.sin(a)
            tx, ty = -math.sin(a), math.cos(a); nx, ny = math.cos(a), math.sin(a); L2, A2 = 56, 22
            pts = [(x - tx * L2, y - ty * L2), (x + nx * A2, y + ny * A2), (x + tx * L2, y + ty * L2), (x - nx * A2, y - ny * A2)]
            dr.polygon(k([c + o for p in pts for c, o in zip(p, (dx, dy))]), fill=255)
            dr.ellipse(k((x - A2 + dx, y - A2 + dy, x + A2 + dx, y + A2 + dy)), fill=255)
    P.forma_m(im, mascara(alto, hojas), (112, 164, 74), (76, 124, 52), (-0.02, -0.03), borde=18)
    P.guardar(im, "laurel")
def salacot():
    alto = 620; cy = alto - 260; im = lienzo_s(alto); luz, sombra = (226, 206, 158), (190, 168, 122)
    P.forma_m(im, domo(alto, cy, 28, 110, 176), luz, sombra)
    d = ImageDraw.Draw(im); d.ellipse(k((HX - 22, cy - HR - 50, HX + 22, cy - HR - 8)), fill=luz + (255,), outline=INK, width=8 * S)
    d.arc(k((HX - 256, cy - 430, HX + 256, cy - 142)), 24, 156, fill=(140, 104, 62, 255), width=18 * S)
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.ellipse(k((HX - 304 + dx, cy - 200 + dy, HX + 304 + dx, cy - 100 + dy)), fill=255)), luz, sombra, (-0.02, -0.03))
    P.guardar(im, "salacot")
def corona():
    alto = 700; cy = alto - 260; im = lienzo_s(alto)
    pts = [(-176, -150), (-176, -304), (-104, -230), (-52, -330), (0, -236), (52, -330), (104, -230), (176, -304), (176, -150)]
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.polygon(k([c for x, y in pts for c in (HX + x + dx, cy + y + dy)]), fill=255)), (252, 206, 60), (216, 160, 30), (-0.03, -0.03))
    d = ImageDraw.Draw(im); linea(d, [(HX - 172, cy - 200), (HX + 172, cy - 200)], 8)
    for x, c in ((-110, (60, 120, 210)), (0, (214, 50, 56)), (110, (70, 170, 90))): boton(d, HX + x, cy - 174, 17, c)
    for x, y in ((-176, -304), (-52, -330), (52, -330), (176, -304)): boton(d, HX + x, cy + y, 16, (252, 226, 120))
    P.guardar(im, "corona")
def casco_astronauta():
    """Casco de astronauta: una carcasa blanca que envuelve TODA la cabeza, con la cara asomando por el visor (marco
    dorado), aro del cuello con estrías, auriculares a los costados y antena. (Un simple aro blanco no se leía como casco.)"""
    alto = 760; cy = 370; im = lienzo_s(alto); META["casco_astronauta"] = alto - cy
    VX = HX + 6                                                                     # el visor se centra en la cara, no en la cabeza
    visor = (VX - 190, cy - 156, VX + 190, cy + 190)
    def auricular(dr, dx, dy):
        for sx in (-1, 1): dr.rounded_rectangle(k((HX + sx * 292 - 26 + dx, cy - 62 + dy, HX + sx * 292 + 26 + dx, cy + 62 + dy)), radius=18 * S, fill=255)
    P.forma_m(im, mascara(alto, auricular), (214, 60, 50), (166, 40, 36), (-0.02, -0.02), borde=18)
    def cuello(dr, dx, dy): dr.rounded_rectangle(k((HX - 182 + dx, cy + 250 + dy, HX + 182 + dx, cy + 344 + dy)), radius=30 * S, fill=255)
    P.forma_m(im, mascara(alto, cuello), (176, 182, 196), (132, 138, 156), (-0.02, -0.03), borde=20)
    d = ImageDraw.Draw(im)
    for x in range(-140, 150, 46): linea(d, [(HX + x, cy + 276), (HX + x, cy + 330)], 7, (104, 110, 128, 255))
    def carcasa(dx, dy):
        a = Image.new("L", (HW * S, alto * S), 0); ImageDraw.Draw(a).ellipse(k((HX - 284 + dx, cy - 284 + dy, HX + 284 + dx, cy + 284 + dy)), fill=255)
        b = Image.new("L", (HW * S, alto * S), 255); ImageDraw.Draw(b).rounded_rectangle(k(visor), radius=150 * S, fill=0)
        return ImageChops.multiply(a, b)
    P.forma_m(im, carcasa, (242, 244, 248), (196, 202, 218), (-0.035, -0.035), borde=22)
    d = ImageDraw.Draw(im)
    # marco del visor: dorado, con contorno
    for crece, col, ancho in ((0, INK, 30), (0, (238, 190, 70, 255), 15)):
        d.rounded_rectangle(k((visor[0] - 4, visor[1] - 4, visor[2] + 4, visor[3] + 4)), radius=154 * S, outline=col, width=ancho * S)
    d.rounded_rectangle(k(visor), radius=150 * S, outline=INK, width=7 * S)
    # reflejos del vidrio (celestes: la cara es blanca) y costuras de la carcasa
    for (x0, y0, x1, y1), an in (((VX - 150, cy - 40, VX - 112, cy - 112), 15), ((VX - 118, cy - 26, VX - 98, cy - 62), 10)): linea(d, [(x0, y0), (x1, y1)], an, (150, 208, 240, 255))
    d.arc(k((HX - 250, cy - 250, HX + 250, cy + 250)), 205, 250, fill=(255, 255, 255, 255), width=14 * S)
    linea(d, [(HX - 60, cy - 262), (HX + 60, cy - 262)], 8, (160, 168, 188, 255))
    # antena con lucecita
    linea(d, [(HX + 150, cy - 232), (HX + 196, cy - 330)], 10); boton(d, HX + 198, cy - 338, 17, (228, 60, 50))
    P.guardar(im, "casco_astronauta")
galera(); bombin(); fedora("fedora", (160, 138, 108), (124, 104, 78), (58, 46, 40)); fedora("fedora_gris", (120, 124, 138), (88, 92, 106), (30, 30, 42))
casco_militar(); gorra_plato('gorra_capitan', ((36, 50, 96), (24, 34, 68)), ((250, 250, 246), (208, 212, 222)))
gorra_plato('gorra_policia', ((30, 44, 90), (20, 30, 62)), ((54, 84, 156), (36, 60, 120))); laurel(); salacot(); corona(); casco_astronauta()

# ---------------- accesorios de cara (mismo lienzo que la cabeza: 520 x 520) ----------------
CW = 520; ECX, EY, SEP = CW / 2 + 6, 252, 78
def anteojos():
    im = P.lienzo(CW, CW); d = ImageDraw.Draw(im)
    for s in (-1, 1):
        d.ellipse(k((ECX + s * SEP - 62, EY - 58, ECX + s * SEP + 62, EY + 66)), outline=INK, width=13 * S)
        linea(d, [(ECX + s * (SEP + 60), EY - 6), (ECX + s * (SEP + 124), EY - 22)], 12)
    linea(d, [(ECX - SEP + 60, EY - 4), (ECX + SEP - 60, EY - 4)], 12)
    P.guardar(im, "anteojos")
def bigote(nombre, color):
    im = P.lienzo(CW, CW); d = ImageDraw.Draw(im)
    for ancho, col in ((38, INK), (22, color + (255,))):
        for s in (-1, 1): linea(d, [(ECX + 2 + s * 8, 318), (ECX + 2 + s * 50, 312), (ECX + 2 + s * 92, 336)], ancho, col)
    P.guardar(im, f"bigote{nombre}")
# Barbas: lienzo propio de 700 x 840 con el centro de la cabeza en el centro del lienzo (la escena las pega centradas),
# así pueden SOBRESALIR de la cara por los costados y por abajo del mentón.
BW, BH, BX, BY = 700, 840, 350, 420
BEX, BMY = BX + 6, BY + 96                      # centro de los ojos en x, altura de la boca
def barba(nombre, luz, sombra, bigote=False, larga=False):
    """Barba con anatomía de barba (no de cuello polar): patilla angosta que baja de la sien, mejillas LIBRES, pelo
    solo en la mandíbula y el mentón, borde de abajo en mechones, y la boca entera a la vista.
    bigote=True suma un bigote aparte sobre el labio, que se une a la barba en las comisuras. larga=True: hasta el pecho."""
    im = P.lienzo(BW, BH); cae = 70 if larga else 0
    def m(dx, dy):
        a = Image.new("L", im.size, 0); da = ImageDraw.Draw(a)
        da.ellipse(k((BX - 252 + dx, BY - 252 + dy, BX + 252 + dx, BY + 252 + dy)), fill=255)           # sigue el borde de la cara y lo pasa
        da.rectangle(k((0, 0, BW, BY - 70 + dy)), fill=0)                                                 # la patilla nace en la sien
        da.ellipse(k((BX - 200 + dx, BY + 60 + dy, BX + 200 + dx, BY + 318 + cae + dy)), fill=255)       # mentón
        for x, y, r in ((-150, 250, 50), (-80, 296, 56), (0, 314, 60), (80, 296, 56), (150, 250, 50)):    # mechones del borde de abajo
            da.ellipse(k((BX + x - r + dx, BY + y + cae - r + dy, BX + x + r + dx, BY + y + cae + r + dy)), fill=255)
        b = Image.new("L", im.size, 255)
        # cara a la vista: llega casi al borde a la altura de los ojos (deja una patilla fina) y se cierra debajo de la boca
        ImageDraw.Draw(b).ellipse(k((BEX - 212, BY - 270, BEX + 212, BY + 176)), fill=0)
        return ImageChops.multiply(a, b)
    P.forma_m(im, m, luz, sombra, (-0.03, -0.02), borde=16)
    d = ImageDraw.Draw(im); raya = osc(sombra, 0.82) + (255,)
    for x, y0, l in ((-132, 600, 46), (-64, 640, 56), (4, 652, 60), (72, 640, 56), (138, 600, 46)): linea(d, [(BX + x, y0 + cae), (BX + x * 0.9, y0 + l + cae)], 7, raya)
    if bigote:                                    # bigote: dos lóbulos gruesos sobre el labio, con su propio contorno
        def mb(dx, dy):
            a = Image.new("L", im.size, 0); da = ImageDraw.Draw(a)
            for sx in (-1, 1):
                pts = [(BEX + sx * 4, BMY - 42), (BEX + sx * 60, BMY - 46), (BEX + sx * 112, BMY - 22), (BEX + sx * 146, BMY + 22)]
                da.line(k([c + o for q in pts for c, o in zip(q, (dx, dy))]), fill=255, width=44 * S, joint="curve")
                for (x, y), r in ((pts[0], 22), (pts[-1], 22)): da.ellipse(k((x - r + dx, y - r + dy, x + r + dx, y + r + dy)), fill=255)
            return a
        P.forma_m(im, mb, luz, sombra, (-0.01, -0.02), borde=13)
        linea(d, [(BEX, BMY - 60), (BEX, BMY - 26)], 6, raya)
    P.guardar(im, f"barba{nombre}")
anteojos(); bigote("", (58, 46, 40)); bigote("_blanco", (240, 240, 236)); COLORES_BARBA = (("", (124, 82, 50), (90, 56, 32)), ("_blanca", (246, 246, 244), (204, 208, 224)), ("_negra", (62, 58, 70), (40, 36, 48)), ("_gris", (176, 178, 188), (136, 138, 152)), ("_roja", (200, 88, 44), (158, 60, 28)))
for _n, _l, _s in COLORES_BARBA:
    barba(_n, _l, _s); barba("_bigote" + _n, _l, _s, bigote=True)
barba("_larga_blanca", (246, 246, 244), (204, 208, 224), bigote=True, larga=True); barba("_larga", (124, 82, 50), (90, 56, 32), bigote=True, larga=True)

def mano_clara():
    im = P.lienzo(140, 140)
    P.forma(im, lambda dr, f, dx, dy: (dr.ellipse(k((30 + dx, 28 + dy, 112 + dx, 112 + dy)), fill=f), dr.ellipse(k((22 + dx, 22 + dy, 62 + dx, 62 + dy)), fill=f)), (253, 252, 250), (206, 210, 228), (-0.06, -0.06), borde=18)
    d = ImageDraw.Draw(im)
    for a in (-25, 5, 35):
        r = math.radians(a); linea(d, [(74 + 14 * math.cos(r), 72 + 14 * math.sin(r)), (74 + 34 * math.cos(r), 72 + 34 * math.sin(r))], 6)
    P.guardar(im, "mano_clara")
def zapato(nombre, luz, sombra, suela):
    im = P.lienzo(180, 170); d = ImageDraw.Draw(im)
    P.forma(im, lambda dr, f, dx, dy: (dr.rounded_rectangle(k((56 + dx, 62 + dy, 124 + dx, 120 + dy)), radius=18 * S, fill=f), dr.rounded_rectangle(k((30 + dx, 92 + dy, 152 + dx, 142 + dy)), radius=24 * S, fill=f)), luz, sombra, (-0.05, -0.04), borde=18)
    d.rounded_rectangle(k((30, 126, 152, 142)), radius=8 * S, fill=suela + (255,))
    P.guardar(im, nombre)
mano_clara(); zapato("zapato", (70, 66, 82), (44, 42, 56), (20, 18, 26)); zapato("zapato_marron", (134, 86, 50), (100, 60, 34), (58, 36, 20)); zapato("bota_blanca", (238, 240, 244), (198, 202, 214), (120, 126, 140))

TODAS = sorted(f[:-4] for f in os.listdir(OUT) if f.endswith(".png"))
json.dump({"centro": META, "todas": TODAS}, open(f"{OUT}/piezas.json", "w", encoding="utf-8"))
print("vestuario ok", len(os.listdir(OUT)))
