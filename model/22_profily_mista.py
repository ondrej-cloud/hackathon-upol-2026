"""Z balíčku organizátorů (90 dopravních profilů se senzorem) udělá tabulku měřených míst pro model a spojí ji s křižovatkami.
Přidá i plánované profily bez senzoru (z původního GIS feedu), aby pro ně šel udělat odhad.

Počet aut za běžný pracovní den (Po–Čt), součet přes senzory profilu (každý senzor měří jeden směr).
Senzory s krátkým měřením se přepočítají indexem dne z dlouho měřících senzorů (kolikrát byl ten den silnější/slabší než běžný pracovní den).
Nové senzory (instalace od 22. 10. 2026) nejsou zkalibrované, jsou označené sloupcem novy=1.

Výstup: analyzy/mista_v7.csv
Použití: uv run --with pandas --with pyproj python -I 22_profily_mista.py <koren>
"""
import sys, os, re, json, warnings
import numpy as np, pandas as pd
from pyproj import Transformer

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]; D = os.path.join(ROOT, "data", "raw", "profily_hackathon", "traffic_data_olomouc_hackathon")
tk = Transformer.from_crs(4326, 5514, always_xy=True).transform
G = pd.read_csv(os.path.join(ROOT, "data", "zpracovano", "profily_dny.csv"), parse_dates=["den"])
G["uplny"] = G.n_hod >= 22            # čtvrthodiny bez aut v datech chybí, proto se úplnost dne pozná podle hodin s daty
G = G[G.uplny & (G.den >= "2026-09-01") & (G.den >= pd.to_datetime(G.datum_instalace.str[:10]))].reset_index(drop=True)
VYNECHAT = pd.to_datetime(["2026-09-28", "2026-10-28", "2026-10-29", "2026-10-30", "2026-11-16", "2026-11-17"])
bezny = (G.dow < 4) & ~G.den.isin(VYNECHAT) & (G.den >= "2026-09-07")
T = G[bezny].groupby("uuid").aut.agg(["median", "size"])
ref = T[(T["size"] >= 20) & (T["median"] >= 150)]["median"]
R = G[G.uuid.isin(ref.index)].copy(); R["pomer"] = R.aut / R.uuid.map(ref)
I = R.groupby("den").pomer.agg(["median", "size"]); I = I[I["size"] >= 8]["median"]
print(f"referenčních senzorů (aspoň 15 běžných pracovních dnů): {len(ref)}, dnů s indexem: {len(I)}")
print("index dne, ukázka:", {str(d.date())[5:]: round(v, 2) for d, v in I.tail(9).items()})
G = G[G.den.isin(I.index)].copy(); G["norm"] = G.aut / G.den.map(I); G["bezny"] = bezny[G.index]
radky = []
for u, g in G.groupby("uuid"):
    gb = g[g.bezny]
    if len(gb) >= 2:
        radky.append((u, gb.aut.median(), len(gb), "běžné pracovní dny"))
    elif len(g) >= 2:
        radky.append((u, g.norm.median(), len(g), "přepočet indexem dne"))
sen = pd.DataFrame(radky, columns=["uuid", "den_aut", "dni", "zpusob"]).set_index("uuid")
meta = pd.DataFrame(json.load(open(os.path.join(D, "metadata_jednotlivych_senzoru.json"), encoding="utf8"))).set_index("uuid")
sen = sen.join(meta[["profil_id", "profil_nazev", "pruh", "pruh_typ", "rychlostni_limit", "lat", "lon", "typ_komunikace", "silnice", "datum_instalace"]])
print(f"senzorů s odhadem: {len(sen)} ze {len(meta)} | {sen.zpusob.value_counts().to_dict()}")
# kontrola přepočtu: u referenčních senzorů odhad jen z víkendů a svátečních dnů proti skutečnému běžnému dni
kon = G[G.uuid.isin(ref.index) & ~G.bezny].groupby("uuid").norm.median()
print(f"kontrola přepočtu indexem (referenční senzory, jen z nepracovních dnů): medián odchylky {np.median(np.abs(kon / ref.reindex(kon.index) - 1)) * 100:.0f} %")


def ulice(r):
    s = str(r.silnice) if isinstance(r.silnice, str) else ""
    if s and not re.fullmatch(r"[\d ./]+", s):
        return s
    n = re.sub(r"^\d+\.?", "", str(r.profil_nazev))
    casti = [c for c in re.split(r"\.(?=\D)|\.$", n) if c and not re.search(r"Šantovka|Baumax|Haná|Envelopa|Tržnice|Východ|sport", c, re.I)]
    return re.sub(r"[\s.]*\d*$", "", " ".join(casti)).strip()


