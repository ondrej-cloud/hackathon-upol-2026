"""Složí trénovací tabulky pro model provozu.

Vstupy (vše v data/raw):
  invipo/radice.json + invipo/detektory_hod/*.csv   detektory na semaforech (hodinové průměry voz/h)
  citiq/history/scitace_*.csv + citiq/olomouc-traffic.geojson   sčítače EnCLOD (hodinové přírůstky podle délky a rychlosti)
  osm/silnice.json, osm/poi.json                     síť ulic a body zájmu
  mikrozony/layer_2.geojson                          mikrozóny UP
  vodafone/rozbaleno/.../Vodafone_OLKR.gdb           přítomnost lidí po hodinách v katastrech Olomouce
  nehody/2025/IntGPS.xls, Inehody.xls                nehody Policie ČR 2025

Výstupy (data/zpracovano):
  lokality.csv   jedna řádka na měřené místo: souřadnice + vysvětlující proměnné
  hodiny.csv     místo × datum × hodina: voz/h v nejzatíženějším pruhu (cílová veličina)
  vodafone_hodiny.csv   katastr × den v týdnu × hodina: relativní přítomnost lidí
  tridy_scitace.csv     sčítače: podíly délkových a rychlostních tříd po hodinách

Použití: uv run --with pandas --with geopandas --with pyogrio --with shapely --with pyproj python -I 03_priprav_data.py <koren projektu>
"""
import sys, os, re, json, glob, math
from zoneinfo import ZoneInfo
import numpy as np
import pandas as pd
import geopandas as gpd
from shapely.geometry import Point, LineString
from shapely.strtree import STRtree
from pyproj import Transformer

ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "data", "raw")
OUT = os.path.join(ROOT, "data", "zpracovano")
os.makedirs(OUT, exist_ok=True)
PRG = ZoneInfo("Europe/Prague")
to_krovak = Transformer.from_crs(4326, 5514, always_xy=True).transform

TYDNY = {1: ("2026-06-08", "2026-06-14"), 2: ("2026-09-14", "2026-09-20"),
         3: ("2026-10-05", "2026-10-11"), 4: ("2026-11-09", "2026-11-15")}


def tyden_pro(datum):
    s = str(datum)
    for k, (a, b) in TYDNY.items():
        if a <= s <= b:
            return k
    return 0


# ---------------------------------------------------------------- 1. detektory na semaforech
radice = {r["id"]: r for r in json.load(open(os.path.join(RAW, "invipo", "radice.json")))["data"]}
radky, lok = [], []
vyrazeno = {"neni_vozidlovy": 0, "malo_dat": 0, "nerealne": 0, "bez_denniho_rytmu": 0, "ok": 0}
for f in sorted(glob.glob(os.path.join(RAW, "invipo", "detektory_hod", "*.csv"))):
    rid = os.path.basename(f)[:-4]
    r = radice[rid]
    jmena = {d["no"]: d["name"] for d in (r.get("meta") or {}).get("detectors") or []}
    d = pd.read_csv(f)
    if d.empty:
        continue
    d = d.dropna(subset=["voz_h"])
    d["jmeno"] = d["detektor"].map(jmena).fillna("?")
    # jen vozidlové detektory (DV + písmeno signální skupiny); ne chodci, tramvaje, cyklisté, výzvy
    je_voz = d["jmeno"].str.match(r"^[Dd][Vv][A-Za-z]") & ~d["jmeno"].str.contains("udp|Zel", case=False)
    vyrazeno["neni_vozidlovy"] += d.loc[~je_voz, "detektor"].nunique()
    d = d[je_voz].copy()
    if d.empty:
        continue
    t = pd.to_datetime(d["hodina_utc"], format="%Y-%m-%dT%H", utc=True).dt.tz_convert(PRG)
    d["datum"] = t.dt.date
    d["hod"] = t.dt.hour
    d["dow"] = t.dt.day_of_week
    d["tyden"] = d["datum"].map(tyden_pro)
    d = d[d["tyden"] > 0]
    dobre = []
    for det, g in d.groupby("detektor"):
        if len(g) < 120:  # aspoň pět dní platných hodin
            vyrazeno["malo_dat"] += 1
            continue
        if g["voz_h"].max() > 2200 or g["voz_h"].max() < 20:
            vyrazeno["nerealne"] += 1
            continue
        noc = g.loc[g["hod"].isin([1, 2, 3]), "voz_h"].mean()
        den = g.loc[g["hod"].isin(range(7, 18)) & (g["dow"] < 5), "voz_h"].mean()
        if not den or noc > 0.6 * den:
            vyrazeno["bez_denniho_rytmu"] += 1
            continue
        vyrazeno["ok"] += 1
        dobre.append(det)
    d = d[d["detektor"].isin(dobre)]
    if d.empty:
        continue
    # místo = křižovatka; hodnota = nejzatíženější pruh v dané hodině
    h = d.groupby(["tyden", "datum", "dow", "hod"]).agg(voz_h=("voz_h", "max"), n_jednotek=("detektor", "nunique")).reset_index()
    h["lok"] = "S_" + rid[-6:]
    radky.append(h)
    lon, lat = r["position"]["coordinates"]
    lok.append({"lok": "S_" + rid[-6:], "zdroj": "semafor", "nazev": r["name"], "lat": lat, "lon": lon,
                "n_detektoru": len(dobre)})
