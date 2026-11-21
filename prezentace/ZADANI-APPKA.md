# Aplikace „Světlo na míru“ · zadání pro Honzu

Stav 21. 11. 2026, 18:05. Tohle je zadání webové aplikace, kterou ukážeme porotě vedle prezentace a kterou si může otevřít kdokoli z města. Na konci (oddíl 13) je zpráva, kterou stačí vložit do Claude Code.

Odevzdání celého projektu je v neděli 22. 11. ve 12:00. Uzávěrky pro aplikaci: **dnes do 23:00 první použitelná verze ve větvi `honza`**, v neděli do 9:30 hotovo, potom už jen opravy.

---

## 1. Co stavíš a proč

Prezentace říká, **že** to jde. Aplikace ukazuje, **že to máme hotové**: noční mapu Olomouce, kde každá ulice svítí tak, jak by svítila podle našeho rozpisu, a ke každé ulici číslo, odkud se vzalo, a rozpis pro lampy, který si město může stáhnout.

Jedna věta pro porotu: *„Tohle je Olomouc dnes večer. Klikněte na jakoukoli ulici a uvidíte, kolik aut tam jezdí, jak to víme a kdy tam smí lampy ubrat.“*

Aplikace musí obstát ve třech situacích:

1. **Třicet vteřin u stolu.** Člověk z poroty ji vidí poprvé, nic nečte. Musí hned pochopit: mapa svítí, posuvník času s ní hýbe, klik na ulici něco ukáže.
2. **Pět minut zvědavého úředníka.** Najde si svoji ulici, podívá se, jestli číslo sedí s tím, co zná, a stáhne si rozpis.
3. **Odborník na osvětlení.** Chce vědět, podle jakého pravidla se tlumí, s jakou kapacitou počítáme a jak moc si jsme jistí. Všechno musí být dohledatelné a nic nesmí být přikrášlené.

Hodnotí se: inovativnost, zpracování, využitelnost, prezentace, využití AI. Aplikace je hlavně pro **zpracování** a **využitelnost**.

## 2. Kde bude žít

| Co | Kde |
|---|---|
| Hotová aplikace (to, co se nasazuje) | `prezentace/deck/appka/` (`index.html`, `appka.css`, `appka.js`, případně další soubory) |
| Zdrojáky, když budeš sestavovat (three.js, esbuild) | `prezentace/deck/appka-src/` (na web se nenahrává, je ve `.vercelignore`) |
| Adresa po nasazení | https://svetlo-na-miru.vercel.app/appka/ |
| Náhled u sebe | `cd prezentace/deck && python3 -m http.server 8000`, pak http://localhost:8000/appka/ |

- Sestavený soubor `appka/appka.js` **commitni** (stejně jako `js/s05-mapa.js`). Při nasazení se `npm` nepouští.
- Pracuj jen ve větvi `honza` a jen ve složkách `appka/` a `appka-src/`. Do `main` nepushuj: web běží na Ondrově účtu u Vercelu a ten nasadí jen commity od majitele. Až bude co ukázat, napiš Ondrovi, sloučí to.
- Společné soubory (`data/mapa.js`, `js/00-data.js`, `js/00-svetlo.js`, `css/00-tema.css`, `mapa3d-src/`, snímky prezentace) **neměň**. Když v nich něco chybí, napiš Ondrovi (oddíl 12).
- Před prací: `git checkout honza && git pull origin main`.

## 3. Co už je hotové a máš to použít

Nic se nepočítá znovu a žádné číslo se nevymýšlí. Všechno, co aplikace ukáže, pochází z těchhle souborů.

### 3.1 `prezentace/deck/data/mapa.js` → `window.MAPA` (0,9 MB)

Souřadnice jsou v metrech od Horního náměstí (x na východ, y na sever).

| Pole | Obsah |
|---|---|
| `useky` | 5 477 úseků ulic, dohromady 492 km. Každý je pole `[třída, pruhy, jednosměrka, index jména, aut za pracovní den, zdroj, [x1,y1,x2,y2,…]]` |
| třída | 0–5: 0–2 místní, 3 sběrná, 4–5 hlavní |
| pruhy | podle mapy, 0 = neznámo (počítej 2) |
| aut za den | v obou směrech; u jednosměrných úseků (půlka rozdělené silnice) jen za ten směr |
| zdroj | **0** odhad modelu (3 493 úseků), **1** měřeno městským senzorem na téže ulici do 300 m (670), **2** směs měření a odhadu (216), **3** celostátní sčítání ŘSD 2025 (1 098) |
| `jmena` | 742 jmen ulic (index z úseku) |
| `budovy` | 17 525 budov: `[x, y, plocha m², výška m, natočení ve stupních]` |
| `senzory` | 121 měřených míst: `{id, nazev, x, y, aut_den, typ, novy, profil_id}` |
| `planovane` | 103 míst, kde město senzor teprve plánuje: `{nazev, x, y, odhad}` |
| `mista` | body k orientaci: Přírodovědecká fakulta UP, Senzor 17. listopadu, Andrův stadion, Zimní stadion, Výstaviště Flora, Horní náměstí |
| `prubeh_dne[druh]` | podíl každé hodiny na denním počtu aut (24 čísel); druh 0 místní, 1 sběrná, 2 hlavní |
| `pasmo[druh]` | jak moc se odhad modelu plete: kvantily 10 / 25 / 75 / 90 % poměru skutečnost ÷ odhad. Místní `[0.29, 0.54, 1.5, 2.15]`, sběrná `[0.56, 0.78, 1.62, 2.19]`, hlavní `[0.52, 0.97, 1.22, 1.46]` |

### 3.2 `prezentace/deck/js/00-data.js` → `window.DATA`

Každá část má pole `popis`, které vysvětluje sloupce. Přečti si je.

