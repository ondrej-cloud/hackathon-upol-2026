# Model · co vrací (část „model“)

Všechna čísla, rozpisy a hotové texty pro rozhraní. Ostatní části **nic nepočítají samy** a texty nepíšou po svém: berou je odsud.
Jména z KONTRAKT.md, oddíl 5, platí; tady je navíc přesný tvar a to, co jsem přidal (označeno ✚). Kontrola: `node kontrola.mjs`.

```js
import { vytvorModel, zapasZeStavu } from './model.js';
import * as F from './format.js';
import { stahni } from './export.js';
const model = vytvorModel(window.MAPA, window.DATA);   // jednou při startu (Chrome ~155 ms); window.Pravidla nepotřebuje
```

**Nevolej `pripravData` znovu** (stojí ~100 ms): `model.useky` je jeho výsledek a texturu rozpisů dává `model.textura()`.

## Obecně

- **Výkon lamp** je vždy celé číslo v % (`100`, `75`, `50`). Rozpis = pole 24 čísel, index = hodina dne (`[0]` = 0:00–1:00, `[19]` = 19:00–20:00).
- **Auta**: `aut` je za pracovní den. Hodiny (`hod`, `vikend`) jsou **desetinná** čísla, nezaokrouhlená: na obrazovku vždy přes `F.auta(n)` nebo hotový text.
- **Délky** v metrech, souřadnice v metrech od Horního náměstí (x východ, y sever), jako v `MAPA`.
- **Čas**: hodina dne desetinně 0–24 (`16.25` = 16:15). Čas ze stavu (15–33) můžeš předat rovnou, model si ho vezme modulo 24.
- **`den`**: `'pracovni'` nebo `'vikend'`. Cokoli jiného (i `'zapas'`) = pracovní den. Večer zápasu se předává zvlášť jako `zapas = { sport: 'hokej' | 'fotbal', zacatek: 18 }` nebo `null`. Ze stavu: `zapasZeStavu(stav)` vrátí ten objekt, když `stav.den === 'zapas'`, jinak `null`. Typické volání: `model.rozpisUlice(u, stav.den, zapasZeStavu(stav))`.
- **`ulice`** v parametrech může být objekt ulice, její index (`model.ulice[i]`), nebo klíč (`'17listopadu'`). Neznámá ulice = výjimka, proto klíč ze stavu nejdřív ověř přes `model.najdiUlici(stav.ulice)` (vrací `null`). Pro úsek beze jména použij `model.uliceZUseku(i)` ✚, pak fungují všechny funkce pro ulici.
- **Texty** jsou hotové, česky, s nezlomitelnými mezerami (U+00A0) mezi číslem a jednotkou i v tisících, minus je `−` (U+2212), rozsahy `–`. Vkládej je přes `textContent` (nebo `F.esc`).
- **Pole a objekty z modelu neměň** (sdílí se a jsou v mezipaměti). Když potřebuješ upravit, zkopíruj (`[...pole]`).
- **`null`** znamená „tohle v datech není / nedává smysl“ (pásmo a jistota u měřené ulice, víkendová poznámka u změřeného víkendu…). Nic se nedopočítává odhadem navíc.

## Nastavení pravidla

```js
model.nastav({ kapacita, rezerva, norma })   // klidně jen část; vrací true, když se něco změnilo
model.verze          // číslo, zvýší se po každé změně pravidla → překresli, co ukazuješ
model.nastaveni      // { kapacita: 900, rezerva: 20, norma: false } (kopie, očištěná stejně jako ve stav.js)
model.vychozi        // true, když je pravidlo výchozí (čísla sedí s prezentací)
model.pravidlo       // aktuální pravidlo (src/pravidla.js): stejné rozhraní jako window.Pravidla (+ nepovinný poslední parametr vice)
```

`kapacita` aut/h na pruh 600–1800 po 50, `rezerva` v % 0–40, `norma` = hranice 65/35 % u vícepruhových silnic (jinak 45/15 %).
**Vícepruhová** = aspoň dva pruhy v každém směru: jednosměrný úsek (půlka rozdělené silnice) s ≥ 2 pruhy, obousměrný s ≥ 4 pruhy; neznámý počet pruhů se za vícepruhový nepočítá.
Přepočet po `nastav` + textura + tabulka + město + rozdíl: node i Chrome 30–130 ms (první je nejpomalejší; když počítač dře na něčem jiném, i víc). Po `nastav` si znovu vezmi `model.textura(...)`.

