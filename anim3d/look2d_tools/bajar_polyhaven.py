# Baja assets CC0 de Poly Haven (api.polyhaven.com): HDRIs y texturas en 2k, modelos .blend 1k con sus texturas.
import json, os, sys, urllib.request
UA = {"User-Agent": "prsec-reels-test/1.0"}
def get(url): return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
def save(url, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if not os.path.exists(path): open(path, "wb").write(get(url))
assets = json.loads(get("https://api.polyhaven.com/assets"))
for aid in sys.argv[1:]:
    if aid not in assets: print("NO EXISTE", aid); continue
    f = json.loads(get(f"https://api.polyhaven.com/files/{aid}")); typ = assets[aid]["type"]
    if typ == 0:   # hdri
        save(f["hdri"]["2k"]["hdr"]["url"], f"hdri/{aid}.hdr")
    elif typ == 1: # textura
        for mapa in ("Diffuse", "nor_gl", "Rough", "AO", "Displacement"):
            if mapa in f: save(f[mapa]["2k"]["jpg"]["url"], f"tex/{aid}/{mapa}.jpg")
    else:          # modelo
        b = f["blend"]["1k"]["blend"]; save(b["url"], f"models/{aid}/{aid}.blend")
        for rel, inc in b.get("include", {}).items(): save(inc["url"], f"models/{aid}/{rel}")
    print("ok", aid)