| Pole | Obsah |
|---|---|
| `ulice` | 80 ulic se senzorem: `aut_za_hodinu[24]` (pracovní den), `aut_za_hodinu_vikend[24]`, `aut_za_den`, `pruhu`, `intenzita`, `hranice_vysoka`, `hranice_nizka`, `vykon_plan[24]`, `vykon_podle_provozu[24]`, `profil_id`, `lat`, `lon` |
| `rok` | rok 2026 na 17. listopadu: pro každou noc čas rozsvícení `zap`, zhasnutí `vyp` a typ dne (0 pracovní, 1 víkend nebo svátek); `souhrn` jsou kontrolní součty |
| `stadion` | auta za hodinu u vjezdu na parkoviště stadionů podle hodiny vůči začátku zápasu, v den zápasu a běžně; zvlášť `hokej` (11 zápasů) a `fotbal` (5) |
| `test` | 121 míst: `nazev`, `druh`, `zmereno`, `odhad` (aut za pracovní den). Zkouška naslepo |
| `kalendar` | 202 dní (2. 5.–20. 11. 2026): podíl hodin, kdy se předpověď splete o víc než 25 %, bez kalendáře a s ním; svátky, prázdniny, akce |
| `nehody` | 37 křižovatek se semafory: nehody 2023–2025 na milion vjezdů, poloha `x, y` |
| `fakta` | čísla do textu se zdrojem: `plan` (město), `senzory`, `model` (přesnost), `uspora`, `akce`, `vykyvy`, `fakulta` |

### 3.3 Pravidlo stmívání: `window.Pravidla` v `prezentace/deck/js/00-svetlo.js`

```
intenzita v hodině = aut za hodinu ÷ kapacita,  kapacita = 900 aut/h × počet pruhů (nejméně 2)
nad 45 % vysoká (stupeň 2) · 15–45 % střední (1) · pod 15 % nízká (0)
třída ulice = stupeň ve špičkové hodině pracovního dne
výkon lampy v hodině = [100, 75, 50][ třída − stupeň(aut × 1,2) ]   (1,2 je rezerva 20 %)
ulice s třídou 0 se netlumí nikdy
plán města: třída 2 → 100 % do 22:00, 75 % 22–0, 50 % 0–4, 75 % 4–5, potom 100 %
            třída 1 → 75 % od 23:00 do 5:00, jinak 100 %
            třída 0 → pořád 100 %
svítí se od západu do východu slunce (konec listopadu 16:15–7:15)
```

Funkce: `Pravidla.trida(hod, pruhu)`, `stupen(q, pruhu)`, `rozpisPlan(hod, pruhu, trida?)`, `rozpisProvoz(hod, pruhu, trida?)`, `hranice(pruhu)`, `sviti(h)`. Třetí parametr se použije u víkendu: třídu dává pracovní den, průběh hodin víkend.

### 3.4 Hotová 3D mapa: `prezentace/deck/mapa3d-src/src/`

Noční mapa ze snímku 05 (three.js 0.170, sestavuje esbuild). Je to nejhezčí věc, kterou máme, a aplikace na ní má stát.

| Soubor | Co umí | Jak ho použít |
|---|---|---|
| `scena.js` | zem, budovy, ulice jako pásy světla, světelná mapa (ulice osvětlují zem a stěny budov). Jas každého úseku čte z textury rozpisů podle hodiny (`uRozpis`: červený kanál plán, zelený podle provozu; `uHodina`, `uPlan`, `uProvoz`, `uNoc`, `uVyber`) | použij, je znovupoužitelný |
| `kamera.js` | kamera s plynulými přelety, otáčení a přibližování myší | použij |
| `data.js` | `pripravData(MAPA, DATA, Pravidla)`: pro každý úsek délka, střed, hodinové počty, oba rozpisy, třída; textura rozpisů; `mrizka()` pro hledání ulice pod myší | použij, je to jediné správné místo, kde se z mapy dělají hodiny |
| `odecet.js` | malý panel ulice (křivka dne a dva rozpisy) | vzor, v aplikaci bude bohatší |
| `mapa.js` | řízení snímku 05 (kroky prezentace) | **neimportuj**, jen si přečti, jak se scéna ovládá |

Když potřebuješ některý modul změnit (jiný režim, nová textura pro víkend), **zkopíruj ho do `appka-src/`** a změň kopii. Snímek 05 na originálech závisí.

Jak se z mapy dělají hodiny (už to dělá `data.js`, jen ať víš, co je pod kapotou):
- úsek se zdrojem 1 a senzorem na téže ulici do 700 m: změřený tvar dne z `DATA.ulice`,
- jinak: `aut za den × MAPA.prubeh_dne[druh]`.

### 3.5 Živé číslo: `/api/ted`

Funkce na Vercelu vrací `{aut, konec_utc, okno_min: 15, senzor}`: kolik aut projelo za poslední celou čtvrthodinu u senzoru na 17. listopadu u fakulty. Funguje jen na nasazeném webu, odpověď se ukládá na 5 minut. Limit portálu je asi 100 dotazů denně, **neptej se častěji než jednou za 5 minut** a nikdy ne ve smyčce.

### 3.6 Vzhled prezentace

`prezentace/deck/css/00-tema.css` (barvy, typografie) a `prezentace/deck/ZADANI.md` (pravidla jazyka světla). Aplikace má vypadat jako pokračování prezentace.

---

## 4. Rozložení obrazovky

