# Model · co vrací (část „model“)

Všechna čísla, rozpisy a hotové texty pro rozhraní. Ostatní části **nic nepočítají samy** a texty nepíšou po svém: berou je odsud.
Jména z KONTRAKT.md, oddíly 5 a 12, platí; tady je přesný tvar. ✚ = přidané navíc. Kontrola: `node kontrola.mjs` (77 kontrol).

> **Změny druhého kola (21. 11. večer).** Nové: `model.vyber(stav)`, `model.proc(…)`, `model.texty`, `model.pocty`, `model.hledejVse(…)`, `model.csvPlanovane()`, `senzor().naslepo`, `planovane()[i].veta`, `rozdil().textObe`. **Dálnice** (D35, D46, D55 a jejich spojení: 193 úseků, 56 km) mají `dalnice: true`, nesvítí (textura 0), nejsou v tabulce, CSV, JSON, souhrnu města, rozdílu ani v „kde by pomohl senzor“; `energieRoku` a `energieNoci` pro ně vrací `null`, `veta` a `proc` větu o ŘSD. **Ulice se zkratkou se sloučily**: „tř. Svobody“ + „třída Svobody“, čtyři „nám./náměstí“ a „635 646“ + „6356 46“ (741 jmen → 735 ulic, z toho 730 s rozpisem). Zobrazované jméno je bez zkratek („třída Kosmonautů“, „náměstí Republiky“), čísla silnic jako „silnice 635“, dálnice velkými („D35“); staré klíče z adres (`trsvobody`, `namrepubliky`) dál fungují. **Texty**: `veta` píše přínos dat („Letošní provoz dovoluje ubrat od 19:00, plán města ubírá od 22:00.“, u nízké intenzity „Tady se nic nemění: …“); jistota už neříká „spolehlivý“ (`jistotaText`, `F.JISTOTA`, CSV). Klíče `'spolehlivy' | 'nejisty'` zůstaly.

```js
import { vytvorModel, zapasZeStavu, DALNICE_VETA } from './model.js';
import * as F from './format.js';
import { stahni, TYP_CSV, TYP_JSON } from './export.js';
const model = vytvorModel(window.MAPA, window.DATA);   // jednou při startu (Chrome ~150–250 ms); window.Pravidla nepotřebuje
```

**Nevolej `pripravData` znovu** (stojí ~100 ms): `model.useky` je jeho výsledek a texturu rozpisů dává `model.textura()`.

## Obecně

- **Výkon lamp** je vždy celé číslo v % (`100`, `75`, `50`; u dálnic `0`). Rozpis = pole 24 čísel, index = hodina dne (`[0]` = 0:00–1:00, `[19]` = 19:00–20:00).
- **Auta**: `aut` je za pracovní den. Hodiny (`hod`, `vikend`) jsou **desetinná** čísla, nezaokrouhlená: na obrazovku vždy přes `F.auta(n)` nebo hotový text.
- **Délky** v metrech, souřadnice v metrech od Horního náměstí (x východ, y sever), jako v `MAPA`.
- **Čas**: hodina dne desetinně 0–24 (`16.25` = 16:15). Čas ze stavu (15–33) můžeš předat rovnou, model si ho vezme modulo 24.
- **`den`**: `'pracovni'` nebo `'vikend'`. Cokoli jiného (i `'zapas'`) = pracovní den. Večer zápasu se předává zvlášť jako `zapas = { sport: 'hokej' | 'fotbal', zacatek: 18 }` nebo `null`; ze stavu `zapasZeStavu(stav)`. Typicky: `model.rozpisUlice(u, stav.den, zapasZeStavu(stav))`.
- **`ulice`** v parametrech může být objekt ulice, její index (`model.ulice[i]`), nebo klíč (`'17listopadu'`). Neznámá ulice = výjimka. Co je vybrané, ber z `model.vyber(stav)` (nikdy nehází, vrací `null`).
- **Texty** jsou hotové, česky, s nezlomitelnými mezerami (U+00A0) mezi číslem a jednotkou i v tisících, minus `−` (U+2212), rozsahy `–`. Vkládej přes `textContent` (nebo `F.esc`).
- **Pole a objekty z modelu neměň** (sdílí se a jsou v mezipaměti).
- **`null`** znamená „tohle v datech není / nedává smysl“. Nic se nedopočítává odhadem navíc.

