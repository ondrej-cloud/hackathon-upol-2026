"""Stáhne hodinové průměry detektorů za celé dostupné období (18. 4. – 20. 11. 2026) pro vybrané křižovatky.
Slouží k testu, jestli odlehlé dny vysvětlí akce (zápasy, výstavy, koncerty).

Použití: python3 -I 17_stahni_cele_obdobi.py <radice.json> <out_dir> [výběr]
"""
import sys, json, time, csv, os, collections, datetime as dt, urllib.request
from concurrent.futures import ThreadPoolExecutor

URL = "https://data-ol.invipo.partners/api/datasets/v2/traffic-control/reports/aggregated-detector-data"
VYBER = ["101 ", "102 ", "103 ", "104 ", "105 ", "108 ", "110 ", "130 ", "136 ", "138 ", "125 ", "126 ", "129 ", "135 ", "120 "]
OD, DO = dt.date(2026, 4, 18), dt.date(2026, 11, 20)
radice_path, out_dir = sys.argv[1], sys.argv[2]
if len(sys.argv) > 3:
    VYBER = sys.argv[3].split(",")          # jiný výběr křižovatek (začátky názvů oddělené čárkou)
os.makedirs(out_dir, exist_ok=True)
radice = [r for r in json.load(open(radice_path))["data"] if any(r["name"].startswith(v) for v in VYBER)]
dny = [OD + dt.timedelta(days=i) for i in range((DO - OD).days + 1)]


def den_radice(arg):
    r, den = arg
    body = {"itemId": r["id"], "from": f"{den}T00:00:00.000Z", "to": f"{den + dt.timedelta(days=1)}T00:00:00.000Z", "expand": True, "page": 1, "limit": 20000}
    for pokus in range(3):
        try:
            req = urllib.request.Request(URL, data=json.dumps(body).encode(), method="POST", headers={"Content-Type": "application/json", "User-Agent": "hackathon-research-client"})
            d = json.load(urllib.request.urlopen(req, timeout=120)); break
        except Exception:
            time.sleep(2 * (pokus + 1))
    else:
        return r["id"], den, None
    agg = collections.defaultdict(lambda: [0, 0.0])
    for z in d.get("data", []):
        if z.get("isValid") and z.get("vehiclesPerHour") is not None:
            k = (z["intervalStart"][:13], z["detectorId"]); agg[k][0] += 1; agg[k][1] += z["vehiclesPerHour"]
    return r["id"], den, [(h, det, n, round(s / n, 2)) for (h, det), (n, s) in agg.items()]


for r in radice:
    cil = os.path.join(out_dir, r["id"] + ".csv")
    if os.path.exists(cil):
        print(r["name"][:40], "hotovo dřív", flush=True); continue
    rows, chyby = [], 0
    with ThreadPoolExecutor(max_workers=4) as ex:
        for rid, den, v in ex.map(den_radice, [(r, d) for d in dny]):
            if v is None:
                chyby += 1
            else:
                rows += v
    with open(cil + ".tmp", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["hodina_utc", "detektor", "n", "voz_h"]); w.writerows(sorted(rows))
    os.replace(cil + ".tmp", cil)
    print(r["name"][:40], len(rows), "řádků, chyb", chyby, flush=True)
