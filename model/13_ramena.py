"""Rozdělí křižovatky se semafory na jednotlivá ramena (vjezdy) podle nákresů z portálu Invipo.

Detektory mají v nákresu polohu v pixelech; nákresy jsou orientované na sever. Každý vozidlový detektor se přiřadí
k rameni křižovatky v síti OSM podle směru od středu. Vjezd ramene = součet přes pruhy (na pruh jeden detektor).

Výstup: analyzy/ramena.csv (jedno rameno = jedna řádka: ulice, bod na rameni, aut za pracovní den vjíždějících do křižovatky)

Použití: uv run --with pandas --with shapely --with pyproj python -I 13_ramena.py <koren>
"""
import sys, os, json, re, math, struct, collections, unicodedata
import numpy as np, pandas as pd
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree
from pyproj import Transformer
from zoneinfo import ZoneInfo
from PIL import Image

ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "data", "raw"); NK = os.path.join(RAW, "invipo", "nakresy")
tk = Transformer.from_crs(4326, 5514, always_xy=True).transform
PRG = ZoneInfo("Europe/Prague")
RANK = {"motorway": 6, "trunk": 6, "motorway_link": 5, "trunk_link": 5, "primary": 5, "primary_link": 4, "secondary": 4,
        "secondary_link": 3, "tertiary": 3, "tertiary_link": 2, "unclassified": 2, "residential": 1, "living_street": 0}


def norm(s):
    s = unicodedata.normalize("NFKD", str(s).lower()).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", s)).strip()


def uhel_rozdil(a, b):
    return abs((a - b + 180) % 360 - 180)

# síť: jen geometrie a jména
cary, jmena, ranky = [], [], []
for e in json.load(open(os.path.join(RAW, "osm", "silnice.json")))["elements"]:
    g = e.get("geometry") or []
    if len(g) >= 2:
        cary.append(LineString([tk(p["lon"], p["lat"]) for p in g])); jmena.append(e["tags"].get("name", "")); ranky.append(RANK.get(e["tags"]["highway"], 1))
strom = STRtree(cary)

radice = {r["id"]: r for r in json.load(open(os.path.join(RAW, "invipo", "radice.json")))["data"]}
out, posuny = [], []
for rid, r in radice.items():
    nf = os.path.join(NK, rid + ".json"); df = os.path.join(RAW, "invipo", "detektory_hod", rid + ".csv")
    if not (os.path.exists(nf) and os.path.exists(df)):
        continue
    el = json.load(open(nf)).get("elements", [])
    det = [e for e in el if e["type"] == "Detector" and re.match(r"^[Dd][Vv][A-Za-z]", e["name"]) and not re.search("udp|Zel", e["name"], re.I)]
    hlavy = [e for e in el if e["type"] == "SignalGroup" and re.search("Car|Pedestrian", e["element"])]
    if len(det) < 1 or len(hlavy) < 2:
        continue
    cxi = float(np.mean([e["position"]["x"] for e in hlavy])); cyi = float(np.mean([e["position"]["y"] for e in hlavy]))
    # ramena v síti: kde silnice protínají kružnici 75 m kolem křižovatky
    lon, lat = r["position"]["coordinates"]; X, Y = tk(lon, lat); stred = Point(X, Y)
    kruh = stred.buffer(75).exterior
    smery = []
    for i in strom.query(stred.buffer(80)):
        pr = cary[i].intersection(kruh)
        for g in (getattr(pr, "geoms", [pr]) if not pr.is_empty else []):
            if g.geom_type == "Point":
                smery.append((math.degrees(math.atan2(g.x - X, g.y - Y)) % 360, jmena[i], ranky[i], g.x, g.y))
    ramena = []
    for b, jm, rk, gx, gy in sorted(smery):
        for a in ramena:
            if uhel_rozdil(a["b"], b) < 28:
                a["n"] += 1; a["jmena"].append(jm); a["rank"] = max(a["rank"], rk); break
        else:
            ramena.append(dict(b=b, n=1, jmena=[jm], rank=rk, x=gx, y=gy))
    if len(ramena) < 2:
        continue
    # směr detektoru od středu nákresu (sever nahoře, osa y dolů)
    for e in det:
        e["b"] = math.degrees(math.atan2(e["position"]["x"] - cxi, -(e["position"]["y"] - cyi))) % 360
    # orientace nákresu: ramena silnic v obrázku (tmavé plochy na kružnici kolem středu) se srovnají s rameny v síti
    nej = 0
    try:
        im = np.asarray(Image.open(os.path.join(NK, rid + ".png")).convert("RGBA")).astype(int)
        H, W = im.shape[:2]; uhly = np.zeros(360, bool)
        for podil in (0.30, 0.38, 0.46):
            rr = podil * min(W, H)
            for a_ in range(360):
                px = int(round(cxi + rr * math.sin(math.radians(a_)))); py = int(round(cyi - rr * math.cos(math.radians(a_))))
                if 0 <= px < W and 0 <= py < H and im[py, px, 3] > 80 and im[py, px, :3].mean() < 170:
                    uhly[a_] = True
        obr = []                                   # středy souvislých úseků „silnice“ na kružnici
        if uhly.any() and not uhly.all():
            start = int(np.where(~uhly)[0][0]); k = 0
            while k < 360:
                a_ = (start + k) % 360
                if uhly[a_]:
                    n_ = 0
                    while n_ < 360 and uhly[(a_ + n_) % 360]:
                        n_ += 1
                    if n_ >= 6:
                        obr.append((a_ + n_ / 2) % 360)
                    k += n_
                else:
                    k += 1
        if len(obr) >= 2:
            def cena(t):
                return (sum(min(uhel_rozdil((o + t) % 360, a["b"]) for a in ramena) for o in obr)
                        + sum(min(uhel_rozdil((o + t) % 360, a["b"]) for o in obr) for a in ramena)) / (len(obr) + len(ramena))
            ceny = {t: cena(t) for t in range(-180, 180, 3)}
            t_min = min(ceny, key=ceny.get)
            blizko_nuly = min((t for t in ceny if abs(t) <= 30), key=ceny.get)
            nej = blizko_nuly if ceny[blizko_nuly] <= ceny[t_min] + 6 else t_min     # při nerozhodnosti platí sever nahoře
            shoda = ceny[nej]
        else:
            shoda = np.nan
    except Exception as ex:
        shoda = np.nan
    posuny.append(nej)
    for e in det:
        e["b"] = (e["b"] + nej) % 360
    # hodinová data -> typický pracovní den (Po–Čt), součet za den pro každý detektor
    d = pd.read_csv(df).dropna(subset=["voz_h"])
    t = pd.to_datetime(d["hodina_utc"], format="%Y-%m-%dT%H", utc=True).dt.tz_convert(PRG)
    d["hod"], d["dow"] = t.dt.hour, t.dt.day_of_week
    d = d[d.dow < 4]
    ok = d.groupby("detektor").voz_h.agg(["max", "size"])
    d = d[d.detektor.isin(ok[(ok["max"] <= 2200) & (ok["max"] >= 15) & (ok["size"] >= 100)].index)]
    den = d.groupby(["detektor", "hod"]).voz_h.median().groupby("detektor").sum()
    jm = {x["no"]: x["name"] for x in (r.get("meta") or {}).get("detectors") or []}
    prirazeni = collections.defaultdict(dict)
    for e in det:
        if e["no"] not in den.index:
            continue
        a = min(range(len(ramena)), key=lambda k: uhel_rozdil(e["b"], ramena[k]["b"]))
        if uhel_rozdil(e["b"], ramena[a]["b"]) > 50:
            continue
        m = re.match(r"^[Dd][Vv]([A-Za-z])(\d)?(\d)?", e["name"])
        pruh = m.group(1).upper() + ("_" + m.group(3) if m.group(3) else "")
        prirazeni[a][pruh] = max(prirazeni[a].get(pruh, 0), float(den[e["no"]]))     # jeden detektor na pruh
    for a, pruhy in prirazeni.items():
        ra = ramena[a]; jmeno = collections.Counter(j for j in ra["jmena"] if j).most_common(1)
        out.append(dict(lok="R_" + rid[-6:] + f"_{int(ra['b']):03d}", krizovatka=r["name"][:44], smer=round(ra["b"]), ulice=jmeno[0][0] if jmeno else "",
                        trida=ra["rank"], x=ra["x"], yk=ra["y"], vjezd_den=sum(pruhy.values()), pruhu=len(pruhy), ramen_krizovatky=len(ramena), posun_nakresu=nej, shoda_orientace=shoda))
