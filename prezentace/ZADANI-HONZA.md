# Finále a tři vizualizace přímo do prezentace · zadání pro Honzu

**Nové 21. 11. 2026, 18:10: hlavní úkol je teď aplikace, zadání je v `prezentace/ZADANI-APPKA.md`. Záložní snímky B a C z tohohle souboru nedělej. Jestli máš dělat i finále (D), řekne Ondra.**

**Stav 21. 11. 2026, 17:40: úkol A (365 nocí) je hotový, sloučený do `main` a živě na webu jako snímek před Přínosem. Zbývá D (finále posledního snímku), pak B a C.** Než budeš pokračovat, stáhni si změny z `main` do své větve: `git checkout honza && git pull origin main`. V `main` se mezitím přejmenovaly dva cizí snímky (06 → `96-vykyvy`, 08 → `08c-prinos`), tvých souborů se to netýká.

Jde o finále posledního snímku a tři živé snímky do webové prezentace (`prezentace/deck/`), ne o videa. Kreslí se v prohlížeči z dat, která už jsou připravená v repu. Na konci je zpráva, kterou stačí vložit do Claude Code.

## 1. Co už je hotové a na co se nesahá

- Prezentace běží na https://svetlo-na-miru.vercel.app. Po každém pushi do `main` se sama sestaví a nahraje.
- Snímky 00–10 a záložní 90–93 staví Ondra (přes Claude), úvod Dan (`prezentace/ZADANI-ANIMACE.md`). **Ty máš finále posledního snímku (soubory `s10b-finale`) a čísla 08b, 94 a 95.** Cizí snímky a společné soubory (`css/00-tema.css`, `js/00-svetlo.js`, `js/00-data.js`, `spolecne/`, `build.py`) neměň. Když ve společném něco chybí, napiš Ondrovi.
- Pravidla pro každý snímek jsou v `prezentace/deck/ZADANI.md` a jsou závazná: světlo jako jazyk, nejvýš asi 35 slov na krok, všechno jde odehrát mezerníkem, myš je navíc, žádné rámečky.
- Data jsou hotová v `window.DATA` (`js/00-data.js`): `DATA.rok`, `DATA.nehody`, `DATA.kalendar`. Každá část má pole `popis`, které vysvětluje sloupce. Nic se nepočítá znovu a žádné číslo se nevymýšlí.

## 2. Čtyři úkoly

Pořadí podle důležitosti. **Začni finále (D).** Když nebude čas na víc, udělej jen to.

### D. „Světla města“ · finále posledního snímku · `s10b-finale` · udělej jako první

**Pointa:** poslední věta prezentace zní „Teď si to představte na 13 362 lampách.“ Po posledním stisku mezerníku se vrátí lampa z titulu a rozsvítí se naplno. V tu chvíli se má stát to, co ta věta slibuje: od jedné lampy se světlo rozběhne po celém městě, lampa za lampou, až svítí všech 13 362. A pak to běží dál samo, po celou dobu otázek poroty, klidně čtvrt hodiny.

**Obraz ve dvou částech:**
1. **Rozsvícení (asi 6 s):** za lampou a pod ní se ve tmě rozprostírá noční Olomouc viděná šikmo shora. Tvoří ji 13 362 bodů teplého světla rozmístěných podél skutečných ulic (síť je v `Svetlo.nactiMapu()`, pole `useky`; body rozmísti rovnoměrně podél ulic tak, aby jich bylo přesně 13 362). Rozsvěcují se ve vlně, která se šíří od fakulty (`MAPA.mista['Přírodovědecká fakulta UP']`) do celého města.
2. **Smyčka (běží pořád):** městem běží noc od 17:00 do 7:00, jedna noc asi za 70 vteřin, pak znovu. Každá ulice svítí podle svého rozpisu: hlavní ulice během večera tlumí na 75 a 50 %, každá jindy; vedlejší svítí pořád stejně. K ránu město pohasne se svítáním, za soumraku se vlnou znovu rozsvítí. Po hlavních ulicích občas projede pár světlometů, večer častěji, v noci skoro vůbec.

**Jak se počítá jas ulice:** auta za hodinu = `aut_den × MAPA.prubeh_dne[druh][h]` (druh 0 pro třídu 0–2, 1 pro třídu 3, 2 pro třídu 4 a víc), výkon lampy `Pravidla.rozpisProvoz(hod, pruhy)` (pruhy 0 ber jako 2). Popis dat je na začátku `data/mapa.js` v poli `popis`.

