"""Render průchodů ulice v Cycles (OptiX GPU, OIDN denoise na každém průchodu zvlášť).

  "$B" -b -P blender/ulice/render.py -- --res 960 --samples 96 --koncept
  "$B" -b -P blender/ulice/render.py -- --res 1920 --samples 256 [--pruchody zaklad,lampa0,...,auto0,auto1,vse]
  volby: --cil out/ulice/exr (výchozí) ; --bez-markeru ; --param mlha=0.012,lampa_W=2400

Každý průchod = samostatný render jen s jedním emitorem (lampa<i>) nebo jen se světem (zaklad);
geometrie je ve všech stejná, takže lineární součet průchodů = render se vším zapnutým (ověřuje 'vse').
Výstup: jednovrstvé EXR (RGB float, scene linear, bez view transformu) + meta.json + HOTOVO.txt.
"""
import bpy
import json
import math
import os
import shutil
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scena  # noqa: E402

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []


def arg(name, default=None):
    if name in argv:
        i = argv.index(name)
        return argv[i + 1] if i + 1 < len(argv) and not argv[i + 1].startswith('--') else True
    return default


RES = int(arg('--res', 960))
SPP = int(arg('--samples', 96))
KONCEPT = bool(arg('--koncept', False))
CIL = os.path.join(scena.ROOT, arg('--cil', 'out/ulice/exr'))
VSE = ['zaklad'] + ['lampa%d' % i for i in range(6)] + ['auto0', 'auto1']
PRUCHODY = arg('--pruchody', None)
PRUCHODY = PRUCHODY.split(',') if isinstance(PRUCHODY, str) else VSE
if arg('--param'):
    for kv in arg('--param').split(','):
        k, v = kv.split('=')
        scena.P[k] = float(v)

S = RES / 1920.0
TMP = os.path.join(CIL, '_tmp')
os.makedirs(TMP, exist_ok=True)


def nastav_vystup(sc):
    ims = sc.render.image_settings
    try:
        ims.media_type = 'IMAGE'
    except Exception:
        pass
    ims.file_format = 'OPEN_EXR'
    ims.color_mode = 'RGB'
    ims.color_depth = '32'
    ims.exr_codec = 'ZIP'


def render(sc, jmeno, border=None):
    sc.render.resolution_x = RES
    sc.render.resolution_y = int(round(1080 * S))
    if border:
        x0, y0, x1, y1 = border   # v px jeviště 1920x1080, y dolů
        sc.render.use_border = True
        sc.render.use_crop_to_border = True
        sc.render.border_min_x = x0 / 1920
        sc.render.border_max_x = x1 / 1920
        sc.render.border_min_y = 1 - y1 / 1080
        sc.render.border_max_y = 1 - y0 / 1080
    else:
        sc.render.use_border = False
    nastav_vystup(sc)
    p = os.path.join(TMP, jmeno + '.exr')
    sc.render.filepath = p
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    dt = time.time() - t0
    print('RENDER', jmeno, RES, SPP, round(dt, 1), 's', flush=True)
    return dt


def okno_sprite(path, smer):
    """Hladké okno: sprite na okrajích klesne přesně na 0 (aditivní posouvání bez hran)."""
    import numpy as np
    import OpenImageIO as oiio
    buf = oiio.ImageBuf(path)
    a = np.asarray(buf.get_pixels(oiio.FLOAT), np.float32)[..., :3].copy()
    h, w = a.shape[:2]

    def hrana(n, a0, a1):
        t = np.arange(n, dtype=np.float32) + 0.5
        u = np.clip(np.minimum(t / a0, (n - t) / a1), 0, 1)
        return u * u * (3 - 2 * u)
    zad, pred = int(140 * S), int(320 * S)
    wx = hrana(w, zad, pred) if smer > 0 else hrana(w, pred, zad)
    wy = hrana(h, int(40 * S), int(30 * S))
    a *= wy[:, None, None] * wx[None, :, None]
    a[0, :] = 0; a[-1, :] = 0; a[:, 0] = 0; a[:, -1] = 0
    spec = oiio.ImageSpec(w, h, 3, oiio.FLOAT)
    spec.attribute('compression', 'zip')
    o = oiio.ImageOutput.create(path)
    o.open(path, spec)
    o.write_image(a)
    o.close()


CELNI = 0.97  # čelní sklo shora: skrz je vidět interiér, ne chodník -> skoro neprůhledné
SKLO = 0.62   # kolik světla zezadu sklo auta zakryje (zbytek je vidět skrz okna)


