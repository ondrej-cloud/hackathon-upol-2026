# Nápady na projekt · Hackathon OK 2026 (verze 2, 19. 11. večer)

Podklady k soutěži jsou v [README.md](README.md). Zadání od Ondry: témata ani data organizátorů nejsou omezení, **povinná jsou jen data senzorové sítě Olomouce**. Nápad má být jednoduchý, úderný a neotřelý. Má mít plátce, který na něm vydělá nebo ušetří, a jít hezky vizualizovat ve 3D.

## Filtr (z Děčína, Kokozy a ENOL)

| Akce | Co rozhodlo |
|---|---|
| Děčín, 1. místo (povodně) | jedna věta, jednoduchý model, poctivé ověření na neviděných datech, živá mapa |
| Kokoza, 1. místo (Dojezeno) | měří peníze, které někomu utíkají, konkrétní plátce, každé číslo se zdrojem |
| ENOL, 8. místo (Vřídlo) | zadání až na místě, nápad na analogii, moc čísel na 4 minuty (moje hypotéza) |

Navíc u tohohle hackathonu: loni vyhrálo **„senzory + predikce + koruny pro město“** a **samotný AI chat nad daty už tu byl třikrát**.

## Co jsem večer ověřil na datech

**„Kdo u nás spí“ (moje včerejší jednička) je slabší, než vypadala.** Počty nocujících (kamdojizdime, léto a zima 2022) jsem porovnal se skutečně vybraným poplatkem z pobytu (Monitor MF 2024, položka 1342):

| Obec | Vybráno 2024 | Kč na nocujícího a noc |
|---|---|---|
| Jeseník | 6,98 mil. | **92** (víc než zákonné maximum 50 Kč, takže operátoři placené noci nevidí přesně) |
| Velké Losiny | 2,58 mil. | 53 |
| Loučná n. D. | 4,67 mil. | 46 |
| Lipová-lázně | 1,71 mil. | 32 |
| Staré Město | 1,61 mil. | 24 |
| Ostružná | 1,06 mil. | 20 |
| Branná | 0,19 mil. | 8 |
| Bouzov | 0,01 mil. | 0,4 |
| Olomouc | 15,5 mil. | asi 77 % nocí zaplaceno (50 Kč, OZV 14/2023), v roce 2022 poplatek prakticky nevybírala |

Data jsou šumivá, takže tvrzení „obec přichází o X Kč“ by porota rozebrala. Hodí se nanejvýš jako žebříček podezřelých obcí.

**Zimní údržba („sypeme jen tam, kde namrzne“) je slabší:** Olomouc od roku 2009 nesmí solit chodníky a sůl na silnicích používá jen výjimečně, takže na soli se moc ušetřit nedá. Navíc EnCLOD už má dashboard mrazu a tání.

---

## ★ 1. Chytré lampy bez chytrých lamp

> **Olomouc svítí podle sčítání aut z roku 2016. Přitom má 38 senzorů, které provoz vidí každou čtvrthodinu. Ať lampy řídí ony.**

**Problém přesně (ověřeno v plánu):**
- Město dává na obnovu osvětlení kolem 30 mil. Kč ročně (Tab. 63). Každému novému LED svítidlu se při montáži nastaví, kdy a o kolik se v noci ztlumí. Plán to výslovně požaduje: driver s „autonomním stmíváním dle definovaného kalendáře“.
- Podle normy má rozvrh záviset na tom, kolik po ulici v noci jezdí (hodinová intenzita vůči kapacitě). Město to v noci neměří. Má jen **špičkové** intenzity ze sčítání ŘSD 2016, a to jen pro hlavní silnice (str. 28–29).
- Proto plán dává **všem** silnicím s vysokou intenzitou jeden rozvrh (Tab. 67, str. 92): do 22:00 100 %, 22–23 75 %, 23–04 50 %, 04–05 75 %, od 5:00 do svítání 100 %. Ulice s nízkou intenzitou stmívat nesmí vůbec.
- Senzory ukazují, že ve 22:00 jede jen 10–26 % špičky, mezi 1. a 4. hodinou 2–6 % a v 5:00 4–12 %. Přitom v 5:00 jdou lampy zpátky na 100 % a v zimě tak svítí ještě 1–2 hodiny do svítání. Vůči kapacitě (s ní pracuje norma) je poměr ještě nižší než vůči špičce.
- Plán zároveň chce do svítidel komunikační moduly a dispečink. Neříká ale, kde se vyplatí a kde stačí obyčejný rozvrh v driveru.

**Fakta z městského Plánu rozvoje veřejného osvětlení** (`podklady/osvetleni/`). **Pozor: plán je datovaný 11/2021**, město ho zveřejnilo na kam.olomouc.eu v 5/2026. Stav lamp níže je tedy z roku 2021 a dnes už je LED víc; aktuální stav zjistit u mentorů nebo TSMO:
- **13 362 svítidel**, 247 rozvaděčů. **Regulaci má jen 43 rozvaděčů (17 %)**, zbytek spínají astrohodiny naplno.
- Spotřeba **7,7 GWh/rok**, elektřina **16,4 mil. Kč/rok** (průměr 2018–2020, dnes dražší), provoz celkem 37,6 mil. Kč/rok. Monitor MF 2024 uvádí na § 3631 celkem 108 mil. Kč včetně investic.
- 11 922 svítidel jsou výbojky, LED jen 3 %. Přes 56 % svítidel je za hranicí životnosti. Podle zprávy ČTK z roku 2023 chce TSMO do konce roku 2027 vyměnit za LED polovinu lamp, v ročních várkách: např. 540 LED Tovární–Lipenská a Brněnská, další várka 1 134 svítidel za ~14,5 mil. Kč. Nová soustava podle města ušetří 69 % elektřiny.
- Plán **sám chce** „osvětlení řízené s ohledem na aktuální využití komunikace“, Smart City a vzdálený dispečink. Třídy osvětlení ale počítá ze **sčítání ŘSD 2016** a stmívání má podle **pevných časů** (22:00 / 00:00 / 04:00).
- Norma ČSN EN 13201 (cituje ji plán) dovoluje snížit třídu osvětlení, když klesne provoz. Na silnicích s vysokou intenzitou o dva stupně, se střední o jeden.

**Co ukazují senzory (30 dní, 4 kalibrované brány):**

| Hodina | 22:00 | 23:00 | 0:00 | 1:00–4:00 | 5:00 |
|---|---|---|---|---|---|
| Provoz v % špičky | 10–26 % | 5–16 % | 4–10 % | **2–6 %** | 4–12 % |

Lampy přitom svítí na 100 %, a když jsou regulované, tak na 50–75 %.

**Produkt:**
1. **AI rozšíří 38 senzorů na každou ulici.** Model provozu po hodinách podle typu ulice (OSM), mikrozón a vzdálenosti od senzorů, ověřený tak, že vždy jeden senzor schováme a model ho musí uhodnout (styl Děčína).
2. Pro každou ulici a hodinu spočítá **třídu osvětlení podle normy** a z ní **rozvrh stmívání**.
3. **Bezpečnostní pojistky:** nestmívat tam, kde se lidé bojí (pocitová mapa strachu od organizátorů), kde se bourá (otevřená data nehod Policie ČR), za mlhy a deště (meteostanice) a při akcích (parkoviště Flora).
4. **Výstup pro město:**
   - kolik ušetří každý rozvaděč
   - **které rozvaděče přestavět jako první** (žebříček podle návratnosti)
   - rozvrhy pro LED, které se přenastaví každý rok z nových dat; nahrají se do driveru při montáži, takže **žádný hardware navíc**
5. **Poctivá mez:** senzory počítají vozidla, chodce ne. Pěší ulice proto odhadujeme jen nepřímo (mikrozóny, mapa strachu). Právě tam doporučíme čidlo pohybu, protože se provoz nedá předem spočítat.

**Lampy s čidlem pohybu existují**, porota to ví. Plán je zmiňuje: Owlet, INCITY a další, vhodné hlavně pro pěší zóny, parky a parkoviště. Proto nabízíme **plánovač „jaká lampa kam“**, ne novou lampu. Ke každé ulici pro výměnu ~6 700 svítidel za LED do roku 2027 řekne:
- **(a) LED s rozvrhem** spočítaným ze senzorů: provoz v noci je stálý, čidlo na lampě je zbytečné.
- **(b) LED s komunikačním modulem** (2–4 tis. Kč za svítidlo, rozvaděč s řízením 150–200 tis. Kč, ceny z plánu str. 80): tam, kde se vyplatí řídit dynamicky (akce, počasí).
- **(c) čidlo pohybu:** jen tam, kde v noci skoro nikdo nechodí ani nejezdí (parky, cyklostezky, slepé ulice).
- **(d) nestmívat:** strach, nehody.

Kdyby čidlo dostala každá lampa, stálo by to 13 362 × 2–4 tis. = **27–53 mil. Kč** jen za moduly. Plánovač je dá jen tam, kde se zaplatí.

