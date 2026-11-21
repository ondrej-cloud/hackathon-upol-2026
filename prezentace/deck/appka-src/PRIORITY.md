# Priority pro výhru

Aplikaci prošlo pět nezávislých pohledů (město a kraj, odborník na osvětlení, využití AI, design podle Applu na telefonu, předvedení u stolu) a oponent z nich sestavil pořadí. Tady je výsledek po částech. Platí vedle zadání (`prezentace/ZADANI-APPKA.md`); kde se liší, platí tohle.

## Kdo aplikaci uvidí

- **Většina poroty v ruce.** V prezentaci je QR kód, takže pro většinu porotců je telefon jediná podoba aplikace. QR míří na `…/appka/#usek=3292&cas=19`: úsek třídy 17. listopadu u fakulty v 19:00. Musí ukázat přesně čísla ze snímků: 13 200 aut za den, 550 v 19:00, ubírá od 19:00, plán od 22:00, za rok −24,0 % a −39,4 %.
- **Náměstek a úředník** si jako první najdou ulici, kterou znají. Skoro jistě to bude klidná ulice s odhadem (613 ze 742 ulic nemá měření). Musí dostat odpověď, kterou jde říct nahlas: „u vás se nic nemění“ nebo „data dovolují ubrat od 19:00“.
- **Odborník na osvětlení a lidé z GIS** hledají, kde jsme si něco přikrášlili. Jedno číslo, které nesedí, shodí důvěru ve všechna.

## Všechny části

1. **Stejná čísla jako na plátně.** Co je na snímcích prezentace, musí být v aplikaci na číslo stejně. Výběr bere každá část z `model.vyber(stav)` (KONTRAKT.md, oddíl 12).
2. **Nezní to jako kritika města.** Věty se píšou jako přínos dat („letošní provoz dovoluje ubrat od 19:00“), nikdy „plán svítí zbytečně“. Plán města je doplňován, ne opravován. Texty dává model, části je nepřepisují.
3. **Odhad vypadá jinak než měření** slovem i tvarem: měření plná čára a plné číslo, odhad přerušovaná čára, „asi“ a pásmo, nikdy holé číslo. To je „transparentnost“ z kritéria využití AI.
4. **Co nevíme, řekneme sami**: počty lamp po ulicích neznáme, pravidlo nepočítá chodce, přechody, rychlost ani nehody, které lampy umí tlumit, ví Technické služby. Raději jedna poctivá věta než mezera, na kterou přijde porotce.
5. **Telefon je hlavní cíl, ne zmenšenina.** Na střední výšce listu (horních asi 300 px obsahu) musí být odpověď bez posouvání. Cíle 44 px, nic nezávisí na najetí myší.
6. **Nic se samo nehýbe proti uživateli.** Žádná animace nesmí přepsat to, co si člověk vybral nebo otevřel z odkazu.

## Detail ulice

- Nahoře bez posouvání jen tři věci: (1) jméno a řádek „druh · pruhy · délka“, (2) velké číslo a jednou větou, odkud je (u měření „měří senzor …, 10 m odsud“ z `nejblizsiSenzory`; u odhadu „asi 6 400, nejspíš 5 000–10 300 · odhad modelu“), (3) dva pruhy rozpisu se svislou ryskou času a pod nimi věta z `model.veta`. Graf dne, časy přepnutí, energie, jistota a nejbližší měření až pod tím.
- Tah prstem nebo myší po pruzích rozpisu mění `stav.cas` (na telefonu tak není potřeba druhý posuvník).
- **Proč teď 50 %:** pod pruhy jeden řádek s dosazenými čísly z `model.proc(…)` pro hodinu z posuvníku („22:00 · 152 aut × 1,2 = 182 < 270 (15 % kapacity) → nízká intenzita · … → 50 %“) a pod ním, z čeho je kapacita a co je náš předpoklad.
- Rozkliknutí **„Co pravidlo nebere v úvahu“** (chodci a cyklisté, přechody, rychlost, nehody) z `model.texty.nebere`.
- U úseku nesmí stát „20 m“, jako by to byla délka ulice; řádek pod jménem i poznámku dává `model.vyber`. Když ulici měří víc senzorů, je to hned pod číslem jednou větou.
- Jistota: „rozpis vychází stejně v celém pásmu odhadu“ nebo „rozpis tu závisí na přesném čísle, pomohlo by měření“. Slovo „spolehlivý“ nepoužívat.
- Dálnice: jen věta, že ji spravuje ŘSD a rozpis pro ni nedáváme.
- „V jednom směru“ (`texty.smer`) musí být vidět vedle čísla.