## Úseky: `model.useky[i]`

Objekty z `pripravData` (mapa3d-src/src/data.js), doplněné:

| pole | co |
|---|---|
| `i, t, druh, pruhy, jedn, jm, jmeno, aut, zdroj, body, delka, cx, cy, tvar, profil, hod` | z `pripravData`: třída silnice 0–6, druh 0 místní / 1 sběrná / 2 hlavní, pruhy pro kapacitu (0 v mapě → 2), jedn 0/1, jméno (`''` = beze jména), aut za pracovní den, zdroj 0–3, body `[x1,y1,x2,y2,…]`, délka m, střed, `hod` 24 aut/h pracovní den |
| `plan`, `prov` | rozpis plán města a podle provozu, pracovní den (přepočítá se po `nastav`) |
| `intenzita` = `trida` | **číslo** 0 nízká / 1 střední / 2 vysoká podle pracovního dne (u úseku je to číslo, u ulice je text v `nazevIntenzity`) |
| ✚ `vikend` | 24 aut/h o víkendu |
| ✚ `vikendDopocitan` | `false` = změřený víkend senzoru (643 úseků), `true` = dopočítaný poměrem z 80 ulic |
| ✚ `provVikend` | rozpis podle provozu o víkendu (třída z pracovního dne) |
| ✚ `pruhyMapa` | pruhy tak, jak jsou v mapě (0 = neznámo) |
| ✚ `vice` | vícepruhová (pro přepínač normy) |
| ✚ `ulice` | index ulice v `model.ulice`, nebo −1 (beze jména) |
| ✚ `stadion` | `{ hokej, fotbal }` vzdálenost úseku od stadionu v m |

`model.uliceUseku[i]` = totéž co `model.useky[i].ulice` (Int32Array). `model.N` = počet úseků.

## Ulice: `model.ulice[i]`, `model.ulicePodleKlice.get(klic)`

741 ulic (742 jmen v mapě minus prázdné jméno), seřazené podle abecedy (česky).

```js
{
  i, klic, jmeno,                  // klic = F.klic(jmeno); jediná kolize „635 646“ × „6356 46“ → druhá má klic '635646-2'. Vždy ber ulice.klic.
  druh, nazevDruhu,                // druh nejrušnějšího úseku: 0/1/2, 'místní' | 'sběrná' | 'hlavní'
  pruhy, pruhyZnamy,               // pruhy nejrušnějšího úseku (pro kapacitu); pruhyZnamy false = v mapě neuvedeno, počítáme 2
  delka,                           // m, součet všech úseků toho jména
  jednosmerna,                     // true jen u skutečných jednosměrek: všechny úseky jednosměrné, nejsou to dvě protisměrné půlky rozdělené silnice, není hlavní (51 ulic)
  useky,                           // pole indexů úseků (čísla) → model.useky[...]; pro zvýraznění celé ulice
  hlavni,                          // index nejrušnějšího úseku; podle něj je rozpis, druh, pruhy, auta i zdroj
  aut, zdroj,                      // auta za pracovní den a zdroj nejrušnějšího úseku (surové číslo; na obrazovku jen přes texty)
  odhad,                           // true u zdroje 0 a 2 → nikdy neukazuj jako přesné číslo
  ruznyProvoz,                     // úseky mají různý počet aut → ukaž texty.podleUseku
  pasmo,                           // null, nebo { od, do, odSiroke, doSiroke } aut za den (25–75 %, 10–90 %)
  pasmoKoef,                       // null, nebo [k10, k25, k75, k90] z MAPA.pasmo[druh]
  bezJmena,                        // false (true jen u model.uliceZUseku pro úsek beze jména)
  texty: {
    aut,         // '13 200' | 'asi 4 200, nejspíš 2 300–6 300'
    autKratce,   // '13 200' | '2 300–6 300'   (tabulka, najetí myší)
    cislo,       // velké číslo: '13 200' | '2 300–6 300'   (u odhadu pásmo místo čísla)
    siroke,      // null | '1 200–9 000'  (pásmo 10–90 %, do rozkliknutí)
    zdroj,       // 'měřeno městským senzorem' | 'sčítání ŘSD 2025' | 'měření a odhad' | 'odhad modelu'
    zdrojKratce, // 'měřeno' | 'ŘSD' | 'směs' | 'odhad'
    podleUseku,  // 'podle nejrušnějšího úseku' | null
    smer,        // 'v jednom směru' | null  (ŘSD na jednosměrné půlce rozdělené silnice: číslo je za jeden směr; ukaž vedle čísla)
    popis,       // 'hlavní · 2 pruhy · 1,2 km · jednosměrná' | 'místní · počítáme 2 pruhy · 350 m'  (řádek pod jménem)
  },
  // mění se s pravidlem (platí pro aktuální model.verze):
  trida, nazevIntenzity,           // 0/1/2, 'nízká' | 'střední' | 'vysoká'
  jistota,                         // 'spolehlivy' | 'nejisty' | null (jen zdroj 0 a 2)
}
```

