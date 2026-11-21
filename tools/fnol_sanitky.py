"""Sanitky v datech závor FN Olomouc: kolik jich kdy přijíždí a jak dlouho v areálu stráví.

Použití: python3 -I fnol_sanitky.py <HackathonUP-dataFNOL.xlsx>
"""
import sys, re, zipfile, collections, bisect, statistics as st
import xml.etree.ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
z = zipfile.ZipFile(sys.argv[1])
import os
strs = []
if not (os.environ.get('FNOL_CACHE') and os.path.exists(os.environ['FNOL_CACHE'])):
    for ev, el in ET.iterparse(z.open('xl/sharedStrings.xml')):
        if el.tag == NS + 'si':
            strs.append(''.join(t.text or '' for t in el.iter(NS + 't')))
            el.clear()


def col_idx(ref):
    n = 0
    for ch in re.match(r'[A-Z]+', ref).group(0):
        n = n * 26 + (ord(ch) - 64)
    return n - 1


def rows(sheet):
    for ev, el in ET.iterparse(z.open(sheet)):
        if el.tag == NS + 'row':
            vals = {}
            for c in el.findall(NS + 'c'):
                v = c.find(NS + 'v')
                if v is not None:
                    vals[col_idx(c.get('r'))] = strs[int(v.text)] if c.get('t') == 's' else v.text
            el.clear()
            yield vals


import os, pickle
CACHE = os.environ.get('FNOL_CACHE')
E = []  # (karta, t_dny, smer, misto, areal, pristup, typ, den_t)
if CACHE and os.path.exists(CACHE):
    E = pickle.load(open(CACHE, 'rb'))
for sheet, kind in ([] if E else (('xl/worksheets/sheet3.xml', 'in'), ('xl/worksheets/sheet4.xml', 'out'))):
    hdr = None
    for r in rows(sheet):
        if hdr is None:
            hdr = {v: k for k, v in r.items()}
            continue
        try:
            E.append((r.get(hdr['Číslo']), float(r[hdr['Datum']]) + float(r[hdr['Čas']]), kind, r.get(hdr['Místo'], '?'),
                      r.get(hdr['Areál'], '?'), r.get(hdr['Přístup'], '?'), r.get(hdr['Typ_vozidla'], '?'), r.get(hdr['Den_t'], '?')))
        except (KeyError, ValueError):
            pass
if CACHE and not os.path.exists(CACHE):
    pickle.dump(E, open(CACHE, 'wb'))
print('záznamů celkem:', len(E))
WORK = {'1Po', '2Út', '3St', '4Čt', '5Pá'}
vj = [e for e in E if e[2] == 'in' and e[4] == 'in']
print('\nvjezdy z ulice podle místa:', collections.Counter(e[3] for e in vj).most_common())
print('\nSANITNÍ VJEZD (HV0): typ vozidla × přístup')
for (typ, pr), n in collections.Counter((e[6], e[5]) for e in vj if e[3] == 'HV0').most_common(12):
    print(f'  {typ:<12} {pr:<24} {n}')
print('\ntyp Převoz a přístup nedap: kudy vjíždějí')
print('  Převoz:', collections.Counter(e[3] for e in vj if e[6] == 'Převoz').most_common())
print('  nedap :', collections.Counter(e[3] for e in vj if e[5] == 'nedap').most_common(), '| typy:', collections.Counter(e[6] for e in vj if e[5] == 'nedap').most_common(5))

# pobyty: vjezd -> nejbližší výjezd téže karty do 12 h (hranice areálu)
by = collections.defaultdict(list)
for e in E:
    if e[4] in ('in', 'out'):
        by[e[0]].append(e)
P = []  # (t_in, t_out, misto_in, pristup, typ, den_t)
for karta, ev in by.items():
    ev.sort(key=lambda e: e[1])
    o = None
    for e in ev:
        if e[2] == 'in':
            o = e
        elif o is not None:
            if e[1] - o[1] < 0.5:
                P.append((o[1], e[1], o[3], o[5], o[6], o[7], karta))
            o = None
print('\nspárovaných pobytů:', len(P))
# obsazenost areálu v čase (počet vozidel uvnitř) z pobytů
zac = sorted(p[0] for p in P); kon = sorted(p[1] for p in P)
def uvnitr(t):
    return bisect.bisect_right(zac, t) - bisect.bisect_right(kon, t)

TYP = sys.argv[2] if len(sys.argv) > 2 else 'Převoz'   # 'Převoz' = cizí převozní zdravotnické sanitky
def je_sanitka(p):
    return p[4] == TYP
S = [p for p in P if je_sanitka(p)]
print('VYBRANÝ TYP VOZIDLA:', TYP)
dny = len({int(p[0]) for p in P if p[5] in WORK})
print('pobytů vybraného typu:', len(S), '| různých karet:', len({p[6] for p in S}), '| pracovních dní:', dny)
print('podle typu:', collections.Counter(p[4] for p in S).most_common(6))

def med(v):
    return st.median(v) if v else float('nan')
print('\nPRACOVNÍ DNY: příjezdy sanitek za hodinu a doba pobytu v areálu (minuty)')
print(f"{'hod':>3}{'příjezdů/den':>14}{'medián pobytu':>15}{'75. percentil':>15}{'aut v areálu (medián)':>24}")
for h in range(5, 21):
    g = [p for p in S if p[5] in WORK and int((p[0] % 1) * 24 + 1e-9) == h]
    d = sorted((p[1] - p[0]) * 1440 for p in g)
    print(f"{h:>3}{len(g) / dny:>14.1f}{med(d):>15.0f}{(d[3 * len(d) // 4] if d else float('nan')):>15.0f}{med([uvnitr(p[0]) for p in g]):>24.0f}")

# stejné hodiny (8–12), dny s plným a prázdnějším areálem
g = [(uvnitr(p[0]), (p[1] - p[0]) * 1440) for p in S if p[5] in WORK and 8 <= (p[0] % 1) * 24 < 12]
g.sort()
q = len(g) // 4
print('\nSTEJNÉ HODINY 8–12, pracovní dny: pobyt sanitky podle toho, kolik aut je v areálu')
for nazev, cast in (('nejprázdnější čtvrtina', g[:q]), ('druhá čtvrtina', g[q:2 * q]), ('třetí čtvrtina', g[2 * q:3 * q]), ('nejplnější čtvrtina', g[3 * q:])):
    d = sorted(x[1] for x in cast)
    print(f"  {nazev:<24} aut v areálu {cast[0][0]:>5}–{cast[-1][0]:<5} pobyt medián {med(d):>4.0f} min, 75. percentil {d[3 * len(d) // 4]:>4.0f} min, n={len(d)}")
# krátké pobyty (předání pacienta): do 60 min
k = [(o, d) for o, d in g if d <= 60]
q = len(k) // 4
print('  jen pobyty do 60 minut (předání pacienta):')
for nazev, cast in (('nejprázdnější čtvrtina', k[:q]), ('nejplnější čtvrtina', k[3 * q:])):
    d = sorted(x[1] for x in cast)
    print(f"    {nazev:<24} medián {med(d):>4.0f} min, 75. percentil {d[3 * len(d) // 4]:>4.0f} min, n={len(d)}")
# kolik jízd za den udělá jedna sanitka
jizdy = collections.Counter((p[6], int(p[0])) for p in S if p[5] in WORK)
v = sorted(jizdy.values())
print('\nnávštěv areálu na jednu kartu a pracovní den: medián', med(v), '| 90. percentil', v[int(0.9 * len(v))], '| max', v[-1])
