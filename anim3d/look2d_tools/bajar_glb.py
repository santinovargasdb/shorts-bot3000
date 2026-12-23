# Baja modelos CC0 de Poly Haven en glTF 1k y los empaqueta en un solo .glb (sin Blender) para assets/look2d/models.
#   python look2d_tools/bajar_glb.py <id> [<id> ...]
import json, os, struct, sys, urllib.request
UA = {"User-Agent": "shorts-look2d/1.0"}
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DST = os.path.join(HERE, "assets", "look2d", "models")
MIME = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png"}


def get(url): return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read()


def empaquetar(gltf, archivos):
    """gltf (dict) + {uri relativa: bytes} -> bytes de un .glb con todo adentro."""
    blob, vistas_nuevas = bytearray(), []
    def meter(datos):
        while len(blob) % 4: blob.append(0)
        ini = len(blob); blob.extend(datos); return ini
    # cada buffer externo pasa a ser un tramo del buffer único: se corren sus bufferViews
    corrimiento = [meter(archivos[b["uri"]]) for b in gltf.get("buffers", [])]
    for v in gltf.get("bufferViews", []):
        v["byteOffset"] = v.get("byteOffset", 0) + corrimiento[v["buffer"]]; v["buffer"] = 0
    for im in gltf.get("images", []):
        uri = im.pop("uri"); ini = meter(archivos[uri])
        gltf.setdefault("bufferViews", []).append({"buffer": 0, "byteOffset": ini, "byteLength": len(archivos[uri])})
        im["bufferView"] = len(gltf["bufferViews"]) - 1; im["mimeType"] = MIME[os.path.splitext(uri)[1].lower()]
    while len(blob) % 4: blob.append(0)
    gltf["buffers"] = [{"byteLength": len(blob)}]
    js = json.dumps(gltf, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    return (struct.pack("<III", 0x46546C67, 2, total) + struct.pack("<II", len(js), 0x4E4F534A) + js
            + struct.pack("<II", len(blob), 0x004E4942) + bytes(blob))


os.makedirs(DST, exist_ok=True)
for aid in sys.argv[1:]:
    out = os.path.join(DST, aid + ".glb")
    if os.path.exists(out): print("ya está", aid); continue
    try:
        f = json.loads(get(f"https://api.polyhaven.com/files/{aid}"))
        g = f["gltf"]["1k"]["gltf"]
        gltf = json.loads(get(g["url"]))
        archivos = {rel: get(inc["url"]) for rel, inc in g.get("include", {}).items()}
        datos = empaquetar(gltf, archivos)
        open(out, "wb").write(datos); print(f"ok {aid} {len(datos) / 1e6:.1f} MB", flush=True)
    except Exception as e:
        print("FALLO", aid, repr(e), flush=True)
# índice de lo que hay (lo lee catalogo_l2d.js)
json.dump(sorted(n[:-4] for n in os.listdir(DST) if n.endswith(".glb")), open(os.path.join(DST, "lista.json"), "w"))
