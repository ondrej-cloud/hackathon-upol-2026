"""Build the whole intro scene from the survey data and save out/blender/uvod.blend.

Run:
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P blender/build.py
"""
import math as pymath
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
from common import math as M  # noqa: E402

scene = bpy.context.scene
OUT = os.path.join(C.ROOT, "out", "blender")
os.makedirs(OUT, exist_ok=True)

# ------------------------------------------------------------------ reset
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.curves):
    for d in list(coll):
        coll.remove(d)

COLS = {}


def coll(name):
    if name not in COLS:
        c = bpy.data.collections.new(name)
        scene.collection.children.link(c)
        COLS[name] = c
    return COLS[name]


def add_obj(name, data, collection="misc"):
    o = bpy.data.objects.new(name, data)
    coll(collection).objects.link(o)
    return o


bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
FIRST = 1
LAST = C.frame_of(C.TOTAL_S)
scene.frame_start = FIRST
scene.frame_end = LAST
scene.render.fps = C.FPS

# keyframe helper: only insert where the value changes
TIME_FRAMES = list(range(FIRST, LAST + 1))


def key_series(owner, path, fn, index=-1):
    vals = [fn(C.time_of(f)) for f in TIME_FRAMES]
    n = len(vals)
    for i, f in enumerate(TIME_FRAMES):
        v = vals[i]
        prev_v = vals[i - 1] if i > 0 else None
        next_v = vals[i + 1] if i < n - 1 else None
        if i == 0 or i == n - 1 or not _close(v, prev_v) or not _close(v, next_v):
            _set(owner, path, v, index)
            if index >= 0:
                owner.keyframe_insert(path, index=index, frame=f)
            else:
                owner.keyframe_insert(path, frame=f)


def _close(a, b):
    if b is None:
        return False
    if isinstance(a, (tuple, list)):
        return all(abs(x - y) < 1e-5 for x, y in zip(a, b))
    return abs(a - b) < 1e-5


def _set(owner, path, v, index):
    if index >= 0:
        getattr(owner, path)[index] = v
    else:
        setattr(owner, path, v)


# ------------------------------------------------------------------ geometry helpers
def b2(u, v):
    p = C.uv2b(u, v)
    return (p[0], p[1])


def signed_area(pts):
    a = 0.0
    for i in range(len(pts)):
        x0, y0 = pts[i]
        x1, y1 = pts[(i + 1) % len(pts)]
        a += x0 * y1 - x1 * y0
    return a / 2


def clean(pts):
    out = []
    for p in pts:
        if not out or (abs(out[-1][0] - p[0]) > 1e-3 or abs(out[-1][1] - p[1]) > 1e-3):
            out.append(p)
    if len(out) > 2 and abs(out[0][0] - out[-1][0]) < 1e-3 and abs(out[0][1] - out[-1][1]) < 1e-3:
        out.pop()
    return out


def prism(name, pts, z0, z1, mat_wall, mat_roof=None, collection="ground", uv_walls=True, bevel=0.0, seg=3):
    """Extrude a 2D polygon (Blender XY) from z0 to z1. Walls get UV = (perimeter m, height m)."""
    pts = clean(pts)
    if len(pts) < 3:
        return None
    if signed_area(pts) < 0:
        pts = pts[::-1]
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    bot = [bm.verts.new((x, y, z0)) for x, y in pts]
    top = [bm.verts.new((x, y, z1)) for x, y in pts]
    n = len(pts)
    per = 0.0
    for i in range(n):
        j = (i + 1) % n
        seg_len = (Vector(pts[j]) - Vector(pts[i])).length
        f = bm.faces.new((bot[i], bot[j], top[j], top[i]))
        f.material_index = 0
        us = [per, per + seg_len, per + seg_len, per]
        vs = [z0, z0, z1, z1]
        for lp, uu, vv in zip(f.loops, us, vs):
            lp[uvl].uv = (uu, vv)
        per += seg_len
    ft = bm.faces.new(top)
    ft.material_index = 1 if mat_roof else 0
    for lp in ft.loops:
        lp[uvl].uv = (lp.vert.co.x * 0.1, lp.vert.co.y * 0.1)
    bm.normal_update()
    if ft.normal.z < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat_wall)
    if mat_roof:
        me.materials.append(mat_roof)
    o = add_obj(name, me, collection)
    if bevel > 0:
        md = o.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = seg
        md.limit_method = "ANGLE"
        md.harden_normals = False
        for p in me.polygons:
            p.use_smooth = True
    return o


def flat(name, pts, z, mat, collection="ground"):
    pts = clean(pts)
    if len(pts) < 3:
        return None
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z)) for x, y in pts]
    f = bm.faces.new(vs)
    bm.normal_update()
    if f.normal.z < 0:
        bmesh.ops.reverse_faces(bm, faces=[f])
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    return add_obj(name, me, collection)


