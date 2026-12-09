"""LE MONDE · alléger un modèle 3D dans Blender sans écran (09/12, palmier INA : 80 800 → 22 900 triangles,
identique à l oeil à 1,5 m).

    "D:/Blender/blender.exe" -b --factory-startup -P monde/_outils/decimer_blender.py -- brut.glb leger.glb 0.33

À passer sur le .glb BRUT de TRELLIS, PUIS `finir_produit.py` (le format compressé que celui-ci écrit ne se relit pas
partout). Comparer ensuite dans la vraie page, au plus près où le visiteur peut aller, avant de remplacer.
"""
import bpy, sys
a = sys.argv[sys.argv.index("--") + 1:]; entree, sortie, ratio = a[0], a[1], float(a[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=entree)
avant = apres = 0
for o in [o for o in bpy.context.scene.objects if o.type == "MESH"]:
    avant += len(o.data.polygons)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    m = o.modifiers.new("decimer", "DECIMATE"); m.ratio = ratio; m.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=m.name)
    apres += len(o.data.polygons)
bpy.ops.export_scene.gltf(filepath=sortie, export_format="GLB")
print(f"DECIMER {avant} -> {apres} faces")