**Nejrušnější úsek**: nejvíc aut; při shodě menší kapacita (víc světla), vyšší třída silnice, obousměrný, víc pruhů v mapě, delší.

✚ `model.uliceZUseku(i)` → objekt stejného tvaru pro jeden úsek (`klic: null`, `i: -1`; beze jména `jmeno: 'ulice bez jména'`, `bezJmena: true`). Hodí se i pro „úsek, na který se kliklo“ (`stav.usek`).
✚ `model.najdiUlici(x)` → ulice z objektu / indexu / klíče, nebo `null`.
✚ `model.hledej(text, n = 8)` → až n ulic, jejichž klíč obsahuje klíč textu (bez diakritiky a velikosti písmen); nejdřív ty, co tak začínají, pak podle počtu aut.

## Hodiny a rozpisy

```js
model.hodiny(usek, den)              // 24 aut/h (úsek = index nebo objekt)
model.rozpisUseku(usek, den, zapas)  // { plan[24], provoz[24], trida, hod[24], zapas }   zapas = true, když tu večer zápasu přepsal hodiny na 100 %
model.rozpisUlice(ulice, den, zapas) // { plan[24], provoz[24], trida, hod[24], hodPracovni[24], usek, vikendDopocitan, vikendText, zapas, zapasText }
```

- `rozpisUlice` je podle nejrušnějšího úseku (`usek` = jeho index). `hodPracovni` je pracovní den (slabé pozadí grafu o víkendu).
- `vikendDopocitan` je `true` jen o víkendu a jen když víkend není změřený; pak `vikendText = 'víkend dopočítán podle 80 měřených ulic'`, jinak `null`.
- **Večer zápasu**: plán města se nemění; podle provozu je 100 % v hodinách, které zasahují do okna od 2 h před začátkem do 3 h po něm (rozpis je po hodinách: začátek 18:30 → 16:00–22:00). Týká se úseků do 520 m od stadionu; u ulice stačí jeden její úsek do 520 m. `zapasText` např. `'večer zápasu svítí naplno 16:15–21:00'`. Pozor: při začátku v 18:00 je okno 16–21 h, kdy i plán svítí naplno, takže v režimu Rozdíl tam studená bílá není; objeví se až při pozdějším začátku (třeba 20:00).
- ✚ `model.hodinyPasmo(ulice, den)` → `null`, nebo `{ od[24], do[24], odSiroke[24], doSiroke[24] }` aut/h (plocha pásma v grafu).
- ✚ `model.hranice(ulice)` → `{ vysoka, nizka }` aut/h (vodorovné čáry v grafu: 45 % a 15 % kapacity, s normou 65/35 %).
- ✚ `model.nejisteHodiny(ulice, den)` → `null`, nebo 24 × true/false: hodiny, kde by rozpis podle provozu na okraji pásma 25–75 % vyšel jinak (kreslit měkce).
- ✚ `model.tlumiOd(rozpis24)` → kdy večer poprvé klesne výkon pod 100 % (desetinná hodina; `16.25`, když už od rozsvícení), nebo `null`.

## Textura pro scénu

```js
model.textura(den, zapas)   // Uint8Array(24 × N × 4), řádek = úsek, sloupec = hodina; R = plán × 2,55, G = podle provozu × 2,55, B = 0, A = 255
```
Stejný formát jako `pripravData().rozpis` (při výchozím pravidle bajt po bajtu stejná, ověřuje kontrola). Pro stejnou verzi, den a zápas vrací totéž pole: **neměň ho**, zkopíruj do dat své textury (`tex.image.data.set(pole); tex.needsUpdate = true`).