Základ je **mapa přes celé okno**. Všechno ostatní leží na ní a dá se schovat.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Světlo na míru   [ hledat ulici… ]        Naplno · Plán města · Podle provozu · Rozdíl │
│                                                                              │
│  Mapa · Rozpis · Model · Město                                  ┌───────────┐│
│                                                                 │  detail   ││
│                         N O Č N Í   M A P A                     │  ulice    ││
│                                                                 │           ││
│  vrstvy: senzory · jistota · budovy                             └───────────┘│
│                                                                              │
│  ▶  21:30   pracovní den ▾   ├──────●───────────────────────────┤  16:15–7:15 │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Nahoře vlevo:** název a hledání ulice.
- **Nahoře vpravo:** přepínač režimu.
- **Vlevo:** čtyři pohledy (Mapa, Rozpis, Model, Město). „Mapa“ je výchozí; ostatní se otevřou jako panel přes levou část, mapa za nimi zůstává vidět a živá.
- **Vpravo:** detail vybrané ulice (vyjede po kliknutí, zavře se křížkem nebo Esc).
- **Dole:** čas noci, přehrávání, druh dne.
- Navrhuj pro notebook 1440 × 900 a projektor 1920 × 1080. Na tabletu panely překrývají mapu. Na telefonu stačí mapa, čas a detail ulice jako list zdola; tabulku rozpisu tam neřeš.

## 5. Co aplikace umí

### 5.1 Mapa

Každá ulice je čára světla.

| Co je vidět | Co to znamená |
|---|---|
| jas čáry | výkon lamp v nastavený čas ve vybraném režimu: 100, 75 nebo 50 %. Tři stupně musí být od sebe na první pohled rozeznat |
| šířka čáry | kolik aut tudy jezdí (hlavní silnice široké, místní tenké) |
| ostrost | měřená ulice je ostrá, odhad modelu měkčí. Legenda: „měřeno / odhad“ |
| barva | teplá = lampy podle našeho rozpisu, studená bílá = plán města |
| tma | přes den lampy nesvítí (`Pravidla.sviti`) |

**Režimy** (přepínač nahoře, klávesy 1–4):
1. **Naplno**: všechno 100 %. Tak se svítí bez regulace.
2. **Plán města**: tlumí podle hodin, pro všechny hlavní ulice stejně. Studená bílá.
3. **Podle provozu**: náš rozpis. Teplá. Výchozí režim.
4. **Rozdíl**: svítí jen ulice, kde se náš rozpis v nastavenou hodinu liší od plánu. Teple, kde ubíráme víc než plán (úspora), studeně, kde svítíme víc než plán (bezpečnost, třeba večer zápasu). Vedle přepínače jedno spočítané číslo ve tvaru „teď se liší … km ulic“.

**Ovládání mapy:** tažením posun, pravým tlačítkem nebo se Shiftem otáčení, kolečkem přiblížení, dvojklik přiblíží na místo. Tlačítko „celé město“ vrátí výchozí pohled.

**Najetí myší** na ulici: jméno, auta za den, výkon lamp teď. **Klik:** vybere se celá ulice toho jména (všechny její úseky se zvýrazní) a otevře se detail.

**Vrstvy** (zaškrtávací, vlevo dole):
- **Senzory** (121 bodů). Klik na senzor ukáže, co naměřil.
- **Plánované senzory** (103 bodů, jinak značené). U každého náš odhad, kolik tam naměří.
- **Jistota**: ulice se obarví podle zdroje čísla (měřeno, sčítání ŘSD, směs, odhad). V téhle vrstvě nejde o světlo, ale o to, kde víme a kde hádáme.
- **Budovy** (zapnuto).
- **Místa**: popisky fakulty, stadionů, výstaviště, náměstí.

**Hledání:** píšeš jméno, nabídne se seznam ulic (bez ohledu na diakritiku a velikost písmen; pomocná funkce `klic` je v `data.js`). Enter nebo klik: kamera přeletí k ulici a otevře detail.

### 5.2 Čas a den

Spodní lišta.

- **Posuvník noci** od 15:00 do 9:00, aby bylo vidět rozsvícení i zhasnutí. Část, kdy lampy svítí, je na ose vyznačená. Krok čtvrt hodiny, tažením plynule.
- **Velký čas** vlevo (tabulkové číslice), pod ním malým „lampy svítí 16:15–7:15“.
- **Přehrát** (mezerník): noc proběhne asi za 20 vteřin, pak se zastaví na ránu. Rychlost 1×, 2×, 4×.
- **Šipky** vlevo a vpravo: o čtvrt hodiny. Se Shiftem o hodinu.
- **Druh dne:** „pracovní den“, „víkend a svátek“, „večer zápasu“ (viz 5.7).
- **Dnes večer:** tlačítko, které nastaví dnešní datum, podle něj druh dne (víkend, státní svátek) a čas na teď, když je noc, jinak na 19:00. České státní svátky pro roky 2026 a 2027 dej do kódu jako seznam.

**Víkend:**
- U 80 ulic se senzorem je změřený: `DATA.ulice[*].aut_za_hodinu_vikend`.
- U ostatních ho dopočítej: hodinu pracovního dne vynásob poměrem víkend ÷ pracovní den pro tu hodinu, spočítaným ze všech 80 měřených ulic dohromady (součet víkendových aut v hodině ÷ součet pracovních).
- Třídu ulice vždy určuje pracovní den, víkendový průběh se jen dosadí: `Pravidla.rozpisProvoz(hodVikend, pruhy, tridaZPracovnihoDne)`.
- V detailu u dopočítaného víkendu napiš: „víkend dopočítán podle 80 měřených ulic“.

### 5.3 Detail ulice

Pravý panel. Tohle je srdce aplikace, dej si na něm záležet. Od shora:

