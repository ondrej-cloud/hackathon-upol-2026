# Na dotazy poroty

Odpovědi a upozornění, které byly dřív v poznámkách řečníka u jednotlivých snímků. V poznámkách v prezentaci teď zůstaly jen věty, které říkáme, a stisky mezerníku (viz `KOSTRA.md`).

## Titul

- Na dotaz, které ulice: písmena zleva S Havlíčkova 100 %, v U Podjezdu 75 %, ě tř. Svornosti 100 %, t Tomkova 50 %, l Na Střelnici 75 %, o Trnkova 100 %, n Velkomoravská 50 %, a Polská 75 %, m Erenburgova 50 %, í Wellnerova 100 %, r 17. listopadu 75 %, u senzor 635sport 50 %. Výběr: ve 21:00 z každé úrovně čtyři ulice s největším denním provozem (počítá js/s01-titul.js).

## 375 milionů do nových lamp

- Na dotaz, odkud plán zná provoz: ze sčítání dopravy z roku 2016 (40 úseků).
- Na ulicích se střední intenzitou plán tlumí až od 23:00 a jen na 75 %. Netvrdit, že je rozpis pro všechny ulice stejný.
- Na dotaz, proč je na plátně tolik aut: je to časosběr. Počet aut v obraze je úměrný počtu aut za hodinu ze senzoru (v 17:00 průměrně asi sedm, ve 22:00 jedno až dvě), rozestupy nejsou ve skutečném měřítku.
- Na dotaz, jak je ulice udělaná: scéna je spočítaná sledováním paprsků (Blender Cycles), každá lampa zvlášť; prohlížeč je živě skládá podle výkonu, takže 50 % je opravdu polovina světla. Auta jsou živě posouvaná světla a silueta jednoho auta z téže scény.

## Všimli jste si?

- Dělicí čáru jde táhnout myší (na otázky poroty). Popisky „před minutou · 100 %“ a „teď · 75 %“ jedou s ní těsně nad lampami; procenta jsou výraznější než slova.
- Neříkat, že 75 % nikdo nepozná. Je to otázka do sálu, ne tvrzení.

## Mapa

- Myš (na otázky): tažením se mapa otáčí, kolečkem přibližuje, klik na ulici ukáže její den a oba rozpisy. Noc podle plánu města a ulice bez senzoru zůstaly v kódu, z krátké verze jsou vynechané.

## 365 nocí

- Rozpis podle provozu je to, co dovolí pravidlo normy. Poslední slovo má projektant osvětlení. Platí jen, když město dovolí tlumit už od 19–20 h.

## Přínos

- Na dotaz k částce: 2,5 milionu ročně na elektřině je číslo ověřené konzultací na hackathonu 21. 11. (doplnit s kým a co přesně se do něj počítá). Náš vlastní opatrný výpočet po výměně za LED dává 0,3 až 0,6 milionu navíc proti pevnému rozpisu z plánu; je na záložním snímku „Úspora krok za krokem“. Když se porota zeptá, říct obě čísla a z čeho jsou.
- Na dotaz k energii: na rušné ulici ušetří pevný rozpis z plánu 24 % energie za rok, tlumení podle provozu 38 až 42 % (ukazuje předchozí snímek). Za jednu listopadovou noc (16:15–7:15) na 17. listopadu vychází 18 % podle plánu a 32 % podle provozu; za rok je to víc, protože v létě jsou noci kratší a větší část z nich se tlumí. Podle provozu jde tlumit už od 19 h, plán tlumí od 22 h. Konečné slovo o tlumení má projektant osvětlení.
- Bez nového železa: rozpis se nahraje do lamp předem, nová svítidla z modernizace tlumit umějí. Neříkat „řízené v reálném čase“.

## Data a AI

- Na dotaz „jak přesné to je“: záložní snímek Zkouška naslepo (84 ulic v mapě) a Důkaz (graf). Na hlavních silnicích typická chyba 16 %, proti sčítání ŘSD 29 %, na vedlejších 38 %.
- Na dotaz: pět modelů = lasso, Huberova regrese, náhodný les, extra trees, gradient boosting, asi 50 vstupů. Neuronová síť ne, na zhruba 120 změřených míst by se přeučila. Seznam zdrojů je na záložním snímku Zdroje.
- Na dotaz „na čem se to učilo“: v Olomouci na 121 měřených místech. Jeden ze vstupů je odhad modelu naučeného jinde: 14 českých měst (sčítání ŘSD 2025, detektory v Plzni), Toronto a 9 britských měst, dohromady 24. Model je průměr pěti metod strojového učení (lasso, Huberova regrese, náhodný les, extra trees, gradient boosting), neuronová síť ani chatbot to není.

