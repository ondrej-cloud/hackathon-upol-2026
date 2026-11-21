"""Noční ulice snímků 3 a 4 (s-problem, s-vsimli) - scéna pro Cycles, stavěná jen z Pythonu.

Spouštění (ze složky zdroj, Blender 5.3 bez okna):
  B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
  1) koncept   : "$B" -b -P blender/ulice/render.py -- --res 960 --samples 96 --koncept
  2) final     : "$B" -b -P blender/ulice/render.py -- --res 1920 --samples 256
     (jen některé průchody: --pruchody zaklad,lampa2 ; auta zvlášť: --pruchody auto0,auto1)
  3) náhledy   : "$B" -b -P blender/ulice/nahled.py            (PNG do out/test/ulice/A-*.png)
     kalibrace : "$B" -b -P blender/ulice/nahled.py -- --kalibrace  (vykreslí body a změří těžiště)
  4) .blend    : "$B" -b -P blender/ulice/scena.py -- --ulozit   (out/ulice/blend/ulice.blend)

Projekce (smlouva s prohlížečem, jeviště 1920x1080):
  svět v metrech: X doprava podél ulice, Y do hloubky od kamery, Z nahoru
  sx = 960 + 39.374*X ;  sy = 896 - 37.0*Z - 13.467*Y
  = ortografická kamera skloněná o 20 stupňů, ortho_scale 48.763, mířená na (0, 0, 9.622).
Lampy: střed čočky Z=8.0, Y=0, X_i = -19.861 + 7.975*i  ->  (178 + 314*i, 600). Pata stožáru X_i + 3.027.
"""
import bpy
import math
import os
import random
import sys

import addon_utils

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

PX_NA_M = 39.374
THETA = 20.0
LAMPY_X = [-19.861 + 7.975 * i for i in range(6)]
PATA_DX = 3.027
CEL_Z = 8.0           # střed svítící čočky
SILNICE_Z = -0.12     # vozovka je o obrubník níž než chodníky (paty stožárů leží na Z=0)

# ---- laditelné parametry (render.py je může přepsat) ----
P = dict(
    lampa_W=2600.0,        # výkon reflektoru lampy (W, Cycles)
    lampa_uhel=68.0,       # plný úhel kužele
    lampa_mekkost=0.75,
    cocka_sila=16.0,       # emise difuzoru (vyzařuje do všech stran - drží tmavý spodní pás)
    mlha=0.0024,           # hustota mlhy (1/m)
    mlha_g=0.5,
    nebe=0.0022,           # síla studeného nebe v základu
    teplota=(1.0, 0.70, 0.40),   # barva LED (lineární), dá po tónové křivce odstín TEPLA
)


def stage(X, Y, Z):
    return 960 + PX_NA_M * X, 896 - 37.0 * Z - 13.467 * Y


# ------------------------------------------------------------------ pomocníci
def zapnout_cycles(sc, samples=128):
    try:
        addon_utils.enable('cycles', default_set=True)
    except Exception as e:  # noqa
        print('ADDON', e)
    sc.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    zar = 'CPU'
    for typ in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = typ
            try:
                prefs.refresh_devices()
            except Exception:
                pass
            if any(d.type == typ for d in prefs.devices):
                for d in prefs.devices:
                    d.use = (d.type == typ)
                zar = typ
                break
        except Exception as e:
            print('DEV', typ, e)
    sc.cycles.device = 'GPU' if zar != 'CPU' else 'CPU'
    cy = sc.cycles
    cy.samples = samples
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.004
    cy.use_denoising = True
    try:
        cy.denoiser = 'OPENIMAGEDENOISE'
        cy.denoising_use_gpu = True
        cy.denoising_prefilter = 'ACCURATE'
        cy.denoising_quality = 'HIGH'
    except Exception as e:
        print('DENOISE', e)
        cy.denoiser = 'OPTIX'
    cy.max_bounces = 8
    cy.diffuse_bounces = 3
    cy.glossy_bounces = 4
    cy.transmission_bounces = 4
    cy.volume_bounces = 1
    cy.transparent_max_bounces = 8
    cy.sample_clamp_direct = 0.0
    cy.sample_clamp_indirect = 4.0
    cy.blur_glossy = 0.6
    cy.caustics_reflective = False
    cy.caustics_refractive = False
    cy.seed = 7
    try:
        cy.volume_step_rate = 1.0
    except Exception:
        pass
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0
    return zar