**Jak se to připojí (důležité):** nevzniká nový snímek a **soubory snímku 10 se nemění** (`slajdy/10-zaver.html`, `css/s10-zaver.css`, `js/s10-zaver.js`). Tvůj skript `js/s10b-finale.js` si sám vloží plátno do sekce `#s-zaver` jako první prvek uvnitř `.za-titul`, tedy za lampu a za text. Rozsvícení spusť ve chvíli, kdy sekce dostane třídu `naplno` (lampa došla na 100 %, asi 2,7 s po posledním mezerníku). Zastav se při události `odchod` a když krok není 1.

**Text:** žádný nový, kromě drobných hodin a jednoho řádku 20 px v rohu: „13 362 světel podél ulic Olomouce · polohy ilustrační“. Skutečné polohy lamp nemáme, proto „ilustrační“. Nápisy „Světlo na míru“, „Ptejte se.“ a adresa už na snímku jsou a musí zůstat čitelné: město pod nimi ztmav.

**Na co si dát pozor:**
- Je to pozadí k otázkám poroty. Musí být klidné: pomalý pohyb, žádné blikání, nic, co by odvádělo pozornost od řečníků.
- Výkon: nekresli 13 tisíc bodů šedesátkrát za vteřinu. Světla se mění pomalu, překresluj je do vlastní vrstvy nejvýš desetkrát za vteřinu; rychlé věci (auta) kresli zvlášť.
- Musí vydržet běžet čtvrt hodiny bez zpomalení a bez růstu paměti.
- Při `prefers-reduced-motion` ukaž klidný obraz rozsvíceného města bez pohybu.
- Ladění v adrese: `?finale=1` spustí rozsvícení hned, `?finale_t=3` zastaví rozsvícení ve třetí vteřině, `?finale_hodina=22.5` zastaví smyčku v danou hodinu.

**Kontrola:** `python3 prezentace/deck/build.py 10` (vezme i tvoje soubory `s10b-…`), pak otevřít `nahled-10.html#1.1`. Na Macu jde fotit ve skutečném čase: `node tools/prohlizec.mjs "file://$PWD/prezentace/deck/nahled-10.html#1.1" cekej:9000 foto:kontrola/finale.png`.


### A. „365 nocí na jedné ulici“ · `08b-rok` · HOTOVO, v hlavní části

**Pointa:** jedna ulice (17. listopadu u fakulty) za celý rok. Kolik světla ubere plán města podle hodin a kolik rozpis podle provozu. Ušetřená energie je tma, která na obrázku přibude.

**Obraz:** 365 nocí vedle sebe. Vodorovně dny od ledna do prosince, svisle čas od odpoledne (15:00) přes půlnoc do rána (9:00). Kde lampy svítí, je světlo; jeho jas je výkon lampy (100, 75, 50 %). Kde je den, je tma. Zimní noci jsou dlouhé, letní krátké, takže osvětlená plocha má tvar přesýpacích hodin naležato. Víkendy budou vidět jako jemné pruhy, protože o víkendu jezdí méně aut a tlumí se dřív.

**Kroky:**
- krok 0: plán města, kreslený studenou bílou (`--plan`). Nadpis „365 nocí na jedné ulici.“ a číslo „−24 %“ (energie proti svícení naplno).
- krok 1: tatáž plocha podle provozu, teplým světlem. Jasný pás se stáhne do časného večera, zbytek potemní. Číslo se změní na „−39 %“.
- myš: najetí na noc ukáže datum, kdy se rozsvítilo a zhaslo a kolik hodin svítila na 100, 75 a 50 %; kliknutí přepne plán a provoz.

**Data:** `DATA.rok` (`zap[i]`, `vyp[i]`, `typ[i]`, `trida`, `souhrn`) a `DATA.ulice.find(u => u.profil_id === 550)` (`aut_za_hodinu` pro pracovní den, `aut_za_hodinu_vikend` pro víkend a svátek, `pruhu`). Výkon lampy po hodinách dává `Pravidla.rozpisPlan(hod, pruhu, DATA.rok.trida)` a `Pravidla.rozpisProvoz(hod, pruhu, DATA.rok.trida)`. Součty, které ti musí vyjít: 4 164 hodin svícení ročně, plán −24,0 %, provoz −39,4 % (`DATA.rok.souhrn`).

