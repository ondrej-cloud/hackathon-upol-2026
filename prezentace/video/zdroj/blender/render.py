"""Render frames of out/blender/uvod.blend to PNG.

Usage:
  blender -b out/blender/uvod.blend -P blender/render.py -- --frames 120 [--res 960x540] [--out out/blender/test] [--samples 32]
  blender -b out/blender/uvod.blend -P blender/render.py -- --frames 100-200,250,300 --res 1920x1080
  blender -b out/blender/uvod.blend -P blender/render.py -- --nahledy [--res 960x540]   (the four preview stills)
"""
import argparse
import os
import sys
import time

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--frames", default=None)
ap.add_argument("--res", default="960x540")
ap.add_argument("--out", default=os.path.join(C.ROOT, "out", "blender", "snimky"))
ap.add_argument("--samples", type=int, default=0)
ap.add_argument("--nahledy", action="store_true")
ap.add_argument("--only", default="", help="comma list of preview names for --nahledy")
a = ap.parse_args(argv)

sc = bpy.context.scene
w, h = (int(x) for x in a.res.lower().split("x"))
sc.render.resolution_x, sc.render.resolution_y = w, h
sc.render.resolution_percentage = 100
if a.samples:
    sc.eevee.taa_render_samples = a.samples

jobs = []
if a.nahledy:
    out = os.path.join(C.ROOT, "out", "blender", "nahledy")
    stills = {
        "krok2": C.STEP_START[2] + 5.0,
        "krok3": C.STEP_START[3] + 2.0,   # headlights in frame, beams flooding the mist
        "krok5": C.STEP_START[5] + 8.0,
        "krok6": C.STEP_START[7] - 1.0 / C.FPS,
    }
    for name, t in stills.items():
        if a.only and name not in a.only.split(","):
            continue
        suffix = "" if w == 960 else f"_{w}x{h}"
        jobs.append((C.frame_of(t), os.path.join(out, name + suffix + ".png")))
else:
    out = os.path.abspath(a.out)
    f = a.frames or str(sc.frame_current)
    frames = []
    for part in f.split(","):
        if "-" in part:
            f0, f1 = (int(x) for x in part.split("-"))
            frames += list(range(f0, f1 + 1))
        else:
            frames.append(int(part))
    for fr in frames:
        jobs.append((fr, os.path.join(out, f"f{fr:05d}.png")))

os.makedirs(out, exist_ok=True)
for fr, path in jobs:
    sc.frame_set(fr)
    # time-lapse frames: accumulate several sub-frames so moving cars become real streaks
    sc.eevee.motion_blur_steps = 8 if sc.render.motion_blur_shutter > 1.5 else 1
    sc.render.filepath = path
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"RENDERED frame {fr} t={C.time_of(fr):.2f}s hour={C.hour_at(C.time_of(fr)):.2f} -> {path}  {time.time() - t0:.2f} s")
