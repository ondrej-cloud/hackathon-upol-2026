"""Náhledy a kontroly průchodů ulice (numpy + OpenImageIO v Pythonu Blenderu).

  "$B" -b -P blender/ulice/nahled.py                  -> out/test/ulice/A-100/50/0/lampa2/auta.png, aditivita, expozice
  "$B" -b -P blender/ulice/nahled.py -- --kalibrace   -> vykreslí body v čočkách a patách, změří těžiště, A-kalibrace.png
  "$B" -b -P blender/ulice/nahled.py -- --marker koncept|final   -> navíc zapíše expozici do meta.json, HOTOVO.txt a spustí pec
  volba --cil out/ulice/exr ; --expozice X (pevná expozice místo automatické)
"""
import json
import os
import subprocess
import sys
import time

import numpy as np
import OpenImageIO as oiio

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scena  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    if name in argv:
        i = argv.index(name)
        return argv[i + 1] if i + 1 < len(argv) and not argv[i + 1].startswith('--') else True
    return default


ROOT = scena.ROOT
CIL = os.path.join(ROOT, arg('--cil', 'out/ulice/exr'))
TEST = os.path.join(ROOT, 'out', 'test', 'ulice')
os.makedirs(TEST, exist_ok=True)
S_BG = np.array([3, 5, 9], np.float32) / 255.0


def cti(p):
    buf = oiio.ImageBuf(p)
    a = buf.get_pixels(oiio.FLOAT)
    return np.asarray(a, np.float32)[..., :3]


def ton(lin, exp):
    x = np.maximum(lin * exp, 0)
    f = np.clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1)
    out = f ** (1 / 2.2)
    return S_BG + (1 - S_BG) * out


def zapis_png(p, rgb01):
    a = np.clip(rgb01 * 255 + 0.5, 0, 255).astype(np.uint8)
    h, w = a.shape[:2]
    spec = oiio.ImageSpec(w, h, 3, oiio.UINT8)
    o = oiio.ImageOutput.create(p)
    o.open(p, spec)
    o.write_image(a)
    o.close()
    print('PNG', p)


def kalibrace():
    import bpy
    import math
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ctl = scena.postav(auta=False)
    sc = ctl['sc']
    # jen body: vše ostatní skrýt
    for ob in list(bpy.data.objects):
        if ob.type != 'CAMERA':
            ob.hide_render = True
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0
    m = bpy.data.materials.new('bod')
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Emission Color'].default_value = (1, 1, 1, 1)
    b.inputs['Emission Strength'].default_value = 10
    body = []
    for i, x in enumerate(scena.LAMPY_X):
        body.append(('cocka%d' % i, (x, 0, scena.CEL_Z)))
        body.append(('pata%d' % i, (x + scena.PATA_DX, 0, 0)))
    for n, p in body:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=p)
        bpy.context.active_object.data.materials.append(m)
    sc.cycles.samples = 16
    sc.cycles.use_denoising = False
    sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
    ims = sc.render.image_settings
    ims.file_format = 'OPEN_EXR'
    ims.color_mode = 'RGB'
    p = os.path.join(TEST, 'A-kalibrace.exr')
    sc.render.filepath = p
    bpy.ops.render.render(write_still=True)
    a = cti(p)[..., 0]
    zapis_png(os.path.join(TEST, 'A-kalibrace.png'), np.repeat(np.clip(a, 0, 1)[..., None], 3, 2))
    vysl = []
    chyba = 0
    for n, (X, Y, Z) in body:
        ex, ey = scena.stage(X, Y, Z)
        x0, y0 = int(ex) - 12, int(ey) - 12
        w = a[y0:y0 + 25, x0:x0 + 25]
        yy, xx = np.mgrid[y0:y0 + 25, x0:x0 + 25]
        s = w.sum()
        cx, cy = (xx * w).sum() / s + 0.5, (yy * w).sum() / s + 0.5
        chyba = max(chyba, abs(cx - ex), abs(cy - ey))
        vysl.append((n, round(ex, 1), round(ey, 1), round(cx, 2), round(cy, 2)))
        print('KALIBRACE', n, 'cil', round(ex, 1), round(ey, 1), 'zmereno', round(cx, 2), round(cy, 2))
    print('KALIBRACE max chyba px', round(chyba, 3))
    return vysl


def stred_cocky(lam, i):
    """Těžiště nejjasnější části (svítící difuzor) průchodu lampy i kolem očekávaného bodu."""
    s = lam.shape[1] / 1920.0
    ex, ey = (178 + 314 * i) * s, 600 * s
    r = int(30 * s) + 2
    y0, x0 = int(ey) - r, int(ex) - r
    w = lam[y0:y0 + 2 * r, x0:x0 + 2 * r].sum(2)
    thr = w.max() * 0.25
    w = np.where(w > thr, w, 0)
    yy, xx = np.mgrid[y0:y0 + 2 * r, x0:x0 + 2 * r]
    return ((xx * w).sum() / w.sum() + 0.5) / s, ((yy * w).sum() / w.sum() + 0.5) / s


