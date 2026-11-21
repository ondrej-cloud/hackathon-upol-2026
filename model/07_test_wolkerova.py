"""Test na skutečné uzavírce: Wolkerova, úplná uzavírka 22.–27. 10. 2026 (objížďka přes Štítného).
Porovná provoz na okolních křižovatkách ve dnech uzavírky se stejnými dny v týdnu 5.–9. 10. 2026.

Použití: python3 -I 07_test_wolkerova.py <koren projektu>
"""
import sys, os, json, csv, re, math, time, collections, datetime as dt, urllib.request, glob
from concurrent.futures import ThreadPoolExecutor
from zoneinfo import ZoneInfo

ROOT = sys.argv[1]
URL = "https://data-ol.invipo.partners/api/datasets/v2/traffic-control/reports/aggregated-detector-data"
PRG = ZoneInfo("Europe/Prague")
OUT = os.path.join(ROOT, "data/raw/invipo/detektory_wolkerova")
os.makedirs(OUT, exist_ok=True)
radice = [r for r in json.load(open(os.path.join(ROOT, "data/raw/invipo/radice.json")))["data"] if r.get("operatingStatus") == "Active"]

# poloha uzavírky ze seznamu událostí
uz = None
for f in glob.glob(os.path.join(ROOT, "data/raw/invipo/udalosti_*.json")):
    for x in json.load(open(f))["data"]:
        p = x["properties"]
        if p["type"] == "Closure" and "Wolkerova" in (p.get("description") or "") and "22.10.2026" in p["description"]:
            uz = x
if uz is None:
    sys.exit("uzavírka nenalezena")
ulon, ulat = uz["geometry"]["coordinates"][:2]
print("uzavírka:", uz["properties"]["description"][:330])


def vzd(r):
    lon, lat = r["position"]["coordinates"]
    return math.hypot((lat - ulat) * 111200, (lon - ulon) * 111200 * math.cos(math.radians(49.59)))


for r in radice:
    r["vzd"] = vzd(r)
blizke = sorted([r for r in radice if r["vzd"] <= 1300], key=lambda r: r["vzd"])
daleke = sorted([r for r in radice if r["vzd"] >= 2500 and re.match(r"^1[0-3]\d ", r["name"])], key=lambda r: -r["vzd"])[:6]
DNY = [dt.date(2026, 10, d) for d in range(21, 28)]


def stahni(r):
    cil = os.path.join(OUT, r["id"] + ".csv")
    if os.path.exists(cil):
        return
    agg = collections.defaultdict(lambda: [0, 0.0])
    for den in DNY:
        body = {"itemId": r["id"], "from": f"{den}T00:00:00.000Z", "to": f"{den + dt.timedelta(days=1)}T00:00:00.000Z", "expand": True, "page": 1, "limit": 20000}
        for pokus in range(3):
            try:
                req = urllib.request.Request(URL, data=json.dumps(body).encode(), method="POST", headers={"Content-Type": "application/json", "User-Agent": "hackathon-research-client"})
                d = json.load(urllib.request.urlopen(req, timeout=120))
                break
            except Exception:
                time.sleep(3)
        else:
            continue
        for z in d.get("data", []):
            if z.get("isValid") and z.get("vehiclesPerHour") is not None:
                k = (z["intervalStart"][:13], z["detectorId"])
                agg[k][0] += 1; agg[k][1] += z["vehiclesPerHour"]
    with open(cil, "w", newline="") as f:
        w = csv.writer(f); w.writerow(["hodina_utc", "detektor", "voz_h"])
        for (h, det), (n, s) in sorted(agg.items()):
            w.writerow([h, det, round(s / n, 2)])


with ThreadPoolExecutor(3) as ex:
    list(ex.map(stahni, blizke + daleke))

PARY = {dt.date(2026, 10, 22): dt.date(2026, 10, 8), dt.date(2026, 10, 23): dt.date(2026, 10, 9),
        dt.date(2026, 10, 26): dt.date(2026, 10, 5), dt.date(2026, 10, 27): dt.date(2026, 10, 6)}


def nacti(path, dny):
    out = collections.defaultdict(list)
    if not os.path.exists(path):
        return out
    for row in csv.DictReader(open(path)):
        if row["voz_h"] == "":
            continue
        t = dt.datetime.strptime(row["hodina_utc"], "%Y-%m-%dT%H").replace(tzinfo=dt.timezone.utc).astimezone(PRG)
        if t.date() in dny and 6 <= t.hour <= 19:
            out[int(row["detektor"])].append(float(row["voz_h"]))
    return out


print(f"\n{'křižovatka':<46}{'vzdál. m':>9}{'detektorů':>10}{'změna celkem %':>15}{'největší nárůst %':>18}{'největší pokles %':>18}")
for skup, seznam in (("OKOLÍ UZAVÍRKY", blizke), ("KONTROLA (daleko)", daleke)):
    print(skup)
    for r in seznam:
        jm = {d["no"]: d["name"] for d in (r.get("meta") or {}).get("detectors") or []}
        a = nacti(os.path.join(OUT, r["id"] + ".csv"), set(PARY))
        b = nacti(os.path.join(ROOT, "data/raw/invipo/detektory_hod", r["id"] + ".csv"), set(PARY.values()))
        zm, sa, sb = {}, 0.0, 0.0
        for det in a:
            if not re.match(r"^[Dd][Vv][A-Za-z]", jm.get(det, "")) or det not in b or len(a[det]) < 40 or len(b[det]) < 40:
                continue
            ma, mb = sum(a[det]) / len(a[det]), sum(b[det]) / len(b[det])
            if mb < 30:
                continue
            zm[jm[det]] = 100 * (ma / mb - 1); sa += ma; sb += mb
        if not zm:
            print(f"  {r['name'][:44]:<46}{r['vzd']:>9.0f}{0:>10}   bez srovnatelných dat")
            continue
        nej = max(zm, key=zm.get); nejm = min(zm, key=zm.get)
        print(f"  {r['name'][:44]:<46}{r['vzd']:>9.0f}{len(zm):>10}{100 * (sa / sb - 1):>15.0f}{zm[nej]:>12.0f} ({nej}){zm[nejm]:>12.0f} ({nejm})")