## Závěr

- Graf se kreslí sám: světlo v tomhle sále za celou prezentaci, snímek po snímku. Tma na úvodní průjezd, rozsvícení na titul, tma na mapu. „Celou dobu jsme svítili podle toho, co se dělo. Teď se tu něco děje, tak svítíme naplno.“ Poslední blok se rozsvítí, pokyn pro světla: naplno. Po dvou vteřinách se na plátně objeví věta „Teď si to představte na 13 362 lampách.“ (ve scénáři KOSTRA.md není, nahlas jen volitelně, když zbývá čas). Tolik svítidel má Olomouc. Je to vize, ne slib: neříkat, že lampy už dnes jdou řídit naživo.
- Čísla vpravo nahoře, kdyby se porota ptala: hodiny města. „Ztlumeno … z 13 362 lamp“ = lampy na ulicích, kde podle našich pravidel (Pravidla.rozpisProvoz: provoz ulice v danou hodinu proti její kapacitě) svítí pod 100 %. „Plán města“ = kolik lamp v tu hodinu ztlumí pevný rozpis města (Pravidla.rozpisPlan), do 22:00 žádnou. „Od 17:00 o … % méně energie než plán“ = příkon všech lamp sečtený od 17:00, náš rozpis proti plánu; za celou noc vyjde pár procent, nikdy víc spotřeby než plán. Řádek s procenty se ukáže až ve 22:00: do té doby plán netlumí nic a podíl od 17:00 je malý (17:30 0,6 %, 21:00 3,9 %), večer rozdíl ukazují řádky „ztlumeno“ a „plán města: 0“. Ve 22:00 5,1 %, ve 23:00 nejvíc 5,6 %, za celou noc do 7:15 3,8 % (po půlnoci tlumíme stejně jako plán, proto podíl klesá). Čísla jsou přesná hodinová pravidla, ulice na obraze mění výkon kvůli plynulosti o pár minut dřív nebo později. Ztlumení je na obraze schválně zvýrazněné, aby bylo vidět z poslední řady (75 % výkonu kreslíme zhruba jako poloviční jas); čísla se počítají z výkonu, ne z jasu na obraze. Polohy lamp jsou ilustrační (rovnoměrně podél ulic s domy), stíny domů na zemi počítá prohlížeč vrháním paprsků přes výškové pole budov. Po návratu ze záložního snímku je město hned zpátky a noc pokračuje.
- Nad městem se při otázkách střídají jména ulic: u každé „asi N aut za hodinu“ a výkon lamp v hodinu, kterou právě ukazují hodiny vpravo nahoře; když ulice ubere, od jejího sloupku se rozběhne kruh. Popisky se vybírají z pojmenovaných sběrných a hlavních ulic, které se podle našich pravidel aspoň v některou hodinu tlumí; čísla patří nejvytíženější části ulice. Počet aut je odhad pro tu hodinu (denní provoz ulice rozložený typickým průběhem dne), výkon je přesně podle našich pravidel, stejná čísla řídí jas lamp na obraze. Na dotaz, proč má jedna ulice při 240 autech 100 % a jiná při 670 autech 75 %: tlumíme o stupeň, když provoz klesne o třídu proti špičce té ulice; málo vytížené ulice se podle provozu netlumí vůbec. Vypnutí popisků: ?finale_ulice=0.
- Prosba o pilot na jedné ulici zazní těsně před tímhle snímkem. Na otázky jsou záložní snímky: Bezpečnost, Úspora krok za krokem, Co už existuje, Zdroje. Mezerník (ani šipka, PageDown, klik) na závěru už dál nevede, nic se nestane. Záložní snímky: klávesa Z = Bezpečnost (pak šipkou dál), End = poslední záložní, nebo číslo v adrese (#10 Bezpečnost). Zpět na závěr šipkou vlevo z Bezpečnosti.

## Co neříkat

- Úspora: říká se 2,5 mil. Kč ročně (ověřeno konzultací na hackathonu 21. 11.). Náš vlastní opatrný výpočet po výměně za LED (0,3–0,6 mil. Kč navíc proti pevnému rozpisu) je na záložním snímku; na dotaz říct obě čísla a z čeho jsou.
- Neříkat „rozpis je stejný pro všechny ulice“. Doložené je: plán z roku 2021 tlumí podle hodin (dva rozpisy podle intenzity) a provoz bere ze sčítání z roku 2016.
- Neříkat „lampy řízené v reálném čase“. Nové lampy umí tlumit všechny, na dálku jen s komunikačním modulem.
- Neříkat „první model provozu v Olomouci“ ani „živá mapa dopravy“ (viz `KONTEXT.md`, část 4).

## Další témata na otázky

- Bezpečnost: netlumí se pod úroveň, kterou norma pro daný provoz dovoluje; v místech s častými nehodami se netlumí vůbec (máme nehody na jedno auto na 37 křižovatkách).
- Chodci: na vedlejších ulicích se svítí hlavně kvůli nim, tam se podle aut netlumí.
- Výpočet úspory krok za krokem.
- Městský dopravní model: jsme doplněk, ne náhrada.
- Mapy.cz a Google: měří rychlost, ne počet aut.
- Nové senzory nejsou zkalibrované, proto se přesnost počítá zvlášť.
- Proč ne neuronová síť.
- Odhad pro 103 míst, kde město senzor teprve plánuje.

## Výkyvy a řízení

Výkyvy ve třech vrstvách:
- **Kalendář:** svátek se počítá jako neděle, prázdniny a prodloužené víkendy zvlášť.
- **Akce:** u stadionu jede před zápasem 5× víc aut, v ty večery se tam netlumí.
- **Průběžná oprava:** když je provoz jiný než obvykle, senzory to do hodiny ukážou a rozpis se posune.

Řízení ve třech stupních:
- **Rozpis nahraný v lampě:** funguje s každou novou lampou, bez dalšího železa.
- **Rozvaděč řízený z dispečinku:** změní celou ulici najednou.
- **Jednotlivá lampa na dálku:** potřebuje komunikační modul.

Plán osvětlení sám píše, že nová soustava má „reagovat na hlášení průjezdových čidel“ a že stmívání jde spojit se „sledováním dopravy“.

## Senzory u fakulty

| Senzor | Vzdálenost od budovy | Co naměřil |
|---|---|---|
| 17. listopadu, profil 550 (roh U Reálky) | 260 m | 13 200 aut denně, ve 3:00 jen 30 za hodinu, v 15:00 přes 1 000 |
| 17. listopadu, profil „Jih“ | 210 m | jen na portálu, v balíčku organizátorů není |
| Šmeralova, profil 551 | 120 m, za budovou | 390 aut denně |

Vzdálenosti jsou měřené k adresnímu bodu fakulty (17. listopadu 1192/12, RÚIAN). **Pozor:** v `ZADANI-ANIMACE.md` je „asi 90 m“, to je měřeno k bodu „UPOL - fakulta přírodovědecká“ v OpenStreetMap, který leží 230 m severně od budovy s aulou. Věta „sto metrů odsud“ tedy nesedí; správně je „čtvrt kilometru odsud“.

Senzory vysílají živě každých 15 minut. Živé číslo pro prezentaci dává `deck/api/ted.js` (jen na webu, s pětiminutovou mezipamětí).

## Odkud jsou čísla

| Číslo | Zdroj |
|---|---|
| 375 milionů Kč | Plán rozvoje VO, tab. 65: modernizace 374,6 mil. Kč bez DPH, 2022–2031 |
| 30 a 1 032 aut za hodinu | senzor „03551.17.listopadu2“, typický pracovní den, podzim 2026: 3:00 = 30, 15:00 = 1 032 |
| 17. listopadu v 19:00 a ve 22:00 | tentýž senzor: 19:00 = 550, 22:00 = 152; celý den 13 214 |
| tlumení od 22:00 | Plán rozvoje VO, část A.2.2, Regulace 1 |
| sčítání z roku 2016 | Plán rozvoje VO, část A.1.2.1 a tab. 15 (40 úseků, špičková hodina) |
| 16 % | `analyzy/v7.txt`, hlavní silnice a silnice II. a III. třídy bez senzoru, 22 míst |
| 56 ulic | `analyzy/v7.txt`, test A: nové senzory, které model při učení neviděl |
| 5× u stadionu | `analyzy/akce_scitace.txt`, senzor „U Letadla“, 11 hokejových zápasů |
| 2,5 mil. Kč ročně | ověřeno týmem konzultací na hackathonu 21. 11. (doplnit s kým); náš opatrný výpočet: `analyzy/lampy_uspora.txt`, 0,3–0,6 mil. Kč ročně navíc proti pevnému rozpisu po výměně za LED |