1. **Jméno ulice** velkým písmem. Pod ním jedním řádkem: druh (místní / sběrná / hlavní), počet pruhů, délka (součet úseků toho jména), případně „jednosměrná“.
2. **Kolik aut:** velké číslo „12 400 aut za pracovní den“ a hned u něj **odkud je**:
   - „měřeno městským senzorem“ (zdroj 1),
   - „sčítání ŘSD 2025“ (zdroj 3),
   - „měření a odhad“ (zdroj 2),
   - „odhad modelu“ (zdroj 0). U odhadu **místo jednoho čísla pásmo**: „asi 4 200, nejspíš 2 300–6 300“ (odhad × kvantily 25 a 75 % z `MAPA.pasmo[druh]`); v rozkliknutí i širší pásmo 10–90 %.
   - Čísla zaokrouhluj jako `zaokrouhli` v `odecet.js` (nad tisíc na stovky), ať nepředstíráme přesnost.
   - Když má ulice víc úseků s různým provozem, ukaž nejrušnější a napiš „podle nejrušnějšího úseku“. Rozpis se počítá podle něj (je to bezpečnější: víc světla).
3. **Den po hodinách:** graf aut za hodinu (24 hodin, plocha ze světla). Vodorovně dvě tenké čáry: 15 % a 45 % kapacity (`Pravidla.hranice(pruhy)`), popsané „nízká / střední / vysoká intenzita“. Svislá čára = nastavený čas. Najetí myší ukáže hodinu a počet. Když je vybraný víkend, pracovní den zůstane slabě v pozadí.
4. **Rozpis lamp:** dva pruhy přes noc, nahoře plán města (studeně), dole podle provozu (teple); jas pruhu = výkon. Pod tím jedna věta slovy, kterou vygeneruješ z rozpisu, třeba: „Podle provozu ubírá už v 19:00, plán města až ve 22:00.“ nebo „Tahle ulice se netlumí: i ve špičce má nízkou intenzitu.“
5. **Časy přepnutí** jako krátký seznam, přesně tak, jak by se nahrály do lampy:
   `16:15 rozsvítit 100 % · 19:00 → 75 % · 22:00 → 50 % · 5:00 → 75 % · 7:00 → 100 % · 7:15 zhasnout`
6. **Energie za rok:** „plán města −24 %, podle provozu −39 % proti svícení naplno“. Počítej přes 365 nocí stejně jako snímek `08b-rok` (časy `zap` a `vyp` a typy dnů z `DATA.rok`, pro pracovní den a víkend příslušný rozpis). Koruny k jedné ulici **neuváděj**: nevíme, kolik lamp na ní stojí a jaký mají příkon.
7. **Jak moc si jsme jistí** (jen u zdroje 0 a 2): spočítej rozpis ještě pro dolní a horní okraj pásma 25–75 %. Když vyjde ve všech třech případech stejná třída ulice, napiš „rozpis je spolehlivý“. Když se třída mění, napiš „rozpis je nejistý: tady by pomohlo dočasné měření“ a ulici zařaď do seznamu v pohledu Model (5.5).
8. **Nejbližší měření:** tři nejbližší senzory z `MAPA.senzory` se vzdáleností a počtem aut. U odhadu to ukazuje, o co se číslo opírá.
9. Dole: „kopírovat odkaz“, „stáhnout rozpis ulice (CSV)“, „vytisknout“.

### 5.4 Rozpis pro lampy

Tohle si město odnese. Pohled „Rozpis“.

**Tabulka ulic** (jeden řádek na jméno ulice, 742 řádků, seskupeno z úseků):

| Sloupec | Obsah |
|---|---|
| Ulice | jméno; klik přeletí na mapě a otevře detail |
| Druh | místní / sběrná / hlavní |
| Aut za den | nejrušnější úsek; u odhadu pásmo |
| Zdroj | měřeno / ŘSD / směs / odhad |
| Intenzita | nízká / střední / vysoká (třída ulice) |
| Rozpis | malý pruh noci (24 políček, jas = výkon) |
| Tlumí od | první hodina pod 100 % večer; „netlumí se“ u nízké intenzity |
| Energie za rok | % proti svícení naplno, vedle toho plán města |
| Jistota | spolehlivý / nejistý |

- Řazení klikem na hlavičku. Výchozí: podle rozdílu proti plánu města, od největšího.
- Filtry: „jen kde se tlumí“, „jen kde se lišíme od plánu“, „jen odhad“, „jen nejisté“, hledání podle jména.
- Tabulka má 742 řádků: vykresluj jen viditelné, ať se nezasekává.

**Stažení:**
- **CSV pro všechny ulice:** jeden řádek na ulici a druh dne (pracovní, víkend). Sloupce: `ulice; druh; pruhy; aut_za_den; zdroj; intenzita; jistota; h00; h01; …; h23` (výkon v %). Středník jako oddělovač, kódování UTF-8 s BOM, ať to český Excel otevře správně.
- **JSON** se stejným obsahem.
- **Tisk jedné ulice** (A4, světlé pozadí, `@media print`): jméno, číslo a jeho zdroj, graf dne, oba rozpisy, časy přepnutí, pravidlo jednou větou, datum a „Světlo na míru, Hackathon Olomouckého kraje 2026“.

**Poctivá poznámka přímo v pohledu:** „Rozpis je po ulicích. Které lampy patří ke které ulici a rozvaděči, má město ve svém pasportu osvětlení; ten veřejný není, proto ho tu nemáme.“

### 5.5 Model

Pohled „Model“. Porota nebude z IT, takže nahoře tři věty a obrázek, podrobnosti až níž na rozkliknutí.

**Nahoře (pro každého):**
- „Kde senzor je, měříme. Kde není, dopočítá to model.“
- Tři kroky vedle sebe, každý jedno číslo ze světla:
  1. **Co o ulici víme z mapy:** kam vede, kolik má pruhů, co je kolem.
  2. **Co se model naučil:** 121 měřených míst v Olomouci.
  3. **Co z toho vyjde:** aut za den → aut po hodinách → rozpis pro lampy.
