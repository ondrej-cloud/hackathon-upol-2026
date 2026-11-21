"""Nehody přepočtené na počet aut: riziko křižovatek se semafory po hodinách.

Nehody: Policie ČR 2023–2025 (GPS, čas), nezávislý test: dopravní události NDIC 25. 5.–20. 11. 2026.
Expozice: počet aut vjíždějících do křižovatky z detektorů na semaforech (typický týden).

Použití: uv run --with pandas --with scipy python -I 08_nehody_na_auto.py <koren projektu>
"""
import sys, os, re, json, glob
import numpy as np, pandas as pd
from zoneinfo import ZoneInfo
from scipy.stats import spearmanr, poisson
from pyproj import Transformer

ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "data", "raw")
PRG = ZoneInfo("Europe/Prague")
R_M = 100  # nehoda patří ke křižovatce, když je do 100 m


def tab(path):
    s = open(path, encoding="cp1250", errors="replace").read()
    hdr = [h.strip() for h in re.findall(r"<TH>(.*?)</TH>", s)]
    return pd.DataFrame([[t.strip() for t in re.findall(r"<TD>(.*?)</TD>", tr, re.S)][:len(hdr)]
                         for tr in re.findall(r"<TR>(.*?)</TR>", s, re.S) if "<TD>" in tr], columns=hdr)


N = []
for rok in (2023, 2024, 2025):
    g = tab(os.path.join(RAW, "nehody", str(rok), "IntGPS.xls"))
    g = g[g["h"].str.upper() == "OLOMOUC"][["p1", "d", "e"]]
    n = tab(os.path.join(RAW, "nehody", str(rok), "Inehody.xls"))
    n = n[[c for c in ("p1", "p2a", "p2b", "p6", "p13a", "p13b", "p13c") if c in n.columns]]
    m = g.merge(n, on="p1"); m["rok"] = rok
    N.append(m)
N = pd.concat(N, ignore_index=True)
N["x"], N["y"] = N["e"].astype(float), N["d"].astype(float)
N["hod"] = pd.to_numeric(N["p2b"].str[:2], errors="coerce")
N.loc[N["hod"] > 23, "hod"] = np.nan
for c in ("p13a", "p13b", "p13c"):
    N[c] = pd.to_numeric(N[c], errors="coerce").fillna(0)
N["jizdni"] = N["p6"] != "2"   # bez nárazů do zaparkovaných aut
print("nehody v Olomouci 2023–2025:", N.groupby("rok").size().to_dict(), "| jízdních (bez zaparkovaných):", int(N.jizdni.sum()),
      "| usmrceno", int(N.p13a.sum()), "těžce", int(N.p13b.sum()), "lehce", int(N.p13c.sum()))

L = pd.read_csv(os.path.join(ROOT, "data/zpracovano/lokality.csv"))
L = L[L.zdroj == "semafor"].reset_index(drop=True)
radice = {r["id"][-6:]: r for r in json.load(open(os.path.join(RAW, "invipo", "radice.json")))["data"]}

# expozice: součet přes vjezdové pruhy (pro každou signální skupinu a pruh jeden detektor: ten s nejvyšším počtem)
exp_rows = []
for _, l in L.iterrows():
    r = radice[l.lok[2:]]
    jm = {d["no"]: d["name"] for d in (r.get("meta") or {}).get("detectors") or []}
    d = pd.read_csv(os.path.join(RAW, "invipo", "detektory_hod", r["id"] + ".csv")).dropna(subset=["voz_h"])
    d["jmeno"] = d["detektor"].map(jm).fillna("?")
    d = d[d["jmeno"].str.match(r"^[Dd][Vv][A-Za-z]") & ~d["jmeno"].str.contains("udp|Zel", case=False)]
    t = pd.to_datetime(d["hodina_utc"], format="%Y-%m-%dT%H", utc=True).dt.tz_convert(PRG)
    d["hod"], d["dow"], d["datum"] = t.dt.hour, t.dt.day_of_week, t.dt.date
    ok = d.groupby("detektor").voz_h.agg(["max", "size"])
    d = d[d.detektor.isin(ok[(ok["max"] <= 2200) & (ok["max"] >= 20) & (ok["size"] >= 120)].index)]
    if d.empty:
        continue
    def klic(n):
        m = re.match(r"^[Dd][Vv]([A-Za-z])(\d)?(\d)?", n)
        return m.group(1).upper() + ("_" + m.group(3) if m.group(3) else "")
    d["pruh"] = d["jmeno"].map(klic)
    typ = d.groupby(["pruh", "detektor", "dow", "hod"]).voz_h.median().reset_index()
    pruh = typ.groupby(["pruh", "dow", "hod"]).voz_h.max().reset_index()       # jeden detektor na pruh
    tot = pruh.groupby(["dow", "hod"]).voz_h.sum().unstack("hod")               # voz/h vjíždějících do křižovatky
    tyden = tot.sum().sum()                                                      # aut za typický týden
    exp_rows.append(dict(lok=l.lok, mil_aut_rok=tyden * 52 / 1e6, pruhu=pruh.pruh.nunique(),
                         **{f"h{h}": tot[h].sum() * 52 / 1e6 for h in tot.columns}))
X = pd.DataFrame(exp_rows).merge(L[["lok", "nazev", "x", "y"]], on="lok")

