"""Tabulka „míst“ pro každý úsek sítě Olomouce (střed úseku), aby pro něj 14_v4.py a 15_zahranici.py spočítaly stejné vstupy
jako pro měřená místa. Slouží k odhadu provozu na celé síti pro mapu v prezentaci.

Výstup: analyzy/mista_sit.csv
Použití: uv run --with pandas --with shapely --with pyproj --with scipy python -I 28_sit_mista.py <koren>
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pandas as pd
from spolecne import nacti_sit

ROOT = sys.argv[1]
S = nacti_sit(os.path.join(ROOT, "data", "raw", "osm", "silnice.json"), 5514)
rows = []
for e, s in enumerate(S["segs"]):
    m = S["geom"][e].interpolate(0.5, normalized=True)
    rows.append(dict(lok=f"E_{e}", zdroj="sit", nazev=s["name"], x=m.x, yk=m.y, y=1000.0, ulice=s["name"], smery=2))
pd.DataFrame(rows).to_csv(os.path.join(ROOT, "analyzy", "mista_sit.csv"), index=False)
print("úseků:", len(rows))