- **Zkouška naslepo:** pole 84 světel jako na snímku 07 (`js/s07-naslepo.js`, klidně převezmi): „74 z 84 ulic zařadil správně: rušná, nebo klidná“. Najetí na světlo ukáže ulici, změřeno a odhad; klik přeletí na mapě.

**Níž (pro zvědavé), rozkliknutím:**
- **Jak přesné to je.** Tabulka, čísla z `DATA.fakta.model`:

  | Kde | Typická chyba |
  |---|---|
  | se senzorem, celý den | 3–6 % |
  | se senzorem, jedna hodina | 5–14 % |
  | bez senzoru, hlavní silnice | 16 % (proti nezávislému sčítání ŘSD 2025 na 40 úsecích: 29 %) |
  | bez senzoru, sběrné ulice | 34 % |
  | bez senzoru, místní ulice | 38 % (s osmi nejistými senzory 49 %) |
  | bez senzoru, křižovatky | 25 % |

- **Graf odhad proti měření:** 121 bodů z `DATA.test`, obě osy logaritmické, úhlopříčka = přesný odhad. Najetí ukáže místo. Vzor je záložní snímek `js/s98-dukaz.js`.
- **Z čeho model vychází** (sedm zdrojů): senzorická síť města, detektory u semaforů, celostátní sčítání ŘSD 2025, OpenStreetMap (síť, budovy, obchody, parkoviště, MHD), mikrozóny (obyvatelé), kalendář akcí a počasí, data mobilního operátora o dojížďce (licencovaná, v aplikaci nejsou, jen výsledek).
- **Jak počítá:** „Průměr pěti různých modelů (lasso, Huberova regrese, náhodný les, extra trees, gradient boosting), asi 50 vstupů. Neuronová síť to není, na 120 měřených míst by se přeučila. Zkouška: vynecháme místo a všechno do 300 m a necháme ho odhadnout.“
- **Kde by senzor nejvíc pomohl:** seznam ulic, kde je rozpis nejistý (bod 7 v 5.3), seřazený podle délky ulice. Vedle toho, jestli tam město senzor už plánuje (`MAPA.planovane`, do 150 m). To je konkrétní doporučení pro město, dej mu místo.
- **Co model neumí.** Napiš to rovně: „Na malých ulicích se plete o desítky procent. Proto tam nerozhoduje číslo, ale zařazení: pod 3 000 aut za den se netlumí vůbec.“ a „Největší silnice model podhodnocuje, tam bereme sčítání ŘSD.“

### 5.6 Město

Pohled „Město“: souhrn za všechny ulice.

- **Tři velká čísla:** kolik kilometrů ulic je v mapě (492 km), na kolika se podle provozu tlumí, na kolika se náš rozpis liší od plánu města.
- **Noc města:** jeden graf přes noc. Dvě stupňovité čáry průměrného výkonu lamp (plán města studeně, podle provozu teple), průměr vážený délkou ulic. Plocha mezi nimi je to, co ubereme navíc. Pod tím slabě křivka provozu ve městě.
- **Energie:** „Na ulicích, kde se tlumí: plán města −X %, podle provozu −Y %.“ Vážit délkou ulic a napsat to: „váženo délkou ulic, počty lamp po ulicích neznáme“.
- **Peníze:** jedno číslo, stejné jako v prezentaci: **„2,5 milionu korun ročně“**, pod ním „odhad úspory na elektřině za osvětlení, ověřeno konzultací na hackathonu 21. 11. 2026“. Aplikace koruny **nepočítá**, jen je ukazuje (`DATA.fakta.uspora.rocne_mil_kc_overeno`). Pole `rocne_zdroj` z dat nevypisuj, je to interní poznámka.
- **Olomouc v číslech** (z `DATA.fakta.plan`): 13 362 svítidel, 247 rozvaděčů (v roce 2021 jich 43 umělo regulovat), 4 166 hodin svícení ročně, modernizace za 374,6 milionu korun v letech 2022–2031. Zdroj: Plán rozvoje veřejného osvětlení města Olomouce, 11/2021.
- **Rozdělení ulic:** kolik kilometrů má nízkou, střední a vysokou intenzitu; a kolik je měřeno, ze sčítání a z odhadu.

### 5.7 Večer zápasu a výkyvy

Druh dne „večer zápasu“.

- Vybereš **hokej** (Zimní stadion) nebo **fotbal** (Andrův stadion) a **začátek** (výchozí 18:00, po půlhodinách).
- Ulice do 520 m od stadionu (`MAPA.mista`, stejný poloměr má snímek 05) zůstanou na 100 % od dvou hodin před začátkem do tří hodin po začátku. Na mapě je to vidět: okolí stadionu svítí, když zbytek města ubírá. V režimu Rozdíl jsou ty ulice studeně bílé.
- V panelu graf z `DATA.stadion`: auta za hodinu u vjezdu na parkoviště podle hodiny vůči začátku, v den zápasu a běžně. Velké číslo: hodinu před hokejem 113 aut místo 22, tedy 5×.
- **Rozliš, co je změřeno a co je návrh.** Změřeno: pětkrát víc aut na vjezdu parkoviště (11 hokejových a 5 fotbalových zápasů, podzim 2026). Návrh: „večer zápasu netlumíme, dokud lidé neodjedou“. Napiš to tak i v aplikaci.
- **Kalendář** (když zbude čas): 202 dní z `DATA.kalendar` jako pruh, jas = podíl hodin, kdy se předpověď spletla o víc než 25 %. Přepínač bez kalendáře / s kalendářem: 5,2 % → 2,8 % (`DATA.kalendar.souhrn`). Najetí ukáže den a akce.