print("detektory:", vyrazeno, "| křižovatek:", len(lok))

# ---------------------------------------------------------------- 2. sčítače EnCLOD
gj = json.load(open(os.path.join(RAW, "citiq", "olomouc-traffic.geojson")))
zar = {}
for ft in gj["features"]:
    p = ft["properties"]
    zar[p.get("device_nick")] = ft["geometry"]["coordinates"][:2]
soub = [f for f in sorted(glob.glob(os.path.join(RAW, "citiq", "history", "scitace_*.csv"))) if os.path.getsize(f) > 1000]
tridy_out = []
if soub:
    c = pd.concat([pd.read_csv(f, usecols=["timestamp", "object_name", "measurement_key", "value"]) for f in soub])
    c = c.drop_duplicates(["timestamp", "object_name", "measurement_key"])
    m = c["measurement_key"].str.extract(r"len(\d)_speed(\d)_cnt32$")
    c["len"], c["speed"] = m[0], m[1]
    c = c.dropna(subset=["len"])
    c.loc[(c["value"] < 0) | (c["value"] > 5000), "value"] = np.nan  # reset čítače nebo chyba
    # CITIQ označuje hodinové okno jeho KONCEM (ověřeno proti detektorům na semaforech), proto -1 h
    t = (pd.to_datetime(c["timestamp"], utc=True) - pd.Timedelta(hours=1)).dt.tz_convert(PRG)
    c["datum"], c["hod"], c["dow"] = t.dt.date, t.dt.hour, t.dt.day_of_week
    c["tyden"] = c["datum"].map(tyden_pro)
    c = c[c["tyden"] > 0]
    tot = c.groupby(["object_name", "tyden", "datum", "dow", "hod"])["value"].sum(min_count=8).reset_index(name="voz_h")
    tot = tot.dropna()
    # podíly tříd (pro popisnou statistiku rychlosti a délky v noci)
    tr = c.groupby(["object_name", "dow", "hod", "len", "speed"])["value"].sum().reset_index()
    tr.to_csv(os.path.join(OUT, "tridy_scitace.csv"), index=False)
    # místo = shluk zařízení do 80 m (vjezd/výjezd téhož profilu), bez vjezdů na parkoviště
    nazvy = [n for n in tot["object_name"].unique() if n in zar and not re.search(r"Parkoviště|Billa", n)]
    xy = {n: to_krovak(*zar[n]) for n in nazvy}
    shluky = []
    for n in sorted(nazvy):
        for s in shluky:
            if any(math.dist(xy[n], xy[o]) < 80 for o in s):
                s.append(n)
                break
        else:
            shluky.append([n])
    for s in shluky:
        kod = "C_" + re.sub(r"\.(IN|OUT|1OUT|mid\.OUT)$", "", s[0]).replace(" ", "_")
        g = tot[tot["object_name"].isin(s)]
        if g["voz_h"].max() < 20 or len(g) < 100:
            continue
        h = g.groupby(["tyden", "datum", "dow", "hod"]).agg(voz_h=("voz_h", "max"), n_jednotek=("object_name", "nunique")).reset_index()
        # v každém denním dotazu chybí jedna noční hodina (první okno nemá předchozí hodnotu): doplnit z okolních
        h["t"] = pd.to_datetime(h["datum"].astype(str)) + pd.to_timedelta(h["hod"], unit="h")
        plny = []
        for tyd, gg in h.groupby("tyden"):
            idx = pd.date_range(gg["t"].min(), gg["t"].max(), freq="h")
            gg = gg.set_index("t").reindex(idx)
            gg["voz_h"] = gg["voz_h"].interpolate(limit=1, limit_area="inside")
            gg["tyden"] = tyd
            gg["datum"], gg["hod"], gg["dow"] = gg.index.date, gg.index.hour, gg.index.dayofweek
            gg["n_jednotek"] = gg["n_jednotek"].ffill().bfill()
            plny.append(gg.dropna(subset=["voz_h"]).reset_index(drop=True))
        h = pd.concat(plny, ignore_index=True)
        h = h[h["datum"].map(tyden_pro) > 0]
        h["lok"] = kod
        radky.append(h)
        lon = float(np.mean([zar[o][0] for o in s])); lat = float(np.mean([zar[o][1] for o in s]))
        lok.append({"lok": kod, "zdroj": "scitac", "nazev": ", ".join(s), "lat": lat, "lon": lon, "n_detektoru": len(s)})
    print("sčítače: souborů", len(soub), "| míst:", sum(1 for l in lok if l["zdroj"] == "scitac"),
          "| týdny v datech:", sorted(tot["tyden"].unique()))