def mat(name, base=(0.05, 0.05, 0.05), rough=0.5, metal=0.0, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*base, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    try:
        b.inputs['Specular IOR Level'].default_value = spec
    except Exception:
        pass
    return m


def N(nt, typ, **kw):
    n = nt.nodes.new(typ)
    for k, v in kw.items():
        setattr(n, k, v)
    return n


def L(nt, a, b):
    nt.links.new(a, b)


def objekt(name, me, mats=()):
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    for m in mats:
        me.materials.append(m)
    return ob


def kvadr(name, x0, x1, y0, y1, z0, z1, m=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = (x1 - x0, y1 - y0, z1 - z0)
    bpy.ops.object.transform_apply(scale=True)
    if bevel > 0:
        md = ob.modifiers.new('b', 'BEVEL')
        md.width = bevel
        md.segments = 3
    if m:
        ob.data.materials.append(m)
    return ob


# ------------------------------------------------------------------ materiály
def mat_asfalt():
    m = bpy.data.materials.new('asfalt')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    tc = N(nt, 'ShaderNodeTexCoord')
    # velké skvrny vlhkosti / louží
    n1 = N(nt, 'ShaderNodeTexNoise')
    n1.inputs['Scale'].default_value = 0.3
    n1.inputs['Detail'].default_value = 6
    n1.inputs['Roughness'].default_value = 0.62
    L(nt, tc.outputs['Object'], n1.inputs['Vector'])
    rr = N(nt, 'ShaderNodeMapRange')
    rr.inputs['From Min'].default_value = 0.36
    rr.inputs['From Max'].default_value = 0.66
    rr.inputs['To Min'].default_value = 0.06     # louže = skoro zrcadlo
    rr.inputs['To Max'].default_value = 0.5
    L(nt, n1.outputs['Fac'], rr.inputs['Value'])
    L(nt, rr.outputs['Result'], b.inputs['Roughness'])
    # barva: tmavý asfalt s jemnou zrnitostí
    n2 = N(nt, 'ShaderNodeTexNoise')
    n2.inputs['Scale'].default_value = 3.0
    n2.inputs['Detail'].default_value = 8
    L(nt, tc.outputs['Object'], n2.inputs['Vector'])
    cr = N(nt, 'ShaderNodeMapRange')
    cr.inputs['To Min'].default_value = 0.018
    cr.inputs['To Max'].default_value = 0.045
    L(nt, n2.outputs['Fac'], cr.inputs['Value'])
    L(nt, cr.outputs['Result'], b.inputs['Base Color'])
    # mikroreliéf - jiskření
    n3 = N(nt, 'ShaderNodeTexNoise')
    n3.inputs['Scale'].default_value = 140.0
    n3.inputs['Detail'].default_value = 2
    L(nt, tc.outputs['Object'], n3.inputs['Vector'])
    bump = N(nt, 'ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.08
    bump.inputs['Distance'].default_value = 0.002
    L(nt, n3.outputs['Fac'], bump.inputs['Height'])
    # v loužích je reliéf utopený
    mix = N(nt, 'ShaderNodeMath', operation='MULTIPLY')
    L(nt, rr.outputs['Result'], mix.inputs[0])
    mix.inputs[1].default_value = 0.35
    L(nt, mix.outputs[0], bump.inputs['Strength'])
    L(nt, bump.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Specular IOR Level'].default_value = 0.42
    return m


def mat_dlazba(name='dlazba', vlhko=True, tmava=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    tc = N(nt, 'ShaderNodeTexCoord')
    br = N(nt, 'ShaderNodeTexBrick')
    br.inputs['Scale'].default_value = 3.2
    br.inputs['Mortar Size'].default_value = 0.012
    br.inputs['Color1'].default_value = (0.12, 0.112, 0.104, 1) if not tmava else (0.0055, 0.0055, 0.006, 1)
    br.inputs['Color2'].default_value = (0.095, 0.09, 0.086, 1) if not tmava else (0.0045, 0.0045, 0.005, 1)
    br.inputs['Mortar'].default_value = (0.03, 0.03, 0.03, 1)
    br.offset = 0.5
    br.squash = 1.0
    L(nt, tc.outputs['Object'], br.inputs['Vector'])
    L(nt, br.outputs['Color'], b.inputs['Base Color'])
    n1 = N(nt, 'ShaderNodeTexNoise')
    n1.inputs['Scale'].default_value = 0.55
    n1.inputs['Detail'].default_value = 5
    L(nt, tc.outputs['Object'], n1.inputs['Vector'])
    rr = N(nt, 'ShaderNodeMapRange')
    rr.inputs['From Min'].default_value = 0.42
    rr.inputs['From Max'].default_value = 0.62
    if vlhko:
        rr.inputs['To Min'].default_value = 0.08
        rr.inputs['To Max'].default_value = 0.62
    else:
        rr.inputs['To Min'].default_value = 0.75
        rr.inputs['To Max'].default_value = 0.9
    L(nt, n1.outputs['Fac'], rr.inputs['Value'])
    L(nt, rr.outputs['Result'], b.inputs['Roughness'])
    bump = N(nt, 'ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.35
    bump.inputs['Distance'].default_value = 0.01
    L(nt, br.outputs['Fac'], bump.inputs['Height'])
    L(nt, bump.outputs['Normal'], b.inputs['Normal'])
    if tmava:
        b.inputs['Specular IOR Level'].default_value = 0.08
    return m


def mat_kamen():
    m = bpy.data.materials.new('zed')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    tc = N(nt, 'ShaderNodeTexCoord')
    br = N(nt, 'ShaderNodeTexBrick')
    br.inputs['Scale'].default_value = 1.4
    br.inputs['Mortar Size'].default_value = 0.018
    br.inputs['Brick Width'].default_value = 0.9
    br.inputs['Row Height'].default_value = 0.3
    br.inputs['Color1'].default_value = (0.055, 0.052, 0.05, 1)
    br.inputs['Color2'].default_value = (0.035, 0.034, 0.033, 1)
    br.inputs['Mortar'].default_value = (0.012, 0.012, 0.012, 1)
    br.offset = 0.5
    mp = N(nt, 'ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (1.5708, 0, 0)
    L(nt, tc.outputs['Object'], mp.inputs['Vector'])
    L(nt, mp.outputs['Vector'], br.inputs['Vector'])
    L(nt, br.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.8
    bump = N(nt, 'ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.4
    L(nt, br.outputs['Fac'], bump.inputs['Height'])
    L(nt, bump.outputs['Normal'], b.inputs['Normal'])
    return m


def mat_cocka(i):
    m = bpy.data.materials.new('cocka%d' % i)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (0.5, 0.48, 0.45, 1)
    b.inputs['Roughness'].default_value = 0.3
    b.inputs['Emission Color'].default_value = (*P['teplota'], 1)
    b.inputs['Emission Strength'].default_value = 0.0
    return m


def mat_mlha():
    m = bpy.data.materials.new('mlha')
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = N(nt, 'ShaderNodeOutputMaterial')
    v = N(nt, 'ShaderNodeVolumeScatter')
    v.inputs['Anisotropy'].default_value = P['mlha_g']
    v.inputs['Color'].default_value = (0.9, 0.92, 0.95, 1)
    L(nt, v.outputs[0], out.inputs['Volume'])
    # hustota slábne s výškou a ke krajům v hloubce - žádná viditelná hrana objemu
    geo = N(nt, 'ShaderNodeNewGeometry')
    sep = N(nt, 'ShaderNodeSeparateXYZ')
    L(nt, geo.outputs['Position'], sep.inputs[0])

    def okno(vstup, a, b):
        mr = N(nt, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')
        mr.inputs['From Min'].default_value = a
        mr.inputs['From Max'].default_value = b
        mr.inputs['To Min'].default_value = 0.0
        mr.inputs['To Max'].default_value = 1.0
        L(nt, vstup, mr.inputs['Value'])
        return mr.outputs['Result']
    fz = okno(sep.outputs['Z'], 10.5, 5.5)
    fy0 = okno(sep.outputs['Y'], -9.6, -7.0)
    fy1 = okno(sep.outputs['Y'], 11.0, 5.0)
    m1 = N(nt, 'ShaderNodeMath', operation='MULTIPLY')
    L(nt, fz, m1.inputs[0]); L(nt, fy0, m1.inputs[1])
    m2 = N(nt, 'ShaderNodeMath', operation='MULTIPLY')
    L(nt, m1.outputs[0], m2.inputs[0]); L(nt, fy1, m2.inputs[1])
    m3 = N(nt, 'ShaderNodeMath', operation='MULTIPLY')
    L(nt, m2.outputs[0], m3.inputs[0]); m3.inputs[1].default_value = P['mlha']
    L(nt, m3.outputs[0], v.inputs['Density'])
    m['vol'] = v.name
    return m


# ------------------------------------------------------------------ geometrie
def krivka(name, body, polomery, m, res=6):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = 1.0
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new('POLY')
    sp.points.add(len(body) - 1)
    for p, xyz, r in zip(sp.points, body, polomery):
        p.co = (*xyz, 1)
        p.radius = r
    ob = objekt(name, cu, [m])
    return ob


def bezier_pts(p0, p1, p2, p3, n):
    out = []
    for k in range(n + 1):
        t = k / n
        a = (1 - t) ** 3; b = 3 * t * (1 - t) ** 2; c = 3 * t * t * (1 - t); d = t ** 3
        out.append(tuple(a * p0[j] + b * p1[j] + c * p2[j] + d * p3[j] for j in range(3)))
    return out


def lampa(i, m_stozar, m_hlava):
    xh = LAMPY_X[i]
    xp = xh + PATA_DX
    s = 8.0 / 296.0 * 37.0 / 37.0   # 1 px profilu Svetlo.lampa ~ s m (vyska 296 px = 8 m)
    # stožár: rovně do 7.0 m, oblouk doleva do vodorovného ramene ve výšce 8.2 m
    body = [(xp, 0, 0.0), (xp, 0, 3.0), (xp, 0, 6.9)]
    rad = [0.075, 0.066, 0.056]
    obl = bezier_pts((xp, 0, 6.9), (xp, 0, 7.85), (xp - 0.62, 0, 8.22), (xp - 1.45, 0, 8.22), 10)[1:]
    body += obl
    rad += [0.056 - 0.012 * (k + 1) / len(obl) for k in range(len(obl))]
    body += [(xh + 0.35, 0, 8.22)]
    rad += [0.042]
    krivka('stozar%d' % i, body, rad, m_stozar)
    kvadr('pata%d' % i, xp - 0.16, xp + 0.16, -0.16, 0.16, 0.0, 0.07, m_stozar, bevel=0.02)
    kvadr('dvirka%d' % i, xp - 0.1, xp + 0.1, -0.1, 0.1, 0.07, 0.9, m_stozar, bevel=0.03)
    # hlava: plochá, 0.8 x 0.32 x 0.09, spodní hrana 8.07
    h = kvadr('hlava%d' % i, xh - 0.42, xh + 0.42, -0.165, 0.165, 8.07, 8.17, m_hlava, bevel=0.035)
    # svítící difuzor: zploštělý elipsoid vystupující pod hlavu
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.0, location=(xh, 0, 8.07))
    c = bpy.context.active_object
    c.name = 'cocka%d' % i
    c.scale = (0.36, 0.13, 0.085)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    mc = mat_cocka(i)
    c.data.materials.append(mc)
    c.visible_shadow = False
    # reflektor pod difuzorem
    ld = bpy.data.lights.new('svetlo%d' % i, 'SPOT')
    ld.energy = P['lampa_W']
    ld.color = P['teplota']
    ld.spot_size = math.radians(P['lampa_uhel'])
    ld.spot_blend = P['lampa_mekkost']
    ld.shadow_soft_size = 0.16
    try:
        ld.use_soft_falloff = True
    except Exception:
        pass
    lo = bpy.data.objects.new('svetlo%d' % i, ld)
    lo.location = (xh, 0, 7.955)
    bpy.context.scene.collection.objects.link(lo)
    lo.visible_camera = False
    return lo, c, mc


def strom(seed, x, y, vys, m):
    rnd = random.Random(seed)
    cu = bpy.data.curves.new('strom%d' % seed, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = 1.0
    cu.bevel_resolution = 2
    cu.use_fill_caps = True

    def vetev(p, d, delka, r, uroven):
        n = 5
        pts = [p]
        q = list(p)
        dd = list(d)
        for k in range(n):
            dd[0] += rnd.uniform(-0.18, 0.18)
            dd[1] += rnd.uniform(-0.18, 0.18)
            dd[2] += rnd.uniform(-0.05, 0.12)
            ln = math.sqrt(sum(v * v for v in dd))
            dd = [v / ln for v in dd]
            q = [q[j] + dd[j] * delka / n for j in range(3)]
            # nic nad hranicí y=570 (Z*37 + Y*13.467 <= 326)
            q[2] = min(q[2], (322 - q[1] * 13.467) / 37.0)
            pts.append(tuple(q))
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for k, (pt, xyz) in enumerate(zip(sp.points, pts)):
            pt.co = (*xyz, 1)
            pt.radius = r * (1 - 0.75 * k / n)
        if uroven >= 4:
            return
        kolik = 2 if uroven == 0 else rnd.choice((2, 3))
        for k in range(kolik):
            idx = rnd.randint(2, n) if uroven else rnd.randint(3, n)
            base = pts[idx]
            ang = rnd.uniform(0, 2 * math.pi)
            sk = rnd.uniform(0.45, 0.85)
            nd = [d[0] * 0.5 + math.cos(ang) * sk, d[1] * 0.5 + math.sin(ang) * sk * 0.7, d[2] * 0.6 + 0.45]
            vetev(base, nd, delka * rnd.uniform(0.5, 0.68), r * (1 - 0.75 * idx / n) * 0.8, uroven + 1)

    vetev((x, y, 0.0), (0, 0, 1), vys * 0.55, 0.11, 0)
    ob = objekt('strom%d' % seed, cu, [m])
    return ob


def postav(auta=False):
    """Postaví celou scénu do prázdného souboru. Vrací slovník s ovladači průchodů."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    zapnout_cycles(sc)
    sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
    sc.render.resolution_percentage = 100
    # svět
    w = bpy.data.worlds.new('noc')
    w.use_nodes = True
    bg = w.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value = (0.55, 0.68, 1.0, 1)
    bg.inputs['Strength'].default_value = P['nebe']
    sc.world = w
    try:
        w.cycles_visibility.camera = False   # nebe přímo není vidět, jen svítí
    except Exception as e:
        print('WORLDVIS', e)
    # kamera
    cd = bpy.data.cameras.new('kamera')
    cd.type = 'ORTHO'
    cd.ortho_scale = 1920 / PX_NA_M
    cd.clip_start = 1.0
    cd.clip_end = 300
    cam = bpy.data.objects.new('kamera', cd)
    t = math.radians(THETA)
    dist = 60.0
    cam.location = (0, -dist * math.cos(t), 9.622 + dist * math.sin(t))
    cam.rotation_euler = (math.radians(90 - THETA), 0, 0)
    sc.collection.objects.link(cam)
    sc.camera = cam

    # materiály
    m_asf = mat_asfalt()
    m_dl = mat_dlazba('dlazba', vlhko=True)
    m_dl2 = mat_dlazba('dlazba_blizko', vlhko=False, tmava=True)
    m_obr = mat('obrubnik', (0.13, 0.13, 0.13), 0.35)
    m_car = mat('cara', (0.55, 0.55, 0.52), 0.45)
    m_st = mat('stozar', (0.16, 0.17, 0.18), 0.38, metal=0.6)
    m_hl = mat('hlava', (0.1, 0.105, 0.11), 0.32, metal=0.5)
    m_kura = mat('kura', (0.035, 0.03, 0.027), 0.75)
    m_zed = mat_kamen()
    m_zab = mat('zabradli', (0.03, 0.03, 0.032), 0.4, metal=0.8)
    m_trava = mat('trava', (0.012, 0.014, 0.011), 0.95, spec=0.0)

    X0, X1 = -48, 48
    # chodník daleko (Y -1..2.2), obrubník, vozovka, blízký obrubník a chodník
    kvadr('chodnik', X0, X1, -0.86, 2.4, -0.2, 0.0, m_dl)
    kvadr('obrubnik_d', X0, X1, -1.0, -0.86, -0.3, 0.0, m_obr, bevel=0.015)
    kvadr('vozovka', X0, X1, -8.1, -1.0, -0.4, SILNICE_Z, m_asf)
    kvadr('obrubnik_b', X0, X1, -8.24, -8.1, -0.3, 0.0, m_obr, bevel=0.015)
    kvadr('chodnik_b', X0, X1, -14.5, -8.24, -0.2, 0.0, m_dl2)
    # přerušovaná středová čára 3 m / 3 m
    for k in range(-8, 9):
        x = k * 6.0
        kvadr('cara%d' % k, x - 1.5, x + 1.5, -4.61, -4.49, SILNICE_Z - 0.01, SILNICE_Z + 0.003, m_car)
    # za stožáry: nízká zídka se zábradlím, tráva, stromy
    kvadr('zidka', X0, X1, 2.45, 2.7, 0.0, 0.45, m_zed, bevel=0.02)
    kvadr('madlo', X0, X1, 2.53, 2.62, 1.12, 1.16, m_zab)
    kvadr('madlo2', X0, X1, 2.55, 2.6, 0.62, 0.65, m_zab)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(X0, 2.575, 0.85))
    pr = bpy.context.active_object
    pr.name = 'pricky'
    pr.scale = (0.025, 0.025, 0.6)
    bpy.ops.object.transform_apply(scale=True)
    pr.data.materials.append(m_zab)
    ar = pr.modifiers.new('a', 'ARRAY')
    ar.use_relative_offset = False
    ar.use_constant_offset = True
    ar.constant_offset_displace = (0.16, 0, 0)
    ar.count = int((X1 - X0) / 0.16)
    tr = kvadr('travnik', X0, X1, 2.75, 16, -0.05, 0.0, m_trava)
    # tráva do hloubky mizí do tmy (žádná hrana pozadí)
    nt = m_trava.node_tree
    geo = N(nt, 'ShaderNodeNewGeometry')
    sep = N(nt, 'ShaderNodeSeparateXYZ')
    L(nt, geo.outputs['Position'], sep.inputs[0])
    mr = N(nt, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')
    mr.inputs['From Min'].default_value = 5.0
    mr.inputs['From Max'].default_value = 14.0
    mr.inputs['To Min'].default_value = 0.014
    mr.inputs['To Max'].default_value = 0.0
    L(nt, sep.outputs['Y'], mr.inputs['Value'])
    L(nt, mr.outputs['Result'], nt.nodes.get('Principled BSDF').inputs['Base Color'])
    # stromy mezi lampami (mezi patou stožáru i a hlavou lampy i+1)
    pozice = []
    for i in range(-1, 6):
        xh = -19.861 + 7.975 * i
        pozice.append(xh + 5.5)
    rnd = random.Random(4)
    for k, x in enumerate(pozice):
        if k in (2,):
            continue
        y = 4.3 + rnd.uniform(-0.4, 0.8)
        strom(11 + k, x + rnd.uniform(-0.5, 0.5), y, 6.8 + rnd.uniform(-0.6, 0.4), m_kura)
    # lampy
    lampy = [lampa(i, m_st, m_hl) for i in range(6)]
    # mlha
    m_ml = mat_mlha()
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -2.0, 5.0))  # dno pod zemí: žádná koplanární stěna s chodníkem
    ml = bpy.context.active_object
    ml.name = 'mlha'
    ml.scale = (92, 28, 12)
    bpy.ops.object.transform_apply(scale=True)
    ml.data.materials.append(m_ml)
    ml.visible_shadow = False

    ctl = dict(sc=sc, world=bg, lampy=lampy, mlha=m_ml, auta=[])
    if auta:
        # sprite aut se posouvá podél ulice: v jejich renderu nesmí být nic, co není posunutelné
        for ob in bpy.data.objects:
            if ob.name.startswith(('stozar', 'pata', 'dvirka', 'hlava', 'cocka', 'strom', 'pricky', 'cara')):
                ob.hide_render = True
        # jen v průchodech aut: povrchy bez velkých skvrn (louže, dlažba), aby byl sprite opravdu posunutelný;
        # průchody lamp (postav(auta=False)) mají materiály beze změny
        rovnomerne_pro_auta(m_asf, (m_dl, m_dl2))
        ctl['auta'] = [auto(0, 1, -2.8, -14.0), auto(1, -1, -6.3, 14.0)]
    return ctl


def rovnomerne_pro_auta(m_asf, dlazby):
    """Průchody aut: konstantní drsnost asfaltu (0.22) a dlažba bez cihel a skvrn; jemný mikroreliéf zůstává."""
    nt = m_asf.node_tree
    b = nt.nodes.get('Principled BSDF')
    for l in list(b.inputs['Roughness'].links):
        nt.links.remove(l)
    b.inputs['Roughness'].default_value = AUTO_DRSNOST
    for l in list(b.inputs['Base Color'].links):
        nt.links.remove(l)
    b.inputs['Base Color'].default_value = (0.03, 0.03, 0.03, 1)
    bump = [n for n in nt.nodes if n.bl_idname == 'ShaderNodeBump'][0]
    for l in list(bump.inputs['Strength'].links):
        nt.links.remove(l)
    bump.inputs['Strength'].default_value = 0.035
    if AUTO_VODA > 0:
        # mokrý asfalt jako dvě vrstvy: drsný asfalt (měkká, splývající skvrna světla) + tenký film vody (ostré svislé odlesky)
        b.inputs['Base Color'].default_value = (0.045, 0.045, 0.045, 1)
        b.inputs['Coat Weight'].default_value = AUTO_VODA
        b.inputs['Coat Roughness'].default_value = 0.07
        b.inputs['Coat IOR'].default_value = 1.33
        nt.links.new(bump.outputs['Normal'], b.inputs['Coat Normal'])
    ob = bpy.data.materials.get('obrubnik')
    if ob:   # hrana obrubníku jinak v průchodech aut svítí jako dlouhá ostrá linka
        ob.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value = 0.75
    for m in dlazby:
        nt = m.node_tree
        b = nt.nodes.get('Principled BSDF')
        for inp in ('Roughness', 'Base Color', 'Normal'):
            for l in list(b.inputs[inp].links):
                nt.links.remove(l)
        b.inputs['Roughness'].default_value = 0.45 if m.name == 'dlazba' else 0.82
        b.inputs['Base Color'].default_value = (0.105, 0.1, 0.095, 1) if m.name == 'dlazba' else (0.005, 0.005, 0.0055, 1)


AUTO_KUZEL = 100.0   # plný úhel světlometu: široký a úplně měkký, oba kužely se hned před autem slijí
AUTO_VODA = 0.0      # vodní film (coat) na vozovce v průchodech aut
AUTO_DRSNOST = 0.25   # konstantní drsnost vozovky v průchodech aut (širší, splývající odlesky obou světlometů)


AUTO_POTKAVACI = True
AUTO_W = 900.0
AUTO_SKLON = 5.0      # stupně pod horizontem, kde má světlomet maximum
AUTO_SIGMA = (3.5, 9.0, 30.0)   # (nahoru, dolů, do stran) ve stupních


def potkavaci(ld, smer):
    ld.use_nodes = True
    nt = ld.node_tree
    em = [n for n in nt.nodes if n.bl_idname == 'ShaderNodeEmission'][0]
    tc = N(nt, 'ShaderNodeTexCoord')
    nv = N(nt, 'ShaderNodeVectorMath', operation='NORMALIZE')
    L(nt, tc.outputs['Normal'], nv.inputs[0])
    sep = N(nt, 'ShaderNodeSeparateXYZ')
    L(nt, nv.outputs['Vector'], sep.inputs[0])

    def M(op, a, b=None, c=None):
        n = N(nt, 'ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b, c)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L(nt, v, n.inputs[i])
        return n.outputs[0]
    r = math.radians
    up = M('MULTIPLY', sep.outputs['X'], float(smer))          # lokální X světla = svět nahoru (smer +1) / dolů (smer -1)
    pod = M('MULTIPLY', M('ARCSINE', up), -1.0)                 # úhel pod horizontem (rad)
    dlt = M('SUBTRACT', pod, r(AUTO_SKLON))
    lt = M('LESS_THAN', dlt, 0.0)
    sig = M('ADD', r(AUTO_SIGMA[1]), M('MULTIPLY', lt, r(AUTO_SIGMA[0]) - r(AUTO_SIGMA[1])))
    gv = M('EXPONENT', M('MULTIPLY', M('POWER', M('DIVIDE', dlt, sig), 2.0), -1.0))
    vpred = M('MULTIPLY', sep.outputs['Z'], -1.0)
    lat = M('ARCTAN2', sep.outputs['Y'], vpred)
    gl = M('EXPONENT', M('MULTIPLY', M('POWER', M('DIVIDE', lat, r(AUTO_SIGMA[2])), 2.0), -1.0))
    L(nt, M('MULTIPLY', gv, gl), em.inputs['Strength'])


# profil auta (bok): (x od zadku k přídi, z nad vozovkou) v metrech; délka 4.3, výška 1.45
AUTO_D = 4.3
KOLA = ((0.82, 0.31), (3.47, 0.31))   # střed kola (x, z), poloměr 0.31


def _oblouk(cx, cz, r, z_prah, n=9):
    """Podběh kola: z prahu nahoru přes vrchol a zpět na práh (zleva doprava)."""
    a0 = math.asin(max(-1.0, min(1.0, (z_prah - cz) / r)))
    pts = []
    for j in range(n + 1):
        a = math.pi - a0 - (math.pi - 2 * a0) * j / n
        pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts


def profil_auta():
    p = [(0.05, 0.27), (0.0, 0.5), (0.02, 0.86), (0.1, 0.98)]          # záď
    p += [(0.3, 1.2), (0.55, 1.37), (0.9, 1.44), (1.9, 1.45), (2.15, 1.41)]   # zadní okno, střecha
    p += [(2.55, 1.2), (2.98, 0.98)]                                       # skloněné čelní sklo
    p += [(3.35, 0.93), (3.85, 0.87), (4.17, 0.79), (4.28, 0.7), (4.3, 0.52), (4.27, 0.3)]   # kapota, příď
    p += [(4.1, 0.27)]
    p += list(reversed(_oblouk(KOLA[1][0], KOLA[1][1], 0.37, 0.27)))      # přední podběh (zprava doleva)
    p += [(2.95, 0.29), (1.35, 0.29)]                                     # práh
    p += list(reversed(_oblouk(KOLA[0][0], KOLA[0][1], 0.37, 0.27)))      # zadní podběh
    p += [(0.3, 0.27)]
    return p


def profil_okna():
    """Boční okna (jedna plocha se sloupkem B vyznačeným tmavou karoserií zvlášť)."""
    return [(0.27, 1.02), (0.5, 1.3), (0.9, 1.38), (1.9, 1.39), (2.1, 1.36), (2.48, 1.17), (2.85, 1.0)]


def _krivka2d(name, body2d, sirka, m, x0, y, z0, smer, bevel=0.025):
    """Rovinný profil v (x,z) vytlačený napříč (±sirka kolem y). x v profilu od zadku, svět: X = x0 + smer*x."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = 'BOTH'
    cu.extrude = sirka
    cu.bevel_depth = bevel
    cu.bevel_resolution = 2
    sp = cu.splines.new('POLY')
    sp.points.add(len(body2d) - 1)
    for pt, (px, pz) in zip(sp.points, body2d):
        pt.co = (smer * px, pz, 0.0, 1)
    sp.use_cyclic_u = True
    ob = objekt(name, cu, [m])
    ob.location = (x0, y, z0)
    ob.rotation_euler = (math.radians(90), 0, 0)
    return ob


def auto(k, smer, y, xfront):
    """Kompaktní hatchback (4.3 x 1.8 x 1.45 m): profil bočnice vytlačený napříč, kola, okna;
    dva měkké teplé světlomety, které se slijí do jedné protáhlé skvrny, a slabá jantarová koncová světla."""
    m_k = mat('karoserie%d' % k, (0.016, 0.017, 0.019), 0.3, metal=0.0)
    try:
        b = m_k.node_tree.nodes.get('Principled BSDF')
        b.inputs['Coat Weight'].default_value = 0.6
        b.inputs['Coat Roughness'].default_value = 0.08
    except Exception:
        pass
    m_okno = mat('okna%d' % k, (0.0, 0.0, 0.0), 0.06)
    m_kolo = mat('kolo%d' % k, (0.008, 0.008, 0.008), 0.7)
    zad = xfront - smer * AUTO_D          # X zadního nárazníku
    z0 = SILNICE_Z
    karo = _krivka2d('auto%d' % k, profil_auta(), 0.87, m_k, zad, y, z0, smer, bevel=0.035)
    okno = _krivka2d('okna%d' % k, profil_okna(), 0.915, m_okno, zad, y, z0, smer, bevel=0.0)
    # sloupek B (karoserie přes okno)
    sl = _krivka2d('sloupek%d' % k, [(1.6, 1.0), (1.72, 1.0), (1.76, 1.39), (1.64, 1.39)], 0.925, m_k, zad, y, z0, smer, bevel=0.0)
    # čelní sklo jako tenký pás těsně nad profilem
    cs = _krivka2d('celni%d' % k, [(2.17, 1.43), (2.58, 1.22), (2.99, 1.0), (2.95, 0.98), (2.54, 1.19), (2.13, 1.4)],
                   0.78, m_okno, zad, y, z0 + 0.012, smer, bevel=0.0)
    kola = []
    for (kx, kz) in KOLA:
        for s in (-1, 1):
            bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.31, depth=0.22,
                                                location=(zad + smer * kx, y + s * 0.76, z0 + kz),
                                                rotation=(math.radians(90), 0, 0))
            c = bpy.context.active_object
            c.name = 'kolo%d' % k
            c.data.materials.append(m_kolo)
            kola.append(c)
    telo = [karo, okno, sl, cs] + kola
    sv = []
    pred = set(bpy.data.objects.keys())
    hz = SILNICE_Z + 0.65
    for s in (-1, 1):
        # světlomet: široký, úplně měkký kužel mířený ~9.5 stupně dolů -> jedna protáhlá skvrna bez hran
        ld = bpy.data.lights.new('svetlomet%d%d' % (k, s), 'SPOT')
        ld.energy = 300
        ld.color = (1.0, 0.78, 0.52)
        ld.spot_size = math.radians(AUTO_KUZEL)
        ld.spot_blend = 1.0
        ld.shadow_soft_size = 0.15
        try:
            ld.use_soft_falloff = True
        except Exception:
            pass
        lo = bpy.data.objects.new(ld.name, ld)
        lo.location = (xfront + smer * 0.08, y + s * 0.62, hz)
        if AUTO_POTKAVACI:
            # fotometrie potkávacího světla (jako IES profil, ale z uzlů): osa vodorovně dopředu, maximum ~AUTO_SKLON pod
            # horizontem, nad horizontem měkký ostrý útlum, strmě dolů slábne (popředí u nárazníku nepřepálí), do stran široké
            ld.spot_size = math.radians(170)
            ld.spot_blend = 0.0
            ld.energy = AUTO_W
            lo.rotation_euler = (0, math.radians(-90 if smer > 0 else 90), 0)
            potkavaci(ld, smer)
        else:
            lo.rotation_euler = (0, math.radians(-90 if smer > 0 else 90) + math.radians(9.5 if smer > 0 else -9.5), 0)
        lo.visible_camera = False
        bpy.context.scene.collection.objects.link(lo)
        sv.append(lo)
        # viditelné sklo světlometu (horké jádro -> JADRO po tónové křivce)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(xfront - smer * 0.02, y + s * 0.62, hz))
        g = bpy.context.active_object
        g.scale = (0.05, 0.17, 0.065)
        mg = bpy.data.materials.new('sklo%d%d' % (k, s))
        mg.use_nodes = True
        bb = mg.node_tree.nodes.get('Principled BSDF')
        bb.inputs['Base Color'].default_value = (0, 0, 0, 1)
        bb.inputs['Emission Color'].default_value = (1.0, 0.88, 0.70, 1)
        bb.inputs['Emission Strength'].default_value = 45.0
        g.data.materials.append(mg)
        g.visible_shadow = False
        # koncové světlo (teplé jantarové, slabé - žádná červená)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(zad + smer * 0.01, y + s * 0.66, z0 + 0.86))
        z = bpy.context.active_object
        z.scale = (0.04, 0.15, 0.05)
        mz = bpy.data.materials.new('konc%d%d' % (k, s))
        mz.use_nodes = True
        bz = mz.node_tree.nodes.get('Principled BSDF')
        bz.inputs['Base Color'].default_value = (0, 0, 0, 1)
        bz.inputs['Emission Color'].default_value = (1.0, 0.6, 0.28, 1)
        bz.inputs['Emission Strength'].default_value = 0.075   # pod stropem kódování: jádro zůstane jantarové, ne bílé
        z.data.materials.append(mz)
        z.visible_shadow = False
        pd = bpy.data.lights.new('konc%d%d' % (k, s), 'POINT')
        pd.energy = 1.2
        pd.color = (1.0, 0.6, 0.28)
        pd.shadow_soft_size = 0.05
        po = bpy.data.objects.new(pd.name, pd)
        po.location = (zad - smer * 0.1, y + s * 0.66, z0 + 0.86)
        po.visible_camera = False
        bpy.context.scene.collection.objects.link(po)
    skryt = telo + [bpy.data.objects[n] for n in bpy.data.objects.keys() if n not in pred]
    return dict(objekty=telo, karo=[karo, sl] + kola, sklo=[okno, cs], skryt=skryt, svetla=sv,
                xfront=xfront, zad=zad, y=y, hz=hz, smer=smer)


def nastav_pruchod(ctl, jmeno):
    """zaklad | lampa<i> | vse | auto<k> - jen přepíná emitory, geometrie je ve všech průchodech stejná."""
    on = set()
    if jmeno == 'vse':
        on = set(range(6))
    elif jmeno.startswith('lampa'):
        on = {int(jmeno[5:])}
    for i, (lo, c, mc) in enumerate(ctl['lampy']):
        lo.data.energy = P['lampa_W'] if i in on else 0.0
        lo.hide_render = i not in on
        b = mc.node_tree.nodes.get('Principled BSDF')
        b.inputs['Emission Strength'].default_value = P['cocka_sila'] if i in on else 0.0
    ctl['world'].inputs['Strength'].default_value = P['nebe'] if jmeno in ('zaklad', 'vse') else 0.0


if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ctl = postav(auta='--auta' in argv)
    if '--ulozit' in argv:
        d = os.path.join(ROOT, 'out', 'ulice', 'blend')
        os.makedirs(d, exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(d, 'ulice.blend'))
        print('ULOZENO')
