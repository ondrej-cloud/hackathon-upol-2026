"""Stáhne hodinovou historii městských sčítačů (CITIQ) pro vybrané dny: dny zápasů a výstav + srovnávací dny bez akce.
Bez registrace je limit asi 100 dotazů denně, proto jen výběr dnů.

Použití: python3 -I 19_stahni_scitace_akce.py <out_dir> <den1,den2,...>
"""
import sys, os, time, urllib.request, datetime as dt
from concurrent.futures import ThreadPoolExecutor

URL = ("https://iot.citiq.cloud/portal/api/v2/view/olomouc-traffic-history/"
       "?format=csv&start={a}T00:00:00Z&stop={b}T00:00:00Z&window=1h&agg_func=diff")
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
DNY = [(d, str(dt.date.fromisoformat(d) + dt.timedelta(days=1))) for d in sys.argv[2].split(",")]


def stahni(ab):
    a, b = ab; cil = os.path.join(out, f"scitace_{a}_{b}.csv")
    if os.path.exists(cil) and os.path.getsize(cil) > 1000:
        return f"{a} hotovo dřív"
    chyba = ""
    for pokus in range(3):
        try:
            t = time.time()
            req = urllib.request.Request(URL.format(a=a, b=b), headers={"User-Agent": "hackathon-research-client"})
            with urllib.request.urlopen(req, timeout=300) as r:
                data = r.read()
            if len(data) < 1000:
                raise ValueError("prázdná odpověď")
            with open(cil, "wb") as f:
                f.write(data)
            return f"{a} {len(data)} bajtů {round(time.time() - t)} s"
        except Exception as e:
            chyba = repr(e)[:150]; time.sleep(15)
    return f"{a} chyba {chyba}"


with ThreadPoolExecutor(max_workers=2) as ex:
    for stav in ex.map(stahni, DNY):
        print(stav, flush=True)
