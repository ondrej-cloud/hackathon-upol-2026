"""Two detailed building models (.glb) for the map slide: prf.glb (Faculty of Science) and envelopa.glb.

Run:
  blender -b -P blender/glb/stavby.py -- [prf|envelopa|all]

Output: out/glb/prf.glb, out/glb/envelopa.glb (+ generated textures in out/glb/textury/).

Axes of the exported files (glTF, metres, +Y up): the model is built in TRUE geographic orientation,
  glTF +X = east, glTF -Z = north (+Z = south), glTF +Y = up.
That is the same as the slide's world (x = east, z = south), so no rotation is needed on insertion.
Origin = ground (y = 0) at the main entrance door (see ORIGIN_* below and out/glb/README.md).
"""
import math
import os
import random
import sys

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "out", "glb")
TEX = os.path.join(OUT, "textury")
os.makedirs(TEX, exist_ok=True)

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
WHICH = argv[0] if argv else "all"

# street coordinates -> world (x = east, z = south)
A0 = (750.0, 340.0)
DU = (0.502, -0.865)
DV = (0.865, 0.502)


def uv2world(u, v):
    return (A0[0] + DU[0] * u + DV[0] * v, A0[1] + DU[1] * u + DV[1] * v)


def world2geo(x, z):
    return (49.5938 - z / 111319.5, 17.2509 + x / 72151.0)


def srgb2lin(c):
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c)