def nahledy():
    meta_p = os.path.join(CIL, 'meta.json')
    meta = json.load(open(meta_p, encoding='utf8'))
    zak = cti(os.path.join(CIL, 'zaklad.exr'))
    lam = [cti(os.path.join(CIL, 'lampa%d.exr' % i)) for i in range(6)]
    H, W = zak.shape[:2]
    s = W / 1920.0
    soucet = zak + sum(lam)
    lum = soucet @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    # expozice: světlá kaluž na chodníku (pás y 880..905 jeviště, mezi lampami 1..4) -> špička ~1.2
    pas = lum[int(880 * s):int(906 * s), int(300 * s):int(1650 * s)]
    spicka = float(np.percentile(pas, 99.5))
    exp = float(arg('--expozice', 0)) or 1.2 / max(spicka, 1e-6)
    # kužel: střed mezi hlavou a zemí pod lampou 2 (x=806-ish, y=~760)
    kuzel = float(np.median(lum[int(740 * s):int(780 * s), int(780 * s):int(840 * s)])) * exp
    nebe = float(np.percentile(lum[:int(500 * s)], 99)) * exp
    dole = float(np.percentile(lum[int(1040 * s):int(1060 * s)], 99)) * exp
    print('EXPOZICE', round(exp, 4), 'kuzel', round(kuzel, 4), 'nebe99', round(nebe, 5), 'dole99', round(dole, 4))
    hodn = lambda x: round(float(ton(np.array([x], np.float32), 1.0)[0] * 255), 1)
    print('PO KRIVCE: kuzel', hodn(kuzel), '/255; nebe', hodn(nebe), '; spodni pas', hodn(dole))
    for i in range(6):
        cx, cy = stred_cocky(lam[i], i)
        print('COCKA', i, 'cil', 178 + 314 * i, 600, 'zmereno', round(cx, 2), round(cy, 2))
    zapis_png(os.path.join(TEST, 'A-100.png'), ton(soucet, exp))
    zapis_png(os.path.join(TEST, 'A-50.png'), ton(zak + 0.5 * sum(lam), exp))
    zapis_png(os.path.join(TEST, 'A-0.png'), ton(zak, exp))
    zapis_png(os.path.join(TEST, 'A-lampa2.png'), ton(lam[2], exp))
    vse_p = os.path.join(CIL, '_tmp_vse.exr') if os.path.exists(os.path.join(CIL, '_tmp_vse.exr')) else os.path.join(CIL, 'vse.exr')
    if os.path.exists(vse_p):
        v = cti(vse_p)
        if v.shape == soucet.shape:
            d = np.abs(v - soucet).sum() / max(v.sum(), 1e-9)
            print('ADITIVITA rel. rozdil souctu', round(float(d) * 100, 3), '%  (celk. energie', round(float(soucet.sum() / v.sum()), 4), ')')
            k = 8
            hh, ww = (H // k) * k, (W // k) * k
            bv = v[:hh, :ww].reshape(hh // k, k, ww // k, k, 3).mean((1, 3))
            bs = soucet[:hh, :ww].reshape(hh // k, k, ww // k, k, 3).mean((1, 3))
            d8 = np.abs(bv - bs).sum() / max(bv.sum(), 1e-9)
            print('ADITIVITA bloky 8x8 (bez šumu denoiseru)', round(float(d8) * 100, 3), '%')
            meta['aditivita'] = dict(pixely_pct=round(float(d) * 100, 3), bloky8_pct=round(float(d8) * 100, 3), energie=round(float(soucet.sum() / v.sum()), 4))
    # auta
    obr = soucet.copy()
    for a in meta.get('auta', []):
        p = os.path.join(CIL, a['soubor'])
        if not os.path.exists(p):
            continue
        sp = cti(p)
        h, w = sp.shape[:2]
        x0 = int(round((700 if a['smer'] > 0 else 1300) * s - a['ox']))
        y0 = int(round(a['y'] * s - a['oy']))
        xa, ya = max(0, x0), max(0, y0)
        xb, yb = min(W, x0 + w), min(H, y0 + h)
        obr[ya:yb, xa:xb] += sp[ya - y0:yb - y0, xa - x0:xb - x0]
    zapis_png(os.path.join(TEST, 'A-auta.png'), ton(obr, exp))
    meta['expozice'] = round(exp, 5)
    meta['kontrola'] = dict(kuzel_lin=round(kuzel, 4), kuzel_255=hodn(kuzel), nebe_255=hodn(nebe), spodni_pas_255=hodn(dole))
    meta['cocky_px'] = [list(map(lambda v: round(v, 2), stred_cocky(lam[i], i))) for i in range(6)]
    tmp = meta_p + '.tmp'
    json.dump(meta, open(tmp, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    os.replace(tmp, meta_p)
    return meta


if '--kalibrace' in argv:
    kalibrace()
else:
    nahledy()
    m = arg('--marker')
    if m:
        p = os.path.join(CIL, 'HOTOVO.txt')
        open(p + '.tmp', 'w').write(time.strftime('%H:%M:%S') + ' ' + str(m) + '\n')
        os.replace(p + '.tmp', p)
        print('MARKER', m)
        pec = os.path.join(ROOT, 'tools', 'ulice-pec.mjs')
        if os.path.exists(pec):
            try:
                r = subprocess.run(['node', pec], cwd=ROOT, capture_output=True, text=True, timeout=600)
                print('PEC', r.returncode, r.stdout[-800:], r.stderr[-800:])
            except Exception as e:
                print('PEC-CHYBA', e)
