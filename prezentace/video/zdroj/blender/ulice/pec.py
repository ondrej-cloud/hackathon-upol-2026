# -*- coding: utf-8 -*-
"""
PEC.PY  -  pecení průchodů z Blenderu Cycles do dat pro prohlížeč (ulice, snímky 3 a 4)

Vstup : out/ulice/exr/{zaklad,lampa0..lampa5,auto0,auto1}.exr + meta.json  (scene-linear float EXR, 1.0 = referenční bílá po vynásobení expozicí)
Výstup: out/ulice/pec/*.png (8 bit, gama 2.4 kodování s náhodným zaokrouhlením), pec.json, ref-100.bin, ref-50.bin

Spouštění (ze složky zdroj):
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b -P blender/ulice/pec.py -- [--exr out/ulice/exr] [--out out/ulice/pec] [--glare 1] [--zkouska]
Obvykle se ale použije jen   node tools/ulice-pec.mjs   (spustí pec.py i tools/ulice-data.mjs, zamek, --watch).

Kroky pro každvý průchod:
 1. L = exr * meta.expozice              (1.0 = referenční bílá)
 2. NaN/záporné pryc, měkký strop 60 (kvůli svitýlkům - hodnoty nad 40 se plynule stlačí k 60)
 3. lineární "lens glare": L' = (1-w)L + w1*G(3px) + w2*G(14px) + w3*G(48px), stejné jádro pro všechny průchody,
    takže glare(součet) = součet(glare); jediná násobení ve Fourierově prostoru, okraje zdvojené (edge padding)
 4. max = min(percentil 99.95 jasu * 1.15, strop); lampy/auta aspoň 1.0; t = (L'/max)^(1/2.4); 8 bit s náhodným zaokrouhlením
    (rovnoměrný šum před floor, pevný seed, aby mlha neměla pásy)
 5. PNG + pec.json + referenční tonemapované snímky (uint16 = 8bit*257, h*w*3) pro kontrolu celého řetězce v Node

Sprity aut: meta.auta[i] = {soubor, smer, ox, oy, y}: ox,oy = bod uvnitř spritu (px), který se klade na (x, y) scény; y = zem scény
(px scény 1920x1080) pro daný jízdní pruh; smer = +1 doprava, -1 doleva. Při konceptu (menší render) se sprite i ox, oy
škálují stejným faktorem jako scéna.
"""
import sys, os, json, time, argparse
import numpy as np

W, H = 1920, 1080
LAMP_X = [178 + 314 * i for i in range(6)]
LAMP_Y = 600
GAMA = 2.4
SOFT_MAX = 60.0
SOUBORY = ['zaklad'] + ['lampa%d' % i for i in range(6)]
STRANKA = np.array([3, 5, 9], np.float32) / 255.0


def argv_po_pomlcce():
    a = sys.argv
    return a[a.index('--') + 1:] if '--' in a else a[1:]


# ------------------------------------------------------------------ vstup
def nacti_exr(cesta):
    """Prvni podobraz s kanaly R,G,B (vicedilny soubor se toleruje). Vraci float32 (h,w,3)."""
    import OpenImageIO as oiio
    inp = oiio.ImageInput.open(cesta)
    if not inp:
        raise RuntimeError('Nelze otevrit ' + cesta + ': ' + oiio.geterror())
    sub = 0
    nalez = None
    while inp.seek_subimage(sub, 0):
        sp = inp.spec()
        nm = list(sp.channelnames)
        idx = None
        if all(c in nm for c in ('R', 'G', 'B')):
            idx = [nm.index('R'), nm.index('G'), nm.index('B')]
        else:
            r = [i for i, c in enumerate(nm) if c.split('.')[-1] == 'R']
            g = [i for i, c in enumerate(nm) if c.split('.')[-1] == 'G']
            b = [i for i, c in enumerate(nm) if c.split('.')[-1] == 'B']
            if r and g and b:
                idx = [r[0], g[0], b[0]]
        if idx is not None:
            nalez = (sub, idx)
            break
        sub += 1
    inp.close()
    if nalez is None:
        raise RuntimeError('V souboru ' + cesta + ' neni zadny RGB podobraz')
    buf = oiio.ImageBuf(cesta, nalez[0], 0)
    a = buf.get_pixels(oiio.FLOAT)
    if a is None:
        raise RuntimeError('Nelze cist pixely ' + cesta)
    a = np.asarray(a, np.float32)
    return np.ascontiguousarray(a[..., nalez[1]])