# ------------------------------------------------------------------ materials
def wet_asphalt():
    m, nt, b = C.new_material("asfalt_mokry")
    tc = C.node(nt, "ShaderNodeTexCoord")
    n1 = C.node(nt, "ShaderNodeTexNoise")
    n1.inputs["Scale"].default_value = 0.08
    n1.inputs["Detail"].default_value = 6.0
    n1.inputs["Roughness"].default_value = 0.6
    nt.links.new(tc.outputs["Object"], n1.inputs["Vector"])
    puddle = C.map_range(nt, n1.outputs["Factor"], 0.5, 0.62, 0.0, 1.0)
    n2 = C.node(nt, "ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 2.5
    n2.inputs["Detail"].default_value = 8.0
    nt.links.new(tc.outputs["Object"], n2.inputs["Vector"])
    grain = C.map_range(nt, n2.outputs["Factor"], 0.3, 0.7, 0.0, 1.0)
    rough_dry = C.map_range(nt, grain, 0.0, 1.0, 0.11, 0.36)
    rough = C.math(nt, "SUBTRACT", rough_dry, C.math(nt, "MULTIPLY", puddle, 0.09))
    nt.links.new(rough, b.inputs["Roughness"])
    col = C.mix_rgb(nt, C.math(nt, "MULTIPLY", grain, 0.6), (0.016, 0.017, 0.019), (0.03, 0.03, 0.032))
    col2 = C.mix_rgb(nt, puddle, col, (0.008, 0.009, 0.011))
    nt.links.new(col2, b.inputs["Base Color"])
    b.inputs["Specular IOR Level"].default_value = 0.6
    bump = C.node(nt, "ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.12
    bump.inputs["Distance"].default_value = 0.02
    nt.links.new(n2.outputs["Factor"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    m.diffuse_color = (0.02, 0.02, 0.02, 1)
    return m


def soft_mat(name, color, rough=0.85, noise=0.15, scale=0.6):
    """Matte surface with a slight large-scale tone variation."""
    m, nt, b = C.new_material(name)
    tc = C.node(nt, "ShaderNodeTexCoord")
    n1 = C.node(nt, "ShaderNodeTexNoise")
    n1.inputs["Scale"].default_value = scale
    nt.links.new(tc.outputs["Object"], n1.inputs["Vector"])
    dark = tuple(c * (1 - noise) for c in color)
    light = tuple(min(1, c * (1 + noise)) for c in color)
    col = C.mix_rgb(nt, n1.outputs["Factor"], dark, light)
    nt.links.new(col, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    m.diffuse_color = (*color, 1)
    return m


NIGHT_SOCKETS = []   # sockets keyed with the night factor (1 = night)
LAMP_SOCKETS = []    # sockets keyed with the lamp level


def window_mat(name, wall, glass, cell_w, cell_h, wx=(0.14, 0.86), wy=(0.32, 0.82), lit_frac=0.12,
               ground_h=0.0, top_h=None, top_col=None, lit_col=(1.0, 0.62, 0.3), lit_strength=2.2,
               wall_rough=0.72):
    m, nt, b = C.new_material(name)
    tc = C.node(nt, "ShaderNodeTexCoord")
    sep = C.node(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["UV"], sep.inputs[0])
    U, V = sep.outputs[0], sep.outputs[1]
    cu = C.math(nt, "DIVIDE", U, cell_w)
    cv = C.math(nt, "DIVIDE", C.math(nt, "SUBTRACT", V, ground_h), cell_h)
    fx = C.math(nt, "FRACT", cu)
    fy = C.math(nt, "FRACT", cv)
    inx = C.math(nt, "MULTIPLY", C.math(nt, "GREATER_THAN", fx, wx[0]), C.math(nt, "LESS_THAN", fx, wx[1]))
    iny = C.math(nt, "MULTIPLY", C.math(nt, "GREATER_THAN", fy, wy[0]), C.math(nt, "LESS_THAN", fy, wy[1]))
    win = C.math(nt, "MULTIPLY", inx, iny)
    above = C.math(nt, "GREATER_THAN", V, ground_h)
    if ground_h > 0:
        # ground floor: continuous dark glazing
        gf = C.math(nt, "LESS_THAN", V, ground_h - 0.4)
        win = C.math(nt, "MAXIMUM", C.math(nt, "MULTIPLY", win, above), gf)
    oi = C.node(nt, "ShaderNodeObjectInfo")
    cid = C.node(nt, "ShaderNodeCombineXYZ")
    nt.links.new(C.math(nt, "FLOOR", cu), cid.inputs[0])
    nt.links.new(C.math(nt, "FLOOR", cv), cid.inputs[1])
    nt.links.new(C.math(nt, "MULTIPLY", oi.outputs["Random"], 100.0), cid.inputs[2])
    wn = C.node(nt, "ShaderNodeTexWhiteNoise")
    wn.noise_dimensions = "3D"
    nt.links.new(cid.outputs[0], wn.inputs["Vector"])
    lit = C.math(nt, "MULTIPLY", C.math(nt, "GREATER_THAN", wn.outputs["Value"], 1.0 - lit_frac), win)
    if ground_h > 0:
        lit = C.math(nt, "MULTIPLY", lit, above)
    base = C.mix_rgb(nt, win, wall, glass)
    if top_h is not None:
        topm = C.math(nt, "MULTIPLY", C.math(nt, "GREATER_THAN", V, top_h),
                      C.math(nt, "SUBTRACT", 1.0, win))
        base = C.mix_rgb(nt, topm, base, top_col)
    nt.links.new(base, b.inputs["Base Color"])
    nt.links.new(C.map_range(nt, win, 0, 1, wall_rough, 0.06), b.inputs["Roughness"])
    # lit windows: warm, varying, only at night
    night = C.node(nt, "ShaderNodeValue", name="night")
    night.outputs[0].default_value = 1.0
    NIGHT_SOCKETS.append(night.outputs[0])
    var = C.map_range(nt, wn.outputs["Color"], 0.0, 1.0, 0.45, 1.25)
    # every window glows faintly (so the grid reads at night), some are fully lit
    glow = C.math(nt, "ADD", lit, C.math(nt, "MULTIPLY", win, 0.018))
    if ground_h > 0:
        glow = C.math(nt, "MULTIPLY", glow, above)
    strength = C.math(nt, "MULTIPLY", C.math(nt, "MULTIPLY", glow, night.outputs[0]),
                      C.math(nt, "MULTIPLY", var, lit_strength))
    b.inputs["Emission Color"].default_value = (*lit_col, 1)
    nt.links.new(strength, b.inputs["Emission Strength"])
    m.diffuse_color = (*wall, 1)
    return m


MAT = {}
MAT["asphalt"] = wet_asphalt()
MAT["sidewalk"] = soft_mat("chodnik", (0.22, 0.22, 0.215), rough=0.55, noise=0.12, scale=0.3)
MAT["cycle_red"] = soft_mat("cyklo_cervena", (0.28, 0.07, 0.05), rough=0.5)
MAT["cycle_grey"] = soft_mat("cyklo_seda", (0.12, 0.12, 0.125), rough=0.4)
MAT["lawn"] = soft_mat("travnik", (0.05, 0.085, 0.03), rough=0.9, noise=0.3, scale=0.15)
MAT["verge"] = soft_mat("pas_travy", (0.06, 0.08, 0.035), rough=0.9, noise=0.3, scale=0.3)
MAT["plaza"] = soft_mat("dlazba", (0.33, 0.31, 0.28), rough=0.6, noise=0.1)
MAT["gravel"] = soft_mat("sterk", (0.32, 0.28, 0.22), rough=0.9)
MAT["ground"] = soft_mat("zem_park", (0.035, 0.045, 0.028), rough=0.95, noise=0.35, scale=0.05)
MAT["court"] = soft_mat("kurt", (0.3, 0.12, 0.07), rough=0.9)
MAT["marking"] = C.simple_mat("znaceni", (0.75, 0.75, 0.72), rough=0.35)
MAT["kerb"] = C.simple_mat("obrubnik", (0.4, 0.4, 0.39), rough=0.6)
MAT["roof"] = soft_mat("strecha", (0.36, 0.36, 0.37), rough=0.8, noise=0.08)
MAT["faculty"] = window_mat("fakulta", wall=(0.105, 0.09, 0.075), glass=(0.02, 0.025, 0.03),
                            cell_w=5.4, cell_h=3.35, wx=(0.12, 0.88), wy=(0.3, 0.82), lit_frac=0.2,
                            ground_h=4.4, top_h=19.6, top_col=(0.55, 0.56, 0.57))
MAT["faculty_glass"] = window_mat("fakulta_stit", wall=(0.04, 0.05, 0.05), glass=(0.02, 0.03, 0.03),
                                  cell_w=1.6, cell_h=3.35, wx=(0.06, 0.94), wy=(0.2, 0.86), lit_frac=0.07,
                                  ground_h=4.4, lit_strength=1.6)
MAT["envelopa"] = window_mat("envelopa", wall=(0.42, 0.42, 0.41), glass=(0.03, 0.035, 0.04),
                             cell_w=2.7, cell_h=3.7, wx=(0.1, 0.9), wy=(0.2, 0.85), lit_frac=0.25,
                             ground_h=0.0)
MAT["bld"] = window_mat("budova", wall=(0.30, 0.29, 0.27), glass=(0.025, 0.03, 0.035),
                        cell_w=3.2, cell_h=3.2, wx=(0.25, 0.75), wy=(0.3, 0.78), lit_frac=0.09)
MAT["column"] = C.simple_mat("sloup_bily", (0.7, 0.7, 0.68), rough=0.4)
MAT["pole"] = C.simple_mat("stozar", (0.55, 0.56, 0.58), rough=0.3, metallic=0.6)
MAT["bark"] = soft_mat("kura", (0.055, 0.047, 0.04), rough=0.85, noise=0.2, scale=2.0)
MAT["conifer"] = soft_mat("jehlici", (0.02, 0.04, 0.025), rough=0.9, noise=0.3, scale=1.0)
MAT["glass_car"] = C.simple_mat("sklo_auto", (0.03, 0.034, 0.042), rough=0.05)
MAT["glass_car"].node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.04
MAT["tyre"] = C.simple_mat("pneu", (0.015, 0.015, 0.015), rough=0.7)
MAT["bin"] = C.simple_mat("kontejner", (0.04, 0.04, 0.035), rough=0.6)

# lamp lens (keyed with lamp level)
def lens_mat():
    m, nt, b = C.new_material("lampa_svitidlo")
    b.inputs["Base Color"].default_value = (0.9, 0.85, 0.75, 1)
    b.inputs["Emission Color"].default_value = (1.0, 0.68, 0.36, 1)
    lv = C.node(nt, "ShaderNodeValue", name="level")
    lv.outputs[0].default_value = 1
    LAMP_SOCKETS.append((lv.outputs[0], 1.0))
    nt.links.new(C.math(nt, "MULTIPLY", lv.outputs[0], 140.0), b.inputs["Emission Strength"])
    return m


MAT["lens"] = lens_mat()


def car_paint(name):
    m, nt, b = C.new_material(name)
    oi = C.node(nt, "ShaderNodeObjectInfo")
    nt.links.new(oi.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.3
    b.inputs["Coat Weight"].default_value = 0.8
    b.inputs["Coat Roughness"].default_value = 0.04
    return m


MAT["paint"] = car_paint("lak")
MAT["head_on"] = C.simple_mat("svetlo_predni", (1, 1, 1), emission=(1.0, 0.95, 0.88), strength=120.0)
MAT["tail_on"] = C.simple_mat("svetlo_zadni", (0.3, 0.0, 0.0), emission=(1.0, 0.04, 0.02), strength=40.0)
MAT["head_off"] = C.simple_mat("svetlo_predni_vyp", (0.6, 0.6, 0.62), rough=0.1)
MAT["tail_off"] = C.simple_mat("svetlo_zadni_vyp", (0.25, 0.02, 0.02), rough=0.15)

# ------------------------------------------------------------------ ground & street
SITE = {k: C.load(f"data/site/{k}.json") for k in ("jih", "stred", "sever", "fakulta", "budovy-jih")}

# base ground plane (park soil) slightly below everything
cam0 = Vector(C.uv2b(70, -8.5))
R_GROUND = 900
flat("zem", [(cam0.x - R_GROUND, cam0.y - R_GROUND), (cam0.x + R_GROUND, cam0.y - R_GROUND),
             (cam0.x + R_GROUND, cam0.y + R_GROUND), (cam0.x - R_GROUND, cam0.y + R_GROUND)],
     -0.03, MAT["ground"])

# carriageway from the kerb lines
kerbW, kerbE = [], []
for k in ("jih", "stred", "sever"):
    kerbW += SITE[k]["road"]["kerbW"]
    kerbE += SITE[k]["road"]["kerbE"]
kerbW = sorted({tuple(p) for p in kerbW})
kerbE_sorted = []
for p in kerbE:   # keep order (Smeralova mouth bulges), but drop duplicates
    if not kerbE_sorted or tuple(p) != tuple(kerbE_sorted[-1]):
        kerbE_sorted.append(tuple(p))
road_poly = [b2(u, v) for u, v in kerbW] + [b2(u, v) for u, v in reversed(kerbE_sorted)]
road = flat("vozovka", road_poly, 0.0, MAT["asphalt"])

KIND_Z = {"lawn": 0.10, "verge": 0.11, "island": 0.11, "flowerbed": 0.10, "hedge": 0.10, "other": 0.09,
          "sidewalk": 0.13, "path": 0.12, "plaza": 0.125, "cyclepath": 0.128, "gravel": 0.10,
          "court": 0.08, "track": 0.08, "busbay": 0.004, "parking": 0.006, "asphalt": 0.005}


def surface_mat(s):
    kind, col = s["kind"], s.get("colour", "").lower()
    if kind == "cyclepath":
        return MAT["cycle_red"] if ("red" in col or "brick" in col) else MAT["cycle_grey"]
    if kind in ("lawn", "island", "hedge", "flowerbed"):
        return MAT["lawn"]
    if kind == "verge":
        return MAT["verge"]
    if kind in ("sidewalk", "path"):
        if "asphalt" in col and "grey" in col and kind == "path":
            return MAT["cycle_grey"]
        if "gravel" in col or "beige" in col:
            return MAT["gravel"]
        return MAT["sidewalk"]
    if kind == "plaza":
        return MAT["plaza"]
    if kind in ("busbay", "parking", "asphalt"):
        return MAT["asphalt"]
    if kind in ("court", "track"):
        return MAT["court"]
    if kind == "other" and "tree mass" in col:
        return MAT["ground"]
    return MAT["ground"]


n_surf = 0
for key, d in SITE.items():
    for i, s in enumerate(d.get("surfaces", [])):
        poly = s.get("poly")
        if not poly or len(poly) < 3:
            continue
        z = KIND_Z.get(s["kind"], 0.09)
        pts = [b2(u, v) for u, v in poly]
        if z > 0.05:
            prism(f"plocha_{key}_{i}", pts, -0.02, z, MAT["kerb"] if s["kind"] in ("sidewalk", "cyclepath") else surface_mat(s),
                  surface_mat(s), uv_walls=False)
        else:
            flat(f"plocha_{key}_{i}", pts, z, surface_mat(s))
        n_surf += 1
    for i, s in enumerate(d.get("sideRoads", [])):
        poly = s.get("poly")
        if poly and len(poly) >= 3:
            flat(f"bocni_{key}_{i}", [b2(u, v) for u, v in poly], 0.002, MAT["asphalt"])

# wide verge/pavement bands along the street where the survey has no polygon (west side under trees)
prism("chodnik_zapad", [b2(-140, -8.2), b2(570, -8.2), b2(570, -10.6), b2(-140, -10.6)], -0.02, 0.13,
      MAT["kerb"], MAT["sidewalk"])
prism("pas_zapad", [b2(-140, -6.3), b2(570, -6.3), b2(570, -8.2), b2(-140, -8.2)], -0.02, 0.11,
      MAT["kerb"], MAT["ground"])

# centre line dashes and zebra crossings
for u0 in [60 + 8.5 * i for i in range(int((470 - 60) / 8.5))]:
    if 96 < u0 < 109:
        pass  # the dashes continue across the junction (survey)
    flat(f"cara_{u0:.0f}", [b2(u0, -0.46), b2(u0 + 5.2, -0.46), b2(u0 + 5.2, -0.34), b2(u0, -0.34)], 0.006,
         MAT["marking"], "marking")
for key, d in SITE.items():
    for i, c in enumerate(d.get("crossings", [])):
        if c["kind"] != "zebra":
            continue
        us = [p[0] for p in c["poly"]]
        vs = [p[1] for p in c["poly"]]
        u0, u1, v0, v1 = min(us), max(us), min(vs), max(vs)
        if (u1 - u0) < (v1 - v0):   # stripes run along u, repeat along v
            v = v0 + 0.3
            j = 0
            while v + 0.5 < v1:
                flat(f"zebra_{key}_{i}_{j}", [b2(u0, v), b2(u1, v), b2(u1, v + 0.5), b2(u0, v + 0.5)], 0.007,
                     MAT["marking"], "marking")
                v += 1.0
                j += 1

# ------------------------------------------------------------------ buildings
fac = SITE["fakulta"]["buildings"][0]
for i, part in enumerate(fac["parts"]):
    pts = [b2(u, v) for u, v in part["poly"]]
    us = [p[0] for p in part["poly"]]
    h = part.get("h") or fac["h"]
    if max(us) <= 127:   # SW block on pilotis: dark glazed gable + recessed ground floor + white columns
        o = prism("fakulta_jz_blok", pts, 4.4, h, MAT["faculty"], MAT["roof"], "buildings", bevel=0.25)
        core = [b2(114.5, 33.5), b2(126.5, 33.5), b2(126.5, 47.5), b2(114.5, 47.5)]
        prism("fakulta_jz_prizemi", core, 0.0, 4.5, MAT["faculty_glass"], MAT["roof"], "buildings")
        for cu in (113.2, 119.5, 125.8):
            for cv in (32.2, 48.6):
                bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.32, depth=4.4,
                                                    location=C.uv2b(cu, cv, 2.2))
                col = bpy.context.active_object
                col.data.materials.append(MAT["column"])
                for c0 in col.users_collection:
                    c0.objects.unlink(col)
                coll("buildings").objects.link(col)
        # glazed gable: a thin dark glass panel with vertical mullions on the SW face
        g = prism("fakulta_stit_sklo", [b2(112.15, 31.6), b2(112.35, 31.6), b2(112.35, 49.1), b2(112.15, 49.1)],
                  4.6, h - 0.6, MAT["faculty_glass"], None, "buildings")
    else:
        prism(f"fakulta_{i}", pts, 0.0, h, MAT["faculty"], MAT["roof"], "buildings", bevel=0.25)

# roof plant boxes on the main slab (soft shapes)
for (u0, u1, v0, v1, hh) in [(134.7, 142.5, 40.2, 46.2, 2.2), (156, 168, 36, 43, 1.6), (200.5, 218, 35, 43, 2.0),
                              (262, 274, 35, 45, 1.8), (278, 296, 37, 44, 1.6)]:
    prism(f"fakulta_technika_{u0:.0f}", [b2(u0, v0), b2(u1, v0), b2(u1, v1), b2(u0, v1)], 22.7, 22.7 + hh,
          MAT["roof"], MAT["roof"], "buildings", bevel=0.3)

env = [b for b in SITE["budovy-jih"]["buildings"] if b["name"].startswith("Envelopa")][0]
for i, part in enumerate(env["parts"]):
    prism(f"envelopa_{i}", [b2(u, v) for u, v in part["poly"]], 0.0, part["h"], MAT["envelopa"], MAT["roof"],
          "buildings", bevel=0.3)


def point_in_poly(x, y, poly):
    inside = False
    n = len(poly)
    for i in range(n):
        x0, y0 = poly[i]
        x1, y1 = poly[(i + 1) % n]
        if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0):
            inside = not inside
    return inside


city = C.load("data/city.json")
prf = city["landmarks"]["prf"]["pts"]
prf_poly = [(prf[i], prf[i + 1]) for i in range(0, len(prf), 2)]
envr = city["landmarks"]["envelopa"]["rect"]
env_poly = [(envr[i], envr[i + 1]) for i in range(0, len(envr), 2)]
bl = C.load("data/buildings.json")
CX, CZ = C.world_xz(70, -8.5)
nb = 0
for i, b in enumerate(bl):
    cx, cz = b["c"]
    if (cx - CX) ** 2 + (cz - CZ) ** 2 > 520 ** 2:
        continue
    if point_in_poly(cx, cz, prf_poly) or point_in_poly(cx, cz, env_poly):
        continue
    p = b["p"]
    pts = [C.w2b(p[j], p[j + 1])[:2] for j in range(0, len(p), 2)]
    h = max(3.0, float(b.get("h") or 8.0))
    prism(f"budova_{i}", pts, 0.0, h, MAT["bld"], MAT["roof"], "buildings", bevel=0.35, seg=2)
    nb += 1
print("buildings", nb)

# ------------------------------------------------------------------ lamps
lamp_lights = []


def bezier_tube(name, pts, radius, mat, collection="lamps"):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 3
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    cu.materials.append(mat)
    return add_obj(name, cu, collection)


def rounded_box(name, size, loc, mat, rot=None, bevel=0.04, collection="lamps"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    if rot is not None:
        o.rotation_euler = rot
    o.data.materials.append(mat)
    md = o.modifiers.new("bevel", "BEVEL")
    md.width = bevel
    md.segments = 3
    for c0 in o.users_collection:
        c0.objects.unlink(o)
    coll(collection).objects.link(o)
    return o


def spot(name, loc, direction, energy, size_deg, blend, temp, radius=0.25, volume=1.0, collection="lamps"):
    L = bpy.data.lights.new(name, "SPOT")
    L.energy = energy
    L.spot_size = pymath.radians(size_deg)
    L.spot_blend = blend
    L.use_temperature = True
    L.temperature = temp
    L.shadow_soft_size = radius
    L.volume_factor = volume
    o = add_obj(name, L, collection)
    o.location = loc
    o.rotation_euler = Vector(direction).to_track_quat("-Z", "Y").to_euler()
    return o


lamps = C.load("data/site/lampy.json")["lampy"]
dv = Vector(C.DIR_V)
du = Vector(C.DIR_U)
yaw = pymath.atan2(du.y, du.x)
for i, l in enumerate(lamps):
    u, v, h = l["u"], l["v"], l["h"]
    if not (-60 < u < 480):
        continue
    base = Vector(C.uv2b(u, v, 0.0))
    side = -1.0 if v > 0 else 1.0   # arm reaches over the road
    if l["priznak"] == 1:
        bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.13, radius2=0.075, depth=h - 1.2,
                                        location=base + Vector((0, 0, (h - 1.2) / 2)))
        po = bpy.context.active_object
        po.name = f"lampa_stozar_{i}"
        po.data.materials.append(MAT["pole"])
        for c0 in po.users_collection:
            c0.objects.unlink(po)
        coll("lamps").objects.link(po)
        bpy.ops.object.shade_smooth()
        reach = 1.9
        p0 = base + Vector((0, 0, h - 1.4))
        p1 = base + Vector((0, 0, h - 0.2)) + dv * side * 0.25
        p2 = base + Vector((0, 0, h + 0.05)) + dv * side * 1.1
        p3 = base + Vector((0, 0, h - 0.05)) + dv * side * reach
        bezier_tube(f"lampa_rameno_{i}", [p0, p1, p2, p3], 0.045, MAT["pole"])
        head = base + Vector((0, 0, h - 0.12)) + dv * side * (reach + 0.3)
        rounded_box(f"lampa_hlava_{i}", (0.62, 0.26, 0.09), head, MAT["pole"],
                    rot=(0, side * 0.08, yaw + pymath.pi / 2 if False else pymath.atan2(dv.y, dv.x)), bevel=0.04)
        lens = rounded_box(f"lampa_cocka_{i}", (0.46, 0.18, 0.02), head + Vector((0, 0, -0.05)), MAT["lens"],
                           rot=(0, 0, pymath.atan2(dv.y, dv.x)), bevel=0.008)
        lo = spot(f"lampa_svetlo_{i}", head + Vector((0, 0, -0.12)), (0, 0, -1), 2600, 140, 0.75, 3000,
                  radius=0.22, volume=4.0)
        lamp_lights.append((lo, 2600))
    else:
        # low path lamp: slim pole with a flat L head
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.06, depth=h,
                                            location=base + Vector((0, 0, h / 2)))
        po = bpy.context.active_object
        po.name = f"lampa_nizka_{i}"
        po.data.materials.append(MAT["pole"])
        for c0 in po.users_collection:
            c0.objects.unlink(po)
        coll("lamps").objects.link(po)
        head = base + Vector((0, 0, h + 0.02)) + dv * (-0.35)
        rounded_box(f"lampa_nizka_hlava_{i}", (0.9, 0.16, 0.07), head, MAT["pole"],
                    rot=(0, 0, pymath.atan2(dv.y, dv.x)), bevel=0.03)
        rounded_box(f"lampa_nizka_cocka_{i}", (0.7, 0.1, 0.02), head + Vector((0, 0, -0.04)), MAT["lens"],
                    rot=(0, 0, pymath.atan2(dv.y, dv.x)), bevel=0.005)
        lo = spot(f"lampa_nizka_svetlo_{i}", head + Vector((0, 0, -0.1)), (0, 0, -1), 500, 130, 0.8, 3000,
                  radius=0.15, volume=1.2)
        lamp_lights.append((lo, 500))

# ------------------------------------------------------------------ trees
def make_tree_mesh(name, seed, depth=6):
    rng = random.Random(seed)
    bm = bmesh.new()
    SIDES = 5

    def ring(p, d, r):
        d = d.normalized()
        a = d.orthogonal().normalized()
        b_ = d.cross(a)
        return [bm.verts.new(p + (a * pymath.cos(2 * pymath.pi * k / SIDES) + b_ * pymath.sin(2 * pymath.pi * k / SIDES)) * r)
                for k in range(SIDES)]

    def tube(p0, p1, r0, r1):
        d = p1 - p0
        ra = ring(p0, d, r0)
        rb = ring(p1, d, r1)
        for k in range(SIDES):
            k2 = (k + 1) % SIDES
            bm.faces.new((ra[k], ra[k2], rb[k2], rb[k]))

    def grow(p, d, L, r, lvl):
        end = p + d * L
        tube(p, end, r, r * 0.72)
        if lvl == 0:
            return
        nkids = 3 if lvl > 3 else rng.choice((2, 2, 3))
        for kk in range(nkids):
            axis = d.orthogonal().normalized()
            axis.rotate(Matrix.Rotation(rng.uniform(0, 2 * pymath.pi), 3, d.normalized()))
            ang = pymath.radians(rng.uniform(22, 42))
            nd = (Matrix.Rotation(ang, 3, axis) @ d).normalized()
            nd = (nd + Vector((0, 0, 0.25 if lvl > 2 else 0.05))).normalized()
            # start some kids before the end of the parent for a natural look
            t0 = 1.0 if kk == 0 else rng.uniform(0.6, 0.95)
            grow(p + d * L * t0, nd, L * rng.uniform(0.66, 0.8), r * 0.62, lvl - 1)

    trunk_h = 0.30
    tube(Vector((0, 0, -0.05)), Vector((0, 0, trunk_h)), 0.03, 0.024)
    for kk in range(3):
        ang = 2 * pymath.pi * kk / 3 + rng.uniform(-0.3, 0.3)
        d = Vector((pymath.cos(ang) * 0.5, pymath.sin(ang) * 0.5, 1.0)).normalized()
        grow(Vector((0, 0, trunk_h)), d, 0.25, 0.02, depth - 1)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(MAT["bark"])
    return me


TREE_MESHES = [make_tree_mesh(f"strom_sablona_{s}", 11 + s * 7) for s in range(5)]


def conifer_mesh():
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=0.32, radius2=0.0, depth=0.85,
                          matrix=Matrix.Translation((0, 0, 0.55)))
    me = bpy.data.meshes.new("jehlican")
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(MAT["conifer"])
    return me


CONIFER = conifer_mesh()
cam_path = [Vector(C.camera_at(C.STEP_START[2] + t)[0]) for t in (0, 10, 20, 27, 30, 40)]
trees = []
for key in ("jih", "stred", "sever", "fakulta", "budovy-jih"):
    for t in SITE[key].get("trees", []):
        if t["kind"] == "shrub":
            continue
        trees.append((t["u"], t["v"], t.get("h") or (2.3 * t.get("r", 5)), t.get("r", 5), t["kind"] == "conifer"))
# west street-tree row near the camera (v -5..-8, every ~10 m), as described in the brief
for u in (41, 51, 61, 66, 86, 96):
    trees.append((u, -7.4 + 0.4 * ((u * 7) % 3 - 1), 14.0, 5.5, False))
nat = C.load("data/nature.json")["trees"]
for x, z, h, r, seed, kind in nat:
    if (x - CX) ** 2 + (z - CZ) ** 2 > 330 ** 2:
        continue
    X, Y, _ = C.w2b(x, z)
    u, v = C.b2uv(X, Y)
    if -140 < u < 335 and -70 < v < 32:   # inside the surveyed street corridor: survey trees rule
        continue
    trees.append((u, v, h, r, kind == 1))
ntree = 0
for i, (u, v, h, r, con) in enumerate(trees):
    p = Vector(C.uv2b(u, v, 0.0))
    if any((p - Vector((c.x, c.y, 0))).length < 3.5 for c in cam_path):
        continue
    if -6.3 < v < 5.9 and u > 60:   # never on the carriageway
        continue
    rnd = random.Random(i * 13 + 5)
    if con:
        o = add_obj(f"jehlican_{i}", CONIFER, "trees")
        o.scale = (max(r, 2.0) * 1.0, max(r, 2.0) * 1.0, h)
    else:
        o = add_obj(f"strom_{i}", TREE_MESHES[i % len(TREE_MESHES)], "trees")
        s = max(6.0, h) * rnd.uniform(0.95, 1.1)
        o.scale = (s * (r / (0.32 * s) if r else 1) ** 0.3, s * (r / (0.32 * s) if r else 1) ** 0.3, s)
    o.location = p
    o.rotation_euler = (0, 0, rnd.uniform(0, 2 * pymath.pi))
    ntree += 1
print("trees", ntree)

# bins on the east verge (u 74..85)
for j, u in enumerate((74.8, 76.6, 78.4, 80.2, 82.0, 83.8)):
    rounded_box(f"kontejner_{j}", (1.5, 1.2, 1.35), Vector(C.uv2b(u, 7.1, 0.78)), MAT["bin"],
                rot=(0, 0, yaw), bevel=0.12, collection="misc")

# ------------------------------------------------------------------ cars
def car_mesh(name, lights_on):
    bm = bmesh.new()

    def box(cx, cy, cz, sx, sy, sz, mat_idx):
        r = bmesh.ops.create_cube(bm, size=1.0)
        for v in r["verts"]:
            v.co = Vector((cx + v.co.x * sx, cy + v.co.y * sy, cz + v.co.z * sz))
        faces = list({f for v in r["verts"] for f in v.link_faces})
        for f in faces:
            f.material_index = mat_idx
        return r["verts"]

    # x = forward
    box(0.0, 0, 0.62, 4.15, 1.76, 0.62, 0)        # body
    cab = box(-0.25, 0, 1.17, 2.3, 1.56, 0.52, 1)   # cabin (glass), tapered towards the roof
    for v in cab:
        if v.co.z > 1.2:
            v.co.x = -0.25 + (v.co.x + 0.25) * 0.72
            v.co.y *= 0.86
    rf = box(-0.3, 0, 1.44, 1.62, 1.32, 0.05, 0)    # roof skin
    for sx in (-1, 1):
        box(2.08, sx * 0.62, 0.74, 0.04, 0.34, 0.14, 3)   # headlights
        box(-2.08, sx * 0.66, 0.78, 0.04, 0.3, 0.1, 4)    # tail lights
    for wx in (1.32, -1.3):
        for sy in (-1, 1):
            r = bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.33, radius2=0.33, depth=0.24,
                                      matrix=Matrix.Translation((wx, sy * 0.78, 0.33)) @ Matrix.Rotation(pymath.pi / 2, 4, "X"))
            for v in r["verts"]:
                for f in v.link_faces:
                    f.material_index = 2
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for m in (MAT["paint"], MAT["glass_car"], MAT["tyre"],
              MAT["head_on"] if lights_on else MAT["head_off"], MAT["tail_on"] if lights_on else MAT["tail_off"]):
        me.materials.append(m)
    return me


CAR_PARKED = car_mesh("auto_parkujici", False)
CAR_MOVING = car_mesh("auto_jedouci", True)
PALETTE = [(0.5, 0.5, 0.52), (0.08, 0.08, 0.09), (0.45, 0.06, 0.05), (0.7, 0.7, 0.7), (0.12, 0.16, 0.25),
           (0.25, 0.25, 0.27), (0.55, 0.12, 0.08), (0.05, 0.05, 0.055)]


def add_car(name, mesh, collection, color):
    o = add_obj(name, mesh, collection)
    md = o.modifiers.new("bevel", "BEVEL")
    md.width = 0.12
    md.segments = 3
    md.limit_method = "ANGLE"
    o.color = (*color, 1)
    return o


rng = random.Random(4)
for side, vv, umin, umax in (("e", 4.95, 112, 470), ("w", -5.35, 112, 470)):
    u = umin + rng.uniform(0, 3)
    j = 0
    while u < umax:
        if rng.random() < 0.72:
            o = add_car(f"parkuje_{side}_{j}", CAR_PARKED, "cars_parked", rng.choice(PALETTE))
            o.location = C.uv2b(u, vv + rng.uniform(-0.1, 0.1), 0.0)
            o.rotation_euler = (0, 0, yaw + (0 if rng.random() < 0.5 else pymath.pi) + rng.uniform(-0.03, 0.03))
        u += rng.uniform(5.4, 6.6)
        j += 1

# ---- hero car (step 3)
auto = C.ZABERY["auto"]
hero = add_car("auto_hrdina", CAR_MOVING, "hero", (0.16, 0.17, 0.19))
hl = []
for sy in (-0.62, 0.62):
    Lh = bpy.data.lights.new(f"svetlomet_{sy}", "SPOT")
    Lh.energy = 4000
    Lh.spot_size = pymath.radians(70)
    Lh.spot_blend = 0.45
    Lh.use_temperature = True
    Lh.temperature = 5200
    Lh.shadow_soft_size = 0.06
    Lh.volume_factor = 1.2
    oh = add_obj(f"svetlomet_{sy}", Lh, "hero")
    oh.parent = hero
    oh.location = (2.15, sy, 0.72)
    oh.rotation_euler = Vector((1, 0, -0.06)).to_track_quat("-Z", "Y").to_euler()
    hl.append(oh)
Lt = bpy.data.lights.new("koncova", "POINT")
Lt.energy = 25
Lt.color = (1, 0.05, 0.02)
Lt.shadow_soft_size = 0.2
ot = add_obj("koncova", Lt, "hero")
ot.parent = hero
ot.location = (-2.3, 0, 0.8)

# path: out of Smeralova (from behind the faculty corner), right turn into the near lane, south-west.
def hero_path():
    pts = []
    for s in range(0, 41):
        pts.append((101.9, 48.0 - s * (48.0 - 8.0) / 40))
    # quarter turn from (101.9, 8) heading -v to (95.0, lane) heading -u
    cu, cv, rr = 101.9 - 6.9, 8.0, 6.9
    lane = auto["pruh_v"]
    for s in range(1, 30):
        a = (s / 30) * (pymath.pi / 2)
        pts.append((cu + rr * pymath.cos(a), cv - (cv - lane) * pymath.sin(a)))
    for s in range(0, 161):
        pts.append((95.0 - s * 1.0, lane))
    # arc length
    acc = [0.0]
    for i in range(1, len(pts)):
        acc.append(acc[-1] + pymath.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    return pts, acc


HP, HA = hero_path()
# distance along the path where the car is at u_mijeni
s_pass = next(HA[i] for i in range(len(HP)) if HP[i][1] == auto["pruh_v"] and HP[i][0] <= auto["u_mijeni"])


def hero_state(t):
    k, ts = C.step_at(t)
    if k < 3:
        ts = -1e9
    elif k > 3:
        ts = 1e9
    s = s_pass + auto["rychlost_m_s"] * (ts - auto["mine_kameru_s"])
    s = max(0.0, min(HA[-1], s))
    for i in range(1, len(HA)):
        if HA[i] >= s:
            f = (s - HA[i - 1]) / max(1e-6, HA[i] - HA[i - 1])
            u = HP[i - 1][0] + (HP[i][0] - HP[i - 1][0]) * f
            v = HP[i - 1][1] + (HP[i][1] - HP[i - 1][1]) * f
            pa = Vector(C.uv2b(*HP[i - 1]))
            pb = Vector(C.uv2b(*HP[i]))
            d = pb - pa
            return Vector(C.uv2b(u, v, 0.0)), pymath.atan2(d.y, d.x), s
    return Vector(C.uv2b(*HP[-1], 0.0)), 0.0, s


s3, e3 = C.frame_of(C.STEP_START[3]), C.frame_of(C.STEP_START[4])
prev_rot = None
for f in range(s3 - 1, e3 + 2):
    p, ang, s = hero_state(C.time_of(f))
    hero.location = p
    if prev_rot is not None:
        while ang - prev_rot > pymath.pi:
            ang -= 2 * pymath.pi
        while ang - prev_rot < -pymath.pi:
            ang += 2 * pymath.pi
    prev_rot = ang
    hero.rotation_euler = (0, 0, ang)
    hero.keyframe_insert("location", frame=f)
    hero.keyframe_insert("rotation_euler", frame=f)
for o in [hero] + hl + [ot]:
    key_series(o, "hide_render", lambda t: not (C.STEP_START[3] - 0.05 <= t <= C.STEP_START[4] + 0.05))
    key_series(o, "hide_viewport", lambda t: not (C.STEP_START[3] - 0.05 <= t <= C.STEP_START[4] + 0.05))

# ------------------------------------------------------------------ time-lapse traffic (steps 5 and 6)
def traffic_events():
    ev = []
    acc = 0.0
    rng2 = random.Random(77)
    dt = 1.0 / C.FPS
    t = C.STEP_START[5]
    end = C.STEP_START[6] + 3.0
    while t < end:
        h = C.hour_at(t) % 24.0
        hi = int(h)
        cnt = C.HOURLY[hi] + (C.HOURLY[(hi + 1) % 24] - C.HOURLY[hi]) * (h - hi)
        acc += 9.0 * cnt / 1032.0 * dt     # 1032 cars/h -> 9 passes per second of film
        while acc >= 1.0:
            acc -= 1.0
            ev.append((t + rng2.uniform(0, dt), rng2.random() < 0.55, rng2.choice(PALETTE)))
        t += dt
    return ev


EV = traffic_events()
print("traffic passes", len(EV))
SPEED = 60.0           # m/s in film time (time-lapse)
for j, (t0, near, colr) in enumerate(EV):
    o = add_car(f"provoz_{j}", CAR_MOVING, "traffic", colr)
    lane = -2.2 if near else 2.4
    dirn = -1 if near else 1
    u_c = 80.0                      # the car is at u_c at time t0
    yaw_c = yaw + (pymath.pi if dirn < 0 else 0)
    o.rotation_euler = (0, 0, yaw_c)
    tA, tB = t0 - 1.6, t0 + 1.6
    for tt in (tA, tB):
        o.location = C.uv2b(u_c + dirn * SPEED * (tt - t0), lane, 0.0)
        kp = o.keyframe_insert("location", frame=1 + (tt * C.FPS))
    # linear motion
    if o.animation_data and o.animation_data.action:
        try:
            for fc in o.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
        except AttributeError:
            pass
    o.hide_render = True
    o.keyframe_insert("hide_render", frame=1)
    o.hide_render = False
    o.keyframe_insert("hide_render", frame=int(1 + tA * C.FPS))
    o.hide_render = True
    o.keyframe_insert("hide_render", frame=int(2 + tB * C.FPS))

# ------------------------------------------------------------------ the white ring (step 4)
def ring_mat():
    m, nt, b = C.new_material("kruh")
    out = nt.nodes["Material Output"]
    nt.nodes.remove(b)
    tc = C.node(nt, "ShaderNodeTexCoord")
    sep = C.node(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    r = C.math(nt, "SQRT", C.math(nt, "ADD", C.math(nt, "MULTIPLY", sep.outputs[0], sep.outputs[0]),
                                  C.math(nt, "MULTIPLY", sep.outputs[1], sep.outputs[1])))
    d = C.math(nt, "DIVIDE", C.math(nt, "SUBTRACT", r, 0.85), 0.05)
    g = C.math(nt, "EXPONENT", C.math(nt, "MULTIPLY", C.math(nt, "MULTIPLY", d, d), -1.0))
    inner = C.math(nt, "MULTIPLY", C.math(nt, "LESS_THAN", r, 0.85), C.math(nt, "MULTIPLY", C.math(nt, "MULTIPLY", r, r), 0.06))
    a = C.math(nt, "ADD", g, inner)
    lv = C.node(nt, "ShaderNodeValue", name="level")
    lv.outputs[0].default_value = 0.0
    em = C.node(nt, "ShaderNodeEmission")
    em.inputs["Color"].default_value = (1, 1, 1, 1)
    nt.links.new(C.math(nt, "MULTIPLY", C.math(nt, "MULTIPLY", a, lv.outputs[0]), 2.2), em.inputs["Strength"])
    tr = C.node(nt, "ShaderNodeBsdfTransparent")
    add = C.node(nt, "ShaderNodeAddShader")
    nt.links.new(em.outputs[0], add.inputs[0])
    nt.links.new(tr.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs["Surface"])
    m.surface_render_method = "BLENDED"
    return m, lv.outputs[0]


RING_MAT, RING_LEVEL = ring_mat()
kr = C.ZABERY["kruh"]
bpy.ops.mesh.primitive_plane_add(size=2.0, location=C.uv2b(kr["u"], kr["v"], 0.02))
ring = bpy.context.active_object
ring.name = "kruh"
ring.data.materials.append(RING_MAT)
for c0 in ring.users_collection:
    c0.objects.unlink(ring)
coll("ring").objects.link(ring)
ring.visible_shadow = False


def ring_t(t):
    k, ts = C.step_at(t)
    if k != 4:
        return None
    return ts - kr["start_s"]


def ring_radius(t):
    x = ring_t(t)
    if x is None or x < 0:
        return 0.05
    return 0.3 + 3.9 * (1 - pymath.exp(-x / 1.1))


def ring_level(t):
    x = ring_t(t)
    if x is None or x < 0:
        return 0.0
    return C.smooth(x / 0.6) * (1.0 - C.smooth((x - 0.8) / 2.6))


key_series(ring, "scale", lambda t: (ring_radius(t), ring_radius(t), 1.0))
key_series(RING_LEVEL, "default_value", ring_level)

# ------------------------------------------------------------------ mist (ground-hugging volume)
def mist():
    m, nt, b = C.new_material("mlha")
    out = nt.nodes["Material Output"]
    nt.nodes.remove(b)
    vol = C.node(nt, "ShaderNodeVolumePrincipled")
    tc = C.node(nt, "ShaderNodeTexCoord")
    mp = C.node(nt, "ShaderNodeMapping", name="drift")
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = C.node(nt, "ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.035
    nz.inputs["Detail"].default_value = 3.0
    nt.links.new(mp.outputs[0], nz.inputs["Vector"])
    sep = C.node(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    # object z in [-1, 1] for a cube; density falls with height
    hfall = C.map_range(nt, sep.outputs[2], -1.0, 1.0, 1.0, 0.08)
    nfac = C.map_range(nt, nz.outputs["Factor"], 0.3, 0.75, 0.35, 1.6)
    dens = C.node(nt, "ShaderNodeValue", name="density")
    dens.outputs[0].default_value = 0.013
    d = C.math(nt, "MULTIPLY", C.math(nt, "MULTIPLY", hfall, nfac), dens.outputs[0])
    nt.links.new(d, vol.inputs["Density"])
    vol.inputs["Color"].default_value = (0.8, 0.85, 0.95, 1)
    vol.inputs["Anisotropy"].default_value = 0.6
    nt.links.new(vol.outputs[0], out.inputs["Volume"])
    return m, dens.outputs[0], mp


MIST_MAT, MIST_DENS, MIST_MAP = mist()
c = Vector(C.uv2b(150, 10, 12.0))
bpy.ops.mesh.primitive_cube_add(size=2.0, location=c)
mo = bpy.context.active_object
mo.name = "mlha"
mo.scale = (260, 260, 12.0)
mo.data.materials.append(MIST_MAT)
mo.visible_shadow = False
for c0 in mo.users_collection:
    c0.objects.unlink(mo)
coll("mist").objects.link(mo)
# slow drift
MIST_MAP.inputs["Location"].default_value = (0, 0, 0)
MIST_MAP.inputs["Location"].keyframe_insert("default_value", frame=FIRST)
MIST_MAP.inputs["Location"].default_value = (0.0035 * (LAST - FIRST) / C.FPS * 0.9, 0.0016 * (LAST - FIRST) / C.FPS, 0.0)
MIST_MAP.inputs["Location"].keyframe_insert("default_value", frame=LAST)
key_series(MIST_DENS, "default_value", lambda t: 0.013 * (1 - 0.8 * C.daylight(C.hour_at(t))))

# ------------------------------------------------------------------ world / sky / sun
world = bpy.data.worlds.new("svet")
scene.world = world
try:
    world.use_nodes = True
except Exception:
    pass
wnt = world.node_tree
bg = wnt.nodes["Background"]
# vertical gradient: horizon lighter than zenith
tcw = C.node(wnt, "ShaderNodeTexCoord")
sepw = C.node(wnt, "ShaderNodeSeparateXYZ")
wnt.links.new(tcw.outputs["Generated"], sepw.inputs[0])
NIGHT_SKY = ((0.022, 0.038, 0.085), (0.006, 0.011, 0.03))
DAY_SKY = ((0.95, 0.98, 1.02), (0.62, 0.7, 0.82))
hor = C.node(wnt, "ShaderNodeRGB", name="horizon")
zen = C.node(wnt, "ShaderNodeRGB", name="zenith")
grad = C.map_range(wnt, sepw.outputs[2], 0.0, 1.0, 0.0, 1.0)
col = C.mix_rgb(wnt, grad, hor.outputs[0], zen.outputs[0])
wnt.links.new(col, bg.inputs["Color"])
bg.inputs["Strength"].default_value = 1.0


def sky_cols(t):
    d = C.daylight(C.hour_at(t))
    hcol = tuple(NIGHT_SKY[0][i] + (DAY_SKY[0][i] - NIGHT_SKY[0][i]) * d for i in range(3)) + (1.0,)
    zcol = tuple(NIGHT_SKY[1][i] + (DAY_SKY[1][i] - NIGHT_SKY[1][i]) * d for i in range(3)) + (1.0,)
    return hcol, zcol


key_series(hor.outputs[0], "default_value", lambda t: sky_cols(t)[0])
key_series(zen.outputs[0], "default_value", lambda t: sky_cols(t)[1])

sunL = bpy.data.lights.new("slunce_zatazeno", "SUN")
sunL.angle = pymath.radians(40)
sunL.color = (0.95, 0.97, 1.0)
sun = add_obj("slunce_zatazeno", sunL, "sky")
sun.rotation_euler = (pymath.radians(62), 0, pymath.radians(25))
key_series(sunL, "energy", lambda t: 3.2 * C.daylight(C.hour_at(t)))
moonL = bpy.data.lights.new("mesic", "SUN")
moonL.angle = pymath.radians(8)
moonL.color = (0.45, 0.6, 1.0)
moonL.volume_factor = 0.0
moon = add_obj("mesic", moonL, "sky")
moon.rotation_euler = (pymath.radians(55), 0, pymath.radians(200))
key_series(moonL, "energy", lambda t: 0.16 * (1 - C.daylight(C.hour_at(t))))

# lamps: key on/off level
for lo, e in lamp_lights:
    key_series(lo.data, "energy", lambda t, e=e: e * C.lamp_level(t))
for s, mult in LAMP_SOCKETS:
    key_series(s, "default_value", lambda t: C.lamp_level(t))
for s in NIGHT_SOCKETS:
    key_series(s, "default_value", lambda t: 1.0 - C.daylight(C.hour_at(t)))

# ------------------------------------------------------------------ camera
camd = bpy.data.cameras.new("kamera")
camd.sensor_fit = "VERTICAL"
camd.sensor_height = 24.0
camd.clip_start = 0.1
camd.clip_end = 4000
camd.dof.use_dof = True
camd.dof.aperture_fstop = 0.9
camd.dof.aperture_blades = 7
cam = add_obj("kamera", camd, "camera")
scene.camera = cam


def focus_dist(t):
    p, q, fov = C.camera_at(t)
    k, ts = C.step_at(t)
    d = (Vector(q) - Vector(p)).length
    return d


for f in TIME_FRAMES:
    t = C.time_of(f)
    p, q, fov = C.camera_at(t)
    cam.location = p
    cam.rotation_euler = (Vector(q) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_euler", frame=f)
key_series(camd, "lens", lambda t: 12.0 / pymath.tan(pymath.radians(C.camera_at(t)[2]) / 2))
key_series(camd.dof, "focus_distance", focus_dist)
# f-stop: shallow (miniature) on the street, opens up less when high above
key_series(camd.dof, "aperture_fstop", lambda t: 0.55 if C.camera_at(t)[0][2] < 3 else 1.2)

# fade from black (exposure)
def EXPOSURE(t):
    return 0.45 * C.daylight(C.hour_at(t))


key_series(scene.view_settings, "exposure", lambda t: pymath.log2(max(C.fade_in(t), 1e-4)) + EXPOSURE(t))


# ------------------------------------------------------------------ render settings
ee = scene.eevee
scene.render.engine = "BLENDER_EEVEE"
ee.taa_render_samples = 48
ee.use_raytracing = True
ee.ray_tracing_method = "SCREEN"
ee.ray_tracing_options.resolution_scale = "2"
ee.ray_tracing_options.trace_max_roughness = 0.45
ee.use_shadows = True
ee.shadow_pool_size = "1024"
ee.shadow_ray_count = 1
ee.shadow_step_count = 6
ee.volumetric_tile_size = "8"
ee.volumetric_samples = 64
ee.volumetric_start = 0.5
ee.volumetric_end = 260.0
ee.use_volumetric_shadows = True
ee.volumetric_shadow_samples = 8
ee.volumetric_light_clamp = 0.0
ee.use_fast_gi = True
ee.bokeh_max_size = 60.0
scene.render.use_motion_blur = True
scene.render.motion_blur_shutter = 1.0
ee.motion_blur_steps = 1
ee.motion_blur_max = 1024


def timelapse(t):
    """1 while the day runs fast (step 5 and the first 3 s of step 6), ramps over 0.5 s."""
    a = C.STEP_START[5]
    b = C.STEP_START[6] + 3.0
    return C.smooth((t - a) / 0.5) * (1.0 - C.smooth((t - b) / 0.5))


# long "exposure" during the time-lapse: cars become streaks (accumulation blur, see render.py)
key_series(scene.render, "motion_blur_shutter", lambda t: 1.0 + 5.0 * timelapse(t))
scene.view_settings.view_transform = "AgX"
try:
    scene.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = False

# compositor: soft bloom
try:
    tree = bpy.data.node_groups.new("kompozice", "CompositorNodeTree")
    tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = tree.nodes.new("CompositorNodeRLayers")
    gl = tree.nodes.new("CompositorNodeGlare")
    gl.inputs["Type"].default_value = "Bloom"
    gl.inputs["Quality"].default_value = "High"
    gl.inputs["Threshold"].default_value = 0.9
    gl.inputs["Strength"].default_value = 0.25
    gl.inputs["Size"].default_value = 0.85
    go = tree.nodes.new("NodeGroupOutput")
    tree.links.new(rl.outputs["Image"], gl.inputs["Image"])
    tree.links.new(gl.outputs["Image"], go.inputs[0])
    scene.compositing_node_group = tree
    print("compositor bloom ok")
except Exception as e:  # noqa: BLE001
    print("compositor bloom FAILED", e)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "uvod.blend"))
print("SAVED", os.path.join(OUT, "uvod.blend"), "frames", FIRST, LAST)