**Kdo platí:**
- **Město a Technické služby** ze svého provozního rozpočtu.
- Osvědčený model je **EPC**: dodavatel dostane zaplaceno z ušetřené energie, takže se to zaplatí samo.
- **Peníze jsou menší, než to vypadalo.** LED už sama ušetří 69 %, my šetříme až z toho zbytku. Hrubý odhad pro celé město po přechodu na LED: 13 362 × ~38 W × 4 100 h ≈ 2,1 GWh/rok. Navíc oproti jednotnému rozvrhu ušetříme 5–15 %, tj. 100–300 MWh, **řádově 0,5–1,5 mil. Kč ročně** při ~5 Kč/kWh. Silnější argument je bezpečnost a nekupovat moduly zbytečně, ne úspora elektřiny.
- **„Bez chytrých lamp“:** město nemusí kupovat čidlo na každou z 13 362 lamp, mozkem jsou senzory, které už má.
- Škáluje na každé město se sčítači: EnCLOD Žilina, Debrecen, Nova Gorica, zákazníci CITIQ.

**K tomu:**
- méně světelného znečištění (cíl plánu: „minimum rušivého světla“)
- méně světla do ložnic (plán zmiňuje stížnosti na bílé LED)
- CO₂

**Vizuál:**
- Noční 3D Olomouc. Ulice svítí podle skutečného provozu: kolem půlnoci se město pomalu „nadechne do tmy“, projede auto a světla před ním se rozsvítí.
- Vedle běží počítadlo ušetřených korun.
- Přepínač **„dnes (astrohodiny)“ × „podle senzorů“**.

**Rizika a odpovědi:**
- *„To máme v plánu.“* Ano, my k tomu dodáváme data a mozek. Plán je postavený na sčítání z roku 2016 a pevných hodinách.
- *„Co když tam pojede auto, když se to nečeká?“* Lampy nikdy nezhasnou, jen se ztlumí na úroveň, kterou norma pro daný provoz dovoluje. Rozvrh počítáme z rušnějších nocí (90. percentil), ne z průměru. Ulice s proměnlivým provozem dostanou modul a při nečekaném provozu se vrátí na 100 %.
- *„Ulice s malým provozem norma stmívat nedovoluje.“* Přesně tohle model hlídá. Šetří tam, kde norma dovolí, a jinde ne.
- *„Lampy už jsou namontované, přemontovávat je nebudeme.“* Nemusíme. Nové LED se montují tak jako tak, protože staré jsou za hranicí životnosti, a rozvrh se jim nastaví při montáži zadarmo. Lampy řízené z rozvaděče (DATmoLUX, regulátory pro sodíkové výbojky) se přenastaví jen softwarově. Lampy bez regulace necháme být, než dojdou na řadu.
- *„Výbojky stmívat nejdou.“* Sodíkové jdou přes regulátor v rozvaděči: jedna krabice na celý rozvaděč, asi 54 lamp, a město to dělá na 14 rozvaděčích. Žebříček rozvaděčů řekne, kde se to vyplatí.
- *„Inovativnost?“* Adaptivní osvětlení existuje, ale s čidlem na každé lampě. Řídit ho ze stávající sítě sčítačů a z mapy strachu je nové.

**Verze 2 (20. 11. večer):**
- **Metoda je přímo z plánu:** doba provozu se rozdělí na úseky Δt a pro každý se sečtou váhy parametrů normy (VW → VWS → třída M). Plán to popisuje, ale počítá s ručně odhadnutými hodnotami a jednou tabulkou pro všechny. **Sčítače měří dva z těch parametrů, intenzitu a rychlost, každých 15 minut.** Automatizujeme tedy metodu z plánu nad měřenými daty.
- **Nečekaný poznatek k ověření:** v noci se jezdí rychleji. Norma pak chce víc světla, ne míň. Model to pozná z rychlostních tříd, ale hranice tříd je potřeba ověřit u CITIQ.
- **Typy vozidel tu hrají menší roli.** „Skladba dopravy“ v normě znamená podíl chodců a cyklistů, ne kamionů.
- **Peníze:** hlavní úspora není elektřina (0,5–1,5 mil./rok), ale **moduly, které není nutné kupovat**. Plán doporučuje bezdrátové řídicí prvky do svítidel (2–4 tis. Kč/ks) a řízení v rozvaděčích (150–200 tis. Kč/ks). Kde stačí rozvrh v driveru, modul netřeba. Ilustrace: polovina svítidel bez modulu = 13–27 mil. Kč.
- Odhad v2: inovativnost 7, zpracování 7, využitelnost 6, udržitelnost 7, prezentace 8 → **~35**.
- **Model nemusí trefit přesný počet aut, jen kategorii intenzity**, protože váhy normy jsou stupňovité podle poměru k kapacitě. Ověření: schovat senzor a změřit, v kolika % hodin model určil správnou kategorii.
- **Pojistka:** kde si model není jistý, zůstane dnešní rozvrh. Hůř než dnes to být nemůže.
- **Jak to město použije:**
  1. Rozvaděče, které už regulaci mají (DATmoLUX), dostanou nový rozvrh softwarově a hned.
  2. Pro každoroční várku výměny lamp se rozvrh zapíše do zadávací dokumentace a při montáži se nahraje do driveru, takže hardware navíc není potřeba. Ke každé ulici výstup řekne, jestli tam modul je, nebo není potřeba.
  3. Každý rok se rozvrh přepočítá z nových dat senzorů.
- **Sčítání 2016 (plán, Tab. 15):** jen 40 úseků hlavních silnic, jen **špičková hodina**, žádná noc. Vysoká intenzita 20 úseků, střední 18, nízká 2. Rozsah 265–3 547 voz/h, nejvíc I/35 (1 851–3 547). Místní ulice, kde je většina lamp, sčítané nebyly.
- **Silnice III/03551 = 17. listopadu**, kde stojí 4 naše senzory (03551.17.listopadu.Jih/Sever) 150 m od Envelopy. V roce 2016 tam ŘSD naměřilo 583, 1 109 a 1 582 voz/h ve špičce. Ideální místo pro porovnání „2016 × dnes“.
- **Celková úspora (odhad):** elektřina 0,5–1,5 mil. Kč/rok, tj. 10–37 mil. za životnost LED (20–25 let). Moduly 0–27 mil. jednorázově (0, pokud je město chce kvůli hlášení poruch). **Celkem ~10–64 mil. Kč za 20–25 let, střed kolem 30 mil.** To je ~1 % ročního rozpočtu na osvětlení (108 mil. v roce 2024).
- Rozvrh se počítá po rozvaděčích (~54 lamp). Rozhoduje nejpřísnější ulice na rozvaděči. Potřebujeme polohy lamp a rozvaděčů (pasport VO od města, nebo OSM).

**Kritéria:**
- **Inovativnost:** střední až vysoká.
- **Zpracování:** model ověřený skrýváním senzorů a norma.
- **Využitelnost:** město, EPC, plán, který to sám chce.
- **Udržitelnost:** každoroční přenastavení, škálování na další města.
- **Prezentace:** noční 3D je nejsilnější vizuál ze všech nápadů.

**Připravit:**
- přílohu č. 2 plánu (databáze komunikací a tříd); zeptat se Tomáše Buriana nebo Jana Harbuly
- polohy lamp (OSM `highway=street_lamp`, nebo město)
- data nehod Policie ČR
- metadata tříd rychlosti a délky senzorů

---

## 2. Kde se v Olomouci dá spát (nejoriginálnější)

> **Než si koupíš byt, zjisti, jestli se v něm v létě dá spát.**

**Noční index pro každý dům:**
- noční teplota a tropické noci (20 teplotních senzorů a meteostanic + satelitní teplota z mikrozón)
- noční provoz (sčítače)
- noční hluk (strategické hlukové mapy MZd, otevřená data)
- světlo do oken (lampy)

AI rozšíří řídkou síť senzorů na každou budovu. Ověření: schovaný senzor a **shoda s pocitovou teplotní mapou**, kterou lidé v Olomouci sami nakreslili.

**Plátci:**
- realitní portály a developeři (licence dat a „certifikát“ klidného a chladného bytu)
- kupující (report)
- město (kam sázet stromy podle toho, kde lidé nespí)
- tísňová péče a pojišťovny (upozornění na horko u seniorů)

**Proč ano:**
- Každý si to hned představí.
- Je to průnik tří témat: kvalita života v mikrozónách, AI rozšíření dat, veřejný prostor.
- Senzory jsou v jádru a vizuál je skvělý: noční 3D město, domy svítí od chladné modré po rudou.

**Proč až druhé:** plátce je rozmazanější než u lamp. Peníze z realitního trhu jsou odhad, ne ověřený fakt.

---

## 3. Asfalt na směny

> **Parkoviště stojí prázdné víc hodin, než je plné. Pronajmeme jeho prázdné hodiny.**

- Senzory bran ukazují mrtvé hodiny (kampus Šmeralova o víkendu skoro nic, Tržnice o víkendu stojí).
- Prázdná okna se pronajmou trhům, food truckům a autoškolám. Platí se existující poplatek za užívání veřejného prostranství (Olomouc na něm v roce 2022 vybrala 8,5 mil. Kč, položka 1343).

| Pro | Proti |
|---|---|
| nejlepší „timelapse“ vizuál | poptávka neověřená |
| | brány mají nevyvážené vjezdy a výjezdy |

## 4. Kdo u nás spí (stažená do zálohy)

Viz ověření výše: data operátorů o nocujících se s placenými nocemi nepotkávají spolehlivě. Jako „žebříček obcí, kde stojí za to kontrolovat“ by to šlo, jako hlavní nápad bych to nedával.

---

## 5. Dojedu: kalendář místo asfaltu (návrh z týmu, 20. 11.)

