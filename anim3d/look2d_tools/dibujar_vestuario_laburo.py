# Vestuario de época para las historias del laburo (@lavozdelaburo), con las mismas reglas de estilo que
# dibujar_vestuario.py: obrera con blusa y pollera larga, chaleco, delantal de cuero, pañuelo, casco de minero con
# lámpara, boina, kepí de vigilante y rancho de paja.
#   python dibujar_vestuario_laburo.py <carpeta>      (dibuja TODO: las piezas base, el vestuario general y estas)
import json, math, os, sys
from PIL import Image, ImageDraw, ImageChops

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dibujar_vestuario as V                   # al importarlo dibuja las piezas base y el vestuario general

P, OUT, S, INK, k, linea = V.P, V.OUT, V.S, V.INK, V.k, V.linea
W, H, CX, HX, HR = V.W, V.H, V.CX, V.HX, V.HR
base, recortado, boton, cuello, osc = V.base, V.recortado, V.boton, V.cuello, V.osc
lienzo_s, mascara, domo, unir, ala = V.lienzo_s, V.mascara, V.domo, V.unir, V.ala

# ---------------- cuerpos ----------------
def dos_telas(tela_arriba, tela_abajo, corte, **forma):
    """Cuerpo con dos telas: `arriba` hasta la altura `corte` y `abajo` desde ahí (blusa y pollera). Cada parte
    conserva su propia sombra dura, así que se arman dos campanas enteras y se pega la de arriba recortada."""
    im, d, mc = base(*tela_abajo, **forma)
    top, _, _ = base(*tela_arriba, **forma)
    mt = Image.new("L", im.size, 0); ImageDraw.Draw(mt).rectangle(k((0, 0, W, corte)), fill=255)
    im.paste(top, (0, 0), ImageChops.multiply(mt, top.split()[3]))
    return im, ImageDraw.Draw(im), mc

def blusa_falda(nombre, falda):
    """Obrera de fábrica 1880-1915: blusa clara de cuello alto con botones, cintura marcada y pollera larga oscura."""
    blusa = ((246, 244, 238), (204, 208, 222)); corte = 292
    im, d, mc = dos_telas(blusa, falda, corte, arriba=128, abajo=226)
    def cintura(dr):
        dr.rectangle(k((0, corte - 14, W, corte + 20)), fill=osc(falda[1], 0.8) + (255,))
        for y in (corte - 14, corte + 20): dr.line(k((0, y, W, y)), fill=INK, width=8 * S)
    recortado(im, mc, cintura)
    for o in (-150, -74, 0, 74, 150): linea(d, [(CX + o * 0.58, corte + 40), (CX + o, H - 42)], 7, osc(falda[1], 0.82) + (255,))
    d.rounded_rectangle(k((CX - 58, 22, CX + 58, 66)), radius=12 * S, fill=blusa[0] + (255,), outline=INK, width=8 * S)   # cuello alto
    boton(d, CX, 44, 14, (214, 168, 60))                                                                                  # broche
    linea(d, [(CX, 70), (CX, corte - 16)], 7, (176, 180, 196, 255))
    for y in (120, 180, 240): boton(d, CX, y, 10, (236, 236, 230))
    for s in (-1, 1): d.arc(k((CX + s * 70 - 70, 70, CX + s * 70 + 70, 200)), 200 if s < 0 else 270, 270 if s < 0 else 340, fill=(190, 194, 210, 255), width=7 * S)  # pliegues del pecho
    P.guardar(im, f"cuerpo_{nombre}")

def chaleco(nombre, tela):
    """Obrero de época: chaleco cerrado sobre camisa sin corbata (se ve la V de la camisa y el cuello), con cadena de reloj."""
    im, d, mc = base(*tela)
    camisa = (238, 232, 216, 255)
    d.polygon(k((CX - 92, 30, CX + 92, 30, CX, 214)), fill=camisa)
    for s in (-1, 1):
        linea(d, [(CX + s * 92, 36), (CX, 214)], 10)
        d.polygon(k((CX + s * 8, 30, CX + s * 62, 30, CX + s * 30, 84)), fill=camisa); linea(d, [(CX + s * 62, 34), (CX + s * 30, 84), (CX + s * 8, 40)], 8)
    boton(d, CX, 62, 9, (236, 236, 230))
    linea(d, [(CX, 214), (CX, H - 44)], 9)
    for y in (252, 318, 384, 450): boton(d, CX + 26, y, 11, osc(tela[1], 0.7))
    for s in (-1, 1): linea(d, [(CX + s * 70, 300), (CX + s * 140, 292)], 8)                                            # bolsillos de vivo
    d.arc(k((CX + 26, 280, CX + 126, 372)), 90, 200, fill=(236, 200, 80, 255), width=7 * S)                             # cadena del reloj
    P.guardar(im, f"cuerpo_{nombre}")