## Výběr: `model.vyber(stav)` ✚ (KONTRAKT 12)

Jednotně pro detail, mapu i odkazy. `null`, když není vybráno nic, klíč ulice neexistuje nebo úsek je mimo rozsah.

```js
{
  ulice,      // objekt, podle kterého se kreslí detail: celá ulice, nebo jeden úsek (tvar ulice, viz níž); dej ho do všech funkcí pro ulici
  jeUsek,     // true = detail jednoho úseku (stav.ulice === null && stav.usek >= 0: odkaz z QR #usek=3292, ulice beze jména)
  celaUlice,  // celá ulice, do které úsek patří (u celé ulice ona sama; null u úseku beze jména)
  useky,      // indexy úseků ke zvýraznění na mapě (u úseku všechny úseky celé ulice; beze jména jen ten jeden)
  nadpis,     // '17. listopadu' | 'ulice bez jména' | 'D35'
  popis,      // řádek pod jménem: celá ulice 'sběrná · 2 pruhy · 1,7 km'; úsek 'úsek u senzoru · sběrná · 2 pruhy · celá ulice 1,7 km'
              // úsek: 'úsek u senzoru' (senzor téže ulice do 30 m) | 'měřený úsek' | 'úsek s měřením a odhadem' | 'úsek se sčítáním ŘSD' | 'úsek bez měření';
              // beze jména '… · úsek 40 m'; dálnice 'úsek dálnice · spravuje ŘSD'
  poznamka,   // null | jedna až dvě věty pod velké číslo, viz níž
  dalnice,    // null | DALNICE_VETA = 'Dálnici spravuje ŘSD, ne město. Rozpis pro ni nedáváme.' (pak neukazuj rozpis, energii ani proč)
}
```

`poznamka`:
- úsek s odhadem na ulici, která má jinde měření nebo sčítání (`#usek=3680`): „Na tomhle úseku senzor ani sčítání není, číslo je odhad modelu. Jinde na ulici je sčítání ŘSD 2025: až 37 400 aut za den; podle toho má rozpis celá ulice.“
- ulici měří víc senzorů (stojí u ní do 60 m a mají ji ve jméně): celá ulice „Ulici měří dva senzory: 13 200 a 14 700 aut za den. Rozpis celé ulice je podle rušnějšího.“; úsek u jednoho z nich (`#usek=3292`) „Ulici měří dva senzory: tady 13 200 a o 460 m dál 14 700 aut za den. Tady ukazujeme tento úsek, rozpis celé ulice je podle rušnějšího.“
- celá ulice + `stav.usek` s jiným počtem aut: „Vybraný úsek má 13 200 aut za den (měřeno); rozpis celé ulice je podle nejrušnějšího úseku.“
- jiný úsek s jiným počtem aut: „Celá ulice má rozpis podle nejrušnějšího úseku: 14 700 aut za den (měřeno).“

## Proč je teď takový výkon: `model.proc(ulice, cas, den, zapas)` ✚

```js
{ hodina, vykon, text, kapacita }   // vykon = výkon podle provozu v té hodině (%), sedí s rozpisem na číslo (kontrola: 23 360 vět)
// text:     '22:00 · 152 aut × 1,2 = 182, to je pod 270 (15 % kapacity) → nízká intenzita. Ulice má ve špičce vysokou → o dva stupně níž → 50 %.'
//           '19:00 · 550 aut × 1,2 = 660, to je mezi 270 a 810 (15–45 % kapacity) → střední intenzita. Ulice má ve špičce vysokou → o stupeň níž → 75 %.'
//           odhad: 'asi 65 aut × 1,2 = asi 78 …'; nízká intenzita: '… ulice má ve špičce nejvýš asi 58 aut za hodinu, to je pod 270 (15 % kapacity) → nízká intenzita → netlumí se → 100 %.'
//           zápas: '20:00 · večer zápasu: do 520 m od stadionu se svítí naplno od 2 hodin před začátkem do 3 hodin po něm (16:15–21:00) → 100 %.'
//           přes den: '15:00 · lampy nesvítí, svítí se 16:15–7:15.' (vykon 0); dálnice: DALNICE_VETA (kapacita null)
// kapacita: 'Kapacita 1 800 aut za hodinu = 900 na pruh × 2 pruhy. 900 je náš předpoklad, pruhy jsou z OpenStreetMap. Rezerva 20 % (× 1,2) je taky náš předpoklad.'
//           (při vlastním nastavení „1 250 je vaše nastavení (náš předpoklad je 900)“; pruhy neuvedené „OpenStreetMap počet pruhů neuvádí, počítáme 2“; s normou věta o hranicích 65 a 35 %)
```
O víkendu se říká „ve špičce pracovního dne“ (třídu dává pracovní den). Žádná čísla norem, která nejsou v datech.