> **Neměníme parkoviště, měníme, kdy lidé přijíždějí.** Kdo nemá auto, dostane termín, na který mu jede bus, i se spojem domů. Řidiči dostanou klidnější čas.

**Ověřeno na datech bran FNOL** (`tools/fnol_spicka.py`, výsledek `analyzy/fnol_spicka.txt`; 1. 11. 2023 – 9. 6. 2024, 158 pracovních dní):

| Vozidla v areálu (pracovní den) | 9:30 (vrchol) | 14:30 |
|---|---|---|
| Krátkodobé lístky (pacienti a návštěvy) | **465** (43 %) | **156** |
| Zaměstnanci | 497 (46 %) | 402 |
| Ostatní (stavba, servis, služební…) | 122 | 92 |
| Celkem | 1 084 | 651 |

- Zaměstnanci stojí celé dopoledne konstantně. **Špičku tvoří lístky**: vjezdy 7–10 h jsou kolem 350–380 aut za hodinu.
- Odpoledne je v areálu o **~300 aut s lístkem méně**. Hypotéza „ve špičce pacienti, odpoledne místo“ tedy sedí.
- Lístek stojí v mediánu 48 min, 75 % do 94 min. Zhruba 2 670 vjezdů s lístkem za pracovní den.
- Přesun 10–20 % řidičů s lístkem z vrcholu uvolní **~45–95 míst**, ne 40–170. Horní hranice v původním textu by musela počítat i zaměstnance.

**Ověřeno na webu:**
- Parkovací dům u Dětské nemocnice FN Brno stojí 193 mil. Kč bez DPH za 373 míst, tj. ~0,52 mil. za místo.
- FNOL ale parkovací dům **neplánuje**, nic takového jsem nenašel. Rozšiřuje parkoviště, celkem ~1 229 míst, z toho ~800 pro pacienty. „193 milionů“ je tedy hypotetická alternativa, ne úspora z rozpočtu FNOL.
- Pacientský portál FNOL existuje (zdravotní dokumentace přes NIA). **Online objednávání přes něj jsem nepotvrdil.**

**Rizika:**
- **Senzory EnCLOD jen okrajově.** Formálně stačí („v jakémkoliv měřítku“), ale loňská porota chválila aktivní použití. Data FNOL navíc končí 6/2024 a dopravní senzory EnCLOD běží od 9/2024, takže **se časově nepotkají**.
  - Oprava: nejbližší sčítač EnCLOD je **Parkoviště Flora** (vjezd a výjezd), ~500 m od vjezdu z Hněvotínské. FNOL sama v zadání chce korelaci s akcemi na Floře. Senzor Flora pozná akci živě a Dojedu v ten den nenabídne řidičům dopolední termín. Případně nabídne Floru jako odstavné parkoviště; ověřit, jestli je veřejné.
  - K tomu meteo: v dešti jezdí víc lidí autem. Vliv počasí na vjezdy FNOL se natrénuje na historických datech ČHMÚ (11/2023–6/2024, otevřená data). Za provozu ho počítají živé meteostanice EnCLOD, takže senzory jsou ve výpočtu, ne jen v prezentaci.
- **Jsou odpoledne volné termíny?** Pokles odpoledne může znamenat jen to, že ambulance ordinují ráno. Data bran to nerozliší.
- Ráno se dělají odběry nalačno a ty posunout nejdou.
- Napojení do objednávání nemocnice je organizačně nejtěžší část.
- Parkování FNOL už tu bylo dvakrát: ParkSense 2024 (1. místo) a FNOL SmartParking 2025 (nejlepší SŠ). **Nikdo ale neměnil kalendář.** Porota uvidí známý problém s novým řešením, a to je výhoda.

## 6. Poslední spoj (ověřeno 20. 11., slabé)

Nápad: z dat operátorů zjistit, kolik lidí z vesnice je večer v Olomouci, když jim poslední bus jede brzo. Zaplatit by to měl kraj.

**Peníze kraje** (souhrnná zpráva KIDSOK o veřejných službách za 2024 pro MD; Monitor MF 2024):
- Autobusy: 14 smluv, **22,5 mil. km, 783 mil. Kč** kompenzace, tj. **~35 Kč/km** (27–39) po odečtení jízdného.
- Vlaky: 3 smlouvy s ČD, 6,4 mil. km, 1,66 mld. Kč (~260 Kč/km).
- Kraj převedl KIDSOK v roce 2024 na dopravní obslužnost (§ 2292) 1,32 mld. Kč.

**Jeden večerní spoj** Olomouc → Bouzov (~36 km) stojí ~1 250 Kč za jízdu, za rok (250 pracovních dní) **~310 tis. Kč**. Když se bus vrací prázdný, až ~630 tis.

**Kolik lidí by jelo** (kamdojizdime 2022, Po–Čt; „pryč“ = rezidenti doma v noci minus doma ve 20 h, krát podíl cest do Olomouce):

| Obec | V Olomouci ve 20 h | Ve 21 h |
|---|---|---|
| Bouzov | ~8 | ~5 |
| Jesenicko (Jeseník, Lipová, Zlaté Hory…) | 0–3 | 0–2 |
| Litovel | ~150 | ~95 (má vlak) |
| Šternberk | ~490 | ~390 (má vlak) |

**Závěr:**
- Z malé vesnice je večer v Olomouci jen pár lidí, takže by kraj doplácel ~250 Kč za cestujícího.
- Velká města už mají vlak.
- Kraj na tom **nevydělá, jen zaplatí víc**. Ušetřit by šlo jen rušením prázdných spojů, a na to nemáme data o obsazenosti (má je KIDSOK).
- Dojedu zůstává silnější.

## 7. Parkování na dvě směny (20. 11. večer, kandidát)

> **Město chce za 190 milionů postavit parkovací dům přesně tam, kde má od roku 2024 svůj senzor. Zeptali jsme se senzoru.**

**Ověřeno:**
- Parkovací dům Poupětova: odhad **~190 mil. Kč** (město, 3/2025), **231 míst** (ČT24), tj. ~820 tis. Kč za místo. Má sloužit i k **nočnímu parkování obyvatel sídliště Nové Sady**.
- Poupětova (OSM 49.5876, 17.2452) leží **30 m od sčítače EnCLOD „Parkoviště Flora“ (IN/OUT)**, ~500 m od vjezdu FNOL z Hněvotínské.
- Konzultant města (2020): **24 000 legálních míst, 22 000 aut, „místa nejsou tam, kde mají být“**.
- Sčítače rozlišují délkové třídy len0–3: ~80 % krátká, 8–37 % střední, 0–11 % dlouhá vozidla. Rychlostní třídy speed0–3 také. **Hranice tříd neznáme**, zeptat se Vojtěcha Giesla (CITIQ).
- Meteostanice EnCLOD **neměří srážky** (jen teplotu 80 a 200 cm, vlhkost, tlak). Hluk ani ovzduší síť neměří.

**Jak to funguje:**
1. Senzory u vjezdů parkovišť (Flora, Billa, Šmeralova, Tržnice; obsazenost parkovišť po přihlášení) → kdy je které parkoviště prázdné, po hodinách. Dlouhá vozidla (zájezdové autobusy, kamiony) prozradí akce na Floře.
2. Kdo potřebuje místo a kdy: v noci obyvatelé (RÚIAN, mikrozóny PopGrid noční, data operátorů), ve dne zaměstnanci a pacienti FNOL (data bran FNOL: 465 lístků + 497 zaměstnanců v 9:30).
3. Pěší dostupnost po síti ulic (400 m) → spárovat denní a noční poptávku na stejná místa.
4. Výstup: kolik míst nový dům doopravdy potřebuje, a které stávající plochy stačí v noci sdílet (smlouva s obchodem, UP, Florou). Každé nepostavené místo = ~820 tis. Kč.

**Data obsazenosti existují:** pohled CITIQ `area-occupancy-olomouc` „Obsazenost parkovacích ploch v Olomouci“ obsahuje **9 parkovišť**. U každého je kapacita, obsazenost podle **nočního průzkumu**, denní vjezdy, výjezdy a bilance, **průměrná denní a noční obsazenost (kusy i %)** a **hodinová obsazenost za každý den**. Měsíční CSV za 06/2024–10/2025; stahování vyžaduje registraci na iot.citiq.cloud (anonymně 404). **Neznáme zatím, kterých 9 parkovišť to je a jestli je mezi nimi Flora.** Po registraci stáhnout Summary + Time Series a ověřit noční volno. Navíc je to 4. parkovací projekt na tomto hackathonu.

Odhad: inovativnost 7, zpracování 7–8, využitelnost 8, udržitelnost 7, prezentace 8 → **~37–38**. Ale jen pokud data ukážou, že je v noci volno.

## 8. Ověřeno 20. 11. večer v datech nehod Policie ČR 2025

Zdroj: `data/raw/nehody/policie-nehody-2025.rar` (policie.gov.cz, data2025). Tabulky nehod, chodců, vozidel, následků a GPS. Obec Olomouc má **1 398 nehod**.

**Noční přechody: zamítnuto.** Chodců bylo v roce 2025 celkem 37, **v noci jen 6** (5 s veřejným osvětlením, 1 bez). Všichni byli lehce zranění, nikdo těžce ani smrtelně. Na model ani na peníze to nestačí.

