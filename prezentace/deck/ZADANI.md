# Světlo na míru · zadání pro snímky

Platí pro každého, kdo do prezentace přidává snímek (lidi i agenty). Scénář celé prezentace je v `../KOSTRA.md`, fakta a čísla v `../../KONTEXT.md`.

## Projekt jednou větou

Olomouc kupuje lampy, které umí tlumit. My z městských senzorů dopravy spočítáme pro každou ulici, kdy smí světlo ubrat. Kde senzor není, provoz odhadne model.

## Světlo je jazyk téhle prezentace

Promítá se ve zhasnuté aule. Celá prezentace je noční ulice a světlo v ní něco znamená.

1. **Tma je výchozí stav.** Co není osvětlené, není vidět. Pozadí `--stranka`, žádné bílé plochy.
2. **Jas jsou data.** Víc aut znamená víc světla. Výkon lampy 75 % se na plátně opravdu ukáže jako tlumenější světlo, ne jako číslo v tabulce.
3. **Teplé světlo (`--svetlo`, `--svetlo-jadro`) je skutečný provoz a naše řešení. Studená bílá (`--plan`) je plán města, pevný rozpis podle hodin a hodiny samotné.** Žádný třetí barevný tón. Barvy se berou jen z proměnných v `css/00-tema.css` a ze `Svetlo.TEPLA`, `Svetlo.JADRO`, `Svetlo.PLAN`, nikdy natvrdo.
4. **Krok je změna světla.** Mezerník něco rozsvítí, ztlumí nebo posune čas. Nepřidává další rámeček s textem.
5. **Žádné karty, rámečky, stíny a pilulky.** Text stojí ve tmě nebo ve světle. Žádný přechod barev v písmu, žádné trvale pulzující tečky.
6. **Jedna myšlenka na snímek:** nadpis do osmi slov, jeden obraz, nejvýš jedno až dvě čísla, řádek se zdrojem.
7. **Sál je ulice.** Každý snímek má `data-sal` (0, 50, 75 nebo 100): na kolik procent má v tu chvíli svítit sál. Do poznámek řečníka patří řádek `[sál] 50 %`.

## Text: úsporně jako Dojezeno

Vítězná prezentace Dojezeno měla na snímku 30 až 60 slov a nadpisy jako „Talíř řekne co. Kbelík řekne kolik.“ nebo „Jeden pás. Jeden vážený kbelík.“ Tady platí totéž, spíš přísněji:

- **Nadpis nejvýš 8 slov,** nejlíp dvě krátké věty. Říká pointu, ne téma („Plán čeká do 22:00.“, ne „Porovnání rozpisů“).
- **V jednom kroku nejvýš asi 35 viditelných slov** včetně nadpisu a popisků, bez řádku se zdrojem. Co se nevejde, patří do poznámek řečníka.
- **Žádné odstavce ani odrážky s větami.** Popisek má dvě až čtyři slova.
- **Jedno velké číslo je víc než tři malá.** Ostatní čísla řekne řečník.
- Co jde ukázat světlem, se nepíše.

Čitelnost v aule: popisky v grafech nejméně 24 px, běžný text 30 px, zdroj 20 px. Čísla česky (`window.cisloCz(1032)` dá „1 032“), desetinná čárka, mezi číslem a jednotkou pevná mezera.

## Jak je snímek postavený

- Soubory: `slajdy/NN-nazev.html` (jedna `<section class="slajd" id="s-nazev">`), `css/sNN-nazev.css`, `js/sNN-nazev.js`. Pořadí určuje číslo. Sahej jen na své soubory.
- Plocha má 1920 × 1080 px a sama se zmenší na okno. Levý okraj textu je 150 px (`--okraj-x`), nadpis `h1`, nad ním může být `.nad`, pod ním `.pod`, zdroj je `.zdroj` (dole vlevo).
- Kroky: `data-kroky="3"` na sekci. Prvek s `data-krok="2"` se objeví od druhého kroku, s `data-jen-krok="2"` jen ve druhém. Sekce má vždy `data-k` s číslem kroku, dá se na něj stylovat (`#s-x[data-k="2"] …`).
- Přímé děti sekce při vstupu nastupují jedno po druhém. Co má být vidět hned (plátno, pozadí), dostane třídu `bez-vstupu`.
- Události na sekci: `vstup` (`detail.dopredu`), `krok` (`detail.k`, `detail.hned` = skok bez animace), `odchod`. Událost `pred-dalsi` jde zrušit (`preventDefault`), když má mezerník nejdřív dokončit něco uvnitř snímku.
- Adresa `#3.2` otevře třetí snímek ve druhém kroku. Klávesy: mezerník a šipky, `N` poznámky, `F` celá obrazovka, `B` černá.
- Poznámky řečníka: `<script type="application/json" class="poznamky-data">["čas · název", "[sál] 50 %", "co říct", "[mezerník] co se stane", "Zdroje: …"]</script>`.
- Záložní snímky (jen na otázky poroty) mají čísla 90 a víc a atribut `data-zaloha`.