## Texty a počty ✚

```js
model.texty   // { plan, nebere: [4 věty], pasport, dalnice, mistniKm, mistniTlumiKm }  (přepočítá se s pravidlem)
// plan:    'Plán města: časy regulace jsou z Plánu rozvoje veřejného osvětlení města Olomouce (11/2021). Kterou regulaci má která ulice, v otevřených datech není,
//           proto ji zařazujeme podle letošního provozu. V roce 2021 umělo tlumit 43 z 247 rozvaděčů.'
// nebere:  'Chodci a cyklisté: pravidlo počítá jen auta. Z 254 km místních ulic se podle provozu ubírá jen na 16 km, ostatní svítí celou noc naplno.'
//          'Přechody pro chodce (podle plánu města 585): pravidlo je nerozlišuje, rozpis platí pro ulici. Přisvětlení přechodů rozpis nemění.'
//          'Rychlost: pravidlo bere jen to, kolik aut za hodinu projede, ne jak rychle.'
//          'Nehody: do pravidla nevstupují. Nehody na jedno auto známe pro 37 křižovatek se semafory (Policie ČR 2023–2025).'
// pasport: 'Rozpis je po ulicích. Kolik lamp stojí na které ulici, nevíme: je to v pasportu osvětlení města, který není veřejný.
//           Lampy z pasportu si město k úsekům přiřadí v GIS. Které lampy umí tlumit, vědí Technické služby.'

model.pocty   // { jmen: 742, ulic: 730, vsechUlic: 735, dalnic: 5, useku: 5477, usekuDalnic: 193, km: 492, kmDalnic: 56.3, kmSRozpisem: 435.8,
              //   senzoru: 121, planovanych: 103,
              //   texty: { ulic: '730 ulic s rozpisem', km: 'v mapě 492 km silnic, z toho 56 km dálnic bez rozpisu', dalnice: 'Dálnice (D35, …) spravuje ŘSD, ne město; …' } }
```
Počty ulic nikde nepiš napevno; ber `model.pocty`.

## Nastavení pravidla

```js
model.nastav({ kapacita, rezerva, norma })   // klidně jen část; vrací true, když se něco změnilo
model.verze          // zvýší se po každé změně pravidla → překresli, co ukazuješ
model.nastaveni      // { kapacita: 900, rezerva: 20, norma: false } (kopie, očištěná stejně jako ve stav.js)
model.vychozi        // true, když je pravidlo výchozí (čísla sedí s prezentací)
model.pravidlo       // aktuální pravidlo (src/pravidla.js): rozhraní jako window.Pravidla (+ nepovinný poslední parametr vice)
```
`kapacita` aut/h na pruh 600–1800 po 50, `rezerva` v % 0–40, `norma` = hranice 65/35 % u vícepruhových silnic (jinak 45/15 %). **Vícepruhová** = jednosměrný úsek s ≥ 2 pruhy, obousměrný s ≥ 4; neznámý počet pruhů se nepočítá. Přepočet po `nastav` + textura + tabulka + město + rozdíl: 30–130 ms. Po `nastav` si znovu vezmi `model.textura(...)`.

## Úseky: `model.useky[i]`

