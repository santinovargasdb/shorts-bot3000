# Copia al motor (anim3d/assets/look2d, gitignorado) las piezas de los personajes 2D, las texturas y el cielo.
#   python -I preparar_assets.py <carpeta piezas> <carpeta blender_assets> <destino>
import os, sys, glob, shutil
from PIL import Image

PJ, A, DST = sys.argv[1:4]
INK = (24, 20, 32)

os.makedirs(f"{DST}/pj", exist_ok=True)
for p in glob.glob(f"{PJ}/*.png"):
    im = Image.open(p).convert("RGBA")
    # los pixeles transparentes pasan a color tinta: si no, al filtrar la textura el borde se aclara
    fondo = Image.new("RGBA", im.size, INK + (0,))
    r, g, b, al = im.split()
    lleno = Image.merge("RGB", (r, g, b))
    base = Image.new("RGB", im.size, INK)
    base.paste(lleno, mask=al.point(lambda v: 255 if v > 8 else 0))
    out = Image.merge("RGBA", (*base.split(), al))
    out.save(f"{DST}/pj/{os.path.basename(p)}")
if os.path.exists(f"{PJ}/piezas.json"): shutil.copy(f"{PJ}/piezas.json", f"{DST}/pj/piezas.json")
print("piezas:", len(glob.glob(f"{DST}/pj/*.png")))

TEX = {"cobblestone_01": 2048, "asphalt_02": 1024, "factory_wall": 1024, "brick_wall_001": 1024,
       "corrugated_iron": 1024, "brown_planks_05": 1024, "beige_wall_001": 1024}
for carpeta, lado in TEX.items():
    os.makedirs(f"{DST}/tex/{carpeta}", exist_ok=True)
    for mapa in ("Diffuse", "nor_gl", "Rough"):
        src = f"{A}/tex/{carpeta}/{mapa}.jpg"
        if not os.path.exists(src):
            continue
        im = Image.open(src).convert("RGB")
        if im.size[0] > lado:
            im = im.resize((lado, lado), Image.LANCZOS)
        im.save(f"{DST}/tex/{carpeta}/{mapa}.jpg", quality=90)
    print("textura:", carpeta, lado)

shutil.copy(f"{A}/hdri/kloofendal_48d_partly_cloudy_puresky.hdr", f"{DST}/cielo.hdr")
print("cielo ok")