hod = pd.concat(radky, ignore_index=True)
L = pd.DataFrame(lok)
L["x"], L["y"] = zip(*[to_krovak(lo, la) for lo, la in zip(L["lon"], L["lat"])])
body = [Point(x, y) for x, y in zip(L["x"], L["y"])]

# ---------------------------------------------------------------- 3. OSM silnice
RANK = {"motorway": 6, "trunk": 6, "motorway_link": 5, "trunk_link": 5, "primary": 5, "primary_link": 4,
        "secondary": 4, "secondary_link": 3, "tertiary": 3, "tertiary_link": 2, "unclassified": 2,
        "residential": 1, "living_street": 0}
cary, attr = [], []
for e in json.load(open(os.path.join(RAW, "osm", "silnice.json")))["elements"]:
    g = e.get("geometry") or []
    if len(g) < 2:
        continue
    cary.append(LineString([to_krovak(p["lon"], p["lat"]) for p in g]))
    tg = e["tags"]

    def cislo(v, vych):
        try:
            return float(str(v).split(";")[0])
        except Exception:
            return vych
    attr.append((RANK.get(tg["highway"], 1), cislo(tg.get("lanes"), np.nan), cislo(tg.get("maxspeed"), np.nan),
                 tg.get("name", ""), 1 if tg.get("oneway") == "yes" else 0))
strom = STRtree(cary)
A = np.array([(a[0], a[1], a[2], a[4]) for a in attr], dtype=float)
jm = [a[3] for a in attr]
delky = np.array([c.length for c in cary])


def silnice_feat(pt):
    o = {}
    blizko = [i for i in strom.query(pt.buffer(50)) if cary[i].distance(pt) <= 50]
    if blizko:
        o["trida_max"] = A[blizko, 0].max()
        o["trida_min"] = A[blizko, 0].min()
        lanes = A[blizko, 1]
        o["pruhy_max"] = np.nanmax(lanes) if np.isfinite(lanes).any() else np.nan
        ms = A[blizko, 2]
        o["rychlost_max"] = np.nanmax(ms) if np.isfinite(ms).any() else np.nan
        o["pocet_ulic"] = len({jm[i] for i in blizko if jm[i]})
        o["jednosmerka"] = A[blizko, 3].max()
    else:
        o.update(trida_max=np.nan, trida_min=np.nan, pruhy_max=np.nan, rychlost_max=np.nan, pocet_ulic=0, jednosmerka=0)
    for r in (300, 1000):
        idx = strom.query(pt.buffer(r))
        buf = pt.buffer(r)
        d_hl = d_ter = d_res = 0.0
        for i in idx:
            dl = cary[i].intersection(buf).length
            if A[i, 0] >= 4:
                d_hl += dl
            elif A[i, 0] >= 2:
                d_ter += dl
            else:
                d_res += dl
        o[f"km_hlavni_{r}"] = d_hl / 1000
        o[f"km_sberne_{r}"] = d_ter / 1000
        o[f"km_obytne_{r}"] = d_res / 1000
    for nazev, prah in (("dist_hlavni", 4), ("dist_dalnice", 6)):
        kand = [i for i in range(len(cary)) if A[i, 0] >= prah]
        o[nazev] = min(cary[i].distance(pt) for i in kand) if kand else np.nan
    return o