### 5.8 Nastavení pravidla

Zásuvka „Pravidlo“ pro odborníka. Slabé místo našeho výpočtu je kapacita ulice: norma říká „maximální kapacita“ bez čísla a 900 aut na pruh je náš předpoklad. Tady si to odborník z města nastaví po svém a hned vidí, co to udělá.

| Nastavení | Výchozí | Rozsah |
|---|---|---|
| Kapacita na pruh (aut/h) | 900 | 600–1 800 po 50 |
| Rezerva | 20 % | 0–40 % |
| Hranice vysoké a nízké intenzity | 45 % a 15 % | pevné; přepínač „vícepruhové silnice podle normy 65 a 35 %“ (výchozí vypnuto) |
| Úrovně výkonu | 100 / 75 / 50 % | pevné |

- Po změně se přepočítá mapa, detail, tabulka i souhrn (do 200 ms; přepočítej texturu rozpisů a nastav `needsUpdate`).
- Jakmile se cokoli liší od výchozího, nahoře svítí proužek: „vlastní nastavení, čísla se liší od prezentace“ a tlačítko „vrátit“.
- Pravidlo si kvůli tomu napiš v aplikaci znovu s parametry (`appka-src/pravidla.js`). **Při výchozím nastavení musí dávat přesně totéž co `window.Pravidla`** (kontrola v oddílu 9).
- Pod nastavením tři věty, odkud pravidlo je: hranice 45 a 15 %, špičková hodina a „stupeň intenzity = třída osvětlení“ jsou z evropského návodu CEN/TR 13201-1; úrovně 100, 75 a 50 % a rozpisy podle hodin z plánu města; kapacita, rezerva a počítání po hodinách ze změřeného provozu jsou naše.

### 5.9 Teď

Malý řádek u času, jen když `/api/ted` odpoví: **„17. listopadu u fakulty · posledních 15 minut: 195 aut“**. Klik přeletí k senzoru.

- Jeden dotaz při načtení, další nejdřív za 5 minut. Když dotaz selže (bez připojení, otevřeno ze souboru), řádek se vůbec neukáže a nic se nehlásí.
- **Neporovnávej to s předpovědí**, dokud neověříš, že živé číslo a `DATA.ulice` měří totéž (jeden směr proti oběma). Když to ověřit nejde, zůstaň u samotného čísla.

### 5.10 O projektu

Odkaz v patičce, krátká stránka nebo okno:
- Co to je, třemi větami.
- Zdroje dat: senzorická síť města Olomouce a detektory u semaforů (otevřená data), sčítání ŘSD 2025, © přispěvatelé OpenStreetMap, Plán rozvoje veřejného osvětlení města Olomouce (11/2021), nehody Policie ČR, rozpis zápasů hc-olomouc.cz.
- „Odhady v mapě jsou výstup modelu, ne měření. U každé ulice je napsáno, odkud číslo je.“
- Odkaz na prezentaci (`../`) a na repozitář.
- Jména týmu **nepiš**, dokud je Ondra nedodá.

### 5.11 Ukázka (až nakonec)

Tlačítko „Ukázka“: čtyřicet vteřin, které se odehrají samy, pro chvíli, kdy někdo stojí u stolu a my zrovna mluvíme s někým jiným. Město naplno → plán města → podle provozu, noc běží → přelet na 17. listopadu a detail → večer hokeje u stadionu → zpět na celé město. Jakýkoli klik ukázku zastaví.

---

## 6. Výpočty, aby čísla seděla s prezentací

1. **Hodiny úseku:** přes `pripravData` z `mapa3d-src/src/data.js` (oddíl 3.4). Nepiš to znovu jinak.
2. **Ulice = všechny úseky stejného jména.** Rozpis ulice se počítá podle úseku s nejvíc auty. Délka = součet. Úseky beze jména v tabulce nejsou, na mapě svítí a po kliku ukážou „ulice bez jména“.
3. **Pruhy:** 0 znamená neznámo, počítej 2. Kapacita má vždy aspoň 2 pruhy.
4. **Rozpis:** `Pravidla.rozpisPlan` a `Pravidla.rozpisProvoz`. Třída ulice z pracovního dne.
5. **Energie za noc** = průměr výkonu přes hodiny, kdy se svítí. Krajní hodiny počítej podílem (16:15 je tři čtvrtě hodiny).
6. **Energie za rok:** 365 nocí z `DATA.rok` (`zap`, `vyp`, `typ`); po půlnoci platí typ následujícího dne. Úspora v % = 100 − průměrný výkon.
7. **Souhrn města:** vážit délkou úseku. Do „kde se tlumí“ počítej jen úseky s třídou 1 a 2.
8. **Pásmo odhadu:** odhad × `MAPA.pasmo[druh][1]` až odhad × `MAPA.pasmo[druh][2]` (25–75 %); široké pásmo indexy 0 a 3.
9. **Zaokrouhlování:** auta nad tisíc na stovky, nad sto na desítky. Procenta na celá čísla, v detailu ročního součtu na jedno desetinné místo.

## 7. Vzhled

Uživatel má rád čistý vzhled ve stylu Applu. Aplikace má působit jako přístroj, ne jako dashboard.