def delantal_cuero():
    """Herrero / fundición: camisa oscura con un delantal de cuero que cuelga del cuello, con remaches."""
    im, d, mc = base((96, 104, 122), (70, 76, 92))
    cuero, cuero_s = (150, 98, 58), (112, 70, 40)
    for s in (-1, 1):                                                                                                   # correa al cuello
        d.line(k((CX + s * 104, 200, CX + s * 46, 28)), fill=INK, width=40 * S); d.line(k((CX + s * 104, 196, CX + s * 46, 30)), fill=cuero + (255,), width=22 * S)
    P.forma(im, lambda dr, f, dx, dy: dr.rounded_rectangle(k((CX - 134 + dx, 176 + dy, CX + 134 + dx, H - 30 + dy)), radius=34 * S, fill=f), cuero, cuero_s, (-0.03, -0.01), borde=18)
    d = ImageDraw.Draw(im)
    for x, y in ((-104, 206), (104, 206), (-104, 300), (104, 300)): boton(d, CX + x, y, 10, (220, 190, 120))
    d.rounded_rectangle(k((CX - 62, 330, CX + 62, 420)), radius=12 * S, outline=INK, width=8 * S)
    for x in (-112, 112): linea(d, [(CX + x * 0.9, 440), (CX + x, H - 54)], 7, osc(cuero_s, 0.82) + (255,))
    P.guardar(im, "cuerpo_delantal_cuero")

def descamisado():
    """En mangas de camisa (17 de octubre de 1945): camisa blanca con el cuello abierto, sin saco ni corbata, y tiradores."""
    im, d, mc = base((244, 242, 234), (204, 206, 216))
    for s in (-1, 1):                                                                                                   # cuello abierto
        d.polygon(k((CX + s * 6, 30, CX + s * 78, 30, CX + s * 46, 104)), fill=(250, 250, 246, 255)); linea(d, [(CX + s * 78, 34), (CX + s * 46, 104), (CX + s * 6, 40)], 8)
    d.polygon(k((CX - 30, 34, CX + 30, 34, CX, 120)), fill=(214, 200, 184, 255)); linea(d, [(CX - 30, 40), (CX, 120), (CX + 30, 40)], 7)   # escote: la piel del cuello
    linea(d, [(CX, 120), (CX, H - 44)], 7, (176, 180, 196, 255))
    for y in (190, 290, 390, 490): boton(d, CX, y, 9, (236, 236, 230))
    for s in (-1, 1):                                                                                                   # tiradores
        d.line(k((CX + s * 96, 20, CX + s * 104, H - 30)), fill=INK, width=40 * S); d.line(k((CX + s * 96, 24, CX + s * 104, H - 34)), fill=(70, 74, 92, 255), width=24 * S)
        boton(d, CX + s * 104, H - 70, 12, (200, 204, 214))
    d.rounded_rectangle(k((CX + 26, 150, CX + 78, 210)), radius=8 * S, outline=INK, width=7 * S)
    P.guardar(im, "cuerpo_descamisado")

descamisado()
blusa_falda("blusa_falda",((54, 58, 80), (36, 38, 56))); blusa_falda("blusa_falda_marron", ((112, 80, 58), (82, 56, 38)))
chaleco("chaleco", ((76, 80, 94), (54, 56, 68))); chaleco("chaleco_marron", ((124, 88, 58), (92, 62, 38)))
delantal_cuero()

