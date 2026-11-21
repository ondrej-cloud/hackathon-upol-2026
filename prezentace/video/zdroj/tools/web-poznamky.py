# -*- coding: utf-8 -*-
# Poznámky řečníka u snímku 00-uvod podle zadání 2 (věty pro Honzu).
#   python tools/web-poznamky.py ab      → věty kroků 1 a 3 (části A a B)
#   python tools/web-poznamky.py c       → navíc kroky 4, 5 a 6 (část C: cesta ke skutečnému senzoru a řez vozovkou)
#   python tools/web-poznamky.py d       → kroky 4 až 7 pro úpravu D (senzor nakreslený před fakultou, bez jízdy)
import io, json, os, re, sys
rezim = sys.argv[1] if len(sys.argv) > 1 else 'ab'
p = os.path.join(os.environ.get('DECK', '_repo-push/repo/prezentace/deck'), 'slajdy', '00-uvod.html')
s = io.open(p, encoding='utf-8', newline='').read()
m = re.search(r'(<script type="application/json" class="poznamky-data">)(.*?)(</script>)', s, re.S)
P = json.loads(m.group(2))
def najdi(prefix):
    for i, x in enumerate(P):
        if x.startswith(prefix): return i
    raise SystemExit('nenalezeno: ' + prefix)
P[najdi('[mezerník 1]')] = '[mezerník 1] „Olomouc, 3:00“ na černé. „Jsou tři ráno. Stojíte na třídě 17. listopadu, před touhle budovou.“ [sál] 0 %, ticho.'
P[najdi('[mezerník 3]')] = '[mezerník 3] V dálce se objeví dvě světla. Auto přijíždí, jeho světlomety postupně nasvítí vozovku, obrubník a kmeny stromů, těsně před kamerou zalijí plátno a auto projede kolem (asi 5 s). „Jedno auto.“ Zvuk průjezdu (vypíná ?zvuk=0). [sál] 0 %'
if rezim == 'c':
    P[najdi('[mezerník 4]')] = '[mezerník 4] Kamera se rozjede ulicí na sever až k rohu U Reálky (asi 4 s), klesne k asfaltu, vozovka se otevře v řezu a je vidět senzor. Přijede auto, přejede ho, senzor bíle pulzne, po vozovce se rozběhne bílý kruh a objeví se 30 aut za hodinu (celé asi 8 s). „O čtvrt kilometru dál leží v silnici senzor. Právě ho napočítal. Ve tři ráno jich tudy projede třicet za hodinu.“ [sál] 0 % (Senzor je profil 550 na rohu 17. listopadu a U Reálky; jeho přesná poloha v pruhu a rozměry nejsou ověřené, proto je nakreslený jen jako nízký válec.)'
    P[najdi('[mezerník 5]')] = '[mezerník 5] Den zrychleně nad řezem: hodiny běží 3:00 → 15:00, aut přibývá, senzor svítí klidným bílým světlem, počítadlo doběhne z 30 na 1 032 (8 s). „Ve tři odpoledne přes tisíc.“ [sál] 0 %, sál se rozjasní jen od plátna.'
    i6 = najdi('[mezerník 6]')
    P[i6] = re.sub(r'^\[mezerník 6\][^„]*', '[mezerník 6] Hodiny doběhnou zpět do noci (15:00 → 3:00), řez se zavře, ulice je prázdná a kamera vystoupá podél stožáru nejbližší lampy k jejímu svítidlu; u něj 100 %. ', P[i6])
if rezim == 'd':
    # úprava D: senzor a řez jsou nakreslené před fakultou, bez jízdy ulicí (skutečný senzor leží o čtvrt kilometru dál)
    P[najdi('[mezerník 4]')] = ('[mezerník 4] Kamera klesne od obrubníku nízko nad vozovku, ta se před ní otevře v řezu a jsou vidět vrstvy a senzor. '
        'Od severu přijede auto, přejede senzor, ten bíle pulzne, po vozovce se rozběhne bílý kruh a objeví se 30 aut za hodinu (celé asi 6 s). '
        '„V téhle ulici leží v silnici senzor. Právě ho napočítal. Ve tři ráno jich tudy projede třicet za hodinu.“ [sál] 0 % '
        '(Senzor je ve videu nakreslený přímo před fakultou kvůli názornosti. Skutečný senzor profilu 550, ze kterého čísla jsou, leží na téže ulici '
        'o čtvrt kilometru dál, na rohu U Reálky; neříkat, že leží přesně tady. Jeho přesná poloha v pruhu a rozměry nejsou ověřené, proto je nakreslený jen jako nízký válec.)')
    P[najdi('[mezerník 5]')] = '[mezerník 5] Den zrychleně u řezu před fakultou: hodiny běží 3:00 → 15:00, aut přibývá, senzor svítí klidným bílým světlem, počítadlo doběhne z 30 na 1 032 (8 s). „Ve tři odpoledne přes tisíc.“ [sál] 0 %, sál se rozjasní jen od plátna.'
    i6 = najdi('[mezerník 6]')
    P[i6] = re.sub(r'^\[mezerník 6\][^„]*', '[mezerník 6] Hodiny doběhnou zpět do noci (15:00 → 3:00), řez se zavře, ulice je prázdná a kamera vystoupá k lampě před fakultou až k jejímu svítidlu; u něj 100 %. ', P[i6])
    i7 = najdi('[mezerník 7]')
    P[i7] = re.sub(r'^\[mezerník 7\][^„]*', '[mezerník 7] Hodiny se viditelně přetočí zpět na 17:00 téhož večera, kamera jedním klidným pohybem couvá od lampy vzhůru až nad celé město (7 s), bílá značka ukazuje místo, kde jsme stáli, ulice se tlumí jedna po druhé, každá v jinou hodinu. ', P[i7])
out = json.dumps(P, ensure_ascii=False)
s = s[:m.start(2)] + out + s[m.end(2):]
io.open(p, 'w', encoding='utf-8', newline='').write(s)
for i, x in enumerate(P): print(i, x[:150])