- **Tma je základ.** Pozadí `#030509`, text `#f5f5f7`, tlumený text `#8e929c`.
- **Dvě barvy světla a žádná třetí:** teplá `#ffc27a` (jádro `#fff1d6`, tlumená `#a07a4c`) = lampy, skutečný provoz, naše řešení. Studená bílá `#c6cdd9` (tlumená `#646c7b`) = plán města, hodiny, data. Žádná zelená pro „dobře“ a červená pro „špatně“: stav říkej slovem, případně plnou a přerušovanou čarou.
- **Jas je údaj.** Co svítí víc, má větší hodnotu. Grafy kresli světlem (plochy a pruhy, které září), ne barevnými sloupečky.
- **Panely:** plná tmavá plocha (`#0d121c` nebo průhledná tma s rozmazáním mapy pod ní), tenká linka, zaoblení do 14 px. Žádné stíny, záře kolem rámečků, přechodové texty, barevné odznaky. Co nejmíň rámečků: text a světlo mají stát přímo ve tmě, kde to jde.
- **Písmo** stejné jako v prezentaci (`--pismo` ve `spolecne/base.css`, systémové SF, jinak Inter). Čísla tabulkovými číslicemi. Velká čísla opravdu velká (detail ulice: aut za den aspoň 56 px), popisky malé a tlumené.
- **Pohyb:** plynulý a klidný. Přelety kamery 1,5–3,5 s s dojezdem, panely vyjíždějí 250–350 ms, čísla při změně času doběhnou, neskáčou. Respektuj `prefers-reduced-motion`.
- **Text úsporně.** Nadpis panelu nejvýš pět slov, žádné odstavce vysvětlování v hlavním pohledu. Vysvětlení patří do rozkliknutí.
- **Čeština:** nezlomitelné mezery u čísel a jednotek (`13 362`, `24 %`, `2,5 mil. Kč`), desetinná čárka, čas `19:00`, rozsahy pomlčkou `16:15–7:15`.
- Zdroj mapy vpravo dole malým písmem: „mapa © přispěvatelé OpenStreetMap“.

## 8. Co se smí a nesmí tvrdit

| Smí | Nesmí |
|---|---|
| „odhad úspory 2,5 milionu korun ročně, ověřeno konzultací“ | vlastní výpočet korun v aplikaci; koruny u jedné ulice |
| „energie −24 % podle plánu, −39 % podle provozu“ jen u 17. listopadu, jinde to, co vyjde | jedno číslo úspory „pro celé město“ bez vysvětlení, jak je vážené |
| „odhad modelu, nejspíš 2 300–6 300“ | odhad jako přesné číslo („4 217 aut“) |
| „držíme se pravidla z evropského návodu pro výběr tříd osvětlení, o který se opírá i plán města“ | „přesně podle normy“ (kapacita a rezerva jsou naše) |
| „změřeno: 5× víc aut před hokejem“ a „návrh: ten večer netlumit“ | „systém řídí lampy“ (neřídí, dává rozpis) |
| „předpověď na typický den; kde je senzor, dá se během večera opravovat“ | „předpověď v reálném čase pro každou ulici“ |

- Rozpis je **návrh pro město**, ne hotové řízení. Lampy nikdo z aplikace neovládá.
- Všude, kde je číslo z modelu, to musí být poznat (slovem i vzhledem).
- Žádná soukromá data, žádná data, ke kterým má přístup jen náš tým. Surová data operátora v aplikaci nejsou.

## 9. Kontrola správnosti (musí projít)

Udělej stránku nebo skript `appka-src/kontrola.html` (nebo `kontrola.mjs`), který tohle ověří a vypíše OK nebo rozdíl:

| Co | Má vyjít |
|---|---|
| počet úseků, jmen, senzorů, plánovaných | 5 477, 742, 121, 103 |
| délka sítě | 492 km |
| úseky podle zdroje 0 / 1 / 2 / 3 | 3 493 / 670 / 216 / 1 098 |
| tvoje pravidlo při výchozím nastavení proti `window.Pravidla` | stejné rozpisy pro všech 5 477 úseků, pracovní den |
| tvoje pravidlo proti `DATA.ulice[*].vykon_plan` a `vykon_podle_provozu` | stejné pro všech 80 ulic |
| 17. listopadu (`profil_id` 550): aut za den, ve 3:00, 15:00, 19:00, 22:00 | 13 213 · 30 · 1 032 · 550 · 152 |
| 17. listopadu, rok: hodin svícení, plán, podle provozu | 4 164 h · −24,0 % · −39,4 % (`DATA.rok.souhrn`) |
| 17. listopadu, pracovní den, podle provozu | 75 % od 19:00, 50 % od 22:00, 75 % od 5:00, 100 % od 7:00 |
| zkouška naslepo | 74 z 84 |

Když něco nesedí, je chyba v aplikaci, ne v datech. Když si myslíš, že je chyba v datech, napiš Ondrovi a číslo neupravuj.

## 10. Technika

- **Čisté HTML, CSS a JavaScript.** Bez Reactu a spol.; na tohle stačí moduly a pár funkcí. Knihovny jen three.js 0.170 (stejná verze jako `mapa3d-src`) a esbuild na sestavení. Všechno zabalené lokálně.
- **Žádné dotazy ven** kromě `/api/ted`: žádné CDN, mapové dlaždice, písma z internetu ani měření návštěvnosti. Aplikace musí běžet i v aule bez připojení (kromě živého čísla).
- **Data načti jako skripty:** `<script src="../data/mapa.js">`, `<script src="../js/00-data.js">`. Soubor `../js/00-svetlo.js` (kvůli `window.Pravidla`) je psaný pro prezentaci; ověř, že se na stránce bez snímků načte bez chyby. Když ne, pravidlo ber jen ze své parametrické verze a shodu ověř v kontrole.
- **Výkon:** 60 snímků za vteřinu na notebooku s integrovanou grafikou při 1920 × 1080. Poměr pixelů omez na 2. Když se nic nehýbe (kamera stojí, čas stojí), nepřekresluj. Přepočet rozpisů pro všechny úseky do 200 ms.
- **Bez WebGL** (starý prohlížeč): ukaž místo mapy větu „Mapa potřebuje WebGL“ a nech fungovat tabulku rozpisu a pohled Model.
- **Stav v adrese:** `#ulice=tovarni&cas=21.5&rezim=provoz&den=pracovni&pohled=mapa`. Odkaz se dá poslat a otevře totéž. Prezentace na aplikaci takhle odkáže.
- **Klávesnice:** mezerník přehrát a zastavit, šipky čas, `1`–`4` režim, `/` hledání, `Esc` zavřít panel, Tab projde všechny ovládací prvky s viditelným zaměřením.
- **Přístupnost:** tlačítka jsou `<button>`, přepínače mají `aria-pressed`, plátno má textový popis, kontrast textu aspoň 4,5 : 1.
- **Velikost:** kód a styly dohromady do 1,5 MB (three.js zabere asi 600 kB), data se načítají ze společných souborů.
- **Kód:** české názvy a komentáře jako ve zbytku repa, krátký komentář nahoře v každém souboru, co dělá.

