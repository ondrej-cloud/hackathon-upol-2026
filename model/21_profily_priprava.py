"""Balíček organizátorů „traffic_data_olomouc_hackathon“: 167 senzorů na 90 dopravních profilech, 15minutová data.
Udělá tabulku profilů: poloha, počet aut za pracovní den (oba směry), počet dnů měření, hodinový profil.

Použití: uv run --with pandas python -I 21_profily_priprava.py <koren>
"""
import sys, os, json, glob, warnings
import numpy as np, pandas as pd

warnings.filterwarnings("ignore")
ROOT = sys.argv[1]; D = os.path.join(ROOT, "data", "raw", "profily_hackathon", "traffic_data_olomouc_hackathon")
SVATKY = pd.to_datetime(["2026-05-01", "2026-05-08", "2026-07-05", "2026-07-06", "2026-09-28", "2026-10-28", "2026-11-17"]).date
meta = pd.DataFrame(json.load(open(os.path.join(D, "metadata_jednotlivych_senzoru.json"), encoding="utf8")))
radky, hodiny = [], []
for f in sorted(glob.glob(os.path.join(D, "senzory_15m", "*.csv"))):
    d = pd.read_csv(f, usecols=["cas", "uuid", "intenzita_celkem", "smer_hlavni", "smer_protismer", "delka_kategorie_2", "delka_kategorie_3",
                                "rychlost_kategorie_0", "rychlost_kategorie_1", "rychlost_kategorie_2", "rychlost_kategorie_3"])
    if d.empty:
        continue
    t = pd.to_datetime(d.cas, utc=True, format="ISO8601").dt.tz_convert("Europe/Prague").dt.tz_localize(None)
    d["den"] = t.dt.normalize(); d["hod"] = t.dt.hour
    d = d[d.den >= "2026-04-01"]                       # jen letošek od dubna (stejné období jako ostatní zdroje)
    if d.empty:
        continue
    g = d.groupby("den").agg(n=("intenzita_celkem", "size"), n_hod=("hod", "nunique"), aut=("intenzita_celkem", "sum"), hl=("smer_hlavni", "sum"), pr=("smer_protismer", "sum"),
                             tezka=("delka_kategorie_2", "sum"), soupr=("delka_kategorie_3", "sum"), r0=("rychlost_kategorie_0", "sum"), r1=("rychlost_kategorie_1", "sum"),
                             r2=("rychlost_kategorie_2", "sum"), r3=("rychlost_kategorie_3", "sum")).reset_index()
    g["uuid"] = d.uuid.iloc[0]; radky.append(g)
    h = d.groupby(["den", "hod"]).intenzita_celkem.agg(["sum", "size"]).reset_index(); h["uuid"] = d.uuid.iloc[0]; hodiny.append(h)
G = pd.concat(radky).merge(meta[["uuid", "profil_id", "profil_nazev", "pruh", "pruh_typ", "rychlostni_limit", "azimut", "lat", "lon", "typ_komunikace", "datum_instalace", "silnice"]], on="uuid")
G["dow"] = G.den.dt.dayofweek; G["uplny"] = (G.n >= 88) & (G.n_hod >= 23)          # úplný den: aspoň 88 z 96 čtvrthodin
print(f"senzorů s daty: {G.uuid.nunique()}, profilů: {G.profil_id.nunique()}, období {G.den.min().date()} až {G.den.max().date()}")
# podíl protisměru u senzoru: počítá senzor jeden směr, nebo oba?
s = G[G.uplny].groupby("uuid").agg(aut=("aut", "sum"), pr=("pr", "sum"), dni=("den", "nunique")).join(meta.set_index("uuid")[["profil_id", "profil_nazev", "pruh", "pruh_typ"]])
s["podil_protismeru"] = s.pr / s.aut
print("podíl protisměru u senzoru (kvantily 10/50/90 %):", s.podil_protismeru.quantile([.1, .5, .9]).round(3).tolist())
print("senzorů na profil:", s.groupby("profil_id").size().value_counts().to_dict())
print("typ pruhu × medián podílu protisměru:", s.groupby("pruh_typ", dropna=False).podil_protismeru.median().round(3).to_dict())
print("úplných dnů měření na senzor (kvantily 10/50/90 %):", s.dni.quantile([.1, .5, .9]).tolist(), "| senzorů s méně než 4 úplnými dny:", int((s.dni < 4).sum()))
G.to_csv(os.path.join(ROOT, "data", "zpracovano", "profily_dny.csv"), index=False)
pd.concat(hodiny).to_csv(os.path.join(ROOT, "data", "zpracovano", "profily_hodiny.csv"), index=False)
print(s.sort_values("profil_id").head(40).to_string())