**Ťukance do zaparkovaných aut: kandidát.**
- **606 z 1 398 nehod (43 %)** jsou srážky se zaparkovaným nebo odstaveným vozidlem. 572 z nich je na místních komunikacích (sídliště, ulice).
- **290 z 606 má neznámý čas** (kód 25xx). Majitel nejspíš škodu našel později a viník ujel. To je **neověřený výklad**.
- Hlavní příčiny: **504 = 278** a **502 = 189** (podle číselníku Policie: nesprávné otáčení nebo couvání a vyhýbání bez dostatečného bočního odstupu). Číselník ověřit.
- Nápad: model rizika „ťuknutí“ pro každou ulici. Vstupy: šířka ulice, parkování po obou stranách, provoz a podíl dlouhých vozidel ze sčítačů, obsazenost parkovišť. Ověření na GPS nehod v roce, který model neviděl (stáhnout data2024).
- Výstup: kde stačí parkovat jen z jedné strany nebo vyznačit stání. Město právě mění parkovací politiku sídlišť.
- Neověřeno: kdo platí škodu, když viník ujede, a průměrná výše škody. Pole p14 (hmotná škoda) je v souboru prázdné.
- Senzory jsou jen v podpůrné roli (expozice provozu). Odhad **~37–38**.

## 9. Senzory zažily povodeň (20. 11. večer, nový kandidát na ~40)

> **Senzory Olomouce nainstalovali 31. 8. 2024, dva týdny před povodní. Víme z nich, jak se město při velké vodě zastaví, a příště to řekneme dva dny předem.**

**Ověřeno (olomouc.eu, 09/2024):**
- V září 2024 přišla do Olomouce **dvacetiletá voda**, třetí nejvyšší stav na vodočtu Nové Sady.
- Platil **stav nebezpečí** a zasedal krizový štáb.
- **Chomoutov zůstal neprůjezdný** i přes protipovodňovou ochranu. Postiženy byly i Černovír a Holice, uzavírky silnic, náplavka zavřená.
- Krizový štáb žádal lidi, ať do města nejezdí.
- Město nechalo zpracovat studii „Dopady povodně – září 2024“.
- Dopravní sčítače EnCLOD jsou instalované od 31. 8. 2024 (metadata zařízení).

**Jak to funguje:**
1. Vstup: předpověď hladiny Moravy na 48 h (ČHMÚ / Povodí Moravy).
2. Prostorová data: záplavová území (Q5/Q20/Q100), výškový model DMR 5G, síť ulic a mosty → které ulice a mosty voda při dané hladině zavře.
3. Senzory: jak se doprava v září 2024 skutečně přelila (pokles, objížďky) → model přelévání dopravy, **ověřený na skutečné povodni** (styl Děčína).
4. Lidé: kolik lidí je v odříznutých místech v kterou hodinu (data operátorů, PopGrid).
5. Výstup: pro krizový štáb plán uzavírek, objížděk a autobusů na 48 h dopředu; pro občany „zítra jeď takhle“. Plus ZÚR: co změní plánovaná protipovodňová stavba.

**Kdo platí:** město a kraj (krizové řízení), HZS, Povodí Moravy (komunikace staveb). Škáluje na každé město na řece (Litovel, Přerov…).

**Musí se ověřit jako první:** s tokenem CITIQ stáhnout dopravu 10.–20. 9. 2024 a zjistit, jestli sčítače povodeň zachytily (výpadek, pokles, přelití). **Když ne, nápad padá.** Dál: dostupnost záplavových území jako otevřených GIS dat a studie „Dopady povodně“ (olomouc.eu).

Odhad, pokud senzory povodeň zachytily: inovativnost 9, zpracování 8, využitelnost 7–8, udržitelnost 8, prezentace 9 → **~40–42**.

## 10. Model provozu pro lampy: výsledky (20. 11. ve 21:45, všechna data stažená)

Skripty v `model/` (01 stažení detektorů, 02 stažení sčítačů, 03 příprava dat, 04 modely), výstup v `analyzy/model_vysledky.txt`. Přehled zdrojů v `DATA-DOPRAVA.md`.

**Data:** 51 měřených míst = 37 křižovatek se semafory (514 použitelných vozidlových detektorů) + 14 míst se sčítači EnCLOD. Čtyři týdny: červen, září, říjen (trénink), listopad (časový test). Cíl: voz/h v nejzatíženějším pruhu po hodinách.

**Ověření:** 10 míst odloženo stranou (7 křižovatek, 3 sčítače), křížová validace po místech, přenos mezi sadami, časový test.

| Co se testuje | Výsledek |
|---|---|
| Stejné místo, rozvrh z června–října proti listopadu (46 míst) | chyba objemu **9 %**, správný stupeň intenzity 96 % hodin, čas ztlumení do ±1 h u všech míst |
| Nové místo bez senzoru, odložený test (10 míst) | chyba objemu **43 %** (bez modelu 62 %), správný stupeň 76 % hodin (bez modelu 65 %), podhodnoceno 15 % hodin |
| Špičková hodina na novém místě (křížová validace) | typická chyba 25 %, do dvojnásobku 76–78 % míst |
| Tvar dne na novém místě | průměrná křivka má chybu 8,1 p. b. špičky (v noci 3,7); nejlepší model (PCA + ridge) 7,9 |
| Trénink na semaforech, test na sčítačích | chyba 208 %: sady pokrývají jiné typy ulic |

**Co z toho plyne:**
- Kde senzor je, rozvrh je spolehlivý. Měřená místa jsou hlavní tahy, a jen tam norma dovoluje stmívat.
- Kde senzor není, je model jen orientační. Nejlíp vyšel obyčejný medián podle třídy silnice z OSM; náhodný les a boosting ho nepřekonaly.
- **Pomáhá jen třída a parametry silnice z OSM.** Body zájmu, mikrozóny, Vodafone ani nehody model nezlepšily.
- Večerní provoz se od typického dne liší v mediánu o 5 %. Jen 2,3 % večerů je o víc než 30 % nad typickým, ale pak výrazně: v sobotu 13. 6. 2026 večer mělo 8 křižovatek 1,6–2,2× víc aut najednou. To je argument pro kalendář akcí a pro moduly u míst s akcemi.
- V noci (22–5) je při předpokládané kapacitě 1 500 voz/h na pruh všude „nízká“ intenzita (99 % hodin). Rozhoduje tedy hlavně hodina, kdy večer provoz spadne.

**Opravy dřívějších tvrzení:**
- Na hlavních silnicích je mezi 5. a 6. hodinou ráno už kolem 45 % špičky. Návrat lamp na 100 % v 5:00 je tam oprávněný.
- Na 17. listopadu roste v noci podíl nejrychlejší třídy aut z 10 % na 34 %. Na menších ulicích se rychlosti v noci nemění.
- Sčítače CITIQ označují hodinu jejím koncem, ne začátkem (posun o 1 h).

**Bezpečnostní přirážka nestačí:** odhad špičky × 1,25 sníží podhodnocené hodiny z 15 % na 7 %, ale skutečná špička byla vyšší než odhad u 5 z 10 odložených míst (cíl byl u 2 z 10).

**Neověřené předpoklady:** kapacita pruhu 1 500 voz/h a prahy 15 % a 45 % kapacity (CEN/TR 13201-1, ověřit v normě a v příloze č. 2 plánu).

**Kolik dní měření stačí** (`model/05_kolik_dni_staci.py`, výstup `analyzy/kolik_dni_staci.txt`; test na jednotlivých listopadových dnech Po–Čt):

| Měřeno | Chyba počtu aut | Chyba v noci | Hodina ztlumení do ±1 h |
|---|---|---|---|
| 1 den v říjnu | 8,7 % | 30 % | 96 % míst |
| 4 dny (jeden týden Po–Čt) | 7,1 % | 16 % | 97 % míst |
| 12 dní (3 týdny) | 7,0 % | 15 % | 98 % míst |
| 4 dny v červnu (o 5 měsíců dřív) | 9,6 % | 19 % | 98 % míst |

Dva listopadové dny se mezi sebou liší asi o 5 %, níž se tedy dostat nedá. **Týden měření stačí a vydrží měsíce.**

**Pokrytí:** do 500 m od měřeného místa leží 57 % ze 70 km silnic I. a II. třídy a 64 % z 51 km sběrných silnic (do 4,5 km od centra). Do 250 m je to 32 % a 43 %.

**Provázání po síti (ověřeno 20. 11. ve 22:15):** 33 z 51 míst má jiné měřené místo na stejné ulici. Odhad špičky z ostatních míst na téže ulici má **medián chyby 8 %** (model podle typu silnice 25 %) a tvar dne chybu 5,9 p. b. (průměr města 8,1).
- Na hlavních tazích to sedí na 2–9 % (Velkomoravská, Foerstrova, Rolsberská, tř. Míru, 17. listopadu, Kafkova).
- U 15 míst je chyba 28 % a víc, protože párování podle jména ulice spojí velkou křižovatku s malým úsekem (sčítač Zikova 30 voz/h proti křižovatkám 578).
- Je potřeba přiřadit detektory k ramenům křižovatek podle nákresů. Vedlejší ulice to neřeší.

**Akce:** největší skok v datech (sobota 13. 6. 2026 večer, 8 křižovatek 1,6–2,2×) připadá na den, kdy se podle vyhledávání konal Mattoni Running Festival Olomouc. Souvislost je pravděpodobná (uzavírky a objížďky), neověřená.

