"""Kdo dělá špičku v areálu FNOL: příjezdy a přítomnost vozidel podle typu, pracovní dny.
Použití: python3 -I fnol_spicka.py <HackathonUP-dataFNOL.xlsx>
"""
import sys, re, zipfile, collections
import xml.etree.ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
path = sys.argv[1]
z = zipfile.ZipFile(path)

strs = []
for ev, el in ET.iterparse(z.open('xl/sharedStrings.xml')):
    if el.tag == NS + 'si':
        strs.append(''.join(t.text or '' for t in el.iter(NS + 't')))
        el.clear()

def col_idx(ref):
    letters = re.match(r'[A-Z]+', ref).group(0)
    n = 0
    for ch in letters:
        n = n * 26 + (ord(ch) - 64)
    return n - 1

def rows(sheet):
    for ev, el in ET.iterparse(z.open(sheet)):
        if el.tag == NS + 'row':
            vals = {}
            for c in el.findall(NS + 'c'):
                v = c.find(NS + 'v')
                if v is None:
                    continue
                i = col_idx(c.get('r'))
                vals[i] = strs[int(v.text)] if c.get('t') == 's' else v.text
            el.clear()
            yield vals

WORK = {'1Po', '2Út', '3St', '4Čt', '5Pá'}
events = []  # (card, t_days, kind, typ, weekday)
for sheet, kind in (('xl/worksheets/sheet3.xml', 'in'), ('xl/worksheets/sheet4.xml', 'out')):
    hdr = None
    for r in rows(sheet):
        if hdr is None:
            hdr = {v: k for k, v in r.items()}
            continue
        try:
            areal = r.get(hdr['Areál'])
            if areal not in ('in', 'out'):
                continue
            t = float(r[hdr['Datum']]) + float(r[hdr['Čas']])
            events.append((r.get(hdr['Číslo']), t, kind, r.get(hdr['Typ_vozidla'], '?'),
                           r.get(hdr['Den_t'], '?'), r.get(hdr['Přístup'], '?')))
        except (KeyError, ValueError):
            continue
    print(sheet, 'events so far', len(events), file=sys.stderr)

# příjezdy podle hodiny a typu (pracovní dny)
workdays = set()
arr = collections.Counter()
for card, t, kind, typ, wd, pr in events:
    if kind == 'in' and wd in WORK:
        d = int(t)
        workdays.add(d)
        h = int((t - d) * 24 + 1e-9)
        arr[(h, typ)] += 1
nwd = len(workdays)
types = collections.Counter(typ for _, _, k, typ, wd, _ in events if k == 'in' and wd in WORK)
top = [t for t, _ in types.most_common(8)]
print('pracovních dní:', nwd)
print('příjezdy celkem (prac. dny) podle typu:', dict(types.most_common()))
print('\nPŘÍJEZDY za hodinu, průměr na pracovní den')
print('h   ' + ' '.join(f'{t[:10]:>10}' for t in top))
for h in range(5, 21):
    print(f'{h:02d}  ' + ' '.join(f'{arr[(h, t)] / nwd:10.1f}' for t in top))

# přítomnost: spáruj vjezd -> nejbližší výjezd téže karty do 24 h
by_card = collections.defaultdict(list)
for card, t, kind, typ, wd, pr in events:
    by_card[card].append((t, kind, typ, wd))
intervals = []  # (t_in, t_out, typ)
for card, ev in by_card.items():
    ev.sort()
    open_in = None
    for t, kind, typ, wd in ev:
        if kind == 'in':
            open_in = (t, typ)
        elif open_in is not None:
            if t - open_in[0] < 1.0:
                intervals.append((open_in[0], t, open_in[1]))
            open_in = None
print('\nspárovaných pobytů:', len(intervals), file=sys.stderr)

# průměrný počet vozidel v areálu v hh:30 v pracovní dny
pres = collections.Counter()
wd_days = sorted(workdays)
import bisect
for tin, tout, typ in intervals:
    d0, d1 = int(tin), int(tout)
    for d in range(d0, d1 + 1):
        if d not in workdays:
            continue
        for h in range(5, 21):
            tp = d + (h + 0.5) / 24
            if tin <= tp < tout:
                pres[(h, typ)] += 1
print('\nPŘÍTOMNO v areálu v hh:30, průměr na pracovní den (jen spárované pobyty)')
print('h   ' + ' '.join(f'{t[:10]:>10}' for t in top) + '     celkem')
for h in range(5, 21):
    tot = sum(v for (hh, _), v in pres.items() if hh == h) / nwd
    print(f'{h:02d}  ' + ' '.join(f'{pres[(h, t)] / nwd:10.1f}' for t in top) + f'  {tot:9.1f}')

# doba pobytu anonymů
dw = sorted((tout - tin) * 24 * 60 for tin, tout, typ in intervals if typ == 'Anonym')
if dw:
    print('\nAnonym pobyt v min: medián %.0f, 75. perc. %.0f, n=%d' % (dw[len(dw) // 2], dw[3 * len(dw) // 4], len(dw)))
