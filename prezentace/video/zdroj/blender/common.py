"""Shared helpers for the Blender intro pipeline (coordinates, data, timeline, materials).

Street coordinates (u, v) -> world (x, z) -> Blender (X, Y, Z):
  world x,z = A + D*u + R*v      (x = east, z = SOUTH)
  Blender X = x - 790, Y = -(z - 270), Z = up
"""
import json
import math
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30

_Z = json.load(open(os.path.join(ROOT, "docs", "ZABERY.json"), encoding="utf8"))
A = _Z["ulice"]["A"]
D = _Z["ulice"]["D"]
R = _Z["ulice"]["R"]
ZABERY = _Z

# hourly traffic of this street (cars per hour, hours 0..23)
HOURLY = [47, 34, 30, 30, 91, 324, 648, 916, 912, 818, 832, 818,
          846, 884, 988, 1032, 957, 851, 768, 550, 364, 242, 152, 80]


def load(rel):
    return json.load(open(os.path.join(ROOT, rel), encoding="utf8"))


def world_xz(u, v):
    return (A[0] + D[0] * u + R[0] * v, A[1] + D[1] * u + R[1] * v)


def w2b(x, z, h=0.0):
    return (x - 790.0, -(z - 270.0), h)


def uv2b(u, v, h=0.0):
    x, z = world_xz(u, v)
    return w2b(x, z, h)


def b2uv(X, Y):
    """Inverse: Blender X,Y -> street u,v."""
    x = X + 790.0
    z = 270.0 - Y
    dx, dz = x - A[0], z - A[1]
    # D and R are orthonormal (approximately)
    u = dx * D[0] + dz * D[1]
    v = dx * R[0] + dz * R[1]
    return u, v


# Blender direction vectors of the street axes
DIR_U = (D[0], -D[1], 0.0)
DIR_V = (R[0], -R[1], 0.0)


def smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3.0 - 2.0 * x)


# ---------------------------------------------------------------- timeline
AKCE = _Z["akce_s"]
DOJEZD = _Z["dojezd_s"]
STEP_LEN = {k: AKCE[k] + DOJEZD[k] for k in range(1, 8)}
STEP_START = {}
_t = 0.0
for _k in range(1, 8):
    STEP_START[_k] = _t
    _t += STEP_LEN[_k]
TOTAL_S = _t


def frame_of(t):
    """Global time in seconds -> frame number (frame 1 = t 0)."""
    return 1 + int(round(t * FPS))


def time_of(frame):
    return (frame - 1) / FPS


def step_at(t):
    for k in range(7, 0, -1):
        if t >= STEP_START[k] - 1e-9:
            return k, t - STEP_START[k]
    return 1, t


def hour_at(t):
    """The ONE function of time of day (hours, may exceed 24)."""
    k, ts = step_at(t)
    if k <= 4:
        return 3.0
    if k == 5:
        return 3.0 + 12.0 * smooth(ts / 8.0)
    if k == 6:
        return 15.0 + 12.0 * smooth(ts / 3.0)
    # step 7
    if ts < 1.2:
        return 27.0 - 10.0 * smooth(ts / 1.2)
    return 17.0 + 6.5 * min(1.0, (ts - 1.2) / 7.8)


def lamps_on_at_hour(h):
    h = h % 24.0
    return h >= 16.25 or h < 7.25


def lamp_level(t):
    """0..1, switches over ~1 s of film (box average of the on/off state)."""
    n = 30
    acc = 0
    for i in range(n):
        tt = t - 0.5 + (i + 0.5) / n
        acc += 1 if lamps_on_at_hour(hour_at(max(0.0, tt))) else 0
    return acc / n


def daylight(h):
    """0 = night, 1 = full (overcast) day. Late November, Olomouc."""
    h = h % 24.0
    return smooth((h - 6.4) / 2.0) * (1.0 - smooth((h - 15.6) / 1.6))


def fade_in(t):
    """Black in step 1, fade in over the first 2.5 s of step 2."""
    if t < STEP_START[2]:
        return 0.0
    return smooth((t - STEP_START[2]) / 2.5)