def maska_render(sc, ctl, k, border):
    """Maska karoserie: stejný výřez i mřížka jako sprite světla. Vše kromě auta k skryté, svět černý,
    karoserie a kola = emise 1.0, sklo = emise 0.55, průhledné pozadí -> R (premultiplied) = pokrytí s AA hranami."""
    a = ctl['auta'][k]
    keep = set(o.name for o in a['karo'] + a['sklo'])
    for ob in bpy.data.objects:
        if ob.type in ('MESH', 'CURVE') and ob.name not in keep:
            ob.hide_render = True
        if ob.type == 'LIGHT':
            ob.hide_render = True

    def emise(nm, s):
        m = bpy.data.materials.new(nm)
        m.use_nodes = True
        nt = m.node_tree
        for n in list(nt.nodes):
            nt.nodes.remove(n)
        o = nt.nodes.new('ShaderNodeOutputMaterial')
        e = nt.nodes.new('ShaderNodeEmission')
        e.inputs['Color'].default_value = (1, 1, 1, 1)
        e.inputs['Strength'].default_value = s
        nt.links.new(e.outputs[0], o.inputs['Surface'])
        return m
    m1, m055 = emise('maska_telo', 1.0), emise('maska_sklo', SKLO)
    m_celni = emise('maska_celni', CELNI)
    for ob, m in [(o, m1) for o in a['karo']] + [(o, m_celni if o.name.startswith('celni') else m055) for o in a['sklo']]:
        ob.data.materials.clear()
        ob.data.materials.append(m)
    ctl['world'].inputs['Strength'].default_value = 0.0
    sc.render.film_transparent = True
    cy = sc.cycles
    cy.samples, cy.use_denoising, cy.use_adaptive_sampling = 32, False, False
    try:
        sc.view_layers[0].use_pass_combined = True
    except Exception:
        pass
    return render(sc, 'maska%d' % k, border=border)


def maska_hotovo(path_exr, path_png, a, x0, y0, smer):
    """Pokrytí z R + měkký kontaktní stín pod autem (max 0.45), stejné hladké okno jako sprite, okraje přesně 0.
    PNG 8 bit šedý, hodnota/255 = LINEÁRNÍ pokrytí (bez gamy, bez max)."""
    import numpy as np
    import OpenImageIO as oiio
    buf = oiio.ImageBuf(path_exr)
    c = np.asarray(buf.get_pixels(oiio.FLOAT), np.float32)[..., 0].copy()
    c = np.clip(np.nan_to_num(c), 0, 1)
    h, w = c.shape
    # kontaktní stín: půdorys auta na vozovce (o kousek menší), rozmazaný, jen přímo pod karoserií
    st = np.zeros((h, w), np.float32)
    X0, X1 = sorted((a['zad'] + smer * 0.2, a['xfront'] - smer * 0.2))
    ys = np.arange(h, dtype=np.float32) + 0.5 + y0
    xs = np.arange(w, dtype=np.float32) + 0.5 + x0
    zx0, _ = scena.stage(X0, 0, 0)
    zx1, _ = scena.stage(X1, 0, 0)
    _, zy_near = scena.stage(0, a['y'] - 0.82, scena.SILNICE_Z)
    _, zy_far = scena.stage(0, a['y'] + 0.82, scena.SILNICE_Z)
    st[np.ix_((ys >= zy_far) & (ys <= zy_near), (xs >= zx0) & (xs <= zx1))] = 1.0

    def blur1(v, s, ax):
        r = int(3 * s)
        kk = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2).astype(np.float32)
        kk /= kk.sum()
        return np.apply_along_axis(lambda q: np.convolve(q, kk, mode='same'), ax, v)
    st = blur1(blur1(st, 7.0, 1), 3.5, 0) * 0.45
    m = 1.0 - (1.0 - c) * (1.0 - st)

    def hrana(n, a0, a1):
        t = np.arange(n, dtype=np.float32) + 0.5
        u = np.clip(np.minimum(t / a0, (n - t) / a1), 0, 1)
        return u * u * (3 - 2 * u)
    zad, pred = int(140 * S), int(320 * S)
    wx = hrana(w, zad, pred) if smer > 0 else hrana(w, pred, zad)
    wy = hrana(h, int(40 * S), int(30 * S))
    m *= wy[:, None] * wx[None, :]
    m[0, :] = 0; m[-1, :] = 0; m[:, 0] = 0; m[:, -1] = 0
    q = np.clip(np.round(m * 255.0), 0, 255).astype(np.uint8)
    g = np.ascontiguousarray(np.repeat(q[..., None], 3, axis=2))
    ob = oiio.ImageBuf(oiio.ImageSpec(w, h, 3, oiio.UINT8))
    ob.set_pixels(oiio.ROI(0, w, 0, h, 0, 1, 0, 3), g)
    if not ob.write(path_png):
        raise RuntimeError('maska PNG: ' + ob.geterror())
    print('MASKA', os.path.basename(path_png), w, h, 'max', int(q.max()), 'stredni', round(float(m.mean()), 4), flush=True)