# ------------------------------------------------------------------ textures (numpy, sRGB values)
def save_img(name, arr):
    h, w, _ = arr.shape
    path = os.path.join(TEX, name + ".png")
    img = bpy.data.images.new(name, w, h, alpha=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[:, :, :3] = np.clip(arr, 0, 1)
    img.pixels.foreach_set(rgba[::-1].ravel())  # Blender rows go bottom-up
    img.filepath_raw = path
    img.file_format = "PNG"
    img.save()
    return img


def rng_img(seed, h, w):
    r = np.random.default_rng(seed)
    return r


def tex_stone():
    # 512 px = 5.0 m x 4.5 m; tiles 1.25 x 0.75 m (4 x 6)
    W, H = 512, 461
    r = np.random.default_rng(1)
    base = np.array([98, 93, 80]) / 255.0
    img = np.zeros((H, W, 3))
    tw, th = W / 4.0, H / 6.0
    yy, xx = np.mgrid[0:H, 0:W]
    ti, tj = (xx // tw).astype(int), (yy // th).astype(int)
    tone = r.uniform(0.90, 1.10, size=(7, 5))
    tint = r.uniform(-0.02, 0.02, size=(7, 5))
    img[:] = base
    img *= tone[tj, ti][..., None]
    img[..., 1] += tint[tj, ti]
    img *= r.uniform(0.86, 1.14, size=(H, W))[..., None]  # granite speckle
    gx = np.minimum(xx % tw, tw - (xx % tw))
    gy = np.minimum(yy % th, th - (yy % th))
    grout = (gx < 1.2) | (gy < 1.2)
    img[grout] *= 0.62
    return save_img("kamen", img)


def tex_curtain():
    # 128 x 384 px = 1.25 m x 3.75 m (one floor), spandrel band at the bottom
    W, H = 128, 384
    yy, xx = np.mgrid[0:H, 0:W]
    img = np.zeros((H, W, 3))
    t = yy / H
    img[:] = np.array([28, 33, 42]) / 255.0
    img += (0.05 * (1 - t))[..., None] * np.array([0.6, 0.7, 1.0])
    span = yy > H - int(0.85 / 3.75 * H)
    img[span] = np.array([38, 40, 44]) / 255.0
    mull = (xx < 4) | (xx > W - 5) | (np.abs(yy - (H - int(0.85 / 3.75 * H))) < 3) | (yy < 3)
    img[mull] = np.array([60, 62, 66]) / 255.0
    return save_img("sklo_fasada", img)


def tex_brick():
    # 512 x 320 px = 1.92 m x 1.2 m; bricks 0.24 x 0.075 (8 x 16), running bond
    W, H = 512, 320
    r = np.random.default_rng(3)
    yy, xx = np.mgrid[0:H, 0:W]
    row = yy // 20
    off = (row % 2) * 32
    col = ((xx + off) // 64) % 8
    tone = r.uniform(0.70, 1.30, size=(16, 8))
    warm = r.uniform(-0.03, 0.04, size=(16, 8))
    img = np.zeros((H, W, 3))
    img[:] = np.array([78, 68, 60]) / 255.0
    img *= tone[row, col][..., None]
    img[..., 0] += warm[row, col]
    img *= r.uniform(0.9, 1.1, size=(H, W))[..., None]
    mort = ((yy % 20) < 2) | (((xx + off) % 64) < 2)
    img[mort] = np.array([118, 112, 104]) / 255.0
    return save_img("cihla", img)


def tex_green():
    # 128 x 256 px = 1.15 m x 2.3 m: dense climbing plants, dark green with some autumn red-brown
    W, H = 128, 256
    r = np.random.default_rng(4)
    n = r.random((H // 4 + 1, W // 4 + 1))
    n = np.kron(n, np.ones((4, 4)))[:H, :W]
    f = r.random((H, W))
    img = np.zeros((H, W, 3))
    dark = np.array([30, 52, 26]) / 255.0
    lite = np.array([62, 92, 44]) / 255.0
    red = np.array([92, 56, 34]) / 255.0
    m = (0.6 * n + 0.4 * f)[..., None]
    img[:] = dark * (1 - m) + lite * m
    spots = (n > 0.82)[..., None]
    img = np.where(spots, red * (0.8 + 0.4 * f[..., None]), img)
    return save_img("zelena_stena", img)


def tex_wood_v():
    # 256 x 256 = 1.44 m: vertical boards 0.18 m
    W = H = 256
    r = np.random.default_rng(5)
    yy, xx = np.mgrid[0:H, 0:W]
    b = xx // 32
    tone = r.uniform(0.85, 1.15, size=8)
    grain = 0.92 + 0.08 * np.sin(xx * 0.9 + np.sin(yy * 0.05 + b) * 3.0)
    img = np.zeros((H, W, 3))
    img[:] = np.array([128, 78, 44]) / 255.0
    img *= (tone[b] * grain)[..., None]
    img[(xx % 32) < 1] *= 0.6
    return save_img("drevo_obklad", img)


def tex_deck():
    # 256 x 256 = 1.6 m; boards 0.16 m running along U
    W = H = 256
    r = np.random.default_rng(6)
    yy, xx = np.mgrid[0:H, 0:W]
    b = yy // 26
    tone = r.uniform(0.8, 1.2, size=11)
    img = np.zeros((H, W, 3))
    img[:] = np.array([104, 70, 46]) / 255.0
    img *= tone[np.minimum(b, 10)][..., None]
    img *= (0.94 + 0.06 * np.sin(xx * 0.3 + b * 2.0))[..., None]
    img[(yy % 26) < 2] *= 0.45
    return save_img("paluba", img)


def tex_paving():
    # 256 x 256 = 2 m; pavers 0.2 x 0.1 m
    W = H = 256
    r = np.random.default_rng(7)
    yy, xx = np.mgrid[0:H, 0:W]
    row = yy // 13
    off = (row % 2) * 13
    col = (xx + off) // 26
    tone = r.uniform(0.88, 1.1, size=(21, 12))
    img = np.zeros((H, W, 3))
    img[:] = np.array([150, 148, 142]) / 255.0
    img *= tone[np.minimum(row, 20), np.minimum(col, 11)][..., None]
    img[((yy % 13) < 1) | (((xx + off) % 26) < 1)] *= 0.7
    return save_img("dlazba", img)


def tex_tower():
    # 128 x 118 = 1.3 m x 1.2 m glazing grid
    W, H = 128, 118
    yy, xx = np.mgrid[0:H, 0:W]
    img = np.zeros((H, W, 3))
    img[:] = np.array([120, 136, 152]) / 255.0
    img += (0.08 * yy / H)[..., None]
    img[(xx < 4) | (xx > W - 4) | (yy < 4) | (yy > H - 4)] = np.array([38, 38, 42]) / 255.0
    return save_img("vez_sklo", img)


# ------------------------------------------------------------------ materials
MATS = {}
UVSZ = {}


def material(name, col=(0.5, 0.5, 0.5), rough=0.8, metal=0.0, emis=None, es=0.0, img=None,
             alpha=1.0, uv=(1.0, 1.0)):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    b = nt.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*srgb2lin(col), 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if img is not None:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = img
        t.interpolation = "Linear"
        nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    if emis is not None:
        b.inputs["Emission Color"].default_value = (*srgb2lin(emis), 1.0)
        b.inputs["Emission Strength"].default_value = es
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
        for attr, val in (("surface_render_method", "BLENDED"), ("blend_method", "BLEND")):
            try:
                setattr(m, attr, val)
            except Exception:
                pass
    m.diffuse_color = (*srgb2lin(col), alpha)
    MATS[name] = m
    UVSZ[name] = uv
    return m


def make_materials():
    WARM = (1.0, 0.70, 0.42)
    material("kamen", (0.44, 0.42, 0.36), 0.55, img=tex_stone(), uv=(5.0, 4.5))
    material("ram", (0.10, 0.10, 0.11), 0.45, 0.4)
    material("sklo", (0.05, 0.06, 0.075), 0.08, 0.0)
    material("okno_sviti", (0.10, 0.09, 0.08), 0.2, emis=WARM, es=1.5)
    material("okno_sviti_slabe", (0.08, 0.075, 0.07), 0.2, emis=(1.0, 0.78, 0.55), es=0.6)
    material("zeleny_panel", (0.50, 0.70, 0.24), 0.45)
    material("parter_sklo", (0.07, 0.075, 0.08), 0.1, emis=(1.0, 0.80, 0.58), es=0.04)
    material("vstup_sklo", (0.12, 0.11, 0.09), 0.1, emis=(1.0, 0.80, 0.56), es=0.7)
    material("bila", (0.86, 0.86, 0.85), 0.35)
    material("podhled", (0.70, 0.70, 0.69), 0.6)
    material("svitidlo", (1.0, 0.95, 0.85), 0.5, emis=(1.0, 0.86, 0.66), es=4.0)
    material("strecha", (0.62, 0.60, 0.55), 0.9)
    material("svetly_obklad", (0.80, 0.81, 0.82), 0.5)
    material("technika", (0.50, 0.51, 0.52), 0.5, 0.3)
    material("paluba", (0.40, 0.27, 0.18), 0.8, img=tex_deck(), uv=(1.6, 1.6))
    material("truhlik", (0.22, 0.22, 0.23), 0.8)
    material("rostliny", (0.12, 0.22, 0.09), 0.9)
    material("corten", (0.38, 0.18, 0.09), 0.7, 0.2)
    material("dlazba", (0.58, 0.57, 0.55), 0.85, img=tex_paving(), uv=(2.0, 2.0))
    material("sklo_fasada", (0.12, 0.14, 0.17), 0.12, img=tex_curtain(), uv=(1.25, 3.75))
    material("svetlik", (0.55, 0.60, 0.62), 0.1, emis=(1.0, 0.80, 0.56), es=0.45)
    # Envelopa
    material("cihla", (0.30, 0.27, 0.24), 0.85, img=tex_brick(), uv=(1.92, 1.2))
    material("zelena_stena", (0.15, 0.25, 0.12), 0.95, img=tex_green(), uv=(1.15, 2.3))
    material("drevo_obklad", (0.50, 0.31, 0.17), 0.6, img=tex_wood_v(), uv=(1.44, 1.44))
    material("beton", (0.74, 0.73, 0.71), 0.85)
    material("bile_pasy", (0.86, 0.84, 0.79), 0.5)
    material("sklo_zabradli", (0.55, 0.62, 0.66), 0.05, alpha=0.30)
    material("vez_sklo", (0.40, 0.46, 0.52), 0.08, img=tex_tower(), uv=(1.3, 1.2),
             emis=(1.0, 0.78, 0.52), es=0.008)
    material("ocel_svetla", (0.74, 0.75, 0.76), 0.4, 0.5)
    material("ocel_tmava", (0.08, 0.08, 0.09), 0.5, 0.6)


# ------------------------------------------------------------------ mesh builder
class MB:
    def __init__(self):
        self.V, self.F, self.L, self.M = [], [], [], []

    def face(self, pts, mat):
        """pts: local 3D points, counter-clockwise seen from outside (right-handed local frame)."""
        sx, sy, *rest = UVSZ[mat] + (0.0,)
        voff = 0.0
        p0, p1, p2 = pts[0], pts[1], pts[2]
        e1 = [p1[i] - p0[i] for i in range(3)]
        e2 = [p2[i] - p0[i] for i in range(3)]
        n = (e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0])
        ln = math.sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2) or 1.0
        n = (n[0] / ln, n[1] / ln, n[2] / ln)
        uvs = []
        if abs(n[2]) < 0.5:
            t = (-n[1], n[0])
            lt = math.hypot(*t) or 1.0
            t = (t[0] / lt, t[1] / lt)
            for p in pts:
                uvs.append(((p[0] * t[0] + p[1] * t[1]) / sx, (p[2] - voff) / sy))
        else:
            for p in pts:
                uvs.append((p[0] / sx, p[1] / sy))
        base = len(self.V)
        self.V.extend(pts)
        self.F.append(list(range(base, base + len(pts))))
        self.L.append(uvs)
        self.M.append(mat)

    def box(self, x0, x1, y0, y1, z0, z1, mat, faces="all"):
        if x1 < x0:
            x0, x1 = x1, x0
        if y1 < y0:
            y0, y1 = y1, y0
        if z1 < z0:
            z0, z1 = z1, z0
        c = lambda i, j, k: (x1 if i else x0, y1 if j else y0, z1 if k else z0)
        fs = {
            "-x": [c(0, 0, 0), c(0, 0, 1), c(0, 1, 1), c(0, 1, 0)],
            "+x": [c(1, 0, 0), c(1, 1, 0), c(1, 1, 1), c(1, 0, 1)],
            "-y": [c(0, 0, 0), c(1, 0, 0), c(1, 0, 1), c(0, 0, 1)],
            "+y": [c(0, 1, 0), c(0, 1, 1), c(1, 1, 1), c(1, 1, 0)],
            "-z": [c(0, 0, 0), c(0, 1, 0), c(1, 1, 0), c(1, 0, 0)],
            "+z": [c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)],
        }
        for k, pts in fs.items():
            if faces == "all" or k in faces:
                self.face(pts, mat)

    def obox(self, p, q, w, z0, z1, mat):
        """Box along the 2D segment p->q, width w (centred), heights z0..z1."""
        dx, dy = q[0] - p[0], q[1] - p[1]
        L = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / L * w / 2, dx / L * w / 2
        a = (p[0] - nx, p[1] - ny)
        b = (q[0] - nx, q[1] - ny)
        c_ = (q[0] + nx, q[1] + ny)
        d = (p[0] + nx, p[1] + ny)
        bot = [(*a, z0), (*b, z0), (*c_, z0), (*d, z0)]
        top = [(*a, z1), (*b, z1), (*c_, z1), (*d, z1)]
        self.face([top[0], top[1], top[2], top[3]], mat)
        self.face([bot[0], bot[3], bot[2], bot[1]], mat)
        for i in range(4):
            j = (i + 1) % 4
            self.face([bot[i], bot[j], top[j], top[i]], mat)

    def cyl(self, cx, cy, r, z0, z1, mat, seg=12, top=True, bottom=False, topmat=None):
        ring0 = [(cx + r * math.cos(2 * math.pi * i / seg), cy + r * math.sin(2 * math.pi * i / seg), z0) for i in range(seg)]
        ring1 = [(p[0], p[1], z1) for p in ring0]
        for i in range(seg):
            j = (i + 1) % seg
            self.face([ring0[i], ring0[j], ring1[j], ring1[i]], mat)
        if top:
            self.face(ring1, topmat or mat)
        if bottom:
            self.face(ring0[::-1], mat)

    def tube(self, p0, p1, r, mat, seg=5):
        d = [p1[i] - p0[i] for i in range(3)]
        L = math.sqrt(sum(x * x for x in d)) or 1.0
        d = [x / L for x in d]
        a = (0, 0, 1) if abs(d[2]) < 0.9 else (1, 0, 0)
        e1 = (d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0])
        l1 = math.sqrt(sum(x * x for x in e1))
        e1 = [x / l1 for x in e1]
        e2 = (d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0])
        rings = []
        for p in (p0, p1):
            rings.append([tuple(p[k] + r * (math.cos(2 * math.pi * i / seg) * e1[k] + math.sin(2 * math.pi * i / seg) * e2[k]) for k in range(3)) for i in range(seg)])
        for i in range(seg):
            j = (i + 1) % seg
            self.face([rings[0][i], rings[0][j], rings[1][j], rings[1][i]], mat)

    def dome(self, cx, cy, z0, r, mat, seg=16, rings=6):
        pts = []
        for k in range(rings + 1):
            a = (math.pi / 2) * k / rings
            pts.append([(cx + r * math.cos(a) * math.cos(2 * math.pi * i / seg), cy + r * math.cos(a) * math.sin(2 * math.pi * i / seg), z0 + r * math.sin(a)) for i in range(seg)])
        for k in range(rings):
            for i in range(seg):
                j = (i + 1) % seg
                if k == rings - 1:
                    self.face([pts[k][i], pts[k][j], pts[k + 1][i]], mat)
                else:
                    self.face([pts[k][i], pts[k][j], pts[k + 1][j], pts[k + 1][i]], mat)

    def to_object(self, name, mapfn):
        V = [mapfn(p) for p in self.V]
        # handedness of the mapping: test with a unit triangle
        o, ax, ay = mapfn((0, 0, 0)), mapfn((1, 0, 0)), mapfn((0, 1, 0))
        det = (ax[0] - o[0]) * (ay[1] - o[1]) - (ax[1] - o[1]) * (ay[0] - o[0])
        F, L = self.F, self.L
        if det < 0:
            F = [f[::-1] for f in F]
            L = [l[::-1] for l in L]
        me = bpy.data.meshes.new(name)
        me.from_pydata(V, [], F)
        names = sorted(set(self.M), key=lambda n: list(MATS).index(n))
        for n in names:
            me.materials.append(MATS[n])
        idx = {n: i for i, n in enumerate(names)}
        me.polygons.foreach_set("material_index", [idx[m] for m in self.M])
        uvl = me.uv_layers.new(name="UVMap")
        flat = [c for l in L for uv in l for c in uv]
        uvl.data.foreach_set("uv", flat)
        me.validate()
        me.update()
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob


# ------------------------------------------------------------------ facade generator
def facade(mb, along, fixed, out, s0, s1, z0, z1, rows, openings, wall="kamen", depth=0.3, recess=0.2,
           rnd=None, litp=0.13, frame="ram"):
    """Solid wall with real window recesses.
    along: 0 -> facade runs along local x (fixed = local y), 1 -> runs along local y (fixed = local x)
    out: outward sign along the fixed axis (+1/-1)
    rows: [(za, zb)] window rows; openings: [(sa, sb, infill)], infill = [(a, b, kind, mullions)]
    kinds: 'glass' (random lit), 'green', 'wood', 'lobby', 'shop'
    """
    def fb(sa, sb, na, nb, za, zb, mat):
        # n measured outward from the facade plane
        ya, yb = fixed + out * na, fixed + out * nb
        if along == 0:
            mb.box(sa, sb, ya, yb, za, zb, mat)
        else:
            mb.box(ya, yb, sa, sb, za, zb, mat)

    rows = sorted(rows)
    ops = sorted(openings, key=lambda o: o[0])
    # horizontal bands
    zs = [z0] + [z for r in rows for z in r] + [z1]
    for i in range(0, len(zs), 2):
        if zs[i + 1] - zs[i] > 1e-3:
            fb(s0, s1, -depth, 0.0, zs[i], zs[i + 1], wall)
    for (za, zb) in rows:
        ss = [s0] + [x for o in ops for x in o[:2]] + [s1]
        for i in range(0, len(ss), 2):
            if ss[i + 1] - ss[i] > 1e-3:
                fb(ss[i], ss[i + 1], -depth, 0.0, za, zb, wall)
        for (sa, sb, infill) in ops:
            for (a, b, kind, mulls) in infill:
                if kind == "glass":
                    r = rnd.random() if rnd else 1.0
                    m = "okno_sviti" if r < litp * 0.55 else ("okno_sviti_slabe" if r < litp else "sklo")
                elif kind == "green":
                    m = "zeleny_panel"
                elif kind == "wood":
                    m = "drevo_obklad"
                elif kind == "lobby":
                    m = "vstup_sklo"
                elif kind == "shop":
                    r = rnd.random() if rnd else 1.0
                    m = "okno_sviti_slabe" if r < litp else "parter_sklo"
                elif kind == "zelena":
                    m = "zelena_stena"
                else:
                    m = kind
                fb(a, b, -recess - 0.04, -recess, za, zb, m)
                if kind in ("glass", "lobby", "shop"):
                    for mp in mulls:
                        fb(mp - 0.035, mp + 0.035, -recess, -recess + 0.07, za, zb, frame)
            # frame around the opening
            fw = 0.06
            fb(sa, sb, -recess, -recess + 0.08, za, za + fw, frame)
            fb(sa, sb, -recess, -recess + 0.08, zb - fw, zb, frame)
            fb(sa, sa + fw, -recess, -recess + 0.08, za, zb, frame)
            fb(sb - fw, sb, -recess, -recess + 0.08, za, zb, frame)