## Texty a čísla k ulici

```js
model.prepnuti(rozpis24, zap = 16.25, vyp = 7.25)
  // [{ cas: 16.25, vykon: 100, text: '16:15 rozsvítit 100 %' }, { cas: 19, vykon: 75, text: '19:00 → 75 %' }, …, { cas: 7.25, vykon: 0, text: '7:15 zhasnout' }]
model.prepnutiText(rozpis24)  // ✚ '16:15 rozsvítit 100 % · 19:00 → 75 % · 22:00 → 50 % · 5:00 → 75 % · 7:00 → 100 % · 7:15 zhasnout'
model.veta(ulice, den, zapas) // jedna věta, viz níž
model.energieRoku(ulice)      // { hodin: 4164, plan: 24.0, provoz: 39.4, text: 'plán města −24 %, podle provozu −39 % proti svícení naplno', textPresne: '… −24,0 % … −39,4 % …' }
model.energieNoci(ulice, den, zapas) // ✚ { hodin: 15, plan, provoz, text } jedna noc 16:15–7:15
model.jistota(ulice)          // 'spolehlivy' | 'nejisty' | null
model.jistotaText(ulice)      // ✚ 'rozpis je spolehlivý' | 'rozpis je nejistý: tady by pomohlo dočasné měření' | null
model.nejblizsiSenzory(ulice, 3)
  // [{ id, nazev, typ, x, y, vzdalenost, aut, text: { nazev, vzdalenost: '350 m' | 'přímo u ulice', aut: '20 300 aut za den' | '… aut za den, celá křižovatka' } }]
  // vzdálenost = k nejbližšímu bodu ulice (všech jejích úseků)
```

- **Věta** (`veta`): `'Tahle ulice se netlumí: i ve špičce má nízkou intenzitu.'` · `'Podle provozu ubírá už v 19:00, plán města až ve 22:00.'` · `'Podle provozu ubírá hned od rozsvícení, plán města až ve 22:00.'` · `'Podle provozu ubírá až …, plán města už ….'` · `'Podle provozu stejně jako plán města: ubírá ….'` · `'Podle provozu i plán města ubírají …, podle provozu ale v noci ubere víc/méně.'` · `'Podle provozu svítí celou noc naplno: …'` · večer zápasu u stadionu `'Večer zápasu tu lampy svítí naplno 16:15–21:00, dokud lidé neodjedou.'`
- **Energie**: `plan` a `provoz` jsou **úspora v %** proti svícení naplno (kladné číslo, 39.4 znamená −39,4 %), nezaokrouhlené. Rok = 365 nocí z `DATA.rok` (zap, vyp, typ; po půlnoci typ dalšího dne), pracovní noci rozpisem pracovního dne, víkendy a svátky víkendovým; krajní hodiny podílem. U nízké intenzity `text = 'svítí celou noc naplno, bez úspory'`. Koruny se u ulice nepočítají.
- **Jistota**: třída ještě pro auta × k25 a × k75 nejrušnějšího úseku; když vyjde ve všech třech případech stejně, je rozpis spolehlivý (591 ulic), jinak nejistý (41).

## Město, tabulka, rozdíl

