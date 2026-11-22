"""Data pro noční mapu v prezentaci: odhad provozu pro každý úsek sítě Olomouce.

1. Model naučený na všech měřených místech (stejných pět modelů a vstupy jako 23_v7_test.py) odhadne počet aut za pracovní den pro každý úsek.
2. Kde je na stejné ulici do 900 m senzor, vezme se měření (do 300 m celé, dál se plynule mísí s odhadem).
3. Výstup: prezentace/deck/data/mapa.js (window.MAPA) a analyzy/sit_odhad.csv.

Použití: uv run --with pandas --with scikit-learn --with shapely --with pyproj --with scipy python -I 29_mapa_data.py <koren>
"""
import sys, os, json, re, collections, warnings
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
from scipy.spatial import cKDTree
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, ExtraTreesRegressor
from sklearn.linear_model import LassoCV, HuberRegressor
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from spolecne import UNI, nacti_sit, norm

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]; A = os.path.join(ROOT, "analyzy"); RAW = os.path.join(ROOT, "data", "raw")
M = pd.read_csv(os.path.join(A, "v7_mista.csv")); M["je_kriz"] = (M.typ == "krizovatka").astype(int)
tr = M.skupina_test.isin(["křižovatka", "kalibrovaný", "nový"]).values
E = pd.read_csv(os.path.join(A, "v5_mista_sit.csv")); E["je_kriz"] = 0
SIMF = [c for c in M.columns if c.startswith("sim_")]
MIST = [c for c in ["linky_mhd", "obyv_150", "obyv_400", "denni_150", "denni_400", "obchod_150", "obchod_400", "park_100", "park_250", "stara_int"] + [c for c in M.columns if c.startswith("spad")] if c in M.columns]
LOGC = set(SIMF) | set(MIST) - {"linky_mhd"} | {"delka_ulice", "dist_hlavni"}
COLS = ["je_kriz"] + UNI + SIMF + MIST + ["prenos", "prenos_svet", "prenos_male", "prenos_vse"]
Xf = lambda T: np.column_stack([np.log(T[c].fillna(0).values + (30 if c.startswith("sim") else 1)) if c in LOGC else T[c].values for c in COLS])
imp = lambda: SimpleImputer(strategy="median")
PET = [lambda: make_pipeline(imp(), StandardScaler(), LassoCV(cv=5, max_iter=8000)),
       lambda: make_pipeline(imp(), StandardScaler(), HuberRegressor(alpha=3.0, max_iter=500)),
       lambda: make_pipeline(imp(), RandomForestRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       lambda: make_pipeline(imp(), ExtraTreesRegressor(400, min_samples_leaf=2, max_features=0.5, random_state=1, n_jobs=-1)),
       lambda: make_pipeline(imp(), GradientBoostingRegressor(loss="huber", n_estimators=300, max_depth=3, learning_rate=0.04, subsample=0.8, random_state=1))]
Xt, yt = Xf(M[tr]), np.log(M.y[tr].values)
E["model"] = np.exp(np.mean([mk().fit(Xt, yt).predict(Xf(E)) for mk in PET], axis=0))
E["e"] = E.lok.str[2:].astype(int)
print(f"úseků s odhadem: {len(E)}; odhad aut/den kvantily 10/50/90 %: {E.model.quantile([.1, .5, .9]).round(0).tolist()}")

S = nacti_sit(os.path.join(RAW, "osm", "silnice.json"), 5514); segs = S["segs"]; tk = S["tk"]
cx, cy = tk(17.2509, 49.5938)
# vyhlazení odhadu podél pojmenované ulice (medián úseků téže ulice do 300 m)
kd = cKDTree(E[["x", "yk"]].values); jm = E.e.map(lambda e: segs[e]["name"]).values; mod = E.model.values.copy(); hlad = mod.copy()
for i, okoli in enumerate(kd.query_ball_point(E[["x", "yk"]].values, 300)):
    if jm[i]:
        stejne = [j for j in okoli if jm[j] == jm[i]]
        hlad[i] = np.exp(np.median(np.log(mod[stejne])))
E["odhad"] = hlad
# měření na stejné ulici
U = M[M.skupina_test.isin(["kalibrovaný", "nový"])].copy()
E["zdroj"] = 0; E["mereni"] = np.nan; E["senzor"] = ""
for _, m in U.iterrows():
    slova = [w for w in norm(m.ulice if isinstance(m.ulice, str) else "").split() if len(w) >= 4]
    if not slova:
        continue
    key = max(slova, key=len)
    d = np.hypot(E.x - m.x, E.yk - m.yk).values
    for i in np.where((d <= 900) & np.array([key in j for j in jm]))[0]:
        w = float(np.clip((900 - d[i]) / 600, 0, 1))
        if np.isnan(E.mereni.values[i]) or d[i] < E.loc[E.index[i], "_d"]:
            E.loc[E.index[i], ["mereni", "_w", "_d", "senzor"]] = [m.y, w, d[i], str(m.nazev)]
maji = E.mereni.notna()
E.loc[maji, "odhad"] = np.exp(E._w[maji] * np.log(E.mereni[maji]) + (1 - E._w[maji]) * np.log(E.odhad[maji]))
E.loc[maji, "zdroj"] = np.where(E._w[maji] >= 0.999, 1, 2)
print(f"úseků s měřením na stejné ulici do 300 m: {(E.zdroj == 1).sum()}, smíšených (300–900 m): {(E.zdroj == 2).sum()}, jen model: {(E.zdroj == 0).sum()}")
# celostátní sčítání dopravy ŘSD 2025 (73 úseků v Olomouci, všechna vozidla za 24 h): na úsecích hlavní sítě, kde není městský senzor, má přednost před odhadem.
# Model se učil na ulicích do 17 tisíc aut denně, takže průtahy I/35 a I/46 a dálnice sám podhodnocuje.
from shapely.geometry import shape, Point, LineString
from shapely.ops import transform as _tr
from shapely.strtree import STRtree
csd = [(_tr(lambda x, y, z=None: tk(x, y), shape(f["geometry"])), f["properties"]) for f in json.load(open(os.path.join(RAW, "prenos", "csd2025_olomouc.geojson"), encoding="utf8"))["features"] if f["properties"].get("SV")]
cs = STRtree([c[0] for c in csd])
def smer(g, pt):
    d = g.project(pt); a, b = g.interpolate(max(0, d - 15)), g.interpolate(min(g.length, d + 15))
    return np.degrees(np.arctan2(b.y - a.y, b.x - a.x)) % 180
def csd_u(pt, uhel_useku=None, r=30):
    nej = None
    for i in cs.query(pt.buffer(r)):
        g = min(getattr(csd[i][0], "geoms", [csd[i][0]]), key=lambda q: q.distance(pt)); d = g.distance(pt)
        if d <= r and (uhel_useku is None or min(abs(smer(g, pt) - uhel_useku), 180 - abs(smer(g, pt) - uhel_useku)) <= 30) and (nej is None or d < nej[0]):
            nej = (d, csd[i][1])
    return nej[1] if nej else None
print("\nKONTROLA: městské senzory × sčítání ŘSD 2025 na stejném místě (do 30 m)")
for m in U.sort_values("y", ascending=False).itertuples():
    c = csd_u(Point(m.x, m.yk))
    if c and (m.typ_kom == "SECONDARY_ROAD" or m.trida >= 4):
        print(f"  {str(m.nazev)[:30]:<32} senzor {m.y:>7.0f}   ŘSD {c['SV']:>6} (silnice {c['PSILNICE']}, úsek {c['CIS_SU']})   poměr {m.y / c['SV']:.2f}")
E["csd"] = np.nan; n3 = 0
for i, r in enumerate(E.itertuples()):
    if r.trida >= 3:
        g = S["geom"][r.e]; c0, c1 = g.coords[0], g.coords[-1]
        c = csd_u(Point(r.x, r.yk), np.degrees(np.arctan2(c1[1] - c0[1], c1[0] - c0[0])) % 180)
        if c:
            E.loc[E.index[i], "csd"] = c["SV"] / (2 if segs[r.e]["one"] else 1)
# nezávislá kontrola modelu na hlavní síti: sčítání ŘSD v Olomouci se k učení nepoužilo (jen obousměrné úseky, jedna hodnota za sčítací úsek)
_c = []
for i, r in enumerate(E.itertuples()):
    if r.csd == r.csd and not segs[r.e]["one"]:
        _c.append((r.csd, r.model, r.trida))
_c = pd.DataFrame(_c, columns=["sv", "model", "trida"]).groupby("sv").agg(model=("model", "median"), trida=("trida", "max"), n=("model", "size")).reset_index()
_e = (_c.model / _c.sv - 1).abs() * 100
print(f"KONTROLA MODELU proti sčítání ŘSD 2025 ({len(_c)} sčítacích úseků s obousměrnou silnicí): medián chyby {_e.median():.0f} %, do ±20 % {100 * (_e <= 20).mean():.0f} %, do ±30 % {100 * (_e <= 30).mean():.0f} %, medián poměru {(_c.model / _c.sv).median():.2f}")
for lo, hi in ((0, 8000), (8000, 20000), (20000, 99999)):
    g = _c[(_c.sv >= lo) & (_c.sv < hi)]
    if len(g):
        print(f"    sčítání {lo}–{hi} aut: úseků {len(g)}, medián chyby {((g.model / g.sv - 1).abs() * 100).median():.0f} %, medián poměru {(g.model / g.sv).median():.2f}")
ma = E.csd.notna() & (E.zdroj != 1)
E.loc[ma, "odhad"] = E.csd[ma]; E.loc[ma, "zdroj"] = 3
print(f"úseků se sčítáním ŘSD 2025: {int(E.csd.notna().sum())}, z toho použito (není tam městský senzor): {int(ma.sum())}; model tam říkal mediánem {np.median(E.model[ma] / E.csd[ma]):.2f}× sčítání")
E["druh"] = np.select([E.trida >= 4, E.trida == 3], [2, 1], 0)            # 2 hlavní, 1 sběrná, 0 místní
print("km sítě podle druhu a zdroje:", {f"{['místní', 'sběrná', 'hlavní'][int(d)]}/{['model', 'senzor', 'směs', 'ŘSD'][int(z)]}": round(float(g.e.map(lambda e: S['len'][e]).sum()) / 1000, 1) for (d, z), g in E.groupby(["druh", "zdroj"])})

# nejistota odhadu podle druhu ulice: kvantily poměru měření / odhad z testu (každé místo odhadnuto bez sebe)
Um = U.assign(druh=np.select([(U.trida >= 4) | (U.typ_kom == "SECONDARY_ROAD"), U.trida == 3], [2, 1], 0), pomer=U.y / U.odhad_B)
pasmo = {int(d): [round(float(q), 2) for q in g.pomer.quantile([0.1, 0.25, 0.75, 0.9])] for d, g in Um.groupby("druh")}
print("pásmo nejistoty (měření/odhad, kvantily 10/25/75/90 %) místní, sběrná, hlavní:", pasmo)

# typický průběh dne podle druhu ulice (podíl hodiny na dni)
UL = json.load(open(os.path.join(ROOT, "prezentace", "data", "ulice.json"), encoding="utf8"))["ulice"]
dr = Um.set_index("profil_id").druh
prof = {}
for d in (0, 1, 2):
    P = np.array([np.array(u["aut_za_hodinu"]) / max(1, sum(u["aut_za_hodinu"])) for u in UL if dr.get(u["profil_id"], -1) == d and sum(u["aut_za_hodinu"]) > 200])
    p = np.median(P, axis=0); prof[d] = [round(float(v), 4) for v in p / p.sum()]
    print(f"průběh dne, druh {d}: ulic {len(P)}, špička {max(prof[d]):.3f} v {int(np.argmax(prof[d]))}:00, ve 3:00 {prof[d][3]:.4f}")

# jména ulic s diakritikou
orig = collections.defaultdict(collections.Counter)
for el in json.load(open(os.path.join(RAW, "osm", "silnice.json"), encoding="utf8"))["elements"]:
    n = el.get("tags", {}).get("name")
    if n:
        orig[norm(n)][n] += 1
jmena = [""]; idx = {"": 0}
def jmeno_i(n):
    if n not in idx:
        idx[n] = len(jmena); jmena.append(orig[n].most_common(1)[0][0] if n in orig else n)
    return idx[n]
R = lambda v: int(round(v))
useky = []
for r in E.itertuples():
    s = segs[r.e]; c = list(S["geom"][r.e].coords)
    pruhy = s.get("lanes"); pruhy = int(pruhy) if pruhy == pruhy and pruhy else 0
    useky.append([int(r.trida), pruhy, int(bool(s["one"])), jmeno_i(s["name"]), R(r.odhad), int(r.zdroj), [R(v) for p in c for v in (p[0] - cx, p[1] - cy)]])
# budovy: střed, plocha, patra, natočení podle nejbližší ulice
B = pd.DataFrame(json.load(open(os.path.join(RAW, "osm", "olomouc_budovy.json")))); B = B[B.m2 >= 40]
uhel = np.array([np.degrees(np.arctan2(S["geom"][e].coords[-1][1] - S["geom"][e].coords[0][1], S["geom"][e].coords[-1][0] - S["geom"][e].coords[0][0])) % 180 for e in E.e])
_, bi = kd.query(B[["x", "y"]].values)
PATRA = {"apartments": 5, "residential": 4, "dormitory": 5, "house": 2, "detached": 2, "yes": 2, "hotel": 4, "office": 4, "commercial": 2, "retail": 1, "industrial": 2, "school": 3, "university": 4, "hospital": 4, "church": 6, "cathedral": 10}
def patra(p, t):
    try:
        v = float(str(p).replace(",", "."))
        if 0 < v < 40:
            return v
    except Exception:
        pass
    return PATRA.get(t, 2)
budovy = [[R(x - cx), R(y - cy), R(m2), R(patra(p, t) * 3.2), R(uhel[i])] for x, y, m2, p, t, i in zip(B.x, B.y, B.m2, B.patra, B.typ, bi)]
senzory = [dict(id=str(m.lok), nazev=str(m.nazev), x=R(m.x - cx), y=R(m.yk - cy), aut_den=R(m.y), typ="křižovatka" if m.skupina_test == "křižovatka" else "senzor",
                novy=bool(m.skupina_test == "nový"), profil_id=(int(m.profil_id) if m.profil_id == m.profil_id else None))
           for m in M[tr].itertuples()]
PL = pd.read_csv(os.path.join(A, "profily_planovane_odhad.csv"))
planovane = [dict(nazev=str(p.nazev), x=R(p.x - cx), y=R(p.yk - cy), odhad=R(p.odhad)) for p in PL.itertuples()]
# Zimní stadion = těžiště haly z OSM (way 52954596, Hynaisova 1091/9a) → [-408, 418]; dřívější (49.5995, 17.2440) ležel na hřištích severně od plaveckého stadionu
mista = {k: [R(tk(lo, la)[0] - cx), R(tk(lo, la)[1] - cy)] for k, (la, lo) in {"Senzor 17. listopadu": (49.594445, 17.264594), "Andrův stadion": (49.6000, 17.2483), "Zimní stadion": (49.59718, 17.244704),
                                                                              "Výstaviště Flora": (49.5893, 17.2452), "Horní náměstí": (49.5938, 17.2509)}.items()}
mista["Přírodovědecká fakulta UP"] = [R(-546291.55 - cx), R(-1121728.32 - cy)]          # adresní bod 17. listopadu 1192/12 (RÚIAN)
out = dict(popis="Souřadnice v metrech od Horního náměstí (x na východ, y na sever). useky: [třída 0–5 (0–2 místní, 3 sběrná, 4–5 hlavní), pruhy podle mapy (0 = neznámo), jednosměrka, index do jmena, "
                 "aut za pracovní den v obou směrech, zdroj (0 odhad modelu, 1 měřeno městským senzorem na téže ulici do 300 m, 2 směs měření a odhadu, 3 celostátní sčítání ŘSD 2025), [x1,y1,x2,y2,…]]. U jednosměrných úseků (půlka rozdělené silnice) je počet aut jen za ten směr. "
                 "budovy: [x, y, plocha m2, výška m, natočení ve stupních]. prubeh_dne[druh] = podíl každé hodiny na denním počtu (druh 0 místní, 1 sběrná, 2 hlavní). "
                 "pasmo[druh] = kvantily 10/25/75/90 % poměru skutečnost/odhad u úseků bez senzoru.",
           jmena=jmena, useky=useky, budovy=budovy, senzory=senzory, planovane=planovane, mista=mista, prubeh_dne=prof, pasmo=pasmo)
os.makedirs(os.path.join(ROOT, "prezentace", "deck", "data"), exist_ok=True)
cil = os.path.join(ROOT, "prezentace", "deck", "data", "mapa.js")
open(cil, "w", encoding="utf8").write("/* vygenerováno skriptem model/29_mapa_data.py, neupravovat ručně */\nwindow.MAPA = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
E.assign(ulice=[jmena[jmeno_i(segs[e]["name"])] for e in E.e], delka_m=[round(float(S["len"][e])) for e in E.e])[["e", "ulice", "trida", "druh", "delka_m", "x", "yk", "model", "odhad", "zdroj", "mereni", "senzor", "csd"]].round(1).to_csv(os.path.join(A, "sit_odhad.csv"), index=False)
print(f"mapa.js: {os.path.getsize(cil) / 1e6:.2f} MB, úseků {len(useky)}, budov {len(budovy)}, senzorů a křižovatek {len(senzory)}, plánovaných {len(planovane)}, jmen {len(jmena)}")
print("rozsah sítě v metrech: x", R(min(min(u[6][0::2]) for u in useky)), R(max(max(u[6][0::2]) for u in useky)), "| y", R(min(min(u[6][1::2]) for u in useky)), R(max(max(u[6][1::2]) for u in useky)))
for n in ("17. listopadu", "Polská", "tř. Míru", "Wolkerova", "Tovární", "Jungmannova", "Šmeralova"):
    g = E[[jmena[jmeno_i(segs[e]["name"])] == n for e in E.e]]
    if len(g):
        print(f"  {n:<16} úseků {len(g):>3}, aut/den medián {g.odhad.median():>7.0f} (min {g.odhad.min():.0f}, max {g.odhad.max():.0f}), zdroje {g.zdroj.value_counts().to_dict()}")
