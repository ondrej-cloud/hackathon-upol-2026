# -*- coding: utf-8 -*-
# Kam v souřadnicích mapy prezentace (EPSG:5514 posunuté do Horního náměstí) patří počátky modelů prf.glb a envelopa.glb
# a o kolik je skutečný sever pootočený proti severu mapy (meridiánová konvergence S-JTSK).
import sys, math, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', '_pylib'))
import pyproj
t = pyproj.Transformer.from_crs(4326, 5514, always_xy=True)
ti = pyproj.Transformer.from_crs(5514, 4326, always_xy=True)
cx, cy = t.transform(17.2509, 49.5938)
def m(lon, lat):
    x, y = t.transform(lon, lat); return x - cx, y - cy
ax, ay = -546291.55 - cx, -1121728.32 - cy
lo, la = ti.transform(-546291.55, -1121728.32)
print('adresni bod RUIAN 17. listopadu 1192/12 v mape [vychod, sever] m:', round(ax, 2), round(ay, 2), ' GPS:', round(la, 6), round(lo, 6))
for name, la2, lo2 in (('prf.glb (pocatek = hlavni vchod)', 49.592494, 17.263325), ('envelopa.glb (pocatek)', 49.590948, 17.263337)):
    x, y = m(lo2, la2)
    print(name, 'v mape:', round(x, 2), round(y, 2), ' posun od adresniho bodu [vychod, sever] m:', round(x - ax, 2), round(y - ay, 2))
x0, y0 = m(17.2633, 49.5920); x1, y1 = m(17.2633, 49.5930)
ang = math.degrees(math.atan2(x1 - x0, y1 - y0))
print('skutecny sever je v mape otoceny o', round(ang, 3), 'stupnu od osy +y (kladne = po smeru hodin, k vychodu)')