# ---------------- cabeza: pañuelo, cascos y sombreros (centro de la cabeza a 260 px del borde de abajo) ----------------
def panuelo(nombre, luz, sombra, lunares=True):
    """Pañuelo de obrera atado atrás: tapa el pelo hasta la frente y baja por los costados hasta la oreja; el nudo y
    las dos puntas asoman de un lado. Con lunares blancos para que se lea como tela y no como casco."""
    alto = 600; cy = alto - 260; im = lienzo_s(alto)
    def tela(dx, dy):
        a = Image.new("L", im.size, 0); r = HR + 16
        ImageDraw.Draw(a).ellipse(k((HX - r + dx, cy - r + dy, HX + r + dx, cy + r + dy)), fill=255)
        b = Image.new("L", im.size, 255); ImageDraw.Draw(b).ellipse(k((HX - 200 + 6, cy - 84, HX + 200 + 6, cy + 300)), fill=0)   # deja la cara
        b2 = Image.new("L", im.size, 0); ImageDraw.Draw(b2).rectangle(k((0, 0, V.HW, cy + 40)), fill=255)                # corta a la altura de la oreja
        return ImageChops.multiply(ImageChops.multiply(a, b), b2)
    def nudo(dr, dx, dy):
        dr.ellipse(k((HX + 196 + dx, cy - 150 + dy, HX + 268 + dx, cy - 80 + dy)), fill=255)
        for pts in (((HX + 240, cy - 130), (HX + 312, cy - 190), (HX + 300, cy - 110)), ((HX + 244, cy - 100), (HX + 318, cy - 64), (HX + 262, cy - 46))):
            dr.polygon(k([c + o for p in pts for c, o in zip(p, (dx, dy))]), fill=255)
    P.forma_m(im, unir(tela, mascara(alto, nudo)), luz, sombra, (-0.035, -0.035))
    if lunares:
        capa = Image.new("RGBA", im.size, (0, 0, 0, 0)); dc = ImageDraw.Draw(capa)
        for x in range(HX - 240, HX + 260, 74):
            for j, y in enumerate(range(cy - 260, cy + 40, 64)):
                xx = x + (37 if j % 2 else 0); dc.ellipse(k((xx - 11, y - 11, xx + 11, y + 11)), fill=(250, 248, 240, 255))
        m = tela(0, 0); m = m.point(lambda v: 255 if v > 200 else 0)
        im.paste(capa, (0, 0), ImageChops.multiply(m, capa.split()[3]))
    d = ImageDraw.Draw(im); d.arc(k((HX - 206, cy - 96, HX + 218, cy + 300)), 196, 344, fill=osc(sombra, 0.8) + (255,), width=8 * S)   # doblez del borde
    P.guardar(im, f"panuelo_{nombre}")

def casco_minero(nombre, luz, sombra):
    """Casco de minero: el casco de obra con una lámpara redonda al frente (carcasa oscura, vidrio amarillo encendido)."""
    alto = 600; cy = alto - 260; im = lienzo_s(alto)
    P.forma_m(im, domo(alto, cy, 22, 100, 170), luz, sombra)
    P.forma_m(im, ala(alto, cy, 100, 262, 118, 200), osc(luz, 0.95), osc(sombra, 0.95), (-0.02, -0.02))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle(k((HX - 30, cy - 136, HX + 30, cy - 100)), radius=8 * S, fill=(70, 72, 84, 255), outline=INK, width=7 * S)        # soporte
    d.ellipse(k((HX - 62, cy - 248, HX + 62, cy - 124)), fill=(70, 72, 84, 255), outline=INK, width=10 * S)                                # carcasa
    d.ellipse(k((HX - 40, cy - 226, HX + 40, cy - 146)), fill=(255, 230, 120, 255), outline=INK, width=7 * S)                              # vidrio
    d.ellipse(k((HX - 22, cy - 214, HX - 2, cy - 194)), fill=(255, 252, 230, 255))                                                         # brillo
    P.guardar(im, f"casco_minero{nombre}")

def boina():
    """Boina vasca de inmigrante: plato chato, ladeado hacia la derecha, que sobresale de la cabeza, con el cabito arriba."""
    alto = 600; cy = alto - 260; im = lienzo_s(alto); luz, sombra = (62, 60, 74), (42, 40, 52)
    def plato(dr, dx, dy):
        pts = []
        for i in range(72):
            a = 2 * math.pi * i / 72; x, y = 268 * math.cos(a), 96 * math.sin(a); r = math.radians(-7)
            pts.append((HX + 34 + x * math.cos(r) - y * math.sin(r) + dx, cy - 196 + x * math.sin(r) + y * math.cos(r) + dy))
        dr.polygon(k([c for p in pts for c in p]), fill=255)
    P.forma_m(im, unir(domo(alto, cy, 12, 150, 150), mascara(alto, plato)), luz, sombra, (-0.03, -0.04))
    d = ImageDraw.Draw(im)
    d.arc(k((HX - 230, cy - 262, HX + 300, cy - 120)), 20, 160, fill=osc(sombra, 0.7) + (255,), width=8 * S)                                # vuelo del plato
    d.rounded_rectangle(k((HX + 22, cy - 326, HX + 42, cy - 284)), radius=6 * S, fill=INK)                                                  # cabito
    P.guardar(im, "boina")