F = pd.DataFrame([silnice_feat(p) for p in body])

# ---------------------------------------------------------------- 4. body zájmu
SKUP = {"nocni": {"bar", "pub", "nightclub"}, "jidlo": {"restaurant", "fast_food", "cafe"}, "pumpa": {"fuel"},
        "skoly": {"school", "kindergarten", "university", "college"},
        "obchody": {"supermarket", "mall", "department_store", "convenience"}, "parkoviste": {"parking"},
        "mhd": {"bus_stop", "tram_stop", "bus_station"}, "prumysl": {"industrial", "commercial", "retail"}}
poi = {k: [] for k in SKUP}
for e in json.load(open(os.path.join(RAW, "osm", "poi.json")))["elements"]:
    tg = e.get("tags", {})
    lat = e.get("lat") or (e.get("center") or {}).get("lat")
    lon = e.get("lon") or (e.get("center") or {}).get("lon")
    if lat is None:
        continue
    druh = tg.get("amenity") or tg.get("shop") or tg.get("railway") or tg.get("landuse") or ("bus_stop" if tg.get("highway") == "bus_stop" else None)
    for k, s in SKUP.items():
        if druh in s:
            poi[k].append(to_krovak(lon, lat))
for k, pts in poi.items():
    P = np.array(pts)
    for r in (300, 800):
        F[f"poi_{k}_{r}"] = [int((np.hypot(P[:, 0] - x, P[:, 1] - y) <= r).sum()) for x, y in zip(L["x"], L["y"])]
for nazev, (la, lo) in {"dist_centrum": (49.5938, 17.2509), "dist_nadrazi": (49.5925, 17.2776), "dist_fnol": (49.5850, 17.2365)}.items():
    cx, cy = to_krovak(lo, la)
    F[nazev] = np.hypot(L["x"] - cx, L["y"] - cy)

# ---------------------------------------------------------------- 5. mikrozóny
mz = gpd.read_file(os.path.join(RAW, "mikrozony", "layer_2.geojson")).to_crs(5514)
pts = gpd.GeoDataFrame(L[["lok"]], geometry=body, crs=5514)
j = gpd.sjoin_nearest(pts, mz, how="left", distance_col="mz_dist").drop_duplicates("lok").set_index("lok")
pl = j["Plocha_mikrozony_km2"].replace(0, np.nan)
MZ = pd.DataFrame({
    "mz_dist": j["mz_dist"],
    "mz_obyv_noc_km2": j["PopGrid_Nocni"] / pl,
    "mz_obyv_den_km2": j["PopGrid_Denni"] / pl,
    "mz_den_noc": j["PopGrid_Denni"] / j["PopGrid_Nocni"].replace(0, np.nan),
    "mz_firmy_km2": (j["PocetSRO"].fillna(0) + j["PocetAS"].fillna(0) + j["PocetFyzOs"].fillna(0)) / pl,
    "mz_byty_km2": j["PocetBytu_RUIAN"] / pl,
    "mz_park_mist_km2": j["PocetParkMist"] / pl,
    "mz_bytove_domy_proc": j["BytDomy_proc"],
    "mz_cena_parcely": j["PrumernaCenaParcely"],
}).reindex(L["lok"]).reset_index(drop=True)