**Simulace průjezdu sítí (21. 11. v 1:30):** `model/09_simulace_site.py`, výstup `analyzy/simulace_site.txt`.
- Síť ulic z OSM (4 639 uzlů), 61 mikrozón jako zdroje a cíle (102 842 obyvatel, 130 026 denní přítomnost), dojížďka zvenku z Vodafonu (81 tis. cest osob denně do Olomouce z 523 obcí), gravitační rozdělení, nejrychlejší trasy.
- Cíl: denní počet aut v pracovní den. Test vynecháním vždy jednoho z 51 míst.

| Model | Medián chyby | Křižovatky | Sčítače (menší ulice) |
|---|---|---|---|
| medián podle typu silnice | 53 % | 39 % | 89 % |
| jen simulace | 42 % | 37 % | 90 % |
| náhodný les, všechno včetně simulace | **31 %** | **23 %** | 81 % |

- Do ±20 % se trefí 33 % míst, do ±30 % 49 %.
- Na menších ulicích simulace nepomohla. Je jich jen 14 a část jsou příjezdy do kampusu a k parkovištím (Šmeralova2 a 3). Na 17. listopadu simulace provoz hrubě podhodnocuje (model 1–1,7 tis., měření 14 tis. denně), trasy je potřeba doladit.
- Nevyužitá měření z menších ulic: 8 kalibrovaných senzorů v pohledu CITIQ `dopravni-senzory-olomouc` (Štítného, tř. Svornosti, Krapkova, Zamenhofova, Na Vozovce, Nezvalova, E. Husserla) a 3 senzory Telraam.

**Simulace verze 2 (21. 11. ve 2:00):** `model/10_simulace_v2.py`, výstup `analyzy/simulace_v2.txt`. Cesty ze všech místních uzlů, 4 průchody s rozptylem tras, zdržení jen na křižovatkách, u sčítače zatížení úseku jeho ulice. Přidáno 11 měřených míst na menších ulicích (kalibrované senzory CITIQ, jeden den 20. 11. 2026). Celkem 62 míst.
- Shoda simulace s měřením: korelace +0,80 na všech místech, +0,68 na křižovatkách, jen +0,26 na menších ulicích.
- Test vynecháním jednoho místa: křižovatky 22–28 %, **menší ulice 54–64 %**. Do ±20 % se na menších ulicích trefí nejvýš čtvrtina míst.
- Simulace sedí třeba na 17. listopadu (13,3–13,6 tis. proti měřeným 13,7–14,7 tis.), ale míjí místa s vlastním zdrojem dopravy: Kafkova (model 0,5–0,8 tis., měření 10,5–11 tis.), Krapkova (0,6 proti 5,9 tis.), Šmeralova2 (13 tis. proti 0,4 tis.).
- **Závěr:** na hlavní síti jsme blízko 20 %. Na menších ulicích ne a další obecná data to nezmění; chybí měření z těch ulic.

**Verze 3, všechno dohromady (21. 11. ve 3:00):** `model/11_vsechno.py`, výstup `analyzy/vsechno.txt`.
- Nové složky simulace: cesty do obchodů a k parkovištím, výjezdy obyvatel z města, průjezdnost sítě místní a celoměstská.
- Nové proměnné ulice: linky MHD (OSM), povolená rychlost, pruhy, jednosměrka, délka ulice, napojení na hlavní silnice, adresy RÚIAN, nehody 2023–25, obchody a parkoviště v okolí.
- **Oprava měření:** zařízení téhož místa sloučena (Fügnerova a Trnkova × Rooseveltova byly počítané dvakrát po půlkách), měření jen jednoho směru vyřazeno (Šmeralova2).
- 59 míst: 37 křižovatek, 22 menších ulic (11 z nich měřených jeden den).

| Model (test vynecháním jednoho místa) | Křižovatky | Menší ulice | Menší ulice do ±20 % |
|---|---|---|---|
| medián podle typu ulice | 39 % | 43 % | 0 z 22 |
| průměr čtyř modelů (pevně daný předem) | **23 %** | **33 %** | 8 z 22 |
| jednotlivé modely se vším | 26–30 % | 24–36 % | 6–11 z 22 |

- Do ±30 % se trefí polovina menších ulic; „pod/nad 3 000 aut denně“ správně u 18 z 22; medián chyby 951 aut denně.
- Nejvíc pomáhá role ulice v síti (průjezdnost, napojení na hlavní silnice), parkoviště a obchody jako cíle a dojížďka zvenku. Adresy a nehody skoro nepomáhají.
- Velké chyby zůstávají u ulic s vlastním zdrojem dopravy: Kafkova (−57 až −65 %), Krapkova (−68 %), Polská (+287 %), U Letadla (+280 %), Zikova (+234 %).
- Pozor: 22 míst je málo, podle volby modelu vychází 24–36 %.

**Přenos z jiných měst (21. 11. ve 4:30):** `model/12a_vyrez_osm.py`, `model/12_prenos.py`, výstup `analyzy/prenos.txt`, data v `data/raw/prenos/`.
- **Celostátní sčítání dopravy 2025 je zveřejněné:** geoportal ŘSD, vrstva `ScitaniDopravy/MapServer/3`, pole `SV` (roční průměr denních intenzit), 8 877 úseků. Jen číslované silnice, žádné místní ulice.
- Změřené počty na malých ulicích ve velkém zveřejňují jen města v zahraničí (Toronto 14 tis. úseků, britské DfT 15 tis. bodů na malých silnicích). V Česku nikdo. Plzeň zveřejňuje smyčky na 329 vjezdech do křižovatek.
- Overpass API bylo v noci mimo provoz; sítě ulic jsou z výřezu Geofabrik pro Česko (953 MB), britská města proto nevyzkoušena.
- Přenosový model: 1 146 změřených bodů ve 14 českých městech (Plzeň 410 včetně smyček, jinde úseky sčítání), proměnné z role ulice v síti, cíl relativně k mediánu města. Mezi městy má chybu 20–43 %, na ulicích pod 3 000 aut je ale špatný (takových bodů je v tréninku jen ~100).
- V Olomouci jako další proměnná (test s vynecháním místa i všech měření do 300 m):

| Varianta | Křižovatky | Menší ulice | Menší ulice do ±30 % |
|---|---|---|---|
| A. model bez přenosu | 25 % | 36 % | 9 z 22 |
| C. + přenos z českých měst | 24 % | **28 %** | 12 z 22 |
| F. + olomoucké úseky sčítání v tréninku | 27 % | 39 % | 8 z 22 |

- Rozdíl mezi A a C je při 22 místech na hraně náhody. Olomoucké úseky sčítání v tréninku malým ulicím škodí (jsou to hlavní silnice).
- **Stav: hlavní síť ~24 %, menší ulice ~28–36 %. Na začátku večera 39 % a 54 %.**
- Nevyzkoušeno: rozdělit detektory křižovatek na jednotlivá ramena podle nákresů (přes 100 nových změřených vjezdů včetně vedlejších ulic), britská a torontská data.

**Verze 4 (21. 11. v 6:30):** `model/spolecne.py`, `model/13_ramena.py`, `model/14a_budovy.py`, `model/14_v4.py`, výstupy `analyzy/ramena.txt`, `analyzy/v4.txt`.
- **Budovy a parkoviště jako zdroje a cíle cest:** 23 353 budov z OSM (obyvatelé a denní přítomnost mikrozón rozdělené podle podlahové plochy), 1 519 parkovišť s plochou, obchodní plochy.
- **Dva senzory nejsou na ulici:** Polská (17 m od ulice, 1 m od příjezdu k parkovišti) a U Letadla (14 m a 2 m). Vyřazeny podle pravidla „blíž k účelové komunikaci než k ulici“. Kafkova stojí u parkoviště 14 690 m².
- **Ramena křižovatek z nákresů Invipo:** 113 ramen z 32 křižovatek, orientace nákresů určena z obrázku (25 z 32 do ±12° od severu). **Jako měření nepoužitelná:** místním ulicím vycházejí vjezdy 28–75 tis. aut denně, detektory hlavního směru se přiřazují špatným ramenům. S rameny v tréninku se model zhoršil (křižovatky 38 %, menší ulice 40–62 %).
- **Bez ramen, 20 senzorů na ulicích, 37 křižovatek** (test s vynecháním místa a všeho do 300 m, průměr pěti modelů určený předem):

| Varianta | Křižovatky | Menší ulice | Do ±30 % | Do 2× |
|---|---|---|---|---|
| budovy + parkoviště + přenos | 29 % | 33 % | 9 z 20 | 15 z 20 |
| totéž bez přenosu | 26 % | 35 % | 7 z 20 | 15 z 20 |
| bez simulace | 35 % | 36 % | 6 z 20 | 15 z 20 |

- Medián chyby na menších ulicích 671 aut denně; „pod/nad 3 000 aut denně“ správně u 17 z 20.
- **Závěr noci:** menší ulice se ustálily na 28–36 % podle varianty, pod 20 % se nedostaly. Další faktory, modely ani přenos už číslo nehýbou mimo šum; chybí změřené malé ulice (je jich 20, z toho 11 měřených jeden den).

