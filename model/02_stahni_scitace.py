"""Stáhne hodinovou historii dopravních sčítačů EnCLOD (CITIQ) za stejné čtyři týdny jako detektory.

Pohled olomouc-traffic-history dovolí agregaci diff (sčítače jsou kumulativní).
Bez registrace je limit asi 100 dotazů denně; tady je to 32 dotazů po jednom dni.

Použití: python3 -I 02_stahni_scitace.py <out_dir>
"""
import sys, os, time, urllib.request

URL = ("https://iot.citiq.cloud/portal/api/v2/view/olomouc-traffic-history/"
       "?format=csv&start={a}T00:00:00Z&stop={b}T00:00:00Z&window=1h&agg_func=diff")
# Týdenní dotaz server po 90 s ukončí s prázdnou odpovědí, proto se stahuje po dnech (UTC).
# Pořadí: nejdřív říjnový a listopadový týden, pak září a červen.
import datetime as dt
from concurrent.futures import ThreadPoolExecutor
TYDNY = [("2026-10-04", "2026-10-11"), ("2026-11-08", "2026-11-15"),
         ("2026-09-13", "2026-09-20"), ("2026-06-07", "2026-06-14")]
DNY = []
for a, b in TYDNY:
    d = dt.date.fromisoformat(a)
    while d <= dt.date.fromisoformat(b):
        DNY.append((str(d), str(d + dt.timedelta(days=1))))
        d += dt.timedelta(days=1)

out = sys.argv[1]
os.makedirs(out, exist_ok=True)


def stahni(ab):
    a, b = ab
    cil = os.path.join(out, f"scitace_{a}_{b}.csv")
    if os.path.exists(cil) and os.path.getsize(cil) > 1000:
        return f"{a} hotovo dřív"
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
            chyba = repr(e)[:150]
            time.sleep(15)
    return f"{a} chyba {chyba}"


with ThreadPoolExecutor(max_workers=2) as ex:
    for stav in ex.map(stahni, DNY):
        print(stav, flush=True)