| pole | co |
|---|---|
| `i, t, druh, pruhy, jedn, jm, jmeno, aut, zdroj, body, delka, cx, cy, tvar, profil, hod` | z `pripravData` (jméno je tu surové z mapy, `''` = beze jména) |
| `plan`, `prov`, `intenzita` = `trida` | rozpis a třída podle pravidla (počítá se i pro dálnice; svítí ale podle `rozpisUseku`/`textura`) |
| `vikend`, `vikendDopocitan`, `provVikend` | víkend: 24 aut/h, `false` = změřený (643 úseků), rozpis podle provozu o víkendu |
| `pruhyMapa`, `vice` | pruhy tak, jak jsou v mapě (0 = neznámo); vícepruhová |
| `ulice` | index ulice v `model.ulice`, nebo −1 |
| `stadion` | `{ hokej, fotbal }` vzdálenost v m |
| ✚ `dalnice` | true: třída 6, nebo jméno dálnice (jeden úsek D35 má v mapě třídu 5) |

`model.uliceUseku[i]` = `model.useky[i].ulice` (Int32Array). `model.N` = počet úseků.

## Ulice: `model.ulice[i]`, `model.ulicePodleKlice.get(klic)`

735 ulic (742 jmen v mapě − prázdné − 6 sloučených zkratek), seřazené podle abecedy; 5 z nich jsou dálnice.

```js
{
  i, klic, jmeno,                  // jmeno k zobrazení ('třída Svobody', 'silnice 635', 'D35'); klic z něj bez diakritiky. Vždy ber ulice.klic.
  klice, nazvy,                    // ✚ všechny klíče (i staré, 'trsvobody') a jména z mapy, která ulice spojuje
  dalnice, silnice,                // ✚ dálnice (ŘSD, bez rozpisu); jméno je číslo silnice
  druh, nazevDruhu, pruhy, pruhyZnamy, delka, jednosmerna, useky, hlavni, aut, zdroj, odhad, ruznyProvoz, pasmo, pasmoKoef, bezJmena,
  texty: { aut, autKratce, cislo, siroke, zdroj, zdrojKratce, podleUseku, smer, popis },
  trida, nazevIntenzity, jistota,  // mění se s pravidlem
}
```
- `texty.aut` `'13 200'` | `'asi 4 200, nejspíš 2 300–6 300'`; `autKratce`/`cislo` u odhadu pásmo; `siroke` pásmo 10–90 %; `zdroj` `'měřeno městským senzorem'` | `'sčítání ŘSD 2025'` | `'měření a odhad'` | `'odhad modelu'`; `zdrojKratce` `'měřeno' | 'ŘSD' | 'směs' | 'odhad'`; `podleUseku` `'podle nejrušnějšího úseku'` | null; `smer` `'v jednom směru'` | null (ŘSD na půlce rozdělené silnice, ukaž vedle čísla); `popis` `'hlavní · 2 pruhy · 1,2 km · jednosměrná'`, u dálnice `'dálnice · spravuje ŘSD · 18 km'`.
- Nejrušnější úsek: nejvíc aut; při shodě menší kapacita (víc světla), vyšší třída, obousměrný, víc pruhů v mapě, delší. U ulice, která je jen zčásti dálnicí, se počítá jen z městských úseků.
- `jednosmerna`: všechny úseky jednosměrné, nejsou to dvě protisměrné půlky rozdělené silnice do 60 m, není hlavní (51 ulic).

`model.uliceZUseku(i)` → objekt stejného tvaru pro jeden úsek (jméno celé ulice, `klic: null`, `i: -1`; beze jména `'ulice bez jména'`). `model.najdiUlici(x)` → ulice nebo `null`. `model.hledej(text, n)` → jen ulice (jako dřív).

## Hledání: `model.hledejVse(text, n = 8)` ✚