Vzor: `slajdy/01-titul.html` + `css/s01-titul.css` + `js/s01-titul.js` (lampa řízená proměnnou `--jas`) a `slajdy/00-prujezd.html` + `js/s00-prujezd.js` (kreslení do plátna, ladicí parametr v adrese).

## Ovládání

**Všechno musí jít odehrát jen mezerníkem.** Řečník stojí na pódiu s prezentérem. Každý interaktivní obraz má proto předvolené stavy jako kroky. Myš (tažení času, klik na ulici, najetí) je navíc: pro zkoušení, pro otázky poroty a pro prohlížení na webu. Co jde táhnout nebo na co jde kliknout, má to dát najevo kurzorem.

## Společné pomůcky

`js/00-svetlo.js` (načte se před skripty snímků):

- `Pravidla.rozpisPlan(hod, pruhu)` a `Pravidla.rozpisProvoz(hod, pruhu)`: z 24 hodinových počtů aut vrátí 24 hodnot výkonu lampy v % (100, 75, 50) podle plánu města a podle skutečného provozu. Nepovinný třetí parametr je třída ulice (0–2), když ji neurčuje předaný den (víkendový průběh ulice, jejíž třídu dává pracovní den). `Pravidla.trida(hod, pruhu)` dá 0 nízká, 1 střední, 2 vysoká intenzita; `Pravidla.hranice(pruhu)` hranice v autech za hodinu; `Pravidla.sviti(h)` říká, jestli se v tu hodinu svítí (konec listopadu: 16:15–7:15). **Pravidla stmívání nikde nepočítej znovu po svém.**
- `Svetlo.zar(g, x, y, r, sila)` a `Svetlo.kuzel(g, x, y, sirka, vyska, sila)`: záře a kužel světla do plátna (před tím `g.globalCompositeOperation = 'lighter'`). `Svetlo.TEPLA`, `Svetlo.JADRO`, `Svetlo.PLAN` jsou barvy jako `[r, g, b]`, `Svetlo.rgba(barva, alfa)`.
- `Svetlo.smycka(sekce, (t, dt) => …)`: animace, která běží jen na aktivním snímku. `Svetlo.plynule(ted, cil, dt, rychlost)` plynulé dojetí hodnoty, `Svetlo.hladce(u)`, `Svetlo.mezi(a, b, u)`, `Svetlo.cas(19.5)` dá „19:30“.
- `Svetlo.ladeni('hodina')`: číslo z adresy (`?hodina=19.5`), jinak `null`. Použij, ať jde každý důležitý stav vyfotit bez klávesnice.

`js/00-data.js` (`window.DATA`, generuje `model/27_data_pro_prezentaci.py`, ručně neupravovat):

- `DATA.ulice`: 80 ulic se senzorem. `nazev`, `ulice`, `aut_za_den`, `aut_za_hodinu[24]` (typický pracovní den), `aut_za_hodinu_vikend[24]`, `pruhu`, `intenzita`, `vykon_plan[24]`, `vykon_podle_provozu[24]`, `lat`, `lon`, `senzor` (kalibrovaný / nový). Ulice u fakulty: `DATA.ulice.find(u => u.profil_id === 550)` (17. listopadu).
- `DATA.stadion.hokej` a `.fotbal`: `hodina_vuci_zacatku`, `vjezd_v_den_zapasu`, `vjezd_bezne`, `vyjezd_v_den_zapasu`, `vyjezd_bezne`.
- `DATA.test`: 121 míst, `druh` (křižovatka, hlavní silnice, sběrná ulice, místní ulice), `zmereno`, `odhad`, `odhad_bez_novych_senzoru`, `senzor`.
- `DATA.rok`, `DATA.nehody`, `DATA.kalendar`: podklady pro snímky 08b, 94 a 95 (zadání `../ZADANI-HONZA.md`). Každá část má pole `popis`.
- `DATA.fakta`: všechna čísla do textu i se zdrojem. **Čísla ber odsud, nevymýšlej je a nepřepisuj z hlavy.**