## Rozpis (tabulka)

- Na telefonu seznam ulic (jméno, pruh noci, auta) a tlačítko Stáhnout CSV, žádná tabulka, JSON ani tisk.
- Filtr „měřeno a liší se od plánu“ je odpověď na otázku „kde to zkusit nejdřív“ (pilot na ulicích, kde už město měří). Ať je na jedno klepnutí.
- Počet ulic brát z modelu (`model.pocty`), dálnice v tabulce nejsou. Poznámka o pasportu doplněná větou, že lampy z pasportu si město k úsekům přiřadí v GIS.

## Pohled Model

- Tady se rozhoduje kritérium **využití AI**. Porotce si má model ověřit sám: zkouška naslepo (74 z 84) jako světla, na která jde klepnout a přeletět na mapě, a u senzoru věta „kdyby tu senzor nebyl, model by odhadl asi X, nejspíš A–B“.
- **Zveřejněná předpověď:** pro 103 plánovaných senzorů náš odhad s pásmem a tlačítko pro stažení (CSV). „Až tu senzor začne měřit, porovnejte.“ Ověřitelný výstup, jaký běžné „AI nad daty“ nemá.
- Přesnost jen z dat (`model.presnost()`), žádné nové číslo přesnosti spočítané v aplikaci.

## Pohled Město

- Nejdřív uklidňující spočítané číslo (na kolika km místních ulic se netlumí nikdy), energie a 2,5 mil. Kč až pod ním. U 2,5 mil. je zdroj tak, jak ho dává model; nic k němu nepřidávat ani nepřepočítávat.
- Napsat, kolik km silnic je v mapě a že dálnice jsou bez rozpisu (`model.pocty`).
- Druhé číslo úspory (0,3–0,6 mil.) do aplikace nepatří.

## Mapa, telefon, okno (později jednou dávkou)

- Telefon: mapa přes celé okno a jeden list zdola se třemi výškami; skript listu má jednoho vlastníka (okno). Klepnutí prstem hledá ulici do 22 px. Tlačítko Zpět na Androidu zavře kartu a neodejde z aplikace.
- Příchod z QR: úvodní obrázek hned, živá mapa se do něj prolne; při ztrátě WebGL obrázek a „Obnovit mapu“; na dotyku poměr pixelů 1,5.
- Tři předvolby na jedno klepnutí: „17. listopadu“ (`#usek=3292&cas=19`), „Ulice bez senzoru“ (`#usek=3680`), „Večer hokeje“ (`den=zapas&sport=hokej&zacatek=18&cas=20&rezim=provoz` a přelet k Zimnímu stadionu).
- Číslo u režimu Rozdíl oběma směry (ubíráme dřív na … km · svítíme déle na … km).
- Jeden příznak „uživatel sáhl“ ukončí každou skriptovanou animaci; s neprázdnou adresou se úvod nespouští; výchozí den je vždy pracovní.

## Co se dělat nebude

GeoJSON, karta pilotu s vlastním tiskem, kontrola čísel v prohlížeči, čísla norem, která nejsou v datech, nové číslo přesnosti, opatrná varianta rozpisu, příběh po kartách, režim pro projektor na klávesu, sdílení odkazu.