```js
[{ typ: 'ulice' | 'misto', jmeno, vedlejsi, ulice | null, x, y }]
// vedlejsi: 'sběrná · 14 700 aut za den' | 'sběrná · 7 100–14 800 aut za den · odhad' | 'dálnice · spravuje ŘSD' | 'místo na mapě'
// x, y: střed nejrušnějšího úseku ulice, nebo bod místa (MAPA.mista)
```
Bez ohledu na diakritiku a velikost; „tr“, „tř.“ i „třída“, „nam“, „nám.“ i „náměstí“. Pořadí: ulice (nejdřív ty, které tak začínají, pak podle aut), místa, nakonec čísla silnic a dálnice; místo, které přesně odpovídá dotazu („horni namesti“), jde nahoru. Ověřeno: 17 listopadu, svobody, tr svobody, masarykova, kosmonautu, nam republiky, horni namesti, holicka, tovarni, rooseveltova.

## Hodiny a rozpisy

```js
model.hodiny(usek, den)              // 24 aut/h
model.rozpisUseku(usek, den, zapas)  // { plan[24], provoz[24], trida, hod[24], zapas, dalnice }   dálnice: plan a provoz samé 0
model.rozpisUlice(ulice, den, zapas) // { plan[24], provoz[24], trida, hod[24], hodPracovni[24], usek, vikendDopocitan, vikendText, zapas, zapasText, dalnice }
model.hodinyPasmo(ulice, den)        // null | { od[24], do[24], odSiroke[24], doSiroke[24] }
model.hranice(ulice)                 // { vysoka, nizka } aut/h
model.nejisteHodiny(ulice, den)      // null | 24 × true/false
model.tlumiOd(rozpis24)              // desetinná hodina (16.25 = hned od rozsvícení) | null
```
- `vikendText` = `'víkend dopočítán podle 80 měřených ulic'` jen o víkendu u nezměřeného víkendu.
- Večer zápasu: plán se nemění; podle provozu 100 % v hodinách, které zasahují do okna 2 h před až 3 h po začátku; úseky do 520 m od stadionu (u ulice stačí jeden). `zapasText` `'večer zápasu svítí naplno 16:15–21:00'`. Při začátku v 18:00 svítí naplno i plán, takže v režimu Rozdíl studená bílá není.

## Textura pro scénu

```js
model.textura(den, zapas)   // Uint8Array(24 × N × 4): R = plán × 2,55, G = podle provozu × 2,55, B = 0, A = 255; dálnice R = G = 0
```
Mimo dálnice bajt po bajtu stejná jako `pripravData().rozpis` (kontrola). Pro stejnou verzi, den a zápas totéž pole: **neměň ho**, zkopíruj (`tex.image.data.set(pole); tex.needsUpdate = true`).

## Věty a čísla k ulici

```js
model.prepnuti(rozpis24)       // [{ cas: 16.25, vykon: 100, text: '16:15 rozsvítit 100 %' }, { cas: 19, vykon: 75, text: '19:00 → 75 %' }, …, { cas: 7.25, vykon: 0, text: '7:15 zhasnout' }]
model.prepnutiText(rozpis24)   // '16:15 rozsvítit 100 % · 19:00 → 75 % · 22:00 → 50 % · 5:00 → 75 % · 7:00 → 100 % · 7:15 zhasnout'
model.veta(ulice, den, zapas)  // viz níž
model.energieRoku(ulice)       // { hodin: 4164, plan: 24.0, provoz: 39.4, text: 'plán města −24 %, podle provozu −39 % proti svícení naplno', textPresne: '… −24,0 % … −39,4 % …' } | null (dálnice)
model.energieNoci(ulice, den, zapas) // { hodin: 15, plan, provoz, text } | null (dálnice)
model.jistota(ulice)           // 'spolehlivy' | 'nejisty' | null (klíče zůstaly)
model.jistotaText(ulice)       // 'rozpis vychází stejně v celém pásmu odhadu' | 'rozpis tu závisí na přesném čísle: pomohlo by dočasné měření' | null
model.nejblizsiSenzory(ulice, 3) // [{ id, nazev, typ, x, y, vzdalenost, aut, text: { nazev, vzdalenost: '350 m' | 'přímo u ulice', aut: '20 300 aut za den' | '… aut za den, celá křižovatka' } }]
```
- **Věta**: „Letošní provoz dovoluje ubrat od 19:00, plán města ubírá od 22:00.“ · „Letošní provoz dovoluje ubrat hned od rozsvícení, plán města ubírá od 22:00.“ · „Plán města ubírá od 22:00, letošní provoz dovoluje ubrat od 23:00.“ · „Letošní provoz vychází stejně jako plán města: ubírá od 22:00.“ · „Plán města i letošní provoz ubírají od 22:00; podle provozu se v noci ubere víc.“ · „Tady se nic nemění: i ve špičce tu jezdí málo aut, lampy svítí celou noc naplno.“ · „Provoz tu ani v noci neklesne o stupeň, proto podle provozu svítí celou noc naplno. Plán města ubírá od 22:00.“ · večer zápasu „Večer zápasu tu lampy svítí naplno 16:15–21:00, dokud lidé neodjedou.“ · dálnice DALNICE_VETA.
- **Energie**: `plan` a `provoz` jsou úspora v % proti svícení naplno (kladné, nezaokrouhlené); rok = 365 nocí z `DATA.rok`. Koruny se u ulice nepočítají.
- **Jistota**: třída ještě pro auta × k25 a × k75 nejrušnějšího úseku; stejná třída ve všech třech = `'spolehlivy'` (586 ulic), jinak `'nejisty'` (41).