feed = {f["properties"]["id"]: f for f in json.load(open(os.path.join(D, "original_traffic_gis_feed.json"), encoding="utf8"))["features"]}
radky = []
for pid, g in sen.groupby("profil_id"):
    x, y = tk(g.lon.mean(), g.lat.mean()); r = g.iloc[0]; fp = feed[int(pid)]["properties"]
    jizdni = sum(1 for l in fp.get("lanes", []) if l.get("lane_type") == "CAR")
    radky.append(dict(lok=f"P_{int(pid)}", zdroj="profil", nazev=str(r.profil_nazev), x=x, yk=y, y=float(g.den_aut.sum()), ulice=ulice(r), smery=len(g), dni=int(g.dni.min()),
                      profil_id=int(pid), nesoumernost=float(g.den_aut.max() / max(g.den_aut.min(), 1)) if len(g) > 1 else np.nan, typ_kom=r.typ_komunikace,
                      novy=int(str(g.datum_instalace.max())[:10] >= "2026-10-01"), instalace=str(g.datum_instalace.max())[:10], zpusob="/".join(sorted(set(g.zpusob))),
                      pruhu_auta=jizdni, stav=fp.get("status"), pruh_typy="/".join(sorted(set(g.pruh_typ.fillna("?"))))))
P = pd.DataFrame(radky)
print(f"\nprofilů s měřením: {len(P)} | kalibrované (instalace do 2025): {(P.novy == 0).sum()} | nové nekalibrované (od 22. 10. 2026): {(P.novy == 1).sum()}")
print(f"senzorů na profil: {P.smery.value_counts().to_dict()} | jízdních pruhů pro auta podle evidence: {P.pruhu_auta.value_counts().to_dict()}")
print("aut za pracovní den (kvantily 10/25/50/75/90 %):", P.y.quantile([.1, .25, .5, .75, .9]).round(0).tolist(), "| pod 3000:", int((P.y < 3000).sum()), "| pod 1000:", int((P.y < 1000).sum()))
# plánované profily bez senzoru
plan = []
for pid, f in feed.items():
    if f"P_{pid}" in set(P.lok) or not f.get("geometry"):
        continue
    lon, lat = f["geometry"]["coordinates"][:2]; x, y = tk(lon, lat); fp = f["properties"]
    rn = str(fp.get("road_number") or ""); ul = rn if rn and not re.fullmatch(r"[\d ./]+", rn) else ulice(pd.Series(dict(silnice="", profil_nazev=fp["name"])))
    plan.append(dict(lok=f"P_{pid}", zdroj="plan", nazev=fp["name"], x=x, yk=y, y=1000.0, ulice=ul, smery=2, profil_id=pid, typ_kom=fp.get("road_type"), stav=fp.get("status")))
PL = pd.DataFrame(plan)
print(f"plánovaných profilů bez měření: {len(PL)} ({PL.stav.value_counts().to_dict()})")

V = pd.read_csv(os.path.join(ROOT, "analyzy", "vsechno_mista.csv"))
sem = V[V.zdroj == "semafor"][["lok", "zdroj", "nazev", "x", "yk", "y", "ulice", "smery"]]
stare = V[V.zdroj != "semafor"]; nechat = []; P["stare_y"] = np.nan; P["stare_nazev"] = ""
print("\nSROVNÁNÍ se senzory, které jsem měl dosud (stejné místo do 60 m):")
print(f"{'dosavadní místo':<44}{'dosud':>8}{'balíček':>9}{'poměr':>7}  profil v balíčku")
for _, m in stare.iterrows():
    d = np.hypot(P.x - m.x, P.yk - m.yk); i = d.idxmin()
    if d[i] <= 60:
        P.loc[i, "stare_y"] = m.y; P.loc[i, "stare_nazev"] = m.nazev[:40]
        print(f"{m.nazev[:42]:<44}{m.y:>8.0f}{P.y[i]:>9.0f}{P.y[i] / m.y:>7.2f}  {P.nazev[i]} ({P.smery[i]} senz., {'nový' if P.novy[i] else 'kalibrovaný'}, {d[i]:.0f} m)")
    else:
        nechat.append(m); print(f"{m.nazev[:42]:<44}{m.y:>8.0f}{'–':>9}{'':>7}  v balíčku není (nejbližší {P.nazev[i]} {d[i]:.0f} m)")
pom = (P.y / P.stare_y).dropna()
print(f"shoda u {len(pom)} společných míst: medián poměru {pom.median():.2f}, medián odchylky {np.median(np.abs(pom - 1)) * 100:.0f} %")
N = pd.DataFrame(nechat)[["lok", "zdroj", "nazev", "x", "yk", "y", "ulice", "smery"]] if nechat else pd.DataFrame()
if len(N):
    N["novy"] = 0
M = pd.concat([sem, P, N, PL], ignore_index=True)
M.to_csv(os.path.join(ROOT, "analyzy", "mista_v7.csv"), index=False)
print(f"\nmíst celkem: {len(M)} = {len(sem)} křižovatek + {len(P)} profilů z balíčku + {len(N)} dosavadních senzorů mimo balíček + {len(PL)} plánovaných profilů (jen pro odhad)")
pd.set_option("display.width", 250); pd.set_option("display.max_rows", 200)
print(P.sort_values("y")[["profil_id", "nazev", "ulice", "y", "smery", "pruhu_auta", "dni", "novy", "zpusob", "nesoumernost", "pruh_typy", "typ_kom"]].round(2).to_string(index=False))