**Poslední kolo (21. 11. v 9:00):** `model/15_zahranici.py`, výstup `analyzy/zahranici.txt`.
- **Spádové oblasti ulic** (kdo musí přes ulici projet na hlavní síť), **stará vrstva intenzit KGI** (452 úseků), **měsíční mediány** místo jednoho dne u 8 kalibrovaných senzorů: menší ulice 34 %, beze změny.
- **Přenos ze zahraničí:** Toronto (4 430 změřených úseků, 2 497 pod 3 000 aut denně) a 9 britských měst (2 091 bodů DfT). Sítě z výřezů BBBike.
- **Rozhodující kontrola: Toronto uvnitř města.** Model naučený na ~3 500 změřených ulicích téhož města odhadne zbylé malé ulice s **mediánem chyby 45 %** (do ±20 % jen 23 % ulic). Přenos do města, které model neviděl: 39–150 % na malých ulicích.
- **Olomouc se všemi přenosy:** křižovatky 27 %, menší ulice **30 %**, do ±20 % 6 z 20, do ±30 % 10 z 20. Nejistota při 20 ulicích: zhruba 27–48 %.
- **Závěr:** z mapy, sítě a okolí se malé ulice líp než na ~30 % odhadnout nedají, ani s tisíci tréninkových ulic. Olomouc je na tom líp než Toronto (45 %) díky simulaci a budovám. Pod 20 % vede jen měření.
- **Nález k měření:** vrstva mikrozón (sloupce `traffic_profile_ids`, `traffic_profiles` ve vrstvě 2) uvádí **187 dopravních profilů** (ID 308–575), mezi nimi desítky obytných ulic (Jungmannova, Štursova, Balcárkova, Bořivojova, Polívkova…). Veřejně je na portálu CITIQ jen 8 kalibrovaných. **Zeptat se Vojtěcha Giesla, jestli dostaneme data ze všech.** S nimi by šel model natrénovat i poctivě ověřit.
- Rychlostní třídy sčítačů potvrzené z portálu: auta do 30, 30–60 a nad 60 km/h.

**Zahraniční přenos s bohatšími vstupy (21. 11. dopoledne):** `model/16_zahranici2.py`, výstup `analyzy/zahranici2.txt`.
- Pro Toronto a 9 britských měst spočítány z OSM stejné vstupy jako pro Olomouc: podlahová plocha budov v okolí, parkoviště, obchody, spádové oblasti ulic.
- **Toronto, malé ulice (2 497 míst):** jen síť 45 %, síť + budovy + parkoviště + obchody + spádové oblasti **45 %**. Bohatší vstupy nepomohly vůbec.
- Přenos do neviděného města: 46–69 %.
- V Olomouci nový přenos výsledek zhoršil (menší ulice 30 % → 44 %); zůstává dosavadní nejlepší varianta s 30 %.
- Data k 187 profilům nejsou na portálu CITIQ ani po přihlášení (ověřil Ondra); zbývá požádat Vojtěcha Giesla.

**Test s akcemi, svátky a počasím (21. 11. dopoledne):** `model/17_stahni_cele_obdobi.py`, `model/18_akce.py` → `analyzy/akce.txt`; `model/19_stahni_scitace_akce.py`, `model/20_akce_scitace.py` → `analyzy/akce_scitace.txt`. Kalendář akcí: `data/raw/akce/akce_2026.csv` (10 zápasů Sigmy, 11 zápasů HC Olomouc, 11 výstavních dnů na Floře, půlmaraton, festivaly, Dušičky; zdroje sigmafotbal.cz, hc-olomouc.cz, flora-ol.cz, runczech.com). Počasí: Open-Meteo, hodinově.
- **Hlavní křižovatky** (22 křižovatek se semafory, 66 175 denních hodin, 2. 5. – 20. 11. 2026). Předpověď „typický den z posledních 4 týdnů“: medián chyby 5,0 %, odlehlých hodin (chyba nad 25 %) 5,2 %, nad 50 % 1,7 %.
  - svátek jako neděle: odlehlých 3,7 %, nad 50 % 0,4 %
  - + naučený kalendář (prázdniny, dlouhé víkendy): 3,0 %
  - + akce: 3,0 % (beze změny) · + počasí a uzavírky: 2,8 %
  - celkem odlehlých hodin o 46 % méně (3 444 → 1 866); denní součty: dnů s chybou nad 15 % z 7,1 % na 2,6 %
- **Čím jsou odlehlé hodiny:** svátky 41 %, první týdny prázdnin a září 17 %, prodloužené víkendy 12 %, uzavírky 7 %, porucha detektoru 6 %, akce 1 %, déšť 0 %, nevysvětleno 16 %.
- **Akce na hlavních křižovatkách skoro nejsou vidět:** 0,7–1,5 km od stadionu +3 až +6 % proti kontrole, výstava na Floře 0 %, Dušičky u hřbitova +5 %, akce v centru −5 % přes den.
- **Přímo u místa konání jsou vidět silně:** městský sčítač „U Letadla“ (vjezd na parkoviště 330 m od obou stadionů), 16 zápasů. Hodinu před hokejem vjede 113 aut místo 22 (5×), dvě hodiny po začátku vyjede 127 místo 28 (4,6×); fotbal 5,4× a 4,6×. Kontrolní ulice 1,0×.
  - předpověď ve špičkách: typický den medián chyby 75 %, s kalendářem zápasů 25 % (každý zápas předpovězen z ostatních)
- **Závěr:** odlehlé hodiny ve městě dělá kalendář (svátky, prázdniny), ne akce. Akce mají smysl jako místní vrstva pro ulice kolem stadionů a výstaviště.
- Pozn.: křižovatky nejblíž stadionům (101 Palackého × Legionářská, 102, 201, C109) měřily jen část roku, na podzim data chybí.

**Oprava kritérií (21. 11.):** letos se hodnotí Inovativnost, Zpracování, Využitelnost, Prezentace a **Využití AI** (ne Udržitelnost). Odhad pro „model provozu + konkrétní použití“: inovativnost 6–7, zpracování 8–9, využitelnost 6–7 (8 jen s potvrzením od města), prezentace 9, využití AI 8–9 → **37–41**.

**Balíček organizátorů se všemi senzory (21. 11., 10:30):** `data/raw/profily_hackathon/traffic_data_olomouc_hackathon/` (zip od Ondry: 167 senzorů, 90 profilů, 15minutová data, souřadnice, evidence všech 192 profilů). Skripty `model/21_profily_priprava.py`, `22_profily_mista.py`, `23_v7_test.py`; výstupy `analyzy/profily_mista.txt`, `analyzy/v7.txt`, `analyzy/v7_mista.csv`, `analyzy/profily_planovane_odhad.csv`.
- **Záhada 187 profilů vyřešena:** senzor má jen 90 profilů. Zbylých 103 je plánovaných (84 „DRAFT“, 17 „READY_FOR_INSTALLATION“), data z nich neexistují. Gieslovi už o další data psát netřeba.
- 22 profilů měří dlouho (instalace 2023–2025), 67 je nových od 22. 10. 2026 a **nejsou zkalibrované** (přesnost asi 80 %, řekl Ondra). U 19 míst, která jsem měl dřív, sedí balíček na dosavadní čísla s odchylkou 5 %.
- Čtvrthodiny bez aut v datech chybí; každý senzor měří jeden směr; rychlostní třídy jsou do 30, 30–50, 50–70 a nad 70 km/h.
- **Test A – včerejší model na ulicích, které nikdy neviděl (56 nových):** medián chyby **41 %** na všech ulicích (84 míst). Na dřívější testovací sadě 20 míst 32 %. Včerejších „30 %“ bylo tedy optimistických; rozptyl 27–48 % jsem uváděl.
- **Test B – model se všemi senzory:** ulice celkem 35 %. **Hlavní silnice a silnice II/III: 16 %** (22 míst, 64 % do ±20 %, 95 % do dvojnásobku; bez nových senzorů 34 %). Sběrné 34 %. **Místní ulice 49 %** (38 % bez nových profilů s jedním senzorem). Křižovatky 25 %.
- Správně pod/nad 3 000 aut denně: 74 z 84 ulic.
- Podezřelé: 9 nových profilů s jediným senzorem ukazuje 100–600 aut denně (Pražská 106, Čapka Choda 224…), model tam říká 1–2 tisíce. Buď slepé/obslužné uličky, nebo senzor měří jen jeden pruh. Zeptat se Giesla.
- **Odhad pro 103 plánovaných profilů** hotov (26 na hlavních silnicích, 27 na sběrných, 50 na místních ulicích). Dá se ověřit, až je město namontuje.
- **Závěr:** cíl 20 % splněn na hlavní síti (díky hustším senzorům), na místních ulicích ne (stejně jako v Torontu). Z toho plyne produkt: říct městu, kde senzor potřebuje (místní ulice) a kde ho nahradí model (hlavní síť).