R = pd.DataFrame(out)
print(f"křižovatek zpracováno: {R.krizovatka.nunique()}, ramen se změřeným vjezdem: {len(R)}")
print("pootočení nákresu proti severu (stupně):", dict(sorted(collections.Counter(posuny).items())))
print("průměrná odchylka ramen po srovnání (stupně): medián", round(float(R.drop_duplicates("krizovatka").shoda_orientace.median()), 1))
print(f"vjezd do křižovatky za pracovní den: medián {R.vjezd_den.median():.0f}, pod 1500 (= pod 3000 v obou směrech): {(R.vjezd_den < 1500).sum()} ramen")
print("podle třídy ulice:", R.groupby("trida").vjezd_den.agg(["count", "median"]).round(0).to_dict("index"))

# ověření proti nezávislým senzorům na stejné ulici do 400 m
M = pd.read_csv(os.path.join(ROOT, "analyzy", "vsechno_mista.csv"))
M = M[M.zdroj != "semafor"]
print("\nOVĚŘENÍ: rameno × nezávislý senzor na stejné ulici (do 400 m)")
print(f"{'rameno křižovatky':<46}{'ulice':<22}{'vjezd × 2':>10}{'senzor (oba směry)':>20}{'poměr':>8}")
pom = []
for _, m in M.iterrows():
    slova = [s for s in norm(m.ulice).split() if len(s) >= 4]
    if not slova:
        continue
    key = max(slova, key=len)
    c = R[(np.hypot(R.x - m.x, R.yk - m.yk) <= 400) & R.ulice.map(lambda u: key in norm(u))]
    for _, a in c.iterrows():
        pom.append(a.vjezd_den * 2 / m.y)
        print(f"{a.krizovatka[:44]:<46}{a.ulice[:20]:<22}{a.vjezd_den * 2:>10.0f}{m.y:>20.0f}{a.vjezd_den * 2 / m.y:>8.2f}")
if pom:
    pom = np.array(pom)
    print(f"shoda: medián poměru {np.median(pom):.2f}, medián odchylky {np.median(np.abs(pom - 1)) * 100:.0f} %, párů {len(pom)}")
R.to_csv(os.path.join(ROOT, "analyzy", "ramena.csv"), index=False)