**Zdroj na snímku:** „městský senzor 17. listopadu, podzim 2026 · Plán rozvoje VO Olomouc 2021 · východy a západy slunce pro Olomouc · vlastní výpočet“.

**Do poznámek řečníka:** rozpis podle provozu je to, co dovolí pravidlo normy; poslední slovo má projektant osvětlení. Platí jen, když město dovolí tlumit už od 19–20 h.

### B. „Kde se netlumí“ · `94-nehody` · záložní snímek na otázku o bezpečnosti

**Pointa:** bezpečnost má přednost. Na 37 křižovatkách se semafory jsme spočítali nehody na jedno auto. Kde je riziko nejvyšší, tam se netlumí.

**Obraz:** 37 křižovatek jako světla na jejich skutečných místech ve městě (`x`, `y` v metrech od Horního náměstí). Jas a velikost světla je počet nehod na milion aut. Pod tím může být slabě síť hlavních ulic (`Svetlo.nactiMapu()`, jen úseky s třídou 3 a víc).

**Kroky:**
- krok 0: všechny křižovatky svítí stejně. Nadpis „Bezpečnost má přednost.“
- krok 1: jas podle rizika. Číslo „0,37“ s popiskem „nehody na milion aut“ (průměr; rozsah 0 až 2,1).
- krok 2: nejrizikovější křižovatky (například horní pětina) zůstanou naplno, ostatní se ztlumí. „Tady se netlumí.“
- myš: najetí ukáže název křižovatky, počet nehod 2023–2025, počet aut ročně a riziko.

**Data:** `DATA.nehody` (`krizovatky[]`, `prumer_na_milion`, `rozsah`, `podle_hodiny[]`, `shoda_poradi_2026`).

**Co se smí říct:** 395 nehod za tři roky do 100 m od křižovatek (Policie ČR). Pořadí křižovatek drží i na letošních nehodách (korelace pořadí +0,38). V noci (0–5 h) je riziko na auto dvojnásobné proti ránu (0,52 proti 0,26). „Kde je riziko nejvyšší, tam netlumit“ je náš návrh; plán města sám říká, že v místech s častými nehodami se stmívání nedoporučuje.

**Zdroj na snímku:** „nehody Policie ČR 2023–2025 · detektory u semaforů, otevřená data města · vlastní výpočet“.

### C. „Kalendář“ · `95-kalendar` · záložní snímek

**Pointa:** kdy se provoz chová jinak než obvykle? Ve svátek a kolem prázdnin. Stačí kalendář a skoro polovina velkých chyb zmizí.

**Obraz:** 202 dní (květen až listopad) jako kalendář: sloupce týdny, řádky dny v týdnu. Každý den je světlo; čím víc hodin se ten den předpověď spletla, tím jasnější.

**Kroky:**
- krok 0: bez kalendáře. Svátky září (8. 5. se předpověď spletla v 91 % hodin). Nadpis „Kdy se den plete?“ a číslo „5,2 %“ s popiskem „hodin vedle“.
- krok 1: s kalendářem. Svátky pohasnou. Číslo „2,8 %“.
- myš: najetí ukáže datum, podíl hodin a co se ten den ve městě konalo (`akce`).

**Data:** `DATA.kalendar` (`dny[]` s `den`, `bez`, `s`, `svatek`, `prazdniny`, `akce`; `souhrn`).

**Zdroj na snímku:** „22 křižovatek se semafory, květen–listopad 2026 · vlastní výpočet“.

## 3. Soubory

| Snímek | Soubory |
|---|---|
| D | `css/s10b-finale.css`, `js/s10b-finale.js` (bez vlastního snímku, připojí se ke snímku 10) |
| A | `slajdy/08b-rok.html`, `css/s08b-rok.css`, `js/s08b-rok.js` |
| B | `slajdy/94-nehody.html`, `css/s94-nehody.css`, `js/s94-nehody.js` |
| C | `slajdy/95-kalendar.html`, `css/s95-kalendar.css`, `js/s95-kalendar.js` |

- Sekce A: `id="s-rok"`, `data-sal="50"`, `data-kroky="1"`. Sekce B a C mají navíc atribut `data-zaloha` a `data-sal="100"`.
- Náhled jednoho snímku: `python3 prezentace/deck/build.py 08b` vytvoří `nahled-08b.html`. Celou prezentaci sestaví `python3 prezentace/deck/build.py`.
- Vzor, jak se snímek píše: `slajdy/01-titul.html` s jeho `css` a `js`, a kterýkoli hotový snímek 02–10.