def zvetsit(a, ww, hh):
    """Bilinearni zmena velikosti (stredy pixelu), numpy."""
    h0, w0 = a.shape[:2]
    if (h0, w0) == (hh, ww):
        return a
    ys = (np.arange(hh) + 0.5) * h0 / hh - 0.5
    xs = (np.arange(ww) + 0.5) * w0 / ww - 0.5
    y0 = np.clip(np.floor(ys).astype(int), 0, h0 - 1); y1 = np.clip(y0 + 1, 0, h0 - 1)
    x0 = np.clip(np.floor(xs).astype(int), 0, w0 - 1); x1 = np.clip(x0 + 1, 0, w0 - 1)
    fy = np.clip(ys - np.floor(ys), 0, 1).astype(np.float32)[:, None, None]
    fx = np.clip(xs - np.floor(xs), 0, 1).astype(np.float32)[None, :, None]
    r0 = a[y0][:, x0] * (1 - fx) + a[y0][:, x1] * fx
    r1 = a[y1][:, x0] * (1 - fx) + a[y1][:, x1] * fx
    return (r0 * (1 - fy) + r1 * fy).astype(np.float32)


# ------------------------------------------------------------------ zpracovani
def ocistit(a):
    a = np.nan_to_num(a, nan=0.0, posinf=SOFT_MAX, neginf=0.0)
    a = np.maximum(a, 0.0)
    m = a > 40.0
    if m.any():
        a[m] = 40.0 + 20.0 * np.tanh((a[m] - 40.0) / 20.0)
    return a.astype(np.float32)


def glare(a, w1, w2, w3, mode='edge'):
    if w1 + w2 + w3 <= 0:
        return a
    h, w = a.shape[:2]
    pad = 192
    p = np.pad(a, ((pad, pad), (pad, pad), (0, 0)), mode=mode)
    ph, pw = p.shape[:2]
    fy = np.fft.fftfreq(ph).astype(np.float32)[:, None]
    fx = np.fft.rfftfreq(pw).astype(np.float32)[None, :]
    f2 = fx * fx + fy * fy
    wsum = w1 + w2 + w3
    H_ = (1.0 - wsum) + w1 * np.exp(-2 * np.pi ** 2 * 3.0 ** 2 * f2) + w2 * np.exp(-2 * np.pi ** 2 * 14.0 ** 2 * f2) \
        + w3 * np.exp(-2 * np.pi ** 2 * 48.0 ** 2 * f2)
    out = np.empty_like(a)
    for c in range(3):
        sp = np.fft.rfft2(p[..., c])
        out[..., c] = np.fft.irfft2(sp * H_, s=(ph, pw))[pad:pad + h, pad:pad + w]
    return np.maximum(out, 0.0).astype(np.float32)


def jas(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def zvolit_max(a, dolni, strop):
    p = float(np.percentile(jas(a), 99.95)) * 1.15
    return float(min(max(p, dolni), strop))


def kodovat(a, mx, rng):
    t = np.clip(a / mx, 0.0, 1.0) ** (1.0 / GAMA)
    q = np.floor(t * 255.0 + rng.random(t.shape, dtype=np.float32))
    return np.clip(q, 0, 255).astype(np.uint8)


def dekodovat(q, mx):
    return mx * (q.astype(np.float32) / 255.0) ** GAMA


def filmic(x):
    f = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)
    return np.clip(f, 0.0, 1.0)


def finalni(lin):
    out = filmic(lin) ** (1.0 / 2.2)
    return STRANKA + (1.0 - STRANKA) * out          # 0..1


def ulozit_png(cesta, q):
    import OpenImageIO as oiio
    h, w = q.shape[:2]
    b = oiio.ImageBuf(oiio.ImageSpec(w, h, 3, oiio.UINT8))
    b.set_pixels(oiio.ROI(0, w, 0, h, 0, 1, 0, 3), np.ascontiguousarray(q))
    if not b.write(cesta):
        raise RuntimeError('Zapis PNG selhal: ' + cesta + ' ' + b.geterror())


def ulozit_u16(cesta, f):
    (np.clip(f, 0, 1) * 65535.0 + 0.5).astype('<u2').tofile(cesta)


# ------------------------------------------------------------------ zkousebni (proceduralni) pruchody
def gauss(x, s):
    return np.exp(-0.5 * (x / s) ** 2)