## 11. Pořadí práce

Dělej po stupních. Po každém stupni commit a push do `honza`, ať je vždycky co nasadit.

| Stupeň | Co | Kdy |
|---|---|---|
| **1. Mapa žije** | mapa přes celé okno, čtyři režimy, posuvník času s přehráváním, najetí a klik na ulici, jednoduchý detail (jméno, auta, zdroj, graf dne, dva rozpisy), hledání, stav v adrese | dnes do 21:00 |
| **2. Rozpis** | plný detail ulice (5.3), tabulka ulic, stažení CSV a JSON, tisk jedné ulice, kontrola správnosti (oddíl 9) | dnes do 23:00 |
| **3. Model a město** | pohled Model (zkouška naslepo, přesnost, kde by pomohl senzor), pohled Město, víkend, vrstvy | neděle do 8:30 |
| **4. Navíc** | večer zápasu, nastavení pravidla, živé číslo, O projektu | neděle do 9:30 |
| **5. Když zbude čas** | ukázka, kalendář, telefon | potom |

Když budeš muset něco vynechat, vynech odzadu. Stupně 1 a 2 jsou aplikace, zbytek je bonus. Radši čtyři věci dotažené než deset rozdělaných.

**A finále posledního snímku** (úkol D v `prezentace/ZADANI-HONZA.md`)? Pořadí určí Ondra. Záložní snímky B a C z toho zadání teď nedělej.

## 12. Co ti Ondra dodá, když si řekneš

- nové pole v `data/mapa.js` nebo `js/00-data.js` (třeba víkendový průběh pro místní, sběrné a hlavní ulice zvlášť; vstupy modelu pro jednotlivé úseky; budoucí zápasy),
- změnu ve společném souboru,
- kdo ověřil 2,5 milionu a co přesně se do nich počítá,
- jména týmu,
- sloučení větve do `main` a nasazení.

Napiš, co přesně potřebuješ a v jakém tvaru. Mezitím pokračuj na tom, co na tom nezávisí.

## 13. Zpráva pro Claude Code

Zkopíruj celé:

```
Jsme v repu hackathon-upol-2026, větev honza. Nejdřív: git checkout honza && git pull origin main.

Postav webovou aplikaci podle prezentace/ZADANI-APPKA.md. Přečti si to zadání celé, pak prezentace/deck/ZADANI.md (jazyk světla), a než začneš psát, projdi si: prezentace/deck/mapa3d-src/src/ (scena.js, kamera.js, data.js, odecet.js, mapa.js), popisy v prezentace/deck/data/mapa.js a prezentace/deck/js/00-data.js (pole „popis“, soubory jsou velké, nečti je celé) a window.Pravidla v prezentace/deck/js/00-svetlo.js.

Pravidla práce:
- Piš jen do prezentace/deck/appka/ (hotová aplikace) a prezentace/deck/appka-src/ (zdrojáky). Nic jiného neměň. Moduly z mapa3d-src, které potřebuješ upravit, si zkopíruj do appka-src.
- Sestavený appka/appka.js commituj. Commituj a pushuj jen do větve honza, nikdy do main.
- Žádná čísla nevymýšlej. Všechno je v datech; co tam není, v aplikaci nebude.
- Postupuj po stupních z oddílu 11. Po každém stupni: spusť kontrolu z oddílu 9, pusť si náhled (cd prezentace/deck && python3 -m http.server 8000, http://localhost:8000/appka/), udělej snímky obrazovky (node tools/prohlizec.mjs "http://localhost:8000/appka/" cekej:3000 foto:/tmp/a.png --gpu), prohlédni si je, oprav, co nevypadá dobře, commitni a pushni.
- Vzhled podle oddílu 7: tma, teplé světlo a studená bílá, žádná třetí barva, čisté jako od Applu. Mapa je hrdina, panely jí nesmí konkurovat.
- Když něco v zadání nejde udělat nebo data nesedí s kontrolou, zastav se a napiš mi to; neobcházej to.

Začni stupněm 1 a po něm mi ukaž snímek obrazovky.
```

---

## Příloha: slovníček pro rozhraní

| Česky v aplikaci | Co to je |
|---|---|
| podle provozu | náš rozpis |
| plán města | rozpis podle hodin z Plánu rozvoje veřejného osvětlení, 11/2021 |
| naplno | bez regulace, 100 % celou noc |
| výkon lamp | 100, 75 nebo 50 % |
| intenzita (nízká, střední, vysoká) | poměr aut ke kapacitě ulice ve špičce; určuje, jestli a jak moc se smí tlumit |
| měřeno | městský senzor na téže ulici |
| sčítání ŘSD | celostátní sčítání dopravy 2025 |
| odhad modelu | ulice bez měření, číslo dopočítané modelem |
| pásmo | rozmezí, ve kterém skutečnost nejspíš leží |
| rozpis | výkon lamp hodinu po hodině |
