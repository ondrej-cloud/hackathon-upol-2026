"""Preview renders of the exported .glb files: re-imports the file into an EMPTY scene (proves the file is valid
and shows only what survived the export), adds a ground plane, light and camera, renders day + night,
street-level + aerial.

Run:
  blender -b -P blender/glb/nahled.py -- prf
  blender -b -P blender/glb/nahled.py -- envelopa
Output: out/glb/nahled_<model>_{den,noc}_{ulice,shora}.png
"""
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "out", "glb")
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
MODEL = argv[0] if argv else "prf"
RES = argv[1] if len(argv) > 1 else "1280x720"

DU = (0.502, -0.865)
DV = (0.865, 0.502)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, MODEL + ".glb"))
objs = [o for o in sc.objects if o.type == "MESH"]
tris = sum(len(p.vertices) - 2 for o in objs for p in o.data.polygons)
print(f"IMPORTED {MODEL}: {len(objs)} mesh objects, {tris} triangles, materials:",
      sorted({s.material.name for o in objs for s in o.material_slots if s.material}))
bb = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
print("BBOX min", [round(min(v[i] for v in bb), 2) for i in range(3)], "max", [round(max(v[i] for v in bb), 2) for i in range(3)])

if MODEL == "prf":
    # street coordinates relative to the origin (u 241.8, v 29.0); Blender X = east, Y = north
    def P(u, v, h):
        du, dv = u - 241.8, v - 29.0
        x = DU[0] * du + DV[0] * dv
        z = DU[1] * du + DV[1] * dv
        return Vector((x, -z, h))
    views = {
        "ulice": (P(214.0, -16.0, 1.7), P(246.0, 30.0, 9.0), 17.0),
        "shora": (P(150.0, -120.0, 150.0), P(218.0, 40.0, 0.0), 26.0),
    }
else:
    # local s (south along the west facade), w (east) relative to the entrance (s 20.4, w 0)
    def P(s, w, h):
        return Vector((w, -(s - 20.4), h))
    views = {
        "ulice": (P(-2.0, -26.0, 1.7), P(26.0, 2.0, 7.0), 18.0),
        "shora": (P(78.0, -55.0, 60.0), P(24.0, 12.0, 4.0), 30.0),
    }

# ground plane (preview only)
bpy.ops.mesh.primitive_plane_add(size=1200, location=(0, 0, -0.02))
gnd = bpy.context.active_object
gm = bpy.data.materials.new("zem")
gm.use_nodes = True
gb = gm.node_tree.nodes.get("Principled BSDF")
gb.inputs["Roughness"].default_value = 0.95
gnd.data.materials.append(gm)

cam_data = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cam_data)
sc.collection.objects.link(cam)
sc.camera = cam

sun_data = bpy.data.lights.new("sun", "SUN")
sun = bpy.data.objects.new("sun", sun_data)
sc.collection.objects.link(sun)

world = bpy.data.worlds.new("w")
sc.world = world
try:
    world.use_nodes = True
except Exception:
    pass
bg = world.node_tree.nodes.get("Background")

sc.render.engine = "BLENDER_EEVEE"
w, h = (int(x) for x in RES.split("x"))
sc.render.resolution_x, sc.render.resolution_y = w, h
sc.render.resolution_percentage = 100
sc.eevee.taa_render_samples = 32
sc.view_settings.view_transform = "AgX"

for mode in ("den", "noc"):
    if mode == "den":
        bg.inputs["Color"].default_value = (0.55, 0.62, 0.72, 1)
        bg.inputs["Strength"].default_value = 1.0
        sun_data.energy = 3.0
        sun_data.color = (1.0, 0.96, 0.9)
        gb.inputs["Base Color"].default_value = (0.20, 0.24, 0.16, 1)
        sc.view_settings.exposure = 0.0
    else:
        bg.inputs["Color"].default_value = (0.010, 0.014, 0.030, 1)
        bg.inputs["Strength"].default_value = 1.0
        sun_data.energy = 0.06
        sun_data.color = (0.6, 0.7, 1.0)
        gb.inputs["Base Color"].default_value = (0.05, 0.05, 0.055, 1)
        sc.view_settings.exposure = 1.0
    sun.rotation_euler = (math.radians(50), 0, math.radians(200))
    for name, (loc, tgt, lens) in views.items():
        cam.location = loc
        d = tgt - loc
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        cam_data.lens = lens
        cam_data.clip_end = 3000
        sc.render.filepath = os.path.join(OUT, f"nahled_{MODEL}_{mode}_{name}.png")
        bpy.ops.render.render(write_still=True)
        print("RENDERED", sc.render.filepath)