def zkouska_pruchody():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) + 0.5
    teplo = np.array([1.0, 0.76, 0.48], np.float32)
    ch = np.array([0.55, 0.72, 1.0], np.float32)
    zakl = np.zeros((H, W, 3), np.float32)
    zakl += ch * 0.0004                                      # tma nahore
    pas = ((yy >= 896) & (yy < 1080)).astype(np.float32)
    zakl += ch * (0.0022 * pas)[..., None]                   # pas zeme
    silnice = ((yy >= 909.5) & (yy < 1005)).astype(np.float32)
    shine = 0.0035 * silnice * (0.5 + 0.5 * np.sin(xx / 61.0) ** 2) * gauss(yy - 960, 40)
    zakl += (ch * shine[..., None])
    # tenke tmave sloupy se studenym lemem
    for i in range(6):
        px = LAMP_X[i] + 119.2
        zakl += (ch * (0.0012 * gauss(xx - px, 1.6) * ((yy > 604) & (yy < 896)))[..., None]).astype(np.float32)
    zakl = np.asarray(zakl, np.float32)
    lampy = []
    for i in range(6):
        x0 = LAMP_X[i]
        d = np.clip((yy - LAMP_Y) / 296.0, 0, 1)
        sirka = 10 + 150 * d
        kuzel = (0.07 / (1 + 2.5 * d)) * gauss(xx - x0, sirka) * ((yy >= LAMP_Y) & (yy <= 896))
        bazen = 1.1 * gauss(xx - x0, 95) * gauss(yy - 903, 7) * ((yy >= 896) & (yy < 910))
        chodnik = 0.28 * gauss(xx - x0, 150) * ((yy >= 896) & (yy < 910)) * gauss(yy - 896, 10)
        streak = 0.35 * gauss(xx - x0, np.maximum(18 + 0.05 * (yy - 910), 6.0)) * np.exp(-(yy - 910) / 70.0) * ((yy >= 910) & (yy <= 1005)) \
            * (0.65 + 0.35 * np.sin(yy / 5.0) ** 2)
        zem = bazen + chodnik + streak
        l = (kuzel + zem)[..., None] * teplo
        r2 = (xx - x0) ** 2 + (yy - LAMP_Y) ** 2
        lens = (1.0 / (1.0 + np.exp(np.minimum((np.sqrt(r2) - 7.0) / 0.9, 40.0))))
        l = l + (lens * 80.0)[..., None] * np.array([1.0, 0.95, 0.84], np.float32)
        lampy.append(l.astype(np.float32))
    auta = []
    for k, smer in enumerate((1, -1)):
        sw, sh = 200, 80
        y2, x2 = np.mgrid[0:sh, 0:sw].astype(np.float32)
        s = np.zeros((sh, sw, 3), np.float32)
        hx = 160.0 if smer > 0 else 40.0
        for dy in (32.0, 44.0):
            s += (gauss(x2 - hx, 3.0) * gauss(y2 - dy, 2.5) * 55.0)[..., None] * np.array([1.0, 0.97, 0.9], np.float32)
        s += (gauss(x2 - (hx + 10 * smer), 11.0) * gauss(y2 - 52, 7) * 0.45)[..., None] * np.array([1.0, 0.9, 0.7], np.float32)
        tx = 40.0 if smer > 0 else 160.0
        s += (gauss(x2 - tx, 3.0) * gauss(y2 - 40.0, 3) * 8.0)[..., None] * np.array([1.0, 0.1, 0.05], np.float32)
        s += (gauss(x2 - hx, 7) * gauss(y2 - 62, 5) * 0.3)[..., None] * np.array([1.0, 0.9, 0.7], np.float32)
        auta.append({'a': s, 'smer': smer, 'ox': sw / 2.0, 'oy': 62.0, 'y': 935.0 if k == 0 else 982.0})
    meta = {'w': W, 'h': H, 'expozice': 1.0, 'koncept': False, 'samples': 0, 'cas_s': 0, 'zarizeni': 'zkouska (numpy)',
            'blender': '', 'engine': 'numpy', 'silnice': [909.5, 1005]}
    return meta, zakl, lampy, auta