```js
model.rozdil(cas, den, zapas)
  // { sviti, km, kmUbira, kmPridava, text: 'teď se liší 224 km ulic' | 'teď se od plánu neliší' | 'lampy teď nesvítí' }
  // km všech úseků (i beze jména), kde se rozpis podle provozu v tu hodinu liší od plánu;
  // kmUbira = ubíráme víc než plán (teple), kmPridava = svítíme víc než plán (studeně). Přes den sviti: false, km 0.

model.mesto(den, zapas)
  // {
  //   km, kmText: '492 km',
  //   kmTlumi, kmTlumiText,          // úseky, kde podle provozu v noci aspoň hodinu ubíráme (225 km)
  //   kmLisi, kmLisiText,            // úseky, kde se rozpis podle provozu aspoň v jedné hodině svícení liší od plánu
  //   noc: { plan[24], provoz[24], provoz_aut[24] },   // průměrný výkon % vážený délkou úseků; provoz_aut = vozokm za hodinu (křivka provozu ve městě)
  //   energie: { plan, provoz, km, text, pozn },       // za rok, jen úseky s třídou 1 a 2: 'Na ulicích, kde se tlumí: plán města −18 %, podle provozu −31 %.'
  //                                                    // pozn 'váženo délkou ulic, počty lamp po ulicích neznáme'
  //   energieNoc: { plan, provoz, km, text },          // totéž pro jednu noc vybraného dne
  //   intenzitaKm: [nízká, střední, vysoká],           // km
  //   zdrojKm: [odhad, měřeno, směs, ŘSD],             // km
  //   penize: { milKc: 2.5, text: '2,5 milionu korun ročně', pod: 'odhad úspory na elektřině za osvětlení, ověřeno konzultací na hackathonu 21. 11. 2026' },
  //   olomouc: { svitidel, rozvadecu, rozvadecuSRegulaci, rokRegulace, hodinSviceni, modernizaceMilKc, modernizaceRoky, zdroj,
  //              texty: { svitidel: '13 362 svítidel', rozvadecu: '247 rozvaděčů (v roce 2021 jich 43 umělo regulovat)', hodin, modernizace, zdroj } }
  // }

model.radkyTabulky(den, zapas)
  // 741 řádků v pořadí podle abecedy: { ulice (objekt), i, klic, jmeno, druh, nazevDruhu, aut, autText, zdroj, zdrojText, odhad,
  //   trida, nazevIntenzity, plan[24], provoz[24], tlumiOd (desetinná hodina | null), tlumiOdText ('19:00' | '16:15' | 'netlumí se'),
  //   tlumi, lisiSe, energie, energiePlan, energieText ('−39 %'), energiePlanText ('−24 %'), rozdil, jistota, jistotaText ('spolehlivý' | 'nejistý' | '') }
  // rozdil = úspora za rok podle provozu − podle plánu (procentní body; záporné by znamenalo svítíme víc než plán, s výchozím pravidlem žádné není).
  // Výchozí řazení: rozdil sestupně. Energie je za rok (nezávisí na dni), rozpis a tlumiOd jsou pro zvolený den.
```

## Stažení

```js
model.csv()            // text CSV pro všechny ulice × (pracovní, víkend): BOM, středník, CRLF
model.json()           // text JSON se stejným obsahem
model.csvUlice(ulice)  // text CSV jedné ulice (stejné sloupce, 2 řádky)
model.jmenoSouboru('csv' | 'json', ulice?)   // ✚ 'svetlo-na-miru-rozpis.csv', 'svetlo-na-miru-17listopadu.csv'
stahni(jmeno, obsah, typ)                    // ✚ z export.js: nabídne soubor v prohlížeči; TYP_CSV, TYP_JSON
```
Sloupce: `ulice; den; druh; pruhy; aut_za_den; aut_pasmo_od; aut_pasmo_do; zdroj; intenzita; jistota; h00; …; h23` (34).
`den` je `pracovní` / `víkend` (přidaný sloupec: bez něj by se dva řádky jedné ulice nedaly rozlišit). `aut_za_den` zaokrouhleno jako v aplikaci, u odhadu je vedle pásmo 25–75 % (jinak prázdné). `zdroj` celým názvem, `jistota` prázdná u měřených. `h00…h23` výkon lamp podle provozu v %. JSON: `{ popis, pravidlo: { kapacita, rezerva, norma, vychozi }, vytvoreno, sloupce, radky: [{ …stejné klíče…, vykon: [24] }] }`. Stažení odráží aktuální nastavení pravidla.

## Pohled Model a další ✚