**Lampy – úspora přepočítaná z nových dat (21. 11., 12:00):** `model/26_lampy_uspora.py` → `analyzy/lampy_uspora.txt`, `analyzy/lampy_ulice.csv`. Tým se rozhodl pro lampy.
- Plán VO (A.2.2): třídy M a C jsou pro řidiče, P hlavně pro chodce. Při vysoké intenzitě lze v noci snížit o dvě třídy, při střední o jednu, při nízké nelze. Rozpisy: Regulace 1 (100 % do 22, 75 % 22–0, 50 % 0–4, 75 % 4–5), Regulace 2 (75 % 23–5).
- Čísla z plánu: 13 362 svítidel, 1 661 kW, 4 166 h svícení ročně, spotřeba 6,9 GWh (pasport) / 7,7 GWh (faktury), elektřina 16,4 mil. Kč ročně (2018–20), po roce 2022 asi +70 %. Regulaci má 43 z 247 rozvaděčů.
- **Po ulicích (80 ulic se senzorem, pravidlo normy: vysoká intenzita nad 45 % kapacity, nízká pod 15 %, rezerva 20 %):** ulice s vysokou intenzitou: pevný rozpis ušetří 24 % energie, stmívání podle provozu 38–42 %; střední intenzita: 13 % proti 21 %. Provoz dovolí ztlumit už od 19–20 h, naplno až od 6–7 h. Nenašla se ulice, kde by pevný rozpis tlumil dřív, než provoz klesne.
- ~~Na město: 3,4–4,8 mil. Kč ročně~~ **CHYBA, opraveno ve 12:30:** počítal jsem se spotřebou před výměnou za LED (6,9 GWh) a zároveň s úsporou jako u LED. Správný základ je spotřeba PO modernizaci (plán: 5 600 světelných míst, 783 kW → 295 kW, tedy −62 %).
- **Opravený přepočet (cena 2,9 Kč/kWh, kapacita 900–1 400 aut/h na pruh):**
  - modernizovaná část (295 kW, 1 233 MWh ročně): pevný rozpis 0,45–0,64 mil. Kč, podle provozu 0,75–1,06 mil. Kč, **přínos dat 0,3–0,4 mil. Kč ročně**
  - celé město na LED (626 kW, 2 615 MWh): pevný rozpis 0,6–0,9 mil., podle provozu 1,0–1,5 mil., **přínos dat 0,4–0,6 mil. Kč ročně**
  - platí jen, když město dovolí tlumit už od 19–20 h; při tlumení až od 21–22 h je přínos dat kolem 0,1 mil. Kč
  - miliony jsou ve výměně za LED (asi 2 000 MWh, zhruba 6 mil. Kč ročně), tu ale město dělá samo
- **Závěr: na úspoře v korunách se projekt lamp postavit nedá.** Stmívání podle provozu dá nejvýš kolem půl milionu ročně navíc.
- Akce: úsporu nezmění (pod 0,1 %), ale kalendář zápasů je potřeba, protože stmívání od 19–20 h by jinak padlo na odjezd ze stadionu (20–21 h, 4,6× víc aut).
- Chybí: příloha č. 2 plánu (třídy osvětlení po ulicích a použitá kapacita), dnešní účet za elektřinu, kolik rozvaděčů umí regulovat.

**Město už dopravní model má (zjištěno 21. 11. odpoledne):** „Dopravní model města Olomouce“ (zkratky DMOL1 a DMOL2 v PUMMO), čtyřstupňový multimodální model, poslední verze „Dopravní model 2025“ (City Traffic, s. r. o. / AFRY CZ). Použit v aktualizaci II Plánu udržitelné městské mobility (2026), `podklady/pummo/A_analyticka_2026.txt`, kap. 5.1.1, tab. 42.
- Dává denní intenzity (voz./24 h, pracovní den) na hlavní síti, po typech vozidel, pro stav a výhled 2030. Zveřejněné jsou jen vybrané úseky v PDF.
- Ve zveřejněných dokumentech nejsou hodinové ani noční průběhy, malé ulice ani průběžná aktualizace ze senzorů.
- Srovnání se senzory, kde jde o stejný úsek: Tomkova model 18 190 × senzor 16 863 (+8 %), Erenburgova 16 340 × 14 792 (+10 %).
- **Neříkat „první model provozu v Olomouci“.** Říkat: doplněk městského modelu – po hodinách, každý den aktuální ze senzorů, s přiznanou chybou; a senzory jako průběžná kontrola městského modelu.

**Odhad pro celou síť a kontrola proti ŘSD (21. 11., 17:00):** `model/28_sit_mista.py`, `model/29_mapa_data.py` → `analyzy/sit_odhad.csv`, `prezentace/deck/data/mapa.js`.
- Model proti sčítání ŘSD 2025 (40 obousměrných úseků hlavní sítě, k učení nepoužité): medián chyby 29 %, do ±20 % 40 %, poměr 0,87. Úseky nad 20 tisíc aut model podhodnocuje na třetinu (učil se do 17 tisíc).
- Senzory × ŘSD na stejném úseku (20 dvojic): medián poměru 1,10 (pracovní den proti ročnímu průměru).
- V mapě: senzor na téže ulici > sčítání ŘSD > model. Jen na model zbývá 227 km místních ulic, 38 km sběrných a 26 km hlavních.
- Fakulta (17. listopadu 1192/12, RÚIAN) je od senzoru profil 550 260 m, od profilu „Jih“ 210 m, od Šmeralovy 120 m. V zadání úvodu je mylně 90 m.

**Směr produktu:** netvrdit „předpovíme každou ulici“. Rozvrhy pro měřené tahy hned; kde senzor není, týden měřit přenosným sčítačem a model jen určí, kde měřit dřív.

**Další kroky pro lepší model:** přiřadit detektory k ramenům křižovatek podle nákresů (z 37 míst bude přes 100 vjezdů), přidat intenzity z městského dopravního modelu (PUMMO) a ze sčítání ŘSD.

## 11. Zelená pro záchranku (návrh týmu, 20. 11. ve 22:30)

> **Semafory v Olomouci umí dát přednost tramvaji. Dáme jim data, aby ji uměly dát i záchrance, a řekneme, kde a kdy se to vyplatí.**

**Proč to sedí na naše data:** semafory jsou přesně ta místa, kde měříme (37 křižovatek, detektory po 10 minutách). Tam má model chybu 7–9 %. Slabina s ulicemi bez senzoru tu odpadá. Akce a uzavírky tu mají smysl (přesměrování trasy), u lamp s pevným rozvrhem ne.

**Ověřeno na webu:**
- Olomouc má preferenci MHD na křižovatkách (projekt z roku 2006, 46 mil. Kč) a dopravní řídicí ústřednu.
- Zdroj, že by přednost na semaforech měly i sanitky nebo hasiči, jsem **nenašel**. Ověřit u mentorů.
- Jinde v ČR to existuje: Brno (hasiči, 26 křižovatek, 16 vozidel), piloty v Ostravě, Plzni a Praze. Technologie tedy nová není.
- Hradec Králové: záchranka původně odmítla, „investice neodpovídá efektu“. To je hlavní námitka a zároveň naše místo: spočítat efekt po křižovatkách.

**Co bychom počítali:**
1. Pro každou křižovatku a hodinu: kolik aut se nastřádá na červenou (provoz × délka červené) a jak dlouho trvá, než se fronta rozjede (~2 s na auto). Z toho potřebný předstih zelené.
2. Trasa ze základny záchranky nebo z FNOL na adresu: kolik semaforů, kolik očekávaného zdržení v danou hodinu, s předností a bez ní.
3. Žebříček křižovatek podle ušetřených sekund × počet průjezdů: kde přednost zavést nejdřív.
4. Dny s akcemi a uzavírkami: jiná trasa.

**Neznámé:**
- Délky cyklů a signální plány nemáme (jen názvy plánů). Zdržení je tedy odhad s předpokladem, ne měření.
- Data o výjezdech záchranky veřejná nejsou; ušetřený čas nejde ověřit na skutečných jízdách.
- Počet výjezdů ZZS OK a dojezdové časy jsem nedohledal.

**Ověření problému (20. 11. ve 23:00), podklady v `podklady/zzs/`:**
- **Oficiální plánování s hodinou nepočítá.** Metodika Ministerstva zdravotnictví pro Plán pokrytí území kraje výjezdovými základnami (11/2020) počítá dostupnost z jedné pevné průměrné rychlosti podle kategorie silnice: dálnice 108 km/h, významné spojnice v sídlech 60, ostatní významné komunikace v sídlech 48, místní komunikace 36. O denní době, špičce ani uzavírkách v ní není nic.
- **Uzavírka sanitky zdrží, potvrzuje to záchranka.** ČT24, 19. 8. 2024, oprava Velkomoravské: mluvčí ZZS OK Břetislav Bolard: „Problém to je, bohužel, dnes už v zácpách visela jedna sanitka. … Poté tam ale uváznou sanitky, zdržuje to provoz a může to zkomplikovat další výjezdy.“ Sanitky bez majáků (převozy, návraty) stojí v koloně jako ostatní.
- **Základny v Olomouci jsou dvě:** Aksamitova 557/8 (u tržnice) a Hněvotínská 60 (u FN, tam je i letecká záchranka). Zdroj: Regionální akční plán OK, 3/2025.
- **Neověřeno:** o kolik minut je dojezd v Olomouci ve špičce delší (data výjezdů nejsou veřejná) a jestli dispečink při vysílání posádek používá živou dopravu.
- Ze zahraničí: New York, průměrný dojezd k život ohrožujícím případům 9,6 → 12,4 min za 10 let, zpráva to přičítá kolonám.