`data/mapa.js` (`window.MAPA`, 0,9 MB, generuje `model/29_mapa_data.py`): celá síť Olomouce s odhadem provozu pro každý úsek, budovy, senzory. Načítá si ji jen snímek s mapou.

## Co se smí a nesmí tvrdit

| Tvrzení | Stav |
|---|---|
| Modernizace osvětlení má stát 374,6 mil. Kč bez DPH (2022–2031). Nová svítidla musí umět tlumit. | doloženo plánem města |
| Plán z roku 2021 tlumí podle hodin (od 22:00, resp. 23:00) a provoz bere ze sčítání z roku 2016. | doloženo |
| „Rozpis je stejný pro všechny ulice.“ | **neříkat**, plán má dva rozpisy podle intenzity |
| Na 17. listopadu jede ve 3:00 třicet aut za hodinu, v 15:00 jich je 1 032, v 19:00 už jen 550. | změřeno |
| Podle provozu jde tlumit zhruba od 19–20 h, plán tlumí od 22 h. | náš výpočet podle pravidla normy; konečné slovo má projektant osvětlení |
| Model bez senzoru: hlavní silnice 16 % (proti nezávislému sčítání ŘSD 2025: 29 %), sběrné 34 %, vedlejší 38 % (včetně osmi nových míst s jediným senzorem: 49 %). | náš test, uvádět poctivě obojí |
| Jestli má ulice pod, nebo nad 3 000 aut denně, trefí model u 74 z 84 ulic. | náš test |
| Úspora 2,5 mil. Kč ročně na elektřině. | číslo ověřené týmem konzultací na hackathonu 21. 11.; náš vlastní opatrný výpočet po výměně za LED dává 0,3–0,6 mil. Kč navíc proti pevnému rozpisu (záložní snímek 91). Na dotaz říct obě čísla a z čeho jsou. |
| U stadionu jede hodinu před hokejem 113 aut místo 22 (5×). | změřeno, 11 zápasů |
| „Lampy řízené v reálném čase“, „chytré lampy v celém městě“. | **neříkat**; náš rozpis se nahraje do lampy předem |
| „První model provozu v Olomouci“, „živá mapa dopravy“, „předpověď kolon“. | **neříkat**; město má vlastní dopravní model, navigace měří rychlost |
| „Vylepšíme váš plán.“ | říkat „doplníme plán o data, která v roce 2021 nebyla“ |
| „Zhasnout“. | říkat „ztlumit“; netlumí se pod úroveň, kterou norma dovolí |

Název týmu a jména zatím neznáme. Kde mají být, nech viditelně označené místo `(tým a jména)`.

## Technika

- **Musí to fungovat po otevření souboru z disku** (`file://`) i bez internetu: žádné CDN, žádné `fetch` na místní soubory, žádné ES moduly. Knihovny jen přibalené jako obyčejný skript.
- Plátno má pevně 1920 × 1080. Animace běží jen na aktivním snímku (`Svetlo.smycka`) a ctí `prefers-reduced-motion`.
- Cílový stroj je běžný notebook a projektor 1080p. Drž 60 snímků za vteřinu.
- Česky s diakritikou, i v komentářích. Komentáře neosobně a krátce.

## Náhled a kontrola

```
python3 prezentace/deck/build.py 04            # sestaví jen snímek 04 + společné soubory -> nahled-04.html
```

V náhledu má první vybraný snímek adresu `#1`. Snímek obrazovky každého kroku:

```
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1920,1080 --virtual-time-budget=5000 --screenshot=kontrola/04-k2.png "file://$PWD/nahled-04.html#1.2"
```

Na snímky se podívej (nástroj Read umí obrázky) a opravuj, dokud nevypadají dobře: nic se nepřekrývá, nic neleze z plochy, text je čitelný ze zadní řady, světlo vypadá jako světlo. `python3 build.py` bez čísla (celá prezentace) nepouštěj, když na ní zároveň pracují jiní.

## 3D modely

Modely budov (fakulta a okolí) dělá Dan. Patří do `modely/` jako `.glb` (glTF, metry, osa Y nahoru, počátek na zemi u hlavního vchodu, do 15 MB). Snímek s mapou je umí načíst a postavit na správné místo.
