# Pasa los objetos de Poly Haven (.blend) a .glb para usarlos en el motor three.js.
#   blender.exe -b -P exportar_glb.py -- <carpeta models> <carpeta salida> <id> [<id> ...]
import bpy, os, sys

a = sys.argv[sys.argv.index("--") + 1:]
SRC, DST, IDS = a[0], a[1], a[2:]
os.makedirs(DST, exist_ok=True)
for aid in IDS:
    try:
        bpy.ops.wm.open_mainfile(filepath=os.path.join(SRC, aid, aid + ".blend"))
        for img in bpy.data.images:                      # texturas a 1k como mucho: la placa de video es chica
            if img.size[0] > 1024:
                img.scale(1024, int(1024 * img.size[1] / img.size[0]))
        bpy.ops.export_scene.gltf(filepath=os.path.join(DST, aid + ".glb"), export_format="GLB",
                                  export_image_format="JPEG", export_jpeg_quality=85, export_apply=True,
                                  export_cameras=False, export_lights=False, export_yup=True)
        print("EXPORTADO", aid, flush=True)
    except Exception as e:
        print("FALLO", aid, e, flush=True)