def kepi():
    """Kepí de vigilante (Buenos Aires, 1900-1910): copa que se angosta hacia arriba, tapa clara, banda roja con
    barboquejo dorado, escudo redondo al frente y visera negra."""
    alto = 660; cy = alto - 260; im = lienzo_s(alto); luz, sombra = (44, 58, 108), (30, 40, 78)
    copa = mascara(alto, lambda dr, dx, dy: dr.polygon(k((HX - 200 + dx, cy - 110 + dy, HX - 168 + dx, cy - 330 + dy, HX + 168 + dx, cy - 330 + dy, HX + 200 + dx, cy - 110 + dy)), fill=255))
    P.forma_m(im, unir(copa, domo(alto, cy, 14, 100, 150)), luz, sombra, (-0.035, -0.01))
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.ellipse(k((HX - 170 + dx, cy - 358 + dy, HX + 170 + dx, cy - 302 + dy)), fill=255)), osc(luz, 1.25), luz, (-0.02, -0.02), borde=18)
    d = ImageDraw.Draw(im)
    d.rectangle(k((HX - 196, cy - 206, HX + 196, cy - 150)), fill=(156, 40, 54, 255))                                                     # banda
    for y in (cy - 206, cy - 150): linea(d, [(HX - 194, y), (HX + 194, y)], 8)
    linea(d, [(HX - 188, cy - 178), (HX + 188, cy - 178)], 9, (236, 200, 80, 255))                                                        # barboquejo
    boton(d, HX, cy - 258, 32); boton(d, HX, cy - 258, 13, (156, 40, 54))                                                                 # escudo
    P.forma_m(im, ala(alto, cy, 96, 232, 126, 156), (30, 30, 42), (18, 18, 28), (-0.02, -0.02))
    P.guardar(im, "kepi")

def canotier():
    """Rancho de paja (canotier): copa baja de tapa chata, cinta negra y ala ancha y chata, con el tejido marcado."""
    alto = 640; cy = alto - 260; im = lienzo_s(alto); luz, sombra = (232, 208, 140), (196, 170, 104)
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.rounded_rectangle(k((HX - 178 + dx, cy - 342 + dy, HX + 178 + dx, cy - 160 + dy)), radius=16 * S, fill=255)), luz, sombra, (-0.04, -0.01))
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.ellipse(k((HX - 178 + dx, cy - 366 + dy, HX + 178 + dx, cy - 318 + dy)), fill=255)), osc(luz, 1.05), luz, (-0.02, -0.02), borde=18)
    d = ImageDraw.Draw(im)
    d.rectangle(k((HX - 178, cy - 250, HX + 178, cy - 196)), fill=(34, 32, 44, 255))
    for y in (cy - 250, cy - 196): linea(d, [(HX - 176, y), (HX + 176, y)], 8)
    for y in (cy - 300, cy - 276): linea(d, [(HX - 150, y), (HX + 150, y)], 5, osc(sombra, 0.86) + (255,))
    P.forma_m(im, mascara(alto, lambda dr, dx, dy: dr.ellipse(k((HX - 306 + dx, cy - 216 + dy, HX + 306 + dx, cy - 138 + dy)), fill=255)), luz, sombra, (-0.02, -0.03))
    d = ImageDraw.Draw(im)
    for x in range(-260, 270, 52): linea(d, [(HX + x, cy - 186), (HX + x * 1.06, cy - 162)], 5, osc(sombra, 0.86) + (255,))
    P.guardar(im, "canotier")

panuelo("rojo", (200, 56, 52), (156, 36, 36)); panuelo("azul", (60, 96, 168), (42, 70, 128))
casco_minero("", (240, 240, 236), (198, 202, 214)); casco_minero("_amarillo", (253, 198, 40), (216, 152, 22))
boina(); kepi(); canotier()

TODAS = sorted(f[:-4] for f in os.listdir(OUT) if f.endswith(".png"))
json.dump({"centro": V.META, "todas": TODAS}, open(f"{OUT}/piezas.json", "w", encoding="utf-8"))
print("vestuario laburo ok", len(TODAS))