def pocet(df):
    return np.array([int((np.hypot(df.x - a, df.y - b) <= R_M).sum()) for a, b in zip(X.x, X.y)])
J = N[N.jizdni]
for rok in (2023, 2024, 2025):
    X[f"n{rok}"] = pocet(J[J.rok == rok])
X["n3"] = X[["n2023", "n2024", "n2025"]].sum(axis=1)
X["zraneni3"] = [float(J[(np.hypot(J.x - a, J.y - b) <= R_M)][["p13a", "p13b", "p13c"]].sum().sum()) for a, b in zip(X.x, X.y)]
X["na_mil"] = X.n3 / (3 * X.mil_aut_rok)
print(f"\nkřižovatek se semafory s daty: {len(X)} | jízdních nehod do {R_M} m za 3 roky: {int(X.n3.sum())} "
      f"({100 * X.n3.sum() / len(J):.0f} % všech jízdních nehod ve městě) | zraněných {int(X.zraneni3.sum())}")
print(f"průměrně {X.n3.sum() / (3 * X.mil_aut_rok.sum()):.2f} nehody na milion vjíždějících aut; rozsah mezi křižovatkami {X.na_mil.min():.2f}–{X.na_mil.max():.2f}")

# test 2026: NDIC
tk = Transformer.from_crs(4326, 5514, always_xy=True).transform
ev = []
for f in sorted(glob.glob(os.path.join(RAW, "invipo", "udalosti_*.json"))):
    for x in json.load(open(f))["data"]:
        p = x["properties"]; c = (x.get("geometry") or {}).get("coordinates")
        if p["type"] == "Accident" and c:
            ev.append((p["id"], p.get("from"), *tk(c[0], c[1])))
A = pd.DataFrame(ev, columns=["id", "od", "x", "y"]).drop_duplicates("id")
A["od"] = pd.to_datetime(A["od"], utc=True).dt.tz_convert(PRG)
A = A.drop_duplicates(subset=["od", "x", "y"])
X["n2026"] = pocet(A)
print(f"nehod v seznamu NDIC 25. 5.–20. 11. 2026: {len(A)}, z toho do {R_M} m od křižovatek: {int(X.n2026.sum())}")

def sp(a, b):
    r, p = spearmanr(a, b); return f"{r:+.2f} (p={p:.3f})"
print("\nSTABILITA A TEST NA DATECH, KTERÁ MODEL NEVIDĚL (Spearmanova korelace pořadí křižovatek)")
print("  počet aut × počet nehod 2023–25:             ", sp(X.mil_aut_rok, X.n3))
print("  nehody 2023 × nehody 2024–25:                ", sp(X.n2023, X.n2024 + X.n2025))
r23 = X.n2023 / X.mil_aut_rok; r45 = (X.n2024 + X.n2025) / (2 * X.mil_aut_rok)
print("  riziko na auto 2023 × riziko na auto 2024–25:", sp(r23, r45))
print("  nehody 2023–25 × nehody NDIC 2026:           ", sp(X.n3, X.n2026))
print("  riziko na auto 2023–25 × riziko NDIC 2026:   ", sp(X.na_mil, X.n2026 / X.mil_aut_rok))
print("  jen počet aut × nehody NDIC 2026:            ", sp(X.mil_aut_rok, X.n2026))

# riziko podle hodiny
bl = J[[ (np.hypot(X.x - a, X.y - b) <= R_M).any() for a, b in zip(J.x, J.y)]]
bh = bl.dropna(subset=["hod"])
hc = [c for c in X.columns if re.match(r"^h\d+$", c)]
expo_h = X[hc].sum(); expo_h.index = [int(c[1:]) for c in hc]
print(f"\nRIZIKO PODLE HODINY (nehody u křižovatek se známým časem: {len(bh)} z {len(bl)})")
print(f"{'hodiny':<10}{'nehod za 3 roky':>17}{'mil. aut za rok':>17}{'nehod na mil. aut':>19}")
for nazev, hs in (("0–5", range(0, 5)), ("5–9", range(5, 9)), ("9–14", range(9, 14)), ("14–18", range(14, 18)), ("18–22", range(18, 22)), ("22–24", range(22, 24))):
    n = int(bh.hod.isin(list(hs)).sum()); e = float(expo_h.reindex(list(hs)).sum())
    print(f"{nazev:<10}{n:>17}{e:>17.1f}{n / (3 * e):>19.2f}")

pd.set_option("display.width", 230)
X["int90"] = [f"{poisson.ppf(0.05, max(n, 0.01)) / (3 * e):.2f}–{poisson.ppf(0.95, max(n, 0.01)) / (3 * e):.2f}" for n, e in zip(X.n3, X.mil_aut_rok)]
X["nazev"] = X.nazev.str[:40]
print("\nKŘIŽOVATKY PODLE RIZIKA NA AUTO (nehody 2023–25 na milion vjíždějících aut)")
print(X.sort_values("na_mil", ascending=False)[["nazev", "mil_aut_rok", "n3", "zraneni3", "na_mil", "int90", "n2026"]].round(2).to_string(index=False))
X.drop(columns=hc).to_csv(os.path.join(ROOT, "analyzy", "nehody_na_auto.csv"), index=False)
