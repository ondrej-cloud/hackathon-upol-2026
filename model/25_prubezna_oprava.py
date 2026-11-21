"""Průběžná oprava předpovědi: pomůže, když model ví, jak to vypadalo před hodinou (nebo jak to právě vypadá jinde ve městě)?

Základ: typický den z posledních 4 týdnů (svátek jako neděle). Oprava: základ × (skutečnost / základ před k hodinami)^síla.
Síla opravy se nastaví na květnu–srpnu a ověří na září–listopadu. Data: 22 křižovatek, hodiny 6–22 (výstup 18_akce.py).

Použití: uv run --with pandas python -I 25_prubezna_oprava.py <koren>
"""
import sys, os, warnings
import numpy as np, pandas as pd
warnings.filterwarnings("ignore")
D = pd.read_csv(os.path.join(sys.argv[1], "data", "zpracovano", "akce_hodiny.csv"), parse_dates=["t"]).sort_values(["kriz", "t"]).reset_index(drop=True)
D["r"] = np.log(D.A2 / D.B2).clip(-1.5, 1.5)
for k in (1, 2, 3):
    p = D[["kriz", "t", "r"]].copy(); p["t"] = p.t + pd.Timedelta(hours=k)
    D = D.merge(p.rename(columns={"r": f"r{k}"}), on=["kriz", "t"], how="left")
med = D.groupby("t").r.agg(["sum", "count", "median"])
D = D.join(med, on="t"); D["mesto"] = np.where(D["count"] >= 6, (D["sum"] - D.r) / (D["count"] - 1).clip(lower=1), np.nan)   # průměr ostatních křižovatek ve stejnou hodinu
uc = D.t < "2026-09-01"; te = ~uc
def chyba(pred_r, m):
    e = np.abs(np.exp(pred_r[m] - D.r[m]) - 1) * 100
    return np.median(e), 100 * np.mean(e > 25), 100 * np.mean(e > 50)
def sila(col):
    ok = uc & D[col].notna(); s = np.linspace(0, 1, 21)
    return s[int(np.argmin([np.median(np.abs(D.r[ok] - a * D[col][ok])) for a in s]))]
print(f"test: září–listopad, {int(te.sum())} hodin na {D.kriz.nunique()} křižovatkách")
print(f"{'předpověď':<64}{'medián chyby':>13}{'nad 25 %':>10}{'nad 50 %':>10}{'síla opravy':>13}")
m0 = te & D.r1.notna() & D.r2.notna() & D.r3.notna() & D.mesto.notna()
z = chyba(pd.Series(0.0, index=D.index), m0); print(f"{'typický den, určený předem (bez průběžné opravy)':<64}{z[0]:>11.1f} %{z[1]:>8.1f} %{z[2]:>8.1f} %")
for col, naz in (("r3", "+ oprava podle stavu před 3 hodinami"), ("r2", "+ oprava podle stavu před 2 hodinami"), ("r1", "+ oprava podle stavu před hodinou"),
                 ("mesto", "+ oprava podle ostatních křižovatek ve stejnou hodinu")):
    a = sila(col); z = chyba(a * D[col], m0); print(f"{naz:<64}{z[0]:>11.1f} %{z[1]:>8.1f} %{z[2]:>8.1f} %{a:>12.2f}")
# obojí: vlastní minulá hodina + město teď
ok = uc & D.r1.notna() & D.mesto.notna(); Xu = np.column_stack([D.r1[ok], D.mesto[ok]]); k_, *_ = np.linalg.lstsq(Xu, D.r[ok].values, rcond=None)
z = chyba(k_[0] * D.r1 + k_[1] * D.mesto, m0); print(f"{'+ stav před hodinou i ostatní křižovatky teď':<64}{z[0]:>11.1f} %{z[1]:>8.1f} %{z[2]:>8.1f} %{k_[0]:>7.2f}/{k_[1]:.2f}")