## 4. Jak pracovat s repem

1. `git pull`, pak vlastní větev: `git checkout -b honza`.
2. Commituj a pushuj **jen do větve `honza`** (`git push -u origin honza`). Do `main` nepushuj.
3. Až je snímek hotový a zkontrolovaný, napiš Ondrovi. Do `main` ho přidá on a za minutu je na webu.
4. Uzávěrka vzhledu je dnes ve 22:30. V neděli ráno už jen opravy.

Proč ne přímo do `main`: web běží na Ondrově účtu u Vercelu v bezplatném tarifu a ten nasadí jen commity od majitele účtu. Commit od kohokoli jiného v `main` nasazení zastaví.

## 5. Kontrola před odesláním

- [ ] Všechny kroky jdou proklikat mezerníkem tam i zpět.
- [ ] Funguje to po otevření souboru z disku a bez internetu.
- [ ] Součty u snímku A sedí na `DATA.rok.souhrn`.
- [ ] Finále (D) běží deset minut bez zpomalení a nápisy na snímku 10 zůstávají čitelné.
- [ ] Na snímku není víc než asi 35 slov a nic menšího než 24 px (kromě zdroje).
- [ ] Barvy jsou jen z `css/00-tema.css`: teplé světlo a studená bílá.
- [ ] Animace běží jen na aktivním snímku.
- [ ] Poznámky řečníka mají řádek `[sál] …` a zdroje.
- [ ] V konzoli prohlížeče není žádná chyba.

## 6. Zpráva pro Claude Code

```text
Stavím tři živé snímky do webové prezentace „Světlo na míru“ pro hackathon. Odevzdání je v neděli
ve 12:00, vzhled se uzavírá dnes ve 22:30.

Nejdřív si přečti:
- prezentace/ZADANI-HONZA.md (tohle zadání, je závazné)
- prezentace/deck/ZADANI.md (pravidla pro každý snímek, společné pomůcky, co se smí tvrdit)
- prezentace/KOSTRA.md (scénář celé prezentace)
- prezentace/deck/slajdy/01-titul.html, css/s01-titul.css, js/s01-titul.js (vzor snímku)
- prezentace/deck/js/00-svetlo.js a css/00-tema.css (pomůcky Pravidla a Svetlo, barvy)
- začátek prezentace/deck/js/00-data.js jen kvůli poli popis; soubor je na jednom řádku, nečti ho celý.
  Pole DATA.rok.popis, DATA.nehody.popis a DATA.kalendar.popis si vypiš přes node.

Úkol: nejdřív finále posledního snímku D (s10b-finale), potom snímky A (08b-rok), B (94-nehody)
a C (95-kalendar), všechno podle části 2 zadání. Po každém úkolu se zastav a nech mě ho schválit.
U finále si navíc přečti slajdy/10-zaver.html, css/s10-zaver.css a js/s10-zaver.js (jen číst, neměnit).

Postup u každého snímku:
1. Navrhni obraz a kroky podle zadání. Než začneš psát kód, řekni mi ve třech větách, jak to bude vypadat.
2. Napiš slajdy/…html, css/…css a js/…js. Kresli do plátna 1920 × 1080 pomocí Svetlo.* z js/00-svetlo.js.
3. Sestav náhled (python3 prezentace/deck/build.py 08b), vyfoť každý krok v prohlížeči bez okna
   (příkaz je v prezentace/deck/ZADANI.md, cestu k Chrome si najdi podle systému), na snímky se podívej
   a opravuj, dokud nejsou opravdu hezké a čitelné ze zadní řady. Aspoň dvě kola.
4. Projdi kontrolní seznam z části 5 zadání a u každého bodu napiš, jak jsi ho ověřil.

Pravidla:
- Sahej jen na soubory z části 3 zadání. Společné soubory a cizí snímky neměň.
- Čísla ber jen z window.DATA. U snímku A musí součty sedět na DATA.rok.souhrn.
- Pravidla stmívání nepočítej po svém, volej Pravidla.rozpisPlan a Pravidla.rozpisProvoz.
- Žádné knihovny z internetu, žádné fetch na místní soubory, žádné ES moduly.
- Pracuj a pushuj jen ve větvi honza. Do main nic neposílej, to udělá Ondra.
- Česky s diakritikou, i v komentářích.
```