```js
model.kdePomuzeSenzor()   // nejisté ulice od nejdelší: [{ ulice, delka, delkaText, planovany: null | { nazev, vzdalenost, odhad } }]  (plánovaný senzor do 150 m)
model.naslepo()           // { tref: 74, celkem: 84, hranice: 3000, mista: [{ nazev, druh, zmereno, odhad, trefa, klic (ulice | null), x, y, text: { zmereno, odhad } }] } od nejrušnější
model.presnost()          // [{ kde: 'se senzorem, celý den', chyba: '3–6 %', pozn: null }, …, { kde: 'bez senzoru, hlavní silnice', chyba: '16 %', pozn: 'proti nezávislému sčítání ŘSD 2025 na 40 úsecích: 29 %' }, …]
model.senzor(id)          // { id, nazev, typ, novy, x, y, aut, autText, hod[24] | null, vikend[24] | null, klic (ulice do 40 m | null) }
model.planovane()         // [{ i, nazev, x, y, odhad, text: 'náš odhad asi 2 200, nejspíš 1 200–3 300 aut za den' }]
model.zapasInfo(sport, zacatek)
  // { sport, misto: 'Zimní stadion', x, y, polomer: 520, od, do, oknoText: '16:00–21:00', useky[], km,
  //   graf: DATA.stadion[sport], predZacatkem: { v_den_zapasu: 113, bezne: 22, nasobek: 5 }, zapasu: 11,
  //   zmereno: 'Změřeno: hodinu před hokejem 113 aut na vjezdu parkoviště místo 22, tedy 5× víc (průměr 11 zápasů, podzim 2026).',
  //   navrh: 'Návrh: večer zápasu netlumíme, dokud lidé neodjedou.' }
model.pomerVikend         // 24 čísel: víkend ÷ pracovní den po hodinách z 80 měřených ulic
```

## Pozor, než to ukážete

- **17. listopadu** jako ulice (31 úseků, rozpis podle nejrušnějšího) ukáže **14 700 aut** (jižní senzor „17. listopadu Jih“), rozpis se vrací na 100 % už v 6:00 a za rok −38,5 % (zaokrouhleně −39 %). Prezentace ukazuje úsek u fakulty (senzor P_550, úsek **3292**): 13 200 aut, 100 % od 7:00, −39,4 %. Obojí je správně, jen jde o jiný úsek. Úsek u fakulty dává `model.uliceZUseku(3292)`.
- U jednosměrných půlek rozdělené silnice je v datech počet aut za jeden směr jen u zdroje ŘSD (např. Velkomoravská 18 700 je jeden směr; 23 ulic, `texty.smer`, v CSV „sčítání ŘSD 2025, v jednom směru“); u měřených půlek (17. listopadu) je tam číslo za oba směry. Model to bere tak, jak to v datech je.

## `format.js`

```js
F.NBSP, F.MINUS
F.cislo(13362)            // '13 362'      cislo(2.5, 1) → '2,5'   záporné s '−'
F.zaokrouhli(n)           // jako odecet.js (odtud importováno): nad 1 000 na stovky, nad 100 na desítky
F.auta(n)                 // cislo(zaokrouhli(n))
F.rozsah(a, b)            // '2 300–6 300' (zaokrouhlené)
F.procenta(24)            // '24 %'        procenta(39.4, 1) → '39,4 %'
F.uspora(39.4)            // '−39 %'       uspora(39.4, 1) → '−39,4 %', uspora(0) → '0 %'
F.cas(19)                 // '19:00'       cas(16.25) → '16:15', cas(31) → '7:00'
F.vCas(22)                // 've 22:00'    vCas(19) → 'v 19:00', vCas(0) → 'o půlnoci'
F.rozsahCasu(16.25, 7.25) // '16:15–7:15'
F.delka(850)              // '850 m'       delka(1234) → '1,2 km'
F.km(491.6)               // '492 km'      km(3.24) → '3,2 km'  (vstup v km)
F.hodin(4164)             // '4 164 h'
F.klic('Třída Svobody')   // 'tridasvobody' (stejně jako data.js)
F.mnozne(3, 'pruh', 'pruhy', 'pruhů')  // 'pruhy'
F.DRUH, F.INTENZITA, F.ZDROJ, F.ZDROJ_KRATCE, F.JISTOTA   // názvy podle indexu / klíče
F.nazevMista('104 Polská x 17. listopadu (tržnice), Ol')   // 'Polská × 17. listopadu (tržnice)'
F.datum(new Date())       // '21. 11. 2026'
F.esc(text)               // pro innerHTML
```

## `pravidla.js`

`vytvorPravidla({ kapacita, rezerva, norma })` → `{ stupen, trida, hranice, rozpisPlan, rozpisProvoz, kapacitaUlice, sviti, nazevTridy, ZAPAD, VYCHOD, UROVNE, KAP, REZERVA, vychozi, … }`, `VYCHOZI_PRAVIDLO`, `jeVicepruhova(pruhyMapa, jedn)`, `sviti(h)`, `ZAPAD = 16.25`, `VYCHOD = 7.25`. Ostatní části ho přímo nepotřebují, stačí `model.pravidlo`.