# ================================================================== Faculty of Science (prf.glb)
def build_prf():
    rnd = random.Random(21)
    mb = MB()
    Y_GF, FH, YTOP, Y_WING, Y_ROOF = 4.4, 3.75, 20.0, 21.7, 22.7
    floors = [Y_GF + FH * f for f in range(4)]
    rows0 = [(z + 0.95, z + 2.75) for z in floors]
    rows1 = [(z + 0.75, z + 2.95) for z in floors]
    rows2 = [(z + 0.80, z + 2.90) for z in floors]

    def bays(s0, s1):
        L = s1 - s0
        n = int((L - 1.0) // 5.0)
        a = s0 + (L - n * 5.0) / 2
        ops = []
        for k in range(n):
            x0, x1 = a + 5 * k + 0.85, a + 5 * k + 4.15
            w = x1 - x0
            ops.append((x0, x1, [(x0, x1, "glass", [x0 + w / 3, x0 + 2 * w / 3])]))
        return ops

    def ribbon1(s0, s1):
        c = (s0 + s1) / 2
        a = c - 25.55 / 2
        inf = []
        for k in range(4):
            g0 = a + k * 6.85
            inf.append((g0, g0 + 5.0, "glass", [g0 + 5 / 3, g0 + 10 / 3]))
            if k < 3:
                inf.append((g0 + 5.0, g0 + 6.85, "green", []))
        return [(a, a + 25.55, inf)]

    def ribbon2(a, rev=False):
        inf = [(a, a + 4.55, "glass", [a + 2.275]), (a + 4.55, a + 5.75, "green", []),
               (a + 5.75, a + 10.3, "glass", [a + 8.025])]
        return [(a, a + 10.3, inf)]

    def fac(along, fixed, out, s0, s1, top, ops, rows):
        facade(mb, along, fixed, out, s0, s1, Y_GF, top, rows if ops else [], ops, rnd=rnd)

    # local frame = (u, v, z); mapping is mirrored -> handled in to_object
    # --- SW end block (M1): u 112.3..126.5, v 31.2..49.5, top 21.7
    fac(0, 31.2, -1, 112.3, 126.5, Y_WING, bays(112.3, 126.5), rows0)
    fac(0, 49.5, +1, 112.3, 126.5, Y_WING, bays(112.3, 126.5), rows0)
    fac(1, 112.3, -1, 31.2, 49.5, Y_WING, ribbon2(32.6), rows2)
    fac(1, 126.5, +1, 31.2, 49.5, Y_WING, [], [])
    # --- main slab (M2): u 126.5..321, v 32..48.2, stone top 20.0
    fac(0, 32.0, -1, 126.5, 226.5, YTOP, bays(126.5, 226.5), rows0)
    fac(0, 32.0, -1, 257.0, 321.0, YTOP, bays(257.0, 321.0), rows0)
    fac(0, 48.2, +1, 126.5, 226.5, YTOP, bays(126.5, 226.5), rows0)
    fac(0, 48.2, +1, 257.1, 321.0, YTOP, bays(257.1, 321.0), rows0)
    fac(1, 321.0, +1, 32.0, 48.2, YTOP, ribbon2(33.4), rows2)
    # --- entrance wing (M3): u 226.5..257, v 20.1..32, top 21.7
    fac(0, 20.1, -1, 226.5, 257.0, Y_WING, ribbon1(226.5, 257.0), rows1)
    fac(0, 32.0, +1, 226.5, 257.0, Y_WING, [], [])
    # --- back wing (M4): u 226.5..257.1, v 48.2..61.9
    fac(0, 61.9, +1, 226.5, 257.1, Y_WING, ribbon1(226.5, 257.1), rows1)
    fac(0, 48.2, -1, 226.5, 257.1, Y_WING, [], [])
    # wing side faces: dark glazed curtain walls between stone corner piers
    for (u, out, v0, v1) in ((226.5, -1, 20.1, 32.0), (257.0, +1, 20.1, 32.0), (226.5, -1, 48.2, 61.9), (257.1, +1, 48.2, 61.9)):
        facade(mb, 1, u, out, v0, v1, Y_GF, Y_WING, [(Y_GF + 0.3, Y_WING - 1.0)],
               [(v0 + 0.9, v1 - 0.9, [(v0 + 0.9, v1 - 0.9, "sklo_fasada", [])])], rnd=rnd, recess=0.12)
    # cores (behind the window recesses) and roofs
    for (u0, u1, v0, v1, top) in ((112.3, 126.5, 31.2, 49.5, Y_WING), (126.5, 321.0, 32.0, 48.2, YTOP),
                                  (226.5, 257.0, 20.1, 32.0, Y_WING), (226.5, 257.1, 48.2, 61.9, Y_WING)):
        mb.box(u0 + 0.25, u1 - 0.25, v0 + 0.25, v1 - 0.25, Y_GF, top - 0.4, "sklo", faces=("-x", "+x", "-y", "+y"))
        mb.box(u0 + 0.05, u1 - 0.05, v0 + 0.05, v1 - 0.05, top - 0.45, top - 0.38, "strecha", faces=("+z",))
        # parapet coping (thin metal lip)
        for (a0, a1, b0, b1) in ((u0 - 0.03, u1 + 0.03, v0 - 0.03, v0 + 0.32), (u0 - 0.03, u1 + 0.03, v1 - 0.32, v1 + 0.03),
                                 (u0 - 0.03, u0 + 0.32, v0, v1), (u1 - 0.32, u1 + 0.03, v0, v1)):
            mb.box(a0, a1, b0, b1, top, top + 0.08, "technika")
        # soffit under the mass (over the recessed ground floor)
        mb.box(u0, u1, v0, v1, Y_GF - 0.12, Y_GF, "podhled", faces=("-z", "-x", "+x", "-y", "+y"))
    # --- recessed glazed ground floor
    gf = [(113.8, 32.9), (228.0, 33.1), (228.0, 29.0), (255.5, 29.0), (255.5, 33.1), (319.6, 33.1), (319.6, 46.9),
          (255.6, 46.9), (255.6, 60.4), (228.0, 60.4), (228.0, 47.0), (113.8, 48.1)]
    for i in range(len(gf)):
        p, q = gf[i], gf[(i + 1) % len(gf)]
        lobby = (i == 2)
        mb.obox(p, q, 0.06, 0.0, Y_GF - 0.12, "vstup_sklo" if lobby else "parter_sklo")
        L = math.hypot(q[0] - p[0], q[1] - p[1])
        n = max(1, int(L / 1.5))
        for k in range(n + 1):
            t = k / n
            c = (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
            mb.box(c[0] - 0.05, c[0] + 0.05, c[1] - 0.05, c[1] + 0.05, 0.0, Y_GF - 0.12, "ram")
        # transom at 3.0 m and a base strip
        mb.obox(p, q, 0.1, 2.95, 3.05, "ram")
        mb.obox(p, q, 0.1, 0.0, 0.15, "ram")
    # entrance doors (brighter panel in the lobby glazing at the origin)
    mb.box(239.9, 243.7, 28.85, 28.9, 2.6, 2.7, "ram")
    # downlights in the soffit under the entrance wing
    for uu in np.arange(229.5, 255.0, 3.6):
        for vv in (21.8, 24.8, 27.8):
            mb.box(uu - 0.15, uu + 0.15, vv - 0.15, vv + 0.15, Y_GF - 0.14, Y_GF - 0.12, "svitidlo", faces=("-z",))
    # --- white round columns
    cols = []
    u = 116.0
    while u < 225:
        cols.append((u, 31.9 + (u - 112.3) * (0.8 / 114.2)))
        u += 7.4
    u = 262.0
    while u < 320:
        cols.append((u, 32.6))
        u += 7.4
    cols += [(227.6 + j * 7.1, 21.0) for j in range(5)] + [(227.6, 26.5), (255.9, 26.5)]
    cols += [(113.2, v) for v in (32.2, 35.5, 42.0, 48.5)] + [(320.1, 32.6), (320.1, 47.6)]
    for (cu, cv) in cols:
        mb.cyl(cu, cv, 0.30, 0.0, Y_GF - 0.12, "bila", seg=14, top=False)
    # paving under / in front of the entrance wing
    mb.box(226.5, 257.0, 14.7, 29.0, 0.0, 0.05, "dlazba", faces=("+z", "-y", "-x", "+x"))
    mb.box(236.5, 240.5, 4.0, 14.7, 0.0, 0.05, "dlazba", faces=("+z", "-x", "+x", "-y"))
    # --- set-back light top floor with a window band
    tu0, tu1, tv0, tv1 = 128.0, 319.4, 33.7, 46.6
    mb.box(tu0, tu1, tv0, tv1, YTOP - 0.4, Y_ROOF, "svetly_obklad")
    for (a0, a1, b0, b1) in ((tu0 - 0.04, tu1 + 0.04, tv0 - 0.04, tv0 + 0.3), (tu0 - 0.04, tu1 + 0.04, tv1 - 0.3, tv1 + 0.04),
                             (tu0 - 0.04, tu0 + 0.3, tv0, tv1), (tu1 - 0.3, tu1 + 0.04, tv0, tv1)):
        mb.box(a0, a1, b0, b1, Y_ROOF, Y_ROOF + 0.12, "technika")
    for (vf, out) in ((tv0, -1), (tv1, +1)):
        x = tu0 + 0.6
        while x + 2.26 < tu1 - 0.4:
            r = rnd.random()
            m = "okno_sviti" if r < 0.07 else ("okno_sviti_slabe" if r < 0.14 else "sklo")
            mb.box(x, x + 2.26, vf + out * 0.0, vf + out * 0.04, YTOP + 0.55, YTOP + 2.15, m)
            mb.box(x + 1.10, x + 1.16, vf + out * 0.04, vf + out * 0.07, YTOP + 0.55, YTOP + 2.15, "ram")
            x += 2.5
    for (uf, out) in ((tu0, -1), (tu1, +1)):
        y = tv0 + 1.0
        while y + 2.26 < tv1 - 0.8:
            mb.box(uf, uf + out * 0.04, y, y + 2.26, YTOP + 0.55, YTOP + 2.15, "sklo")
            y += 2.6
    # --- roof plant (zones A..I from the survey), clipped to the top floor roof
    def zone(u0, u1, v0, v1, h):
        mb.box(u0, u1, max(v0, 34.2), min(v1, 46.1), Y_ROOF, Y_ROOF + h, "technika")
    zone(134.7, 142.5, 40.2, 46.2, 2.8); zone(128.5, 133.5, 35.0, 39.0, 1.4); zone(145.0, 153.0, 35.5, 39.0, 1.2)
    zone(156, 168, 33.7, 44.7, 1.6); zone(170, 194, 38.6, 41.8, 1.1); zone(200.5, 218, 33.2, 44.7, 2.4)
    zone(228, 235, 31.5, 48, 1.8); zone(252, 261, 31.5, 48, 1.8); zone(262, 274, 33.7, 46.7, 1.5)
    zone(278, 296, 35.7, 45.7, 2.0); zone(296, 313, 37.5, 41.5, 1.3); zone(305, 313, 34.5, 44.7, 1.3)
    # louvre ribs on the big plant boxes (read as HVAC units)
    for (u0, u1) in ((134.7, 142.5), (200.5, 218), (278, 296)):
        x = u0 + 0.6
        while x < u1 - 0.4:
            mb.box(x, x + 0.12, 34.1, 46.2, Y_ROOF + 0.3, Y_ROOF + 1.0, "ram", faces=("+z", "-x", "+x"))
            x += 1.2
    for uu in (229.5, 233.5, 253.5, 257.5):
        mb.cyl(uu, 34.6, 0.45, Y_ROOF, Y_ROOF + 2.2, "technika", seg=10)
    # round glazed skylight, 10.2 m
    mb.cyl(242.8, 40.3, 5.1, Y_ROOF, Y_ROOF + 0.9, "bila", seg=40)
    mb.cyl(242.8, 40.3, 4.75, Y_ROOF + 0.9, Y_ROOF + 1.15, "svetlik", seg=40)
    for k in range(12):  # radial ribs of the glazing
        a = math.pi * k / 12
        p = (242.8 + 4.75 * math.cos(a), 40.3 + 4.75 * math.sin(a))
        q = (242.8 - 4.75 * math.cos(a), 40.3 - 4.75 * math.sin(a))
        mb.obox(p, q, 0.08, Y_ROOF + 1.15, Y_ROOF + 1.2, "bila")
    # timber roof terraces (wings, SW block) + dark planters
    D_Z = Y_WING - 0.38
    mb.box(227.0, 256.5, 20.6, 31.6, D_Z, D_Z + 0.08, "paluba")
    mb.box(227.0, 256.6, 48.6, 54.5, D_Z, D_Z + 0.08, "paluba")
    mb.box(113.0, 126.0, 37.5, 44.3, D_Z, D_Z + 0.08, "paluba")
    for j in range(4):
        uu = 230.5 + j * 7.0
        for (va, vb) in ((25.0, 28.5), (49.5, 53.0)):
            mb.box(uu, uu + 3.0, va, vb, D_Z, D_Z + 0.45, "truhlik")
            mb.box(uu + 0.15, uu + 2.85, va + 0.15, vb - 0.15, D_Z + 0.45, D_Z + 0.75, "rostliny")
    # --- low annex with the glazed rotunda and the small white dome
    mb.box(122.6, 133.0, 49.5, 59.8, 0.0, 4.0, "podhled")
    mb.box(122.4, 133.2, 49.5, 60.0, 4.0, 4.15, "technika")
    mb.cyl(126.3, 54.3, 4.0, 0.0, 8.2, "sklo_fasada", seg=28, topmat="strecha")
    mb.cyl(126.3, 54.3, 4.1, 8.2, 8.4, "technika", seg=28)
    mb.cyl(126.5, 56.0, 1.0, 8.4, 8.9, "bila", seg=16)
    mb.dome(126.5, 56.0, 8.9, 1.0, "bila")
    mb.box(130.8, 133.7, 54.0, 58.7, 4.15, 5.2, "bila")
    # --- three white flagpoles (SW of the entrance)
    for (fu, fv) in ((205.0, 21.3), (207.8, 21.2), (210.5, 21.0)):
        mb.cyl(fu, fv, 0.075, 0.0, 14.0, "bila", seg=8)
        mb.cyl(fu, fv, 0.12, 14.0, 14.18, "bila", seg=8)
        mb.cyl(fu, fv, 0.18, 0.0, 0.25, "technika", seg=8)
    # --- corten sculpture: fan of bent strips (abstract), lawn at the SW corner
    cu, cv = 108.5, 22.5
    lean = (0.8, -0.6)
    side = (0.6, 0.8)
    N, S = 13, 7
    for i in range(N):
        a = -1 + 2 * i / (N - 1)
        prev = None
        for j in range(S + 1):
            t = j / S
            arc = math.sin((t ** 0.55) * math.pi)
            h = arc * (2.5 - 0.9 * a * a) * (1.0 - 0.15 * t) + 0.04
            fw = t * 4.6 - 0.6 + 0.5 * a * a
            sw = a * (0.35 + 1.5 * t) + 0.35 * arc * (1 - abs(a))
            p = (cu + lean[0] * fw + side[0] * sw, cv + lean[1] * fw + side[1] * sw, max(0.0, h))
            if prev:
                mb.tube(prev, p, 0.04, "corten")
            prev = p
    # origin: main entrance door, ground, street side of the lobby under the entrance wing
    ORIGIN_UV = (241.8, 29.0)
    x0, z0 = uv2world(*ORIGIN_UV)

    def mapfn(p):
        x, z = uv2world(p[0], p[1])
        return (x - x0, -(z - z0), p[2])

    ob = mb.to_object("prf", mapfn)
    return ob, (x0, z0), len(mb.F)


# ================================================================== Envelopa Hub (envelopa.glb)
def build_envelopa():
    rnd = random.Random(7)
    mb = MB()
    NW, NE, SE, SW = (897.15, 297.05), (923.07, 296.82), (923.53, 347.63), (897.58, 347.71)
    LEN = math.hypot(SW[0] - NW[0], SW[1] - NW[1])
    WID = math.hypot(NE[0] - NW[0], NE[1] - NW[1])
    Ls = ((SW[0] - NW[0]) / LEN, (SW[1] - NW[1]) / LEN)
    Wd = ((NE[0] - NW[0]) / WID, (NE[1] - NW[1]) / WID)
    YGF = 4.6
    HN, HS = 15.5, 15.0
    S_N, S_S = 14.75, 35.0
    # local frame: x = s (north -> south along the west facade), y = w (west facade -> east), z up

    def block_facades(s0, s1, H, faces):
        FHb = (H - YGF) / 3.0
        rows = [(YGF + FHb * f + 0.55, YGF + FHb * (f + 1) - 0.45) for f in range(3)]
        for (along, fixed, out, a0, a1) in faces:
            L = a1 - a0
            n = int(L // 4.2)
            st = a0 + (L - n * 4.2) / 2
            ops = []
            greens = []
            for k in range(n):
                b = st + 4.2 * k
                ops.append((b + 0.45, b + 2.15, [(b + 0.45, b + 2.15, "glass", [b + 1.3])]))
                if k < n - 1 or L - n * 4.2 > 1.6:
                    greens.append((b + 2.55, b + 3.7))
            facade(mb, along, fixed, out, a0, a1, YGF, H, rows, ops, wall="cihla", rnd=rnd, litp=0.12)
            # vertical green-wall strips (proud of the brick by 0.1 m)
            for (g0, g1) in greens:
                if along == 0:
                    mb.box(g0, g1, fixed + out * 0.0, fixed + out * 0.12, YGF + 0.2, H - 0.6, "zelena_stena")
                else:
                    mb.box(fixed + out * 0.0, fixed + out * 0.12, g0, g1, YGF + 0.2, H - 0.6, "zelena_stena")
            # projecting brick sills at the floor lines
            for f in range(1, 3):
                z = YGF + FHb * f
                if along == 0:
                    mb.box(a0, a1, fixed - out * 0.1, fixed + out * 0.14, z - 0.05, z + 0.25, "cihla")
                else:
                    mb.box(fixed - out * 0.1, fixed + out * 0.14, a0, a1, z - 0.05, z + 0.25, "cihla")
            # ground floor: shopfronts in brick
            gops = []
            for k in range(n):
                b = st + 4.2 * k
                gops.append((b + 0.35, b + 3.85, [(b + 0.35, b + 3.85, "shop", [b + 1.5, b + 2.7])]))
            facade(mb, along, fixed, out, a0, a1, 0.0, YGF, [(0.08, 3.9)], gops, wall="cihla", rnd=rnd, litp=0.15)

    for (s0, s1, H, faces) in ((0.0, S_N, HN, [(0, 0.0, -1, 0.0, S_N), (0, WID, +1, 0.0, S_N), (1, 0.0, -1, 0.0, WID)]),
                               (S_S, LEN, HS, [(0, 0.0, -1, S_S, LEN), (0, WID, +1, S_S, LEN), (1, LEN, +1, 0.0, WID)])):
        block_facades(s0, s1, H, faces)
        # hidden side towards the link: plain brick
        sf = S_N if s1 == S_N else S_S
        outv = +1 if s1 == S_N else -1
        facade(mb, 1, sf, outv, 0.0, WID, 0.0, H, [], [], wall="cihla")
        mb.box(s0 + 0.25, s1 - 0.25, 0.25, WID - 0.25, 0.0, H - 0.4, "sklo", faces=("-x", "+x", "-y", "+y"))
        mb.box(s0 + 0.05, s1 - 0.05, 0.05, WID - 0.05, H - 0.45, H - 0.38, "beton", faces=("+z",))
        # concrete coping + glass railing set back 0.6 m
        for (a0, a1, b0, b1) in ((s0 - 0.05, s1 + 0.05, -0.05, 0.35), (s0 - 0.05, s1 + 0.05, WID - 0.35, WID + 0.05),
                                 (s0 - 0.05, s0 + 0.35, 0.0, WID), (s1 - 0.35, s1 + 0.05, 0.0, WID)):
            mb.box(a0, a1, b0, b1, H, H + 0.15, "beton")
        g = 0.6
        for (a0, a1, b0, b1) in ((s0 + g, s1 - g, g, g + 0.03), (s0 + g, s1 - g, WID - g - 0.03, WID - g),
                                 (s0 + g, s0 + g + 0.03, g, WID - g), (s1 - g - 0.03, s1 - g, g, WID - g)):
            mb.box(a0, a1, b0, b1, H, H + 1.1, "sklo_zabradli")
        # posts of the railing
        # roof plant
    mb.box(3.0, 12.0, 14.0, 23.5, HN - 0.38, HN + 1.6, "technika")
    mb.box(5.0, 9.0, 16.0, 21.0, HN + 1.6, HN + 2.4, "technika")
    mb.box(38.0, 49.0, 13.0, 24.0, HS - 0.38, HS + 1.4, "technika")
    mb.box(44.0, 47.5, 15.0, 18.5, HS + 1.4, HS + 2.6, "bile_pasy")

    # --- link: brick ground floor across the full width (entrance, timber cladding, shopfront)
    LGF = YGF + 0.4
    west_ops = [
        (15.2, 17.2, [(15.2, 17.2, "wood", [])]),
        (17.5, 18.1, [(17.5, 18.1, "shop", [])]),
        (18.4, 22.4, [(18.4, 22.4, "lobby", [19.4, 20.4, 21.4])]),
        (22.8, 29.6, [(22.8, 29.6, "wood", [])]),
        (29.8, 30.3, [(29.8, 30.3, "shop", [])]),
        (30.5, 34.6, [(30.5, 34.6, "wood", [])]),
    ]
    facade(mb, 0, 0.0, -1, S_N, S_S, 0.0, LGF, [(0.06, 3.6)], west_ops, wall="cihla", rnd=rnd, recess=0.12)
    east_ops = [(S_N + 2 + 4.2 * k, S_N + 5.5 + 4.2 * k, [(S_N + 2 + 4.2 * k, S_N + 5.5 + 4.2 * k, "shop", [S_N + 3.75 + 4.2 * k])]) for k in range(4)]
    facade(mb, 0, WID, +1, S_N, S_S, 0.0, LGF, [(0.08, 3.6)], east_ops, wall="cihla", rnd=rnd, litp=0.25)
    mb.box(S_N, S_S, 0.25, WID - 0.25, 0.0, LGF - 0.1, "sklo", faces=("-y", "+y"))
    # terrace slab on the link ground floor: grey strip in front, salmon paving on the east
    mb.box(S_N, S_S, 0.0, WID, LGF - 0.1, LGF, "beton", faces=("+z",))
    mb.box(S_N, S_S, 11.0, WID - 0.3, LGF, LGF + 0.04, "drevo_obklad", faces=("+z",))
    mb.box(S_N, S_S, -0.05, 0.25, LGF, LGF + 0.25, "beton")
    mb.box(S_N, S_S, 0.15, 0.18, LGF + 0.25, LGF + 1.2, "sklo_zabradli")
    mb.box(S_N, S_S, WID - 0.3, WID, LGF, LGF + 0.9, "beton")
    # entrance canopy (thin slab over the glass entrance)
    mb.box(18.0, 22.8, -1.2, 0.0, 3.75, 3.95, "beton")
    # --- link upper floors: glazed with white horizontal bands, set back behind the terrace
    w0, w1 = 2.5, 11.0
    TOPL = 15.0
    mb.box(S_N, S_S, w0 + 0.05, w1 - 0.05, LGF, TOPL, "sklo", faces=("-y", "+y"))
    fl = [LGF, LGF + 3.33, LGF + 6.66]
    for zf in fl:
        # band (slab edge) at the floor, wraps the west and east faces
        mb.box(S_N, S_S, w0 - 0.05, w1 + 0.05, zf, zf + 0.55 if zf > LGF else zf + 0.25, "bile_pasy")
    mb.box(S_N, S_S, w0 - 0.05, w1 + 0.05, TOPL - 0.75, TOPL, "bile_pasy")
    for (wf, out) in ((w0, -1), (w1, +1)):
        s = S_N + 0.2
        while s < S_S - 0.3:
            s2 = min(s + 1.5, S_S - 0.2)
            for zf in fl:
                za = zf + (0.55 if zf > LGF else 0.25)
                zb = zf + 3.33 if zf < fl[-1] else TOPL - 0.75
                r = rnd.random()
                if r < 0.10:
                    mb.box(s + 0.04, s2 - 0.04, wf + out * 0.0, wf + out * 0.02, za, zb, "okno_sviti" if r < 0.05 else "okno_sviti_slabe")
            mb.box(s - 0.04, s + 0.04, wf, wf + out * 0.08, LGF, TOPL, "ram")
            s = s2
    # --- glazed stair tower in a brick frame, in front of the link above the entrance
    t0, t1, tw0, tw1 = 17.0, 23.6, 0.9, 7.2
    TT = HN + 0.6
    mb.box(t0 + 0.6, t1 - 0.6, tw0, tw1, LGF, TT - 0.8, "vez_sklo")
    mb.box(t0, t0 + 0.6, tw0 - 0.05, tw1, LGF, TT, "cihla")
    mb.box(t1 - 0.6, t1, tw0 - 0.05, tw1, LGF, TT, "cihla")
    mb.box(t0, t1, tw0 - 0.05, tw1, TT - 0.8, TT, "cihla")
    mb.box(t0 + 0.05, t1 - 0.05, tw0, tw1 - 0.05, TT, TT + 0.1, "beton")
    # --- light steel frames over the roofs (pergolas + the long beams over the link)
    def beam(a0, a1, b0, b1, z0, z1, m="ocel_svetla"):
        mb.box(a0, a1, b0, b1, z0, z1, m)

    def pergola(s0, s1, w0_, w1_, y):
        hgt, b = 3.0, 0.15
        for (s, w) in ((s0, w0_), (s0, w1_), (s1, w0_), (s1, w1_)):
            beam(s - b, s + b, w - b, w + b, y, y + hgt)
        beam(s0 - b, s1 + b, w0_ - b, w0_ + b, y + hgt - 0.35, y + hgt)
        beam(s0 - b, s1 + b, w1_ - b, w1_ + b, y + hgt - 0.35, y + hgt)
        beam(s0 - b, s0 + b, w0_, w1_, y + hgt - 0.35, y + hgt)
        beam(s1 - b, s1 + b, w0_, w1_, y + hgt - 0.35, y + hgt)
        s = s0 + 1.5
        while s < s1 - 0.5:
            beam(s - 0.05, s + 0.05, w0_, w1_, y + hgt - 0.3, y + hgt - 0.15)
            s += 1.5
    pergola(2.0, 12.5, 1.8, 9.8, HN)
    pergola(37.0, 48.5, 1.8, 9.5, HS)
    beam(12.5, 37.0, 1.65, 1.95, HN + 2.65, HN + 3.0)
    beam(12.5, 37.0, 9.65, 9.95, HN + 2.65, HN + 3.0)
    # --- east terrace planters with small trees
    for (sc, wc, l, w) in ((18.5, 15.5, 5.0, 1.4), (25.0, 20.0, 1.4, 5.0), (31.5, 14.5, 4.0, 1.4), (20.5, 23.5, 3.2, 1.3)):
        mb.box(sc - l / 2, sc + l / 2, wc - w / 2, wc + w / 2, LGF, LGF + 0.6, "drevo_obklad")
        mb.box(sc - l / 2 + 0.1, sc + l / 2 - 0.1, wc - w / 2 + 0.1, wc + w / 2 - 0.1, LGF + 0.6, LGF + 1.0, "rostliny")
        mb.cyl(sc, wc, 0.6, LGF + 1.0, LGF + 2.4, "rostliny", seg=7)
    # --- forecourt: paving slab, long white concrete planters with plants
    FW = 11.0
    mb.box(-6.0, LEN + 8.0, -FW, 0.0, 0.0, 0.06, "dlazba", faces=("+z", "-x", "+x", "-y"))
    for (a0, a1, b0, b1, h) in ((22.9, 34.3, -2.7, -1.3, 0.8), (8.0, 14.4, -2.7, -1.3, 0.8),
                                (-3.5, 2.5, -6.4, -5.0, 0.75), (43.5, 48.5, -3.0, -1.6, 0.75)):
        mb.box(a0, a1, b0, b1, 0.0, h, "beton")
        mb.box(a0 + 0.12, a1 - 0.12, b0 + 0.12, b1 - 0.12, h - 0.05, h + 0.35, "rostliny")
        s = a0 + 0.8
        while s < a1 - 0.6:
            mb.cyl(s, (b0 + b1) / 2, 0.28, h, h + 0.9 + 0.4 * rnd.random(), "rostliny", seg=6)
            s += 1.7 + rnd.random()
    # origin: middle of the glass entrance doors on the west facade, ground
    ORIGIN = (20.4, 0.0)
    ox = NW[0] + Ls[0] * ORIGIN[0] + Wd[0] * ORIGIN[1]
    oz = NW[1] + Ls[1] * ORIGIN[0] + Wd[1] * ORIGIN[1]

    def mapfn(p):
        x = NW[0] + Ls[0] * p[0] + Wd[0] * p[1]
        z = NW[1] + Ls[1] * p[0] + Wd[1] * p[1]
        return (x - ox, -(z - oz), p[2])

    ob = mb.to_object("envelopa", mapfn)
    return ob, (ox, oz), len(mb.F)


# ------------------------------------------------------------------ main
def export(ob, path):
    for o in bpy.context.scene.objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_yup=True,
                              export_apply=True, export_image_format="AUTO")


def tri_count(ob):
    me = ob.data
    return sum(len(p.vertices) - 2 for p in me.polygons)


bpy.ops.wm.read_factory_settings(use_empty=True)
make_materials()
info = []
if WHICH in ("prf", "all"):
    ob, org, nf = build_prf()
    p = os.path.join(OUT, "prf.glb")
    export(ob, p)
    info.append(("prf", org, tri_count(ob), p))
    ob.hide_set(True)
if WHICH in ("envelopa", "all"):
    ob, org, nf = build_envelopa()
    p = os.path.join(OUT, "envelopa.glb")
    export(ob, p)
    info.append(("envelopa", org, tri_count(ob), p))
for (n, (x, z), tris, p) in info:
    lat, lon = world2geo(x, z)
    print(f"MODEL {n}: origin world x={x:.2f} z={z:.2f} -> lat {lat:.6f} lon {lon:.6f}; triangles {tris}; "
          f"size {os.path.getsize(p) / 1e6:.2f} MB -> {p}")