# ---------------------------------------------------------------- camera
def cam_point(name):
    c = _Z["kamera"][name]
    if "svet" in c:
        p = w2b(c["svet"][0], c["svet"][2], c["svet"][1])
        q = w2b(c["cil_svet"][0], c["cil_svet"][2], c["cil_svet"][1])
        return p, q, c["fov"]
    p = uv2b(c["u"], c["v"], c["y"])
    q = uv2b(c["cil"][0], c["cil"][1], c["cil"][2])
    return p, q, c["fov"]


def _lerp3(a, b, s):
    return tuple(a[i] + (b[i] - a[i]) * s for i in range(3))


def camera_at(t):
    """(position, target, fov) for global time t."""
    k, ts = step_at(t)
    oko, oko2, dole, lampa = (cam_point(n) for n in ("oko", "oko2", "dole", "lampa"))
    nad1, nad2 = cam_point("nad1"), cam_point("nad2")

    def mix(a, b, s):
        return _lerp3(a[0], b[0], s), _lerp3(a[1], b[1], s), a[2] + (b[2] - a[2]) * s

    if k <= 1:
        return oko
    if k in (2, 3):
        span = STEP_LEN[2] + STEP_LEN[3]
        return mix(oko, oko2, smooth((t - STEP_START[2]) / span))
    if k == 4:
        return mix(oko2, dole, smooth(ts / 2.0))
    if k == 5:
        return dole
    if k == 6:
        return mix(dole, lampa, smooth((ts - 3.0) / 3.0))
    # step 7: only the start of the rise
    if ts < 2.2:
        return mix(lampa, nad1, smooth(ts / 2.2))
    return mix(nad1, nad2, smooth((ts - 2.2) / 2.0))


# ---------------------------------------------------------------- shader helpers
def node(nt, kind, **props):
    n = nt.nodes.new(kind)
    for k, v in props.items():
        setattr(n, k, v)
    return n


def link(nt, a, b):
    nt.links.new(a, b)


def sock(nt, x):
    """Return a socket for x (socket passes through, number -> Value node)."""
    if hasattr(x, "is_linked") or hasattr(x, "links"):
        return x
    n = nt.nodes.new("ShaderNodeValue")
    n.outputs[0].default_value = float(x)
    return n.outputs[0]


def math(nt, op, a, b=None, clamp=False):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    n.use_clamp = clamp
    for i, x in enumerate((a, b)):
        if x is None:
            continue
        if isinstance(x, (int, float)):
            n.inputs[i].default_value = float(x)
        else:
            nt.links.new(x, n.inputs[i])
    return n.outputs[0]


def mix_rgb(nt, fac, a, b):
    n = nt.nodes.new("ShaderNodeMix")
    n.data_type = "RGBA"
    ins = [i for i in n.inputs if i.type == "RGBA"]
    fin = [i for i in n.inputs if i.type == "VALUE"][0]
    if isinstance(fac, (int, float)):
        fin.default_value = fac
    else:
        nt.links.new(fac, fin)
    for s, x in zip(ins, (a, b)):
        if isinstance(x, (tuple, list)):
            s.default_value = (x[0], x[1], x[2], 1.0)
        else:
            nt.links.new(x, s)
    return [o for o in n.outputs if o.type == "RGBA"][0]


def map_range(nt, x, a0, a1, b0, b1, clamp=True):
    n = nt.nodes.new("ShaderNodeMapRange")
    n.clamp = clamp
    nt.links.new(x, n.inputs["Value"])
    n.inputs["From Min"].default_value = a0
    n.inputs["From Max"].default_value = a1
    n.inputs["To Min"].default_value = b0
    n.inputs["To Max"].default_value = b1
    return n.outputs["Result"]


def new_material(name):
    import bpy
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]


def simple_mat(name, color, rough=0.6, metallic=0.0, emission=None, strength=0.0, coat=0.0):
    m, nt, b = new_material(name)
    b.inputs["Base Color"].default_value = (*color, 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metallic
    if coat:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.05
    if emission:
        b.inputs["Emission Color"].default_value = (*emission, 1.0)
        b.inputs["Emission Strength"].default_value = strength
    m.diffuse_color = (*color, 1.0)
    return m