## Město, tabulka, rozdíl (vše bez dálnic)

```js
model.rozdil(cas, den, zapas)
  // { sviti, km, kmUbira, kmPridava, text, textObe, textUbira, textPridava }
  // text:     'teď se liší 165 km ulic' | 'teď se od plánu neliší' | 'lampy teď nesvítí'
  // textObe ✚: 'letošní provoz dovoluje ubrat víc na 165 km · nikde není potřeba svítit víc než plán'
  //            'letošní provoz dovoluje ubrat víc na 161 km · svítit víc než plán je potřeba na 2,7 km' (večer zápasu)
  //            '… · ubrat víc teď provoz nedovoluje nikde' když se jen přidává
  // textUbira, textPridava: jednotlivé půlky nebo null

model.mesto(den, zapas)
  // { km (492, celá mapa), kmText, kmSRozpisem ✚ (436), kmSRozpisemText, kmTlumi, kmTlumiText, kmLisi, kmLisiText,
  //   noc: { plan[24], provoz[24], provoz_aut[24] }, energie: { plan, provoz, km, text, pozn }, energieNoc,
  //   intenzitaKm: [nízká, střední, vysoká], zdrojKm: [odhad, měřeno, směs, ŘSD], penize: { milKc: 2.5, text, pod }, olomouc: { …, texty } }
  // energie.text 'Na ulicích, kde se tlumí: plán města −17 %, podle provozu −30 %.', pozn 'váženo délkou ulic, počty lamp po ulicích neznáme'

model.radkyTabulky(den, zapas)
  // 730 řádků (bez dálnic): { ulice, i, klic, jmeno, druh, nazevDruhu, aut, autText, zdroj, zdrojText, odhad, trida, nazevIntenzity, plan, provoz,
  //   tlumiOd, tlumiOdText, tlumi, lisiSe, energie, energiePlan, energieText, energiePlanText, rozdil, jistota,
  //   jistotaText ('stejný v celém pásmu' | 'závisí na přesném čísle' | '') }
  // Výchozí řazení: rozdil sestupně. Filtr „měřeno a liší se od plánu“ = zdroj === 1 && lisiSe.
```

## Stažení

```js
model.csv(), model.json()      // všechny ulice s rozpisem × (pracovní, víkend): 1 460 řádků; CSV s BOM, středník, CRLF
model.csvUlice(ulice)          // jedna ulice, 2 řádky
model.csvPlanovane() ✚         // zveřejněná předpověď pro 103 plánovaných senzorů: misto; x_m; y_m; druh_ulice; odhad_aut_za_den; pasmo_od; pasmo_do; zverejneno
model.jmenoSouboru('csv' | 'json', ulice?)   // 'svetlo-na-miru-rozpis.csv', 'svetlo-na-miru-17listopadu.csv'
model.jmenoSouboru('planovane')              // ✚ 'svetlo-na-miru-odhad-planovane-senzory.csv'
stahni(jmeno, obsah, typ)                    // z export.js: nabídne soubor v prohlížeči
```
Sloupce rozpisu: `ulice; den; druh; pruhy; aut_za_den; aut_pasmo_od; aut_pasmo_do; zdroj; intenzita; jistota; h00; …; h23`. Souřadnice plánovaných senzorů jsou v metrech od Horního náměstí (jako v mapě; zeměpisné souřadnice v datech nejsou).

