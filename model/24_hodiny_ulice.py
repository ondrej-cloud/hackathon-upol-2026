"""Hodinová chyba na ulicích se senzorem (předpověď na další dny) a bez senzoru (odhad denního počtu × typický průběh dne).

Použití: uv run --with pandas python -I 24_hodiny_ulice.py <koren>
"""
import sys, os, warnings
import numpy as np, pandas as pd
warnings.filterwarnings("ignore")
R = sys.argv[1]
Dn = pd.read_csv(os.path.join(R, "data/zpracovano/profily_dny.csv"), parse_dates=["den"])
Dn = Dn[(Dn.n_hod >= 22) & (Dn.den >= pd.to_datetime(Dn.datum_instalace.str[:10])) & (Dn.den >= "2026-04-01")]
H = pd.read_csv(os.path.join(R, "data/zpracovano/profily_hodiny.csv"), parse_dates=["den"])
H = H.merge(Dn[["uuid", "den", "profil_id"]], on=["uuid", "den"])                     # jen úplné dny po instalaci
ns = Dn.groupby("profil_id").uuid.nunique(); k = Dn.groupby(["profil_id", "den"]).uuid.nunique().reset_index(name="k")
k = k[k.k == k.profil_id.map(ns)]                                                    # dny, kdy měřily všechny senzory profilu
H = H.merge(k[["profil_id", "den"]], on=["profil_id", "den"])
S = H.groupby(["profil_id", "den", "hod"])["sum"].sum().unstack("hod").reindex(columns=range(24)).fillna(0)   # hodina bez záznamu = žádné auto
SV = pd.to_datetime(["2026-05-01", "2026-05-08", "2026-07-05", "2026-07-06", "2026-09-28", "2026-10-28", "2026-11-17"])
M = pd.read_csv(os.path.join(R, "analyzy/v7_mista.csv")); M = M[M.skupina_test.isin(["kalibrovaný", "nový"]) & M.profil_id.notna()].set_index("profil_id")
M["druh"] = np.select([(M.trida >= 4) | (M.typ_kom == "SECONDARY_ROAD"), M.trida == 3], ["hlavní a II/III", "sběrné"], "místní")
DEN = list(range(6, 22))

# 1) se senzorem: stejná hodina a den v týdnu z posledních 4 týdnů
radky = []
for pid in S.index.get_level_values(0).unique():
    if pid not in M.index:
        continue
    P = S.loc[pid].reindex(pd.date_range("2026-04-01", "2026-11-19")); P[P.index.isin(SV)] = np.nan
    hist = np.stack([P.shift(7 * j).values for j in (1, 2, 3, 4)]); B = np.nanmedian(hist, axis=0); B[np.isfinite(hist).sum(0) < 2] = np.nan
    a = P[DEN].values; b = pd.DataFrame(B, columns=P.columns)[DEN].values; ok = np.isfinite(a) & np.isfinite(b) & (a >= 5)
    radky.append(pd.DataFrame(dict(pid=pid, a=a[ok], e=np.abs(b[ok] / a[ok] - 1) * 100)))
E1 = pd.concat(radky); E1["druh"] = E1.pid.map(M.druh)

# 2) bez senzoru: odhad denního počtu (model B, místo vynecháno) × typický průběh dne z ostatních ulic stejného druhu
prac = S[(S.index.get_level_values("den").dayofweek < 4) & ~S.index.get_level_values("den").isin(SV) & (S.index.get_level_values("den") >= "2026-09-07")]
T = prac.groupby(level=0).median(); T = T[T.sum(axis=1) > 50]; T = T.loc[[i for i in T.index if i in M.index]]
podil = T.div(T.sum(axis=1), axis=0); radky = []
for pid in T.index:
    ost = podil[(M.druh.reindex(podil.index) == M.druh[pid]).values & (podil.index != pid)]
    pred = M.odhad_B[pid] * ost.median()[DEN].values; jen_tvar = T.loc[pid].sum() * ost.median()[DEN].values; a = T.loc[pid][DEN].values; ok = a >= 5
    radky.append(pd.DataFrame(dict(pid=pid, e=np.abs(pred[ok] / a[ok] - 1) * 100, e_tvar=np.abs(jen_tvar[ok] / a[ok] - 1) * 100)))
E2 = pd.concat(radky); E2["druh"] = E2.pid.map(M.druh)
print(f"{'HODINOVÝ počet aut, 6–22 h':<30}{'se senzorem':>14}{'do ±20 %':>10}{'bez senzoru':>14}{'do ±20 %':>10}{'bez senzoru, kdyby denní součet seděl přesně':>48}")
for d in ["hlavní a II/III", "sběrné", "místní", None]:
    a = E1 if d is None else E1[E1.druh == d]; b = E2 if d is None else E2[E2.druh == d]
    print(f"{d or 'všechny ulice':<30}{a.e.median():>12.0f} %{100 * (a.e <= 20).mean():>8.0f} %{b.e.median():>12.0f} %{100 * (b.e <= 20).mean():>8.0f} %{b.e_tvar.median():>46.0f} %   (míst {a.pid.nunique()}/{b.pid.nunique()}, aut/h mediánem {a.a.median():.0f})")
