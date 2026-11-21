"""Stáhne data detektorů na semaforech (portál otevřených dat Olomouce, Invipo) a uloží hodinové průměry.

Zdroj: POST https://data-ol.invipo.partners/api/datasets/v2/traffic-control/reports/aggregated-detector-data
Výstup: <out>/<id řadiče>.csv se sloupci hodina_utc, detektor, n_platnych, n_neplatnych, voz_h
        (voz_h = průměr vozidel za hodinu z platných desetiminutových záznamů v dané hodině)

Použití: python3 -I 01_stahni_detektory.py <radice.json> <out_dir>
"""
import sys, json, time, csv, os, collections, datetime as dt
import urllib.request
from concurrent.futures import ThreadPoolExecutor

URL = "https://data-ol.invipo.partners/api/datasets/v2/traffic-control/reports/aggregated-detector-data"
# čtyři týdny (místní datum pondělí–neděle); poslední je časový test
TYDNY = [("2026-06-08", "2026-06-14"), ("2026-09-14", "2026-09-20"),
         ("2026-10-05", "2026-10-11"), ("2026-11-09", "2026-11-15")]

radice_path, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
radice = [r for r in json.load(open(radice_path))["data"] if r.get("operatingStatus") == "Active"]


def dny_utc():
    """UTC dny pokrývající všechny místní hodiny týdnů (o den dřív kvůli časovému pásmu)."""
    out = []
    for a, b in TYDNY:
        d = dt.date.fromisoformat(a) - dt.timedelta(days=1)
        while d <= dt.date.fromisoformat(b):
            out.append(d)
            d += dt.timedelta(days=1)
    return out


def dotaz(item_id, den, strana=1):
    body = {"itemId": item_id, "from": f"{den}T00:00:00.000Z",
            "to": f"{den + dt.timedelta(days=1)}T00:00:00.000Z",
            "expand": True, "page": strana, "limit": 20000}
    req = urllib.request.Request(URL, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "User-Agent": "hackathon-research-client"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def stahni_radic(r):
    cil = os.path.join(out_dir, r["id"] + ".csv")
    if os.path.exists(cil):
        return r["name"], "hotovo dřív"
    agg = collections.defaultdict(lambda: [0, 0, 0.0])  # (hodina, detektor) -> [n_platnych, n_neplatnych, soucet]
    chyby = 0
    for den in dny_utc():
        strana = 1
        while True:
            for pokus in range(3):
                try:
                    d = dotaz(r["id"], den, strana)
                    break
                except Exception:
                    time.sleep(3 * (pokus + 1))
            else:
                chyby += 1
                break
            for z in d.get("data", []):
                k = (z["intervalStart"][:13], z["detectorId"])
                if z.get("isValid") and z.get("vehiclesPerHour") is not None:
                    agg[k][0] += 1
                    agg[k][2] += z["vehiclesPerHour"]
                else:
                    agg[k][1] += 1
            stran = (d.get("meta") or {}).get("page", {}).get("total", 1)
            if strana >= stran:
                break
            strana += 1
        time.sleep(0.2)
    with open(cil + ".tmp", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["hodina_utc", "detektor", "n_platnych", "n_neplatnych", "voz_h"])
        for (h, det), (n, bad, s) in sorted(agg.items()):
            w.writerow([h, det, n, bad, round(s / n, 2) if n else ""])
    os.replace(cil + ".tmp", cil)
    return r["name"], f"{len(agg)} řádků, chyb {chyby}"


with ThreadPoolExecutor(max_workers=3) as ex:
    for i, (jmeno, stav) in enumerate(ex.map(stahni_radic, radice), 1):
        print(f"{i}/{len(radice)} {jmeno}: {stav}", flush=True)