# ---------------------------------------------------------------- 6. Vodafone: katastry Olomouce, podzim 2022
gdb = os.path.join(RAW, "vodafone", "rozbaleno", "Vodafone", "Vodafone_OLKR.gdb")
vf_rows, VF = [], pd.DataFrame(index=range(len(L)))
if os.path.exists(gdb):
    vrstvy = {}
    for uk in ("CelkPocOs", "Rezid", "PracSkolDoj", "Navst"):
        vrstvy[uk] = gpd.read_file(gdb, layer=f"OLKR_katuze_20221010_20221106_B_{uk}")
    kat = vrstvy["CelkPocOs"][["KOD", "NAZEV", "geometry"]].copy()
    kat["km2"] = kat.geometry.area / 1e6
    jk = gpd.sjoin_nearest(pts, kat, how="left").drop_duplicates("lok").set_index("lok").reindex(L["lok"])
    VF["katastr"] = jk["KOD"].values
    dlouhe = {}
    for uk, g in vrstvy.items():
        sl = [c for c in g.columns if re.match(rf"^{uk}_d\d_\d+_h$", c)]
        m = g.set_index("KOD")[sl].astype(float)
        m.columns = pd.MultiIndex.from_tuples([(int(re.match(r".*_d(\d)_(\d+)_h", c).group(1)) - 1,
                                                int(re.match(r".*_d(\d)_(\d+)_h", c).group(2))) for c in sl])
        dlouhe[uk] = m
    cel = dlouhe["CelkPocOs"]
    stat = pd.DataFrame({
        "vf_hustota": cel.mean(axis=1) / kat.set_index("KOD")["km2"],
        "vf_noc_den": cel.loc[:, [(d, h) for d in range(4) for h in (2, 3)]].mean(axis=1)
                      / cel.loc[:, [(d, h) for d in range(4) for h in (10, 11, 12, 13)]].mean(axis=1),
        "vf_podil_navst": dlouhe["Navst"].mean(axis=1) / cel.mean(axis=1),
        "vf_podil_dojizd": dlouhe["PracSkolDoj"].mean(axis=1) / cel.mean(axis=1),
        "vf_vecer_den": cel.loc[:, [(d, h) for d in (4, 5) for h in (21, 22, 23)]].mean(axis=1)
                        / cel.loc[:, [(d, h) for d in range(4) for h in (10, 11, 12, 13)]].mean(axis=1),
    })
    for c in stat.columns:
        VF[c] = stat[c].reindex(VF["katastr"]).values
    for uk, m in dlouhe.items():
        rel = m.div(m.max(axis=1), axis=0).stack([0, 1]).reset_index()
        rel.columns = ["katastr", "dow", "hod", f"vf_{uk}_rel"]
        vf_rows.append(rel.set_index(["katastr", "dow", "hod"]))
    pd.concat(vf_rows, axis=1).reset_index().to_csv(os.path.join(OUT, "vodafone_hodiny.csv"), index=False)

# ---------------------------------------------------------------- 7. nehody 2025
NH = pd.DataFrame(index=range(len(L)))
nd = os.path.join(RAW, "nehody", "2025")
if os.path.exists(os.path.join(nd, "IntGPS.xls")):
    def tab(fn):
        s = open(os.path.join(nd, fn), encoding="cp1250", errors="replace").read()
        hdr = [h.strip() for h in re.findall(r"<TH>(.*?)</TH>", s)]
        return pd.DataFrame([[t.strip() for t in re.findall(r"<TD>(.*?)</TD>", tr, re.S)][:len(hdr)]
                             for tr in re.findall(r"<TR>(.*?)</TR>", s, re.S) if "<TD>" in tr], columns=hdr)
    g = tab("IntGPS.xls")
    g = g[g["h"].str.upper() == "OLOMOUC"]
    n = tab("Inehody.xls")[["p1", "p2b"]]
    g = g.merge(n, on="p1")
    gx, gy = g["e"].astype(float).values, g["d"].astype(float).values
    hodn = pd.to_numeric(g["p2b"].str[:2], errors="coerce").values
    noc = (hodn >= 22) | (hodn <= 5)
    NH["nehody_300"] = [int((np.hypot(gx - x, gy - y) <= 300).sum()) for x, y in zip(L["x"], L["y"])]
    NH["nehody_noc_500"] = [int(((np.hypot(gx - x, gy - y) <= 500) & noc).sum()) for x, y in zip(L["x"], L["y"])]

L = pd.concat([L, F, MZ, VF, NH], axis=1)
L.to_csv(os.path.join(OUT, "lokality.csv"), index=False)
hod.to_csv(os.path.join(OUT, "hodiny.csv"), index=False)
print("lokality:", L.shape, "| hodiny:", hod.shape)
print(L.groupby("zdroj").size().to_dict())
print(hod.groupby("tyden")["lok"].nunique().to_dict(), "míst s daty podle týdne")
print(L[["lok", "zdroj", "trida_max", "pruhy_max", "dist_centrum", "mz_dist", "katastr"]].head(8).to_string())
print("chybějící hodnoty:", L.isna().sum()[L.isna().sum() > 0].to_dict())
