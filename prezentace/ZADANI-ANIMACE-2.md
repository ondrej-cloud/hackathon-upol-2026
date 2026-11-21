# Úvodní video · přepracování (zadání pro Dana)

Stav 21. 11. 2026, 19:10. Navazuje na `prezentace/ZADANI-ANIMACE.md`; co tady není zmíněné, platí dál podle něj (sedm kroků mezerníkem, jeden nepřerušený záběr, text jen v HTML nad videem, teplá = lampy, bílá = data). Na konci je zpráva pro Claude Code.

Video je dobré. Mění se tři věci. Jsou seřazené od nejrychlejší po nejpracnější, **v tomhle pořadí je dělej a po každé pushni**, ať jde hotové rovnou na web.

| | Co | Krok | Pracnost |
|---|---|---|---|
| **A** | Kamera při odletu nad město se nesmí houpat ze strany na stranu | 7 | malá |
| **B** | Scénu rozsvítí až samo auto, ne záblesk před ním | 3 | střední |
| **C** | Kamera dojede ke skutečnému senzoru a země se otevře, aby byl senzor vidět | 4 a 5 | velká |

Uzávěrky: A a B do 20:30, C do 22:00, ve 22:30 se vzhled zamyká. Když C nebude do 22:00 vypadat dobře, zůstane v prezentaci dnešní krok 4 s kruhem a A s B se nasadí samostatně.

---

## A. Odlet nad město (krok 7)

**Co vadí:** když kamera stoupá a oddaluje se, uhýbá ze strany na stranu. Působí to rozkývaně a rozskákaně.

**Jak to má vypadat:** jeden klidný pohyb, jako výtah, který se pomalu rozjede a pomalu zastaví.

- Kamera stoupá po jedné hladké dráze. Do stran neuhýbá, nenatáčí se sem a tam a nenaklání se; obzor zůstává vodorovný.
- Míří celou dobu na jeden bod (lampa a senzor pod ní). Bod se během záběru nestěhuje.
- Jeden rozjezd a jeden dojezd. Uprostřed žádné zastavení ani zrychlení.
- Žádný „ruční“ šum kamery a žádné přestřelení v klíčových snímcích (křivky pohybu bez překmitu).
- Přechod z 3D ulice do mapy města je součást téhož pohybu: stejný směr pohledu, stejná rychlost, žádné poskočení ani pootočení.

**Kontrola:** vypiš polohu a natočení kamery po snímcích. Výška má jen růst. Souřadnice kolmá na směr letu a natočení kolem svislé osy se smí měnit jen jedním směrem a plynule. Náklon je nula. Pak se na krok podívej dvakrát zrychleně: jakékoli kývání je vidět hned.

## B. Průjezd auta (krok 3)

**Co vadí:** obraz se rozsvítí celý najednou ještě předtím, než auto přijede. Vypadá to jako záblesk, ne jako auto.

**Jak to má vypadat:** ulici rozsvítí auto samo, svými světly, a světlo jede s ním.

- Dokud auto není v záběru, ulice vypadá přesně jako v kroku 2. Nic se předem nerozjasňuje.
- Nejdřív je v dálce vidět jen dvojice světel. Jak se auto blíží, kužel jeho světlometů klouže po vozovce před ním a postupně nasvítí to, k čemu dojede: asfalt, obrubník, kmeny stromů, spodek fasády. Co je za autem, zase potemní.
- Těsně před kamerou světla na okamžik zalijí obraz (to je ten moment, který přejede po sále), auto mine kameru a zůstanou jen červená koncová světla, která se vzdalují. Ulice se vrátí do klidu.
- Světlo dělají **skutečné světlomety připevněné k autu** (dva kužely, v mlze je vidět paprsek). Žádná změna jasu celé scény, žádná vrstva přes obraz, žádná změna expozice. Ověř i `prezentace/deck/js/s00-uvod.js`, jestli rozsvícení navíc nedělá vrstva ve snímku; jestli ano, v kroku 3 ji vypni.
- Pouliční lampy na auto nereagují (platí dál).
- Jas obrazu se nesmí změnit skokem. Od chvíle, kdy se auto objeví, do zalití obrazu ať uběhnou aspoň 2 sekundy.
- Zvuk průjezdu zůstává navázaný na okamžik, kdy auto míjí kameru. Když se ten okamžik posune, uprav časování zvuku.

**Kontrola:** snímky 2 s, 1 s a 0,5 s před průjezdem, v okamžiku průjezdu a 1 s po něm. Osvětlená plocha má růst od dálky ke kameře. Průměrný jas obrazu před objevením auta je stejný jako na konci kroku 2.

## C. Skutečný senzor v zemi (kroky 4 a 5)

**Co vadí:** dnes kamera klesne k vozovce přímo před fakultou a na asfaltu se rozběhne bílý kruh. Senzor tam ale není a není vidět, co to vlastně je.