## Pohled Model a další

```js
model.kdePomuzeSenzor()   // nejisté ulice od nejdelší (bez dálnic): [{ ulice, delka, delkaText, planovany: null | { nazev, vzdalenost, odhad } }]
model.naslepo()           // { tref: 74, celkem: 84, hranice: 3000, mista: [{ nazev, druh, zmereno, odhad, trefa, klic, x, y, text }] }
model.presnost()          // [{ kde, chyba, pozn }] z DATA.fakta.model
model.senzor(id)          // { id, nazev, typ, novy, x, y, aut, autText, hod, vikend, klic,
                          //   naslepo ✚: null | 'Kdyby tu senzor nebyl, model by odhadl asi 12 700, nejspíš 12 300–15 500 aut za den. Zařazení pod nebo nad 3 000 aut za den by vyšlo stejně.'
                          //              (u 84 míst ze zkoušky; u křižovatek 'Kdyby tu detektory nebyly, model by odhadl asi 10 000 aut za den (změřeno 11 000).' bez pásma, to pro křižovatky nemáme)
                          //   naslepoTrefa ✚: true | false | null }
model.planovane()         // [{ i, nazev, x, y, odhad, druh, od, do, text, veta ✚: 'Náš odhad zveřejněný 22. 11. 2026: asi 2 200, nejspíš 1 200–3 300 aut za den. Až tu senzor začne měřit, porovnejte.' }]
model.zapasInfo(sport, zacatek)   // { sport, misto, x, y, polomer, od, do, oknoText, useky, km, graf, predZacatkem, zapasu, zmereno, navrh }
model.pomerVikend         // 24 čísel: víkend ÷ pracovní den po hodinách z 80 měřených ulic
```

## Pozor

- **Ulice 17. listopadu celá** (klik, hledání) ukáže 14 700 aut (jižní senzor) a rozpis podle něj; **QR `#usek=3292`** ukáže úsek u fakulty přesně jako prezentace (13 200, 550 v 19:00, 100 % od 7:00, −24,0 % a −39,4 %). Rozdíl vysvětluje `vyber().poznamka`.
- U jednosměrných půlek rozdělené silnice je počet aut za jeden směr jen u zdroje ŘSD (`texty.smer`); u měřených půlek je v datech číslo za oba směry.

## `format.js`

```js
F.NBSP, F.MINUS
F.cislo(13362) '13 362' · F.zaokrouhli(n) · F.auta(n) · F.rozsah(a, b) '2 300–6 300' · F.procenta(24) '24 %' · F.uspora(39.4) '−39 %'
F.cas(19) '19:00' · F.vCas(22) 've 22:00' · F.rozsahCasu(16.25, 7.25) '16:15–7:15' · F.delka(850) '850 m' · F.km(491.6) '492 km' · F.hodin(4164) '4 164 h'
F.klic('Třída Svobody') 'tridasvobody' · F.mnozne(3, 'pruh', 'pruhy', 'pruhů') · F.nazevMista(…) · F.datum(d) '21. 11. 2026' · F.esc(text)
F.DRUH, F.INTENZITA, F.ZDROJ, F.ZDROJ_KRATCE
F.JISTOTA   // { spolehlivy: 'stejný v celém pásmu', nejisty: 'závisí na přesném čísle' }
```

## `pravidla.js`

`vytvorPravidla({ kapacita, rezerva, norma })` → `{ stupen, trida, hranice, rozpisPlan, rozpisProvoz, kapacitaUlice, sviti, nazevTridy, ZAPAD, VYCHOD, UROVNE, KAP, REZERVA, vychozi, … }`, `VYCHOZI_PRAVIDLO`, `jeVicepruhova(pruhyMapa, jedn)`, `sviti(h)`, `ZAPAD = 16.25`, `VYCHOD = 7.25`. Ostatní části ho přímo nepotřebují, stačí `model.pravidlo`.