def main():
    t_all = 0.0
    meta_p = os.path.join(CIL, 'meta.json')
    meta = json.load(open(meta_p, encoding='utf8')) if os.path.exists(meta_p) else {}
    lampove = [p for p in PRUCHODY if not p.startswith('auto')]
    if lampove:
        ctl = scena.postav(auta=False)
        sc = ctl['sc']
        sc.cycles.samples = SPP
        for p in lampove:
            scena.nastav_pruchod(ctl, p)
            t_all += render(sc, p)
    auta_meta = []
    for p in [p for p in PRUCHODY if p.startswith('auto')]:
        k = int(p[4:])
        ctl = scena.postav(auta=True)
        sc = ctl['sc']
        sc.cycles.samples = max(64, SPP // 2)
        scena.nastav_pruchod(ctl, 'auta')   # lampy i svět vypnuté
        a = ctl['auta'][k]
        jine = ctl['auta'][1 - k]
        for ob in jine['skryt']:
            ob.hide_render = True
        smer = a['smer']
        sx, sy = scena.stage(a['xfront'], a['y'], a['hz'])
        if smer > 0:
            x0, x1 = sx - 300, sx + 980
        else:
            x0, x1 = sx - 980, sx + 300
        y0, y1 = sy - 140, sy + 130
        x0, x1, y0, y1 = [int(round(v)) for v in (x0, x1, y0, y1)]
        y1 = min(1080, y1)
        t_all += render(sc, p, border=(x0, y0, x1, y1))
        okno_sprite(os.path.join(TMP, p + '.exr'), smer)
        am = dict(soubor=p + '.exr', smer=smer, ox=round((sx - x0) * S, 2), oy=round((sy - y0) * S, 2),
                  y=round(sy, 2), x_ref=round(sx, 2), okno=[x0, y0, x1, y1], meritko=S)
        if '--bez-masky' not in argv:
            t_all += maska_render(sc, ctl, k, (x0, y0, x1, y1))
            maska_hotovo(os.path.join(TMP, 'maska%d.exr' % k), os.path.join(TMP, 'maska%d.png' % k), a, x0, y0, smer)
            am['maska'] = 'maska%d.png' % k
            am['maska_exr'] = 'maska%d.exr' % k
        auta_meta.append(am)
    # meta + přesun
    for f in os.listdir(TMP):
        shutil.move(os.path.join(TMP, f), os.path.join(CIL, f))
    if not lampove and auta_meta:
        # jen auta: průchody lamp a jejich údaje (samples, parametry, expozice, kontrola) zůstávají beze změny
        stara = {a.get('smer'): a for a in meta.get('auta', [])}
        meta['auta'] = [m for m in auta_meta]
        if len(auta_meta) < 2:
            for s, a in stara.items():
                if s not in [m['smer'] for m in auta_meta]:
                    meta['auta'].append(a)
            meta['auta'].sort(key=lambda m: -m['smer'])
        meta['auta_parametry'] = {'svetlomet_W': scena.AUTO_W, 'fotometrie': 'potkavaci (uzly)' if scena.AUTO_POTKAVACI else 'spot',
                                  'maximum_pod_horizontem_deg': scena.AUTO_SKLON, 'sigma_nahoru_dolu_stranou_deg': list(scena.AUTO_SIGMA),
                                  'barva': [1.0, 0.78, 0.52], 'samples': max(64, SPP // 2),
                                  'maska_samples': 32, 'silnice_drsnost': scena.AUTO_DRSNOST, 'sklo': SKLO, 'celni': CELNI}
        tmpm = meta_p + '.tmp'
        json.dump(meta, open(tmpm, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        os.replace(tmpm, meta_p)
        print('META auta', json.dumps(meta['auta'], ensure_ascii=False))
        print('CELKEM', round(t_all, 1), 's')
        return
    meta.update({
        'w': RES, 'h': int(round(1080 * S)), 'koncept': KONCEPT, 'samples': SPP,
        'cas_s': round(t_all + (meta.get('cas_s', 0) if set(PRUCHODY) != set(VSE) else 0), 1),
        'zarizeni': 'OPTIX RTX 4050', 'blender': bpy.app.version_string, 'engine': 'CYCLES',
        'theta_deg': scena.THETA, 'px_na_m': scena.PX_NA_M, 'silnice': [909.5, 1005],
        'denoise': 'OpenImageDenoise (GPU) na Combined, každý průchod je samostatný render',
        'parametry': scena.P,
    })
    if auta_meta:
        meta['auta'] = auta_meta
    meta.setdefault('auta', [])
    meta.setdefault('expozice', 1.0)
    tmpm = meta_p + '.tmp'
    json.dump(meta, open(tmpm, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    os.replace(tmpm, meta_p)
    print('META', json.dumps(meta, ensure_ascii=False)[:600])
    print('CELKEM', round(t_all, 1), 's')


main()