**Jak to má vypadat:** po průjezdu auta se kamera vydá za ním ulicí až na místo, kde senzor doopravdy leží. Tam klesne k vozovce, kus silnice se otevře v řezu a je vidět senzor zapuštěný v asfaltu. Auto přes něj přejede a senzor ho napočítá.

### Kde senzor je

| | |
|---|---|
| Senzor | profil 550 („03551.17.listopadu2“), v provozu od 31. 8. 2024 |
| Místo | roh 17. listopadu a U Reálky |
| GPS | 49,594445 s. š., 17,264594 v. d. |
| Od hlavních dveří fakulty (počátek tvého modelu, 49,592494; 17,263325) | asi 235 m na sever po 17. listopadu |
| V souřadnicích mapy prezentace (m od Horního náměstí) | senzor 992; −27 · dveře fakulty 879; −233 |
| Co měří | 13 200 aut za pracovní den; ve 3:00 jich projede 30 za hodinu, v 15:00 celkem 1 032 |

Bližší senzory k fakultě jsou dva, ale nehodí se: Šmeralova (140 m, za budovou, 2 200 aut denně, jiná ulice) a profil „Jih“ na 17. listopadu (230 m, není v datech od organizátorů). Čísla 30 a 1 032 v úvodu jsou z profilu 550, proto jedeme k němu.

### Co o senzoru víme a co ne

- **Víme:** síť v Olomouci tvoří dopravní magnetometry od firmy CITIQ. Výrobce o svých detektorech píše, že jsou bezdrátové, na baterii, sedí v malém vyvrtaném otvoru ve vozovce a shora je kryje studený asfalt. Kabely k nim nevedou. Data posílají rádiem, v Olomouci po čtvrthodinách. Jeden senzor měří jeden směr.
- **Nevíme:** přesné rozměry senzoru a kde přesně v pruhu na tomhle místě leží. Na místě to nikdo z nás neověřil.
- **Z toho plyne:** senzor kresli jako **jednoduchý nízký válec** o průměru zhruba 10 cm zapuštěný těsně pod povrch, jeden v každém jízdním pruhu (tedy dva). Žádné vymyšlené detaily, nápisy, antény, kabely ani rozměrové kóty. Kdyby Honza stihl místo vyfotit a v asfaltu byla vidět kulatá záplata, dej senzor tam, kde je.