**Co už existuje (ověřeno 20. 11. ve 23:20):**
- **Navigace v sanitkách napojená na dispečink** je v Česku běžná (sledování vozidel, trasa z operačního střediska; např. GINA Tablet s navigací Sygic). Jestli ji ZZS OK používá s živou dopravou, nevím.
- **Waze for Cities:** zdarma pro města i záchranné služby; partner dostává data o dopravě a může do Waze zadávat plánované uzavírky. Brno je partnerem od roku 2017, o Olomouci jsem nic nenašel. Pilot EENA–Waze (Rakousko, Francie, Itálie): záchranné služby sledovaly hlášení z Waze v dispečinku; přesná úspora času zveřejněná není.
- **Mapa dojezdu podle hodiny** je standardní funkce ArcGIS (Network Analyst, obsluhované oblasti s historickou a živou dopravou). Výukový příklad Esri porovnává 9:00 a 22:00. Katedra geoinformatiky to zná.
- **Závěr:** „kudy jet teď“ a „mapa dojezdu po hodinách“ nové nejsou. Nové může být jen to, co stojí na počtech aut (ne na rychlostech z telefonů): předem spočítat, kam se doprava přelije při uzavírce nebo akci a co to udělá s dojezdem.

**Test, jestli se uzavírky v datech projeví (20. 11. ve 23:50):** `model/06_uzavirky.py`, `model/07_test_wolkerova.py`, výstupy v `analyzy/`.
- Seznam událostí města (NDIC přes Invipo): 2 740 událostí od 25. 5. do 20. 11. 2026, ve městě 704 uzavírek a prací, 606 z nich kratších než den, 101 úplných.
- **17 delších úplných uzavírek v měřených týdnech:** na měřených místech do 300 m se provoz změnil v mediánu o 1,9 %, nikde o víc než 15 %. Šlo skoro jen o malé ulice.
- **Wolkerova, úplná uzavírka 22.–27. 10. 2026:** na křižovatce Albertova × Štítného (na objízdné trase, 290 m) provoz +14 %, jeden pruh +251 %. Jinde v okolí +1 až +16 %, na kontrolních křižovatkách daleko +1 až +8 %. Skoky jednotlivých pruhů jsou ale i na kontrolách (+296 % Tovární).
- Nehoda na Velkomoravské 15. 11. 17:00–19:05 se shoduje se skokem 2,5× na Kosmonautů × Wittgensteinova.
- **Závěr:** uzavírka se projeví, ale slabě a jen na jedné křižovatce. Na produkt „co udělá uzavírka s dojezdem“ to nestačí. Směr záchranky nedoporučuju.

**Sanitky v datech závor FNOL (21. 11. v 0:15):** `tools/fnol_sanitky.py`, výstup `analyzy/fnol_sanitky.txt`.
- Typ vozidla „Převoz“ = cizí převozní sanitky: 74 vozidel, 3 017 spárovaných pobytů za 158 pracovních dní, asi 19 denně. Záchranku (ZZS) v datech rozeznat nejde.
- Přijíždějí ve stejných hodinách jako auta pacientů: 2–3 za hodinu mezi 7. a 12. hodinou, po 15. hodině skoro žádná.
- Pobyt v areálu: medián 20–31 min dopoledne, 8–14 min odpoledne.
- **Plný areál je skoro nezdržuje.** Ve stejných hodinách (8–12) je medián pobytu 24 min při nejprázdnějším areálu a 26 min při nejplnějším; u krátkých pobytů 19 proti 22 min.
- „Sanitní vjezd“ (HV0) používají hlavně stavba, servis a zásobování, převozních sanitek je tam jen asi desetina.
- **Závěr:** silnou vazbu na sanitky data nedávají.

**Zeptat se mentorů (město, kraj):** má Olomouc přednost pro IZS na semaforech, nebo ji chystá? Umí řídicí ústředna přijmout požadavek zvenku? Dostaneme signální plány (délky cyklů)?

Odhad: inovativnost 7–8, zpracování 7, využitelnost 7–8, udržitelnost 7, prezentace 9 → **~37–39**, pokud mentoři potvrdí, že to Olomouc nemá.

**Upřesnění týmu (22:45):** nejde o přednost na semaforech, ale o to, kudy mají záchranky jet a čemu se vyhnout.

**Moje doporučená podoba: plánování, ne živá navigace.** Živou trasu pro jedno auto umí navigace s daty z telefonů líp než my (máme počty aut na 51 místech, ne rychlosti na všech ulicích). Naše síla je předvídatelný typický den a výjimky.
- **„Dojezd v každou hodinu“:** z hodinového zpomalení na hlavních tazích spočítat pro každou adresu dojezd ze základny v každou hodinu týdne (izochrony), zvážit tím, kde v tu hodinu jsou lidé (Vodafone) a kolik je tam seniorů (mikrozóny).
- Výstupy: kde a v které hodiny se vyplatí druhé stanoviště; co udělá plánovaná uzavírka nebo akce s dojezdem do které čtvrti; které křižovatky na trasách záchranky mají ve špičce největší fronty.
- **Ověřeno:** sčítače zpomalení vidí. Na 17. listopadu jede v noci v pomalých třídách 5–9 % aut, v 7–8 h 43–58 %, v 15–16 h 64–76 %; korelace s objemem 0,91–0,95. Na malých ulicích (Polská) vztah není. Hranice rychlostních tříd zjistit u CITIQ.
- **Slabiny:** rychlost máme jen na 14 místech, jinde ji odvozujeme z objemu; skutečné časy výjezdů nemáme; ve městě je dojezd krátký, zisk mohou být jen jednotky minut.


## 12. Nehody na jedno auto (21. 11. v 0:45, první test, který vyšel)

> **Největší křižovatka není nejnebezpečnější. Spočítali jsme nehody na jedno auto, hodinu po hodině.**

Skript `model/08_nehody_na_auto.py`, výstup `analyzy/nehody_na_auto.txt` a `.csv`. Nehody Policie ČR 2023–2025 (`data/raw/nehody/`), nezávislý test na seznamu nehod NDIC 25. 5.–20. 11. 2026.

**Co vyšlo (37 křižovatek se semafory, nehoda se počítá do 100 m, bez nárazů do zaparkovaných aut):**
- 395 nehod za 3 roky, 159 zraněných; to je 16 % jízdních nehod ve městě.
- Průměr **0,37 nehody na milion vjíždějících aut**, rozsah 0,00–2,10.
- **Počet aut vysvětluje počet nehod jen slabě** (korelace pořadí +0,28).
- **Pořadí křižovatek drží v čase:** nehody 2023 proti 2024–25: +0,48; nehody 2023–25 proti nezávislému seznamu 2026: **+0,41** (p = 0,012).
- **V noci je riziko na auto dvojnásobné:** 0–5 h 0,52 nehody na milion aut, 5–9 h 0,26, 18–22 h 0,49.
- Nejvyšší riziko na auto: Jižní spojka × výjezd Šantovka 2,10 (29 nehod), Zikova přechod Werichova 1,66, Masarykova × Dukelská 1,35, Vejdovského × Kosmonautů 1,17, Havlíčkova × tř. Svobody 0,90. Nejnižší: Rooseveltova × Trnkova 0,08, Foerstrova 0,10.
- Velké křižovatky na Velkomoravské mají 0,21–0,24.

**K tomu rychlosti ze sčítačů EnCLOD:** dokumentace CITIQ uvádí třídy do 30, 30–60 a nad 60 km/h (přiřazení k třídám speed1–3 je pravděpodobné, potvrdit u CITIQ). Na 17. listopadu (povoleno 50) jede nad 60 km/h ve dne 2–9 % aut, ve 23 h 37–41 %, ve 3 h 48–51 %.

**Výhrady:**
- Počet aut je součet přes pruhy s detektorem. Kde hlavní směr detektor nemá, je riziko nadhodnocené (podezřelá je Šantovka: 4,6 mil. aut ročně). Ověřit podle nákresů křižovatek.
- Malé počty: u jednotlivé křižovatky 3–29 nehod za 3 roky, proto intervaly.
- Korelace 0,4 je střední, ne silná. Seznam NDIC obsahuje jen nehody s dopadem na provoz.

**Využití:** kam dát bezpečnostní úpravy a hlídky; kde v noci nestmívat a měřit rychlost; kde a kdy čekat zraněné (záchranka). Plátce: město, kraj, BESIP; na úpravy jsou příspěvky SFDI.

Odhad: inovativnost 7, zpracování 7–8, využitelnost 7, udržitelnost 8, prezentace 8–9 → **~37–39**.

## Doporučení (aktualizováno 20. 11.)

**Jednička: Dojedu.** Lampy jsou záloha. Odhad bodů od jednoho porotce (0–10), při dobrém provedení:

| Kritérium | Lampy | Dojedu |
|---|---|---|
| Inovativnost | 6 | 8 |
| Zpracování | 6 | 6 (7 s Florou) |
| Využitelnost a byznys | 5 | 7 |
| Udržitelnost | 7 | 7 |
| Prezentace | 7 | 8 |
| **Celkem** | **31** | **36 (37)** |

- **Proč už ne lampy:**
  - Plán osvětlení je z roku 2021.
  - LED sama ušetří 69 %, takže my přidáme jen 0,5–1,5 mil. Kč ročně.
  - Silničních senzorů je jen asi 13–14 míst.
  - Adaptivní osvětlení porota zná.
- **Proč Dojedu:**
  - Hypotéza je ověřená na datech FNOL (465 aut s lístkem v 9:30, odpoledne o 300 méně).
  - FNOL to sama chtěla.
  - Silný lidský příběh, nový pohled na známý problém.
- **Hlavní úkol Dojeda:** udělat ze senzoru na parkovišti Flora skutečnou součást řešení a zjistit, jestli má FNOL odpoledne volné termíny.
