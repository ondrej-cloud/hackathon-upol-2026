"""Projeví se uzavírky v datech senzorů? Porovnání týdnů s uzavírkou a bez ní u měřených míst v okolí.

Použití: uv run --with pandas --with pyproj python -I 06_uzavirky.py <koren projektu>
"""
import sys, os, json, glob, re
import numpy as np, pandas as pd
from pyproj import Transformer

ROOT = sys.argv[1]
tk = Transformer.from_crs(4326, 5514, always_xy=True).transform
ev = []
for f in sorted(glob.glob(os.path.join(ROOT, "data/raw/invipo/udalosti_*.json"))):
    for x in json.load(open(f))["data"]:
        p = x["properties"]; g = x.get("geometry") or {}
        c = g.get("coordinates")
        if g.get("type") != "Point" or not c:
            continue
        ev.append(dict(id=p["id"], typ=p["type"], popis=p.get("description") or "", od=p.get("from"), do=p.get("to"),
                       lon=c[0], lat=c[1], dulezita=p.get("important")))
E = pd.DataFrame(ev)
E["od"] = pd.to_datetime(E["od"], utc=True).dt.tz_convert("Europe/Prague").dt.tz_localize(None)
E["do"] = pd.to_datetime(E["do"], utc=True).dt.tz_convert("Europe/Prague").dt.tz_localize(None)
print("událostí:", len(E), "| typy:", E.typ.value_counts().to_dict())
E["x"], E["y"] = zip(*[tk(a, b) for a, b in zip(E.lon, E.lat)])
cx, cy = tk(17.2509, 49.5938)
E = E[np.hypot(E.x - cx, E.y - cy) <= 4500]
E["ulice"] = E.popis.str.extract(r"^(?:ulice |silnice )?([^,]+),")[0]
E["dni"] = (E["do"] - E["od"]).dt.total_seconds() / 86400
U = E[E.typ.isin(["Closure", "Roadworks"])].sort_values("od").drop_duplicates(["ulice", "od", "do"])
print("ve městě (do 4,5 km od centra):", len(E), "| uzavírek a prací na silnici (unikátních):", len(U),
      "| z toho úplných uzavírek:", int(U.popis.str.contains("uzavřeno|Úplná uzavírka", case=False).sum()))
print("délka trvání uzavírek ve dnech: medián", round(U.dni.median(), 1), "| do 1 dne:", int((U.dni <= 1).sum()), "| nad 7 dní:", int((U.dni > 7).sum()))

H = pd.read_csv(os.path.join(ROOT, "data/zpracovano/hodiny.csv"))
L = pd.read_csv(os.path.join(ROOT, "data/zpracovano/lokality.csv"))
TYD = {1: ("2026-06-08", "2026-06-11"), 2: ("2026-09-14", "2026-09-17"), 3: ("2026-10-05", "2026-10-08"), 4: ("2026-11-09", "2026-11-12")}
D = H[(H.dow < 4) & H.hod.between(6, 19)].groupby(["lok", "tyden"]).voz_h.mean().unstack()   # průměr voz/h, Po–Čt 6–20 h
D = D.dropna(thresh=3)
I = D.div(D.mean(axis=1), axis=0)
I = I.div(I.median(), axis=1)        # odečíst celoměstský posun mezi týdny (sezóna)
print("\nměřených míst s aspoň 3 týdny:", len(I), "| běžný rozptyl indexu mezi týdny (bez vlivu města): směr. odchylka",
      round(float(np.nanstd(I.values - 1)) * 100, 1), "%")

def aktivni(u):
    a, b = [], []
    for t, (p, k) in TYD.items():
        p, k = pd.Timestamp(p), pd.Timestamp(k) + pd.Timedelta(hours=23)
        if u.od <= p + pd.Timedelta(hours=12) and u.do >= k - pd.Timedelta(hours=12):
            a.append(t)
        elif u.do < p or u.od > k:
            b.append(t)
    return a, b

rows = []
Lx = L.set_index("lok")
uplne = U[U.popis.str.contains("uzavřeno|Úplná uzavírka", case=False) & (U.dni >= 3)]
for _, u in uplne.iterrows():
    a, b = aktivni(u)
    if not a or not b:
        continue
    for lok in I.index:
        d = float(np.hypot(Lx.x[lok] - u.x, Lx.y[lok] - u.y))
        if d > 1500:
            continue
        va, vb = I.loc[lok, a].mean(), I.loc[lok, b].mean()
        if np.isnan(va) or np.isnan(vb):
            continue
        rows.append(dict(uzavirka=u.ulice, od=u.od.date(), do=u.do.date(), misto=Lx.nazev[lok][:36], vzdal_m=round(d),
                         tydny_s=a, tydny_bez=b, zmena=100 * (va / vb - 1)))
R = pd.DataFrame(rows)
print("úplných uzavírek delších než 3 dny, které pokrývají některý měřený týden a jiný ne:", R.uzavirka.nunique() if len(R) else 0)
if len(R):
    R["pasmo"] = pd.cut(R.vzdal_m, [0, 300, 700, 1500], labels=["do 300 m", "300–700 m", "700–1500 m"])
    s = R.groupby("pasmo", observed=True).zmena.agg(n="count", median_abs=lambda v: np.median(np.abs(v)), podil_nad_15=lambda v: 100 * np.mean(np.abs(v) > 15),
                                                     median="median")
    print("\nzměna provozu na měřeném místě v týdnech s uzavírkou proti týdnům bez ní (%, po odečtení posunu města):")
    print(s.round(1).to_string())
    pd.set_option("display.width", 220)
    print("\nnejvětší změny:")
    print(R.reindex(R.zmena.abs().sort_values(ascending=False).index).head(14)[["uzavirka", "od", "do", "misto", "vzdal_m", "zmena"]].round(0).to_string(index=False))
R.to_csv(os.path.join(ROOT, "analyzy", "uzavirky_vliv.csv"), index=False)

# jednotlivé skoky: co bylo v okolí v daný den?
print("\nco hlásí seznam událostí u největších jednodenních skoků:")
for nazev, den, klic in (("126 Brunclíkova x Přerovská", "2026-10-08", "126 Brun"), ("105 Kosmonautů x Wittgensteinova", "2026-11-15", "105 Kos"), ("křižovatky 13. 6. večer (např. 136 Foerstrova)", "2026-06-13", "136 Foer")):
    lok = L[L.nazev.str.startswith(klic)].iloc[0]
    d0 = pd.Timestamp(den)
    m = E[(E.od <= d0 + pd.Timedelta(days=1)) & (E["do"] >= d0) & (np.hypot(E.x - lok.x, E.y - lok.y) <= 1200) & (E.dni <= 3)]
    print(f"- {nazev}, {den}: krátkých událostí do 1,2 km: {len(m)}")
    for _, r in m.drop_duplicates("popis").head(4).iterrows():
        print("    ", r.typ, "|", r.popis[:170])