Zdroje: [senzorická síť v Olomouci (katedra geoinformatiky UP)](https://www.geoinformatics.upol.cz/the-first-phase-of-sensor-network-installation-was-successfully-implemented/), [bezdrátové geomagnetické detektory CITIQ](https://www.environmental-expert.com/products/wireless-geomagnetic-detectors-719756).

### Děj

**Krok 4** (děj nejvýš 8 s, dnes 3,5 s):

1. Kamera se po průjezdu auta plynule rozjede za ním po ulici na sever. Jede nízko nad chodníkem nebo nad krajem vozovky, klidně a rovně, lampy ubíhají nad hlavou. Cesta trvá 3 až 4 sekundy; je to přesun, ne projížďka.
2. U rohu U Reálky zpomalí a klesne skoro k asfaltu.
3. **Země se otevře.** Kus vozovky před kamerou se ukáže v řezu: nahoře tenká tmavá vrstva asfaltu, pod ní světlejší podkladní vrstvy, dole zemina. Řez je čistý a klidný, jako v dobré technické ilustraci, ne jako výkop. V asfaltu sedí senzor.
4. Přes senzor přejede auto (to samé, nebo další). Senzor **jednou bíle pulzne** a po povrchu vozovky se od něj rozběhne měkký bílý kruh (ten, který už ve videu je; bílá = data). V tu chvíli snímek ukáže „30 aut za hodinu“.

**Krok 5** (zrychlený den, 3:00 → 15:00): kamera zůstává u řezu. Aut přibývá, s každým přejezdem senzor pulzne, počítadlo doběhne na 1 032. Při hustém provozu ať se pulzy slijí do klidného svitu, nesmí to blikat.

**Krok 6:** řez se zavře (vozovka je zase celá), noc, kamera vystoupá podél stožáru nejbližší lampy. Dál beze změny, jen se všechno odehrává u senzoru, ne před fakultou.

### Na co si dát pozor

- **Ulice mezi fakultou a senzorem** ve scéně nejspíš chybí. Stačí ji dostavět jednoduše: vozovka, chodníky, lampy ve stejném rozestupu, stromy a domy jako tmavé kvádry se pár svítícími okny. Půdorysy a výšky domů jsou v `prezentace/deck/data/mapa.js` (`MAPA.budovy`, souřadnice v metrech, popis nahoře v souboru). Je noc, kamera se hýbe a detail nebude vidět. Nestav nic, co kamera nemine.
- **Jeden záběr.** Mezi krokem 3 a 4 se nestříhá, kamera odjede z místa, kde stála.
- **Řez se má líbit.** Je to nejdůležitější obraz úvodu: tady porota poprvé uvidí, z čeho všechna naše čísla jsou. Čisté hrany, jemné nasvícení zevnitř, senzor uprostřed záběru, dost místa vlevo nahoře na číslo „30“.
- **Žádný text ve videu.** Popisek „senzor“ a číslo dodá snímek. Když je potřeba posunout text nad videem, uprav ho v `js/s00-uvod.js` a `css/s00-uvod.css`.
- **Den v kroku 5** se odehrává u senzoru, fakulta už v záběru být nemusí.
- **Délka.** Děj všech kroků dohromady je dnes 35,5 s. Po úpravě nejvýš 40 s, celý úvod s řečí do 45 s. Když krok 4 naroste, zkrať krok 2 nebo 7.

**Kontrola:** snímky z kroku 4: rozjezd, polovina cesty, příjezd, otevřený řez před autem, pulz, konec. Senzor je vidět bez hledání. Kamera se cestou nehoupe. Jas se nemění skokem.

---

## Co se nesmí rozbít

- Soubor zůstává `prezentace/deck/media/uvod.mp4`: 1920 × 1080, 30 snímků za sekundu, H.264, bez zvuku a bez textu, pokud možno do 40 MB.
- Sedm kroků. Každý má děj a klidný dojezd, poslední snímek kroku je první snímek dalšího.
- Tabulka `VIDEO.kroky` v `prezentace/deck/js/s00-uvod.js` musí odpovídat novému renderu (začátek, konec děje, konec dojezdu každého kroku).
- Počítadlo končí na 1 032 a hodiny na 15:00. Lampy v noci nezhasnou a na auto nereagují. V kroku 7 se ulice tlumí postupně.
- Jas obrazu se nikde nemění rychleji než zhruba za vteřinu a nic nebliká.
- Po každé změně přegeneruj záložní video `prezentace/video/uvod-zalozni.mp4` a náhledy v `prezentace/video/nahledy/` a uprav tabulku kroků v `prezentace/video/README.md`.

## Věty pro Honzu (uprav v poznámkách snímku `00-uvod.html`)

| Krok | Nová věta |
|---|---|
| 1 | „Jsou tři ráno. Stojíte na třídě 17. listopadu, před touhle budovou.“ (pryč „sto metrů odsud“) |
| 3 | „Jedno auto.“ |
| 4 | „O čtvrt kilometru dál leží v silnici senzor. Právě ho napočítal. Ve tři ráno jich tudy projede třicet za hodinu.“ |
| 5 | „Ve tři odpoledne přes tisíc.“ |

Ostatní věty zůstávají.

## Jak to odevzdat

- Jen větev `dan`, nikdy `main`. Po každé části (A, B, C) commit a push a napiš Ondrovi; sloučí to a je to na webu.
- Ke každému pushi tři až šest snímků z upraveného kroku do `prezentace/video/nahledy/`.
- Až bude čas, pushni i zdroj scény (složka `olomouc-3d-intro` bez vyrenderovaných snímků a cache) do `prezentace/video/zdroj/`, ať se dá přerenderovat i jinde.

## Zpráva pro Claude Code

```
Jsme v repu hackathon-upol-2026, větev dan. Nejdřív: git checkout dan && git pull origin main.

Přepracuj úvodní video podle prezentace/ZADANI-ANIMACE-2.md. Přečti si to zadání celé, k němu prezentace/video/README.md (jak je video napojené na kroky) a prezentace/deck/js/s00-uvod.js. Zdroj scény je ve složce olomouc-3d-intro.

Postup:
- Dělej části v pořadí A (kamera v kroku 7), B (auto v kroku 3), C (cesta k senzoru a řez vozovkou v krocích 4 a 5).
- Před každým plným renderem si udělej rychlý náhled dotčeného kroku v malém rozlišení, vytáhni z něj snímky, prohlédni si je a projdi kontrolu uvedenou u té části. Plný render pusť, až náhled sedí.
- Po každé části: nahraď prezentace/deck/media/uvod.mp4, oprav tabulku VIDEO.kroky v prezentace/deck/js/s00-uvod.js podle nového časování, uprav polohy textů nad videem, když se změnila kompozice, přegeneruj záložní video a náhledy, proklikej všech sedm kroků tam i zpět v prohlížeči (cd prezentace/deck && python3 build.py, otevřít index.html) a ověř, že nic neproblikne. Pak commit a push do větve dan a napiš mi, co je hotové.
- U části C nic o senzoru nevymýšlej nad to, co je v zadání: jednoduchý nízký válec v asfaltu, jeden v každém pruhu, bez nápisů, kabelů a kót.
- Mimo snímek 00, jeho soubory a prezentace/video/ nic neměň. Do main nepushuj.
- Když něco ze zadání nejde udělat v čase (uzávěrky jsou nahoře v zadání), zastav se a napiš mi to; radši hotové A a B než rozdělané C.
```