def zapis_zkusebni_exr(d, pol):
    """Test ctecky: zkusebni pruchody jako skutecne EXR (v 1/pol rozliseni, lampa3 jako dvoudilny soubor) + meta.json + HOTOVO.txt."""
    import OpenImageIO as oiio
    os.makedirs(d, exist_ok=True)
    meta, zakl, lampy, auta = zkouska_pruchody()
    def dolu(x):
        return x if pol <= 1 else x[::pol, ::pol].copy()
    def zapis(cesta, arr, dvoudilny=False):
        h, w = arr.shape[:2]
        sp = oiio.ImageSpec(w, h, 3, oiio.FLOAT)
        sp.channelnames = ('R', 'G', 'B')
        if not dvoudilny:
            b = oiio.ImageBuf(sp)
            b.set_pixels(oiio.ROI(0, w, 0, h, 0, 1, 0, 3), np.ascontiguousarray(arr, np.float32))
            b.write(cesta)
            return
        z = oiio.ImageSpec(w, h, 1, oiio.FLOAT)
        z.channelnames = ('Z',)
        out = oiio.ImageOutput.create(cesta)
        out.open(cesta, [z, sp])
        out.write_image(np.zeros((h, w, 1), np.float32))
        out.open(cesta, sp, 'AppendSubimage')
        out.write_image(np.ascontiguousarray(arr, np.float32))
        out.close()
    zapis(os.path.join(d, 'zaklad.exr'), dolu(zakl))
    for i in range(6):
        zapis(os.path.join(d, 'lampa%d.exr' % i), dolu(lampy[i]), dvoudilny=(i == 3))
    am = []
    for k, x in enumerate(auta):
        zapis(os.path.join(d, 'auto%d.exr' % k), x['a'])
        am.append({'soubor': 'auto%d.exr' % k, 'smer': x['smer'], 'ox': x['ox'], 'oy': x['oy'], 'y': x['y']})
    meta = {'w': W // max(pol, 1), 'h': H // max(pol, 1), 'expozice': 1.0, 'koncept': pol > 1, 'samples': 16, 'cas_s': 1,
            'zarizeni': 'test ctecky', 'blender': 'x', 'engine': 'TEST', 'silnice': [909.5, 1005], 'auta': am}
    with open(os.path.join(d, 'meta.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f)
    with open(os.path.join(d, 'HOTOVO.txt'), 'w') as f:
        f.write('ok')
    print('PEC zkusebni EXR zapsany do', d)


# ------------------------------------------------------------------ hlavni
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--exr', default=os.path.join('out', 'ulice', 'exr'))
    ap.add_argument('--out', default=None)
    ap.add_argument('--glare', type=float, default=1.0, help='nasobek vah glare, 0 = vypnuto')
    ap.add_argument('--w1', type=float, default=0.05)
    ap.add_argument('--w2', type=float, default=0.03)
    ap.add_argument('--w3', type=float, default=0.012)
    ap.add_argument('--strop', type=float, default=24.0)
    ap.add_argument('--seed', type=int, default=20261121)
    ap.add_argument('--zkouska', action='store_true')
    ap.add_argument('--zkouska-exr', default=None, help='jen zapise zkusebni pruchody jako EXR (test ctecky) do adresare a skonci')
    ap.add_argument('--pol', type=int, default=2, help='u --zkouska-exr: delitel rozliseni (koncept)')
    a = ap.parse_args(argv_po_pomlcce())
    root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
    exr = a.exr if os.path.isabs(a.exr) else os.path.join(root, a.exr)
    out = a.out or os.path.join('out', 'ulice', 'pec-zkouska' if a.zkouska else 'pec')
    out = out if os.path.isabs(out) else os.path.join(root, out)
    os.makedirs(out, exist_ok=True)
    g = a.glare
    w1, w2, w3 = a.w1 * g, a.w2 * g, a.w3 * g
    t0 = time.time()
    rng = np.random.default_rng(a.seed)

    if a.zkouska_exr:
        zapis_zkusebni_exr(a.zkouska_exr if os.path.isabs(a.zkouska_exr) else os.path.join(root, a.zkouska_exr), a.pol)
        return
    if a.zkouska:
        meta, zakl, lampy, auta = zkouska_pruchody()
        meta_w, meta_h = W, H
        koncept = False
        pruchody = [('zaklad', zakl)] + [('lampa%d' % i, lampy[i]) for i in range(6)]
        sprity = [(('auto%d' % k), x['a'], x) for k, x in enumerate(auta)]
        expozice = 1.0
    else:
        with open(os.path.join(exr, 'meta.json'), 'r', encoding='utf-8') as f:
            meta = json.load(f)
        expozice = float(meta.get('expozice', 1.0))
        meta_w, meta_h = int(meta.get('w', W)), int(meta.get('h', H))
        koncept = bool(meta.get('koncept', False))
        pruchody = []
        for n in SOUBORY:
            arr = nacti_exr(os.path.join(exr, n + '.exr'))
            if arr.shape[1] != W or arr.shape[0] != H:
                if abs(arr.shape[1] / arr.shape[0] - W / H) > 0.01:
                    raise RuntimeError('%s ma jiny pomer stran: %s' % (n, arr.shape))
                arr = zvetsit(arr, W, H)
                koncept = True
            pruchody.append((n, arr))
        sprity = []
        faktor = W / float(meta_w) if meta_w else 1.0
        for k, au in enumerate(meta.get('auta', []) or []):
            cesta = os.path.join(exr, au.get('soubor') or ('auto%d.exr' % k))
            if not os.path.exists(cesta):
                continue
            arr = nacti_exr(cesta)
            # meritko = velikost pixelu spritu vzhledem k pixelu sceny 1920x1080 (0.5 = sprite renderovan v polovicnim rozliseni)
            f = 1.0 / float(au['meritko']) if au.get('meritko') else faktor
            if abs(f - 1.0) > 1e-6:
                arr = zvetsit(arr, max(1, round(arr.shape[1] * f)), max(1, round(arr.shape[0] * f)))
                koncept = True
            sprity.append((os.path.splitext(os.path.basename(cesta))[0], arr, {
                'smer': au.get('smer', 1), 'ox': float(au.get('ox', 0)) * f, 'oy': float(au.get('oy', 0)) * f,
                'y': float(au.get('y', 0))}))
    print('PEC nacteno za %.1f s, expozice %g, koncept %s' % (time.time() - t0, expozice, koncept), flush=True)

    # -- zpracovani
    lin = {}
    info = {}
    for nm, arr in pruchody:
        L = glare(ocistit(arr * expozice), w1, w2, w3)
        lin[nm] = L
    sp_lin = []
    for nm, arr, au in sprity:
        sp_lin.append((nm, glare(ocistit(arr * expozice), w1, w2, w3, 'constant'), au))

    def kodovani(nm, L, dolni):
        mx = zvolit_max(L, dolni, a.strop)
        q = kodovat(L, mx, rng)
        dq = dekodovat(q, mx)
        err = np.abs(dq - L)
        ulozit_png(os.path.join(out, nm + '.png'), q)
        return mx, q, dq, float(err.mean()), float(err.max())

    dec = {}
    pas = {}
    for nm, L in lin.items():
        dolni = 0.001 if nm == 'zaklad' else 1.0
        mx, q, dq, em, eM = kodovani(nm, L, dolni)
        dec[nm] = dq
        pas[nm] = {'png': nm + '.png', 'max': mx}
        print('PEC %-7s max %.4f  lin.chyba stred %.2e max %.3f' % (nm, mx, em, eM), flush=True)
    sprites = []
    for nm, L, au in sp_lin:
        mx, q, dq, em, eM = kodovani(nm, L, 1.0)
        sprites.append({'smer': int(au['smer']), 'png': nm + '.png', 'max': mx, 'w': int(L.shape[1]), 'h': int(L.shape[0]),
                        'ox': au['ox'], 'oy': au['oy'], 'y': au['y']})
        print('PEC %-7s max %.4f  (sprite %dx%d)' % (nm, mx, L.shape[1], L.shape[0]), flush=True)

    # -- reference: celý řetězec z nekódovaných hodnot L' vs. dekódovaných
    def slozit(src, hladiny):
        s = np.array(src['zaklad'], np.float32)
        for i in range(6):
            if hladiny[i]:
                s = s + hladiny[i] * src['lampa%d' % i]
        return s
    for jm, h_ in (('100', [1.0] * 6), ('50', [0.5] * 6)):
        ref = finalni(slozit(lin, h_))
        ulozit_u16(os.path.join(out, 'ref-%s.bin' % jm), ref)
        d = np.abs(finalni(slozit(dec, h_)) - ref) * 255.0
        print('PEC chyba kodovani (osmibit. jednotky, %s %%): stred %.3f  max %.2f' % (jm, d.mean(), d.max()), flush=True)

    zdroj = {'samples': meta.get('samples', 0), 'cas_s': meta.get('cas_s', 0), 'zarizeni': meta.get('zarizeni', ''),
             'blender': meta.get('blender', ''), 'engine': meta.get('engine', '')}
    pj = {'verze': 1, 'w': W, 'h': H, 'gama': GAMA, 'koncept': bool(koncept), 'zkouska': bool(a.zkouska),
          'zaklad': pas['zaklad'], 'lampy': [pas['lampa%d' % i] for i in range(6)], 'auta': sprites,
          'silnice': meta.get('silnice', [909.5, 1005]), 'zdroj': zdroj,
          'glare': {'w1': w1, 'w2': w2, 'w3': w3, 'sigma': [3, 14, 48]}, 'expozice': expozice,
          'cas_pece_s': round(time.time() - t0, 1)}
    tmp = os.path.join(out, 'pec.json.tmp')
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(pj, f, ensure_ascii=False, indent=1)
    os.replace(tmp, os.path.join(out, 'pec.json'))
    print('PEC hotovo za %.1f s -> %s' % (time.time() - t0, out), flush=True)


if __name__ == '__main__':
    main()
