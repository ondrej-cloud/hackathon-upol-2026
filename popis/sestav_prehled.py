"""Sestaví přehled projektu pro tým: popis/prehled.html a z něj PDF (popis/Svetlo-na-miru-prehled-pro-tym.pdf).
Čísla o ulici 17. listopadu a rozpisy bere přímo z prezentace/deck/js/00-data.js, aby seděla s prezentací.

Použití: python3 popis/sestav_prehled.py
"""
import json, subprocess, sys
from pathlib import Path

R = Path(__file__).resolve().parent.parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
D = json.loads((R / "prezentace/deck/js/00-data.js").read_text(encoding="utf-8").split("window.DATA = ", 1)[1].rstrip().rstrip(";"))
u = next(x for x in D["ulice"] if x["profil_id"] == 550)
auta, plan, provoz = u["aut_za_hodinu"], u["vykon_plan"], u["vykon_podle_provozu"]
rok = D["rok"]["souhrn"]
cz = lambda v: f"{v:,.0f}".replace(",", " ")
sviti = lambda h: h >= 16 or h < 7                      # konec listopadu: lampy svítí zhruba 16:15–7:15

# ---------------------------------------------------------------- graf: auta po hodinách a dva rozpisy (poledne až poledne, noc uprostřed)
PORADI = list(range(12, 24)) + list(range(0, 12))
RAMPA = {100: "#7A3A08", 75: "#B8651A", 50: "#DE9A4A"}     # výkon lampy: víc výkonu = tmavší (ověřeno jako uspořádaná škála na světlém pozadí)
W, X0, SL = 700, 108, 24.2                                  # šířka, levý okraj grafu, šířka sloupce
def graf():
    H0, HV = 26, 150; mx = 1200; y = lambda q: H0 + HV - HV * q / mx
    s = [f'<svg viewBox="0 0 {W} 334" width="100%" role="img" aria-label="Auta po hodinách na 17. listopadu a výkon lamp podle plánu města a podle provozu">']
    for q in (0, 400, 800, 1200):
        s.append(f'<line x1="{X0}" x2="{X0 + 24 * SL}" y1="{y(q):.1f}" y2="{y(q):.1f}" stroke="#e1e0d9" stroke-width="1"/><text x="{X0 - 8}" y="{y(q) + 4:.1f}" text-anchor="end" class="osa">{cz(q)}</text>')
    s.append(f'<text x="{X0 - 8}" y="14" text-anchor="end" class="osa">aut za hodinu</text>')
    for i, h in enumerate(PORADI):
        x = X0 + i * SL + 1.5; v = y(auta[h])
        s.append(f'<path d="M{x:.1f} {y(0):.1f} V{v + 3:.1f} Q{x:.1f} {v:.1f} {x + 3:.1f} {v:.1f} H{x + SL - 6:.1f} Q{x + SL - 3:.1f} {v:.1f} {x + SL - 3:.1f} {v + 3:.1f} V{y(0):.1f} Z" fill="#8a8780"/>')
        if h % 3 == 0:
            s.append(f'<text x="{x + SL / 2 - 1.5:.1f}" y="{y(0) + 16:.1f}" text-anchor="middle" class="osa">{h}:00</text>')
    for h, dy in ((15, -8), (19, -8), (22, -8), (3, -8)):   # čtyři popsané hodnoty, ne každá
        i = PORADI.index(h); s.append(f'<text x="{X0 + i * SL + SL / 2:.1f}" y="{y(auta[h]) + dy:.1f}" text-anchor="middle" class="hodnota">{cz(auta[h])}</text>')
    def pruh(yy, hodnoty, nazev):
        s.append(f'<text x="{X0 - 8}" y="{yy + 17}" text-anchor="end" class="rada">{nazev}</text>')
        i = 0
        while i < 24:
            h = PORADI[i]; stav = hodnoty[h] if sviti(h) else 0; j = i
            while j < 24 and (hodnoty[PORADI[j]] if sviti(PORADI[j]) else 0) == stav:
                j += 1
            x, w = X0 + i * SL + 1, (j - i) * SL - 2
            if stav:
                s.append(f'<rect x="{x:.1f}" y="{yy}" width="{w:.1f}" height="26" rx="4" fill="{RAMPA[stav]}"/><text x="{x + w / 2:.1f}" y="{yy + 17}" text-anchor="middle" class="{"vbile" if stav > 50 else "vtmave"}">{str(stav) + (chr(160) + "%" if w > 44 else "")}</text>')
            else:
                s.append(f'<rect x="{x:.1f}" y="{yy}" width="{w:.1f}" height="26" rx="4" fill="none" stroke="#c9c7bf" stroke-width="1" stroke-dasharray="3 3"/><text x="{x + w / 2:.1f}" y="{yy + 17}" text-anchor="middle" class="osa">{"den, nesvítí" if w > 80 else ""}</text>')
            i = j
    pruh(214, plan, "plán města"); pruh(250, provoz, "podle provozu")
    a, b = X0 + PORADI.index(19) * SL, X0 + PORADI.index(22) * SL
    s.append(f'<path d="M{a:.1f} 286 v6 H{b:.1f} v-6" fill="none" stroke="#52514e" stroke-width="1.2"/><text x="{(a + b) / 2:.1f}" y="308" text-anchor="middle" class="pozn">tři hodiny, kdy plán svítí naplno a aut je už polovina</text>')
    s.append("</svg>")
    return "\n".join(s)

radky_hodin = "".join(
    f"<tr><td>{h}:00</td><td class='c'>{cz(auta[h])}</td><td>{p}</td><td class='c'>{plan[h]} %</td><td class='c'><b>{provoz[h]} %</b></td></tr>"
    for h, p in ((15, "špička dne (lampy nesvítí)"), (17, "večerní špička, vysoká intenzita"), (19, "polovina špičky, střední intenzita"), (20, "střední"), (22, "nízká"),
                 (0, "nízká"), (3, "nejméně za celý den"), (5, "nízká, začíná ráno"), (6, "střední")))

HTML = r"""<!doctype html><html lang="cs"><head><meta charset="utf-8"><title>Světlo na míru · přehled pro tým</title>
<style>
@page { size: A4; margin: 17mm 17mm 18mm; }
* { box-sizing: border-box; }
html { font: 10.4pt/1.5 -apple-system, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif; color: #1d1d1f; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; }
h1 { font-size: 30pt; line-height: 1.05; letter-spacing: -0.02em; margin: 0 0 4pt; }
.podtitul { font-size: 13pt; color: #52514e; margin: 0 0 14pt; }
h2 { font-size: 15.5pt; line-height: 1.2; letter-spacing: -0.01em; margin: 20pt 0 6pt; break-after: avoid; }
h2 span { color: #B8651A; margin-right: 6pt; }
h3 { font-size: 11pt; margin: 12pt 0 3pt; break-after: avoid; }
p { margin: 0 0 6pt; }
ul, ol { margin: 0 0 7pt; padding-left: 15pt; } li { margin: 0 0 2.5pt; }
table { width: 100%; border-collapse: collapse; margin: 5pt 0 9pt; font-size: 9.6pt; break-inside: avoid; }
th { text-align: left; font-weight: 600; color: #52514e; border-bottom: 1pt solid #1d1d1f; padding: 3pt 6pt 3pt 0; vertical-align: bottom; }
td { border-bottom: 0.5pt solid #d9d8d2; padding: 3.5pt 6pt 3.5pt 0; vertical-align: top; }
td.c, th.c { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.shrnuti { border-top: 2pt solid #B8651A; border-bottom: 0.5pt solid #d9d8d2; padding: 8pt 0 4pt; margin: 0 0 6pt; }
.shrnuti li { margin-bottom: 4pt; }
.pozor { border-left: 2.5pt solid #B8651A; padding: 1pt 0 1pt 10pt; margin: 7pt 0 9pt; }
.pozor b:first-child { color: #7A3A08; }
.male { font-size: 8.8pt; color: #52514e; }
.dve { display: grid; grid-template-columns: 1fr 1fr; gap: 0 18pt; }
.cisla { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8pt 12pt; margin: 8pt 0 10pt; break-inside: avoid; }
.cisla div { border-top: 1pt solid #1d1d1f; padding-top: 4pt; }
.cisla b { display: block; white-space: nowrap; font-size: 14.5pt; line-height: 1.1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.cisla span { font-size: 8.6pt; color: #52514e; line-height: 1.3; display: block; margin-top: 2pt; }
figure { margin: 8pt 0 10pt; break-inside: avoid; } figcaption { font-size: 8.8pt; color: #52514e; margin-top: 3pt; }
svg text { font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; }
.osa { font-size: 11.5px; fill: #6f6d68; } .hodnota { font-size: 12.5px; font-weight: 600; fill: #1d1d1f; } .rada { font-size: 12.5px; font-weight: 600; fill: #1d1d1f; }
.vbile { font-size: 12px; font-weight: 600; fill: #ffffff; } .vtmave { font-size: 12px; font-weight: 600; fill: #1d1d1f; } .pozn { font-size: 12px; fill: #52514e; }
.legenda { font-size: 8.8pt; color: #52514e; display: flex; gap: 12pt; align-items: center; margin-top: 2pt; }
.legenda i { display: inline-block; width: 11pt; height: 8pt; border-radius: 2pt; margin-right: 4pt; vertical-align: -1pt; }
.nova { break-before: page; }
.qa dt { font-weight: 600; margin-top: 6pt; break-after: avoid; } .qa dd { margin: 1pt 0 0; }
</style></head><body>

<h1>Světlo na míru</h1>
<p class="podtitul">Přehled pro tým: co řešíme, jak to funguje a všechna čísla, která je potřeba znát. Stav 21. 11. 2026 večer.</p>

<ul class="shrnuti">
<li><b>Co děláme:</b> Olomouc kupuje lampy, které umí tlumit. Dnes se tlumí podle hodin. My z městských senzorů dopravy spočítáme pro každou ulici, kdy smí světlo ubrat. Kde senzor není, provoz odhadne model.</li>
<li><b>Co vychází:</b> na rušné ulici klesne provoz na polovinu už v 19:00, plán města ale tlumí až ve 22:00. Rozpis podle provozu ušetří na takové ulici 39 % energie na svícení, pevný rozpis 24 %.</li>
<li><b>Kolik to ušetří:</b> v prezentaci říkáme 2,5 mil. Kč ročně (ověřeno konzultací na hackathonu). Náš vlastní opatrný výpočet po výměně za LED dává 0,3–0,6 mil. Kč navíc proti pevnému rozpisu. Kapitola 10 vysvětluje obě čísla.</li>
</ul>

<div class="cisla">
<div><b>374,6 mil. Kč</b><span>modernizace osvětlení 2022–2031, bez DPH</span></div>
<div><b>2016</b><span>z toho roku zná plán města provoz</span></div>
<div><b>19:00 a 22:00</b><span>kdy jde tlumit podle provozu a kdy tlumí plán</span></div>
<div><b>39 % a 24 %</b><span>úspora energie na rušné ulici: podle provozu a podle plánu</span></div>
</div>

<h2><span>1</span>Co řešíme</h2>
<table>
<tr><th>Veřejné osvětlení v Olomouci</th><th class="c">Hodnota</th><th>Zdroj</th></tr>
<tr><td>Svítidel</td><td class="c">13 362</td><td rowspan="6">Plán rozvoje veřejného osvětlení města Olomouce, 11/2021</td></tr>
<tr><td>Rozvaděčů (z nich se zapínají a řídí celé ulice)</td><td class="c">247</td></tr>
<tr><td>Rozvaděčů s regulací v roce 2021 (z toho 29 řízených z dispečinku)</td><td class="c">43</td></tr>
<tr><td>Hodin svícení ročně</td><td class="c">4 166</td></tr>
<tr><td>Spotřeba ročně (podle faktur, průměr 2018–2020)</td><td class="c">7,7 GWh</td></tr>
<tr><td>Elektřina ročně (2018–2020)</td><td class="c">16,4 mil. Kč</td></tr>
<tr><td>Modernizace 2022–2031 (asi 5 600 světelných míst, příkon ze 783 na 295 kW)</td><td class="c">374,6 mil. Kč</td><td>tamtéž, tab. 65</td></tr>
</table>
<h3>Jak se tlumí dnes</h3>
<p>Plán zařadí ulici podle intenzity dopravy ve špičce a přidělí jí pevný rozpis podle hodin:</p>
<table>
<tr><th>Intenzita ve špičce</th><th>Rozpis</th><th>Průběh noci</th></tr>
<tr><td>vysoká</td><td>Regulace 1</td><td>100 % do 22:00 · 75 % do půlnoci · 50 % do 4:00 · 75 % do 5:00 · pak 100 %</td></tr>
<tr><td>střední</td><td>Regulace 2</td><td>100 % do 23:00 · 75 % do 5:00 · pak 100 %</td></tr>
<tr><td>nízká</td><td>žádná</td><td>netlumí se</td></tr>
</table>
<p>Intenzitu plán bere ze sčítání ŘSD z roku 2016: 40 úseků na silnicích I. až III. třídy, u každého jen špičková hodina.</p>
<h3>Co je na tom slabé</h3>
<ul>
<li><b>Hodiny nevědí, kolik aut jede.</b> Ve 22:00 se ztlumí všechny ulice v kategorii najednou, ať je na nich plno, nebo prázdno.</li>
<li><b>Podklad je deset let starý</b> a pokrývá jen hlavní tahy. Hodinový průběh nezná vůbec.</li>
<li><b>Nezná výjimky:</b> svátek, prázdniny, večer zápasu.</li>
</ul>
<p>Tehdy lepší data nebyla. Dnes má město senzory, které počítají auta každých 15 minut. To je celý náš argument: doplňujeme plán o data, která v roce 2021 neexistovala.</p>

<h2><span>2</span>Naše řešení ve třech krocích</h2>
<ol>
<li><b>Senzory měří.</b> Městské senzory ve vozovce počítají auta na 89 místech každých 15 minut. Detektory u semaforů přidávají 37 křižovatek.</li>
<li><b>Model dopočítá zbytek.</b> Lampy stojí ve všech ulicích, senzory jen v některých. Pro ulice bez měření odhadne provoz model.</li>
<li><b>Každá ulice dostane vlastní rozpis.</b> Tabulka o 24 hodnotách: na kolik procent má lampa svítit v každou hodinu. Zvlášť pro pracovní den a víkend, plus výjimky pro svátky a akce.</li>
</ol>
<p>Rozpis se nahraje do lampy předem. Lampa nikdy nereaguje na jednotlivé auto, není to čidlo pohybu.</p>

<h2><span>3</span>Jak z počtu aut vznikne rozpis</h2>
<p>Držíme se pravidla, které používá i plán města (norma ČSN CEN/TR 13201-1):</p>
<ol>
<li>Spočítá se, jak je ulice vytížená: auta za hodinu děleno kapacitou ulice. Kapacitu bereme 900 aut za hodinu na jeden pruh, nejméně dva pruhy.</li>
<li>Nad 45 % kapacity je intenzita vysoká, mezi 15 a 45 % střední, pod 15 % nízká.</li>
<li>Třídu ulice určí špičková hodina. Podle ní je osvětlení navržené, to je 100 %.</li>
<li>Když provoz během noci klesne o stupeň, smí světlo o stupeň dolů: 100 → 75 → 50 %. Počítáme s rezervou 20 %.</li>
<li>Ulice, která má i ve špičce nízkou intenzitu, se podle provozu netlumí. To je většina vedlejších ulic; tam se svítí hlavně kvůli chodcům.</li>
</ol>
<p><b>Co je z normy a co je naše:</b> z evropského návodu CEN/TR 13201-1 (tabulka pro výběr třídy osvětlení) jsou hranice 45 a 15 % kapacity pro dvoupruhové silnice, posuzování podle špičkové hodiny a to, že každý stupeň intenzity znamená jednu třídu osvětlení. Z plánu města jsou úrovně 100, 75 a 50 % a pravidlo „vysoká o dvě třídy, střední o jednu, nízká vůbec“. Naše jsou tři věci: kapacita 900 aut na pruh, rezerva 20 % a to, že pravidlo počítáme pro každou hodinu ze změřeného provozu.</p>
<h3>Příklad: 17. listopadu u fakulty</h3>
<p>Městský senzor (profil 550, roh 17. listopadu a U Reálky, 260 m od auly) naměří v typický pracovní den {AUT_DEN} aut. Ulice má dva pruhy, takže hranice jsou 810 a 270 aut za hodinu.</p>
<figure>{GRAF}
<div class="legenda"><span>výkon lampy:</span><span><i style="background:#7A3A08"></i>100 %</span><span><i style="background:#B8651A"></i>75 %</span><span><i style="background:#DE9A4A"></i>50 %</span></div>
<figcaption>Typický pracovní den (pondělí až čtvrtek, podzim 2026), obě směry dohromady. Konec listopadu: lampy svítí zhruba od 16:15 do 7:15.</figcaption></figure>
<table>
<tr><th>Hodina</th><th class="c">Aut za hodinu</th><th>Intenzita</th><th class="c">Plán města</th><th class="c">Podle provozu</th></tr>
{RADKY_HODIN}
</table>
<p><b>Výsledek:</b> podle provozu jde světlo na 75 % od 19:00 a na 50 % od 22:00 do 5:00, naplno až od 7:00. Plán města tlumí na 75 % ve 22:00, na 50 % od půlnoci do 4:00 a naplno svítí od 5:00.</p>
<p><b>Za celý rok</b> ({HODIN} hodin svícení, se započtením víkendů a svátků): plán města ubere {PLAN_PCT} % energie proti svícení naplno, rozpis podle provozu {PROVOZ_PCT} %.</p>
<div class="pozor"><b>Největší nejistota: kapacita ulice.</b> Hodnota 900 aut na pruh je náš předpoklad. Plán města bere kapacitu z jiné normy a tu nemáme (je v příloze č. 2). Z jeho tabulky se dá odhadnout, že počítá s vyšší kapacitou. Přepočítali jsme proto 17. listopadu i s ní. Čísla se změní, pointa ne: rozpis podle provozu ušetří vždy výrazně víc a první krok dolů přijde kolem 19–20 h místo 22–23 h.
<table>
<tr><th>Varianta</th><th class="c">Plán města</th><th class="c">Podle provozu</th></tr>
<tr><td>naše (kapacita 1 800 aut/h pro dva pruhy)</td><td class="c">−24,0 %</td><td class="c">−39,4 %</td></tr>
<tr><td>kapacita 3 000, ulice vychází jako „střední“</td><td class="c">−13,0 %</td><td class="c">−20,8 %</td></tr>
<tr><td>kapacita 3 000, ulice zařazená jako „vysoká“ (tak ji vede plán)</td><td class="c">−24,0 %</td><td class="c">−45,8 %</td></tr>
</table>
Norma má navíc pro vícepruhové silnice jiné hranice (65 a 35 %), to zatím nerozlišujeme. Konečné slovo má vždy projektant osvětlení: o třídě osvětlení rozhodují i chodci, okolí a nehodovost.</div>

<h2><span>4</span>Odkud víme, kolik aut kde jede</h2>
<table>
<tr><th>Zdroj</th><th>Co dává</th><th>Kolik</th><th>Jak často</th></tr>
<tr><td><b>Senzory města</b> (povinná data soutěže)</td><td>počet aut, 4 délkové a 4 rychlostní třídy, každý směr zvlášť</td><td>167 senzorů na 89 místech</td><td>každých 15 minut</td></tr>
<tr><td><b>Detektory u semaforů</b> (otevřená data města)</td><td>počet aut v každém pruhu křižovatky</td><td>37 křižovatek</td><td>každých 10 minut, od dubna 2026</td></tr>
<tr><td><b>Sčítání ŘSD 2025</b></td><td>všechna vozidla za 24 hodin na hlavní síti</td><td>73 úseků v Olomouci</td><td>jednou za pět let</td></tr>
<tr><td><b>Model</b></td><td>odhad pro ulice, kde není nic z toho</td><td>zbytek z 5 477 úseků sítě</td><td>přepočet kdykoli</td></tr>
</table>
<p><b>Jednou větou:</b> sčítání říká kolik, senzory říkají kdy, model dopočítá ulice, kde není ani jedno.</p>
<ul>
<li>Ze senzorů měří 22 míst dlouho (od let 2023–2025). 67 míst je nových od 22. října 2026 a ještě nejsou zkalibrovaná, přesnost mají kolem 80 %. Proto u nich počítáme přesnost zvlášť.</li>
<li>Senzory sedí na sčítání ŘSD: na stejných úsecích ukazují mediánem 1,10× víc. To odpovídá, protože senzory dávají pracovní den a sčítání roční průměr včetně víkendů.</li>
<li>V mapě města má přednost měření: senzor na téže ulici, pak sčítání ŘSD, a teprve potom model. Jen na modelu stojí hlavně vedlejší ulice (227 km z 253 km), ze sběrných 38 km a z hlavních 26 km.</li>
</ul>

<h2><span>5</span>Jak funguje model</h2>
<table>
<tr><th>Úloha</th><th>Jak se řeší</th></tr>
<tr><td>Ulice se senzorem, předpověď na další dny</td><td>„Typický den“: stejná hodina a stejný den v týdnu z posledních čtyř týdnů. Svátek se počítá jako neděle. K tomu naučená oprava podle kalendáře.</td></tr>
<tr><td>Ulice bez senzoru, počet aut za den</td><td>Průměr pěti modelů strojového učení (dvě regrese, náhodný les, extra trees, gradient boosting) z asi 50 vstupů.</td></tr>
<tr><td>Ulice bez senzoru, po hodinách</td><td>Denní odhad rozložený podle typického průběhu dne na podobných ulicích. Průběh dne je všude skoro stejný.</td></tr>
</table>
<p><b>Vstupy pro ulici bez senzoru:</b> role ulice v síti (třída, pruhy, kolik nejkratších cest přes ni vede), simulace cest po městě (od domů k práci, obchodům a parkovištím, dojížďka z okolí podle dat operátora), okolí (kolik lidí tam bydlí a je přes den, obchody, parkoviště, linky MHD) a odhad modelu naučeného v jiných městech (14 českých, Toronto, 9 britských).</p>
<p><b>Proč ne neuronová síť:</b> máme kolem 120 změřených míst. Na tak malých datech by se přeučila; jednodušší modely jsou tu přesnější a dají se vysvětlit.</p>
<p><b>Jak jsme to zkoušeli:</b> každé změřené místo model odhadl, aniž by ho viděl, a aniž by viděl cokoli do 300 metrů od něj. Postup jsme určili předem a podle výsledků neladili.</p>

<h2><span>6</span>Jak je to přesné</h2>
<p>Čísla jsou typická chyba (medián): u poloviny míst je chyba menší, u poloviny větší.</p>
<table>
<tr><th>Kde</th><th class="c">Se senzorem, den</th><th class="c">Se senzorem, hodina</th><th class="c">Bez senzoru</th></tr>
<tr><td>Hlavní silnice a silnice II. a III. třídy</td><td class="c">3 %</td><td class="c">5–7 %</td><td class="c"><b>16 %</b> (proti ŘSD 29 %)</td></tr>
<tr><td>Křižovatky se semafory</td><td class="c">3 %</td><td class="c">5 %</td><td class="c">25 %</td></tr>
<tr><td>Sběrné ulice</td><td class="c">5 %</td><td class="c">9 %</td><td class="c">34 %</td></tr>
<tr><td>Vedlejší (místní) ulice</td><td class="c">6 %</td><td class="c">14 %</td><td class="c"><b>38 %</b> (se všemi senzory 49 %)</td></tr>
</table>
<ul>
<li><b>Se senzorem</b> je provoz velmi pravidelný. Stačí čtyři dny měření a ulice je známá na měsíce dopředu.</li>
<li><b>Hlavní silnice bez senzoru: 16 % nebo 29 %?</b> Obojí je pravda. 16 % vyšlo v testu na 22 místech se senzorem, kde je poblíž na stejném tahu jiný senzor. 29 % vyšlo proti nezávislému sčítání ŘSD 2025 na 40 úsecích, kde senzor poblíž není. Říkáme obě čísla.</li>
<li><b>Vedlejší ulice bez senzoru: 38 %, nebo 49 %?</b> 38 % vyšlo na 37 ulicích, kde senzory měří oba směry. Osm nových míst má jen jeden senzor a nejspíš měří jen jeden směr; s nimi je to 49 %. Na původních 20 ulicích ze včerejška vycházelo kolem 30 %. Ať je to kterékoli z těch čísel, přesné číslo tady model nedá a říkáme to. Nevadí to tolik, protože se tam podle aut stejně netlumí. Stačí vědět, jestli má ulice pod, nebo nad 3 000 aut denně, a to model trefí u 74 z 84 ulic.</li>
<li><b>Na ulicích, které model nikdy neviděl</b> (56 nových senzorů), měl včerejší model chybu 41 %. To je nejpoctivější zkouška, jakou máme.</li>
<li><b>Jinde to lépe nejde:</b> v Torontu, kde jsou změřené tisíce ulic, vychází na malých ulicích 45 %.</li>
</ul>

<h2><span>7</span>Špičky a výkyvy</h2>
<p>Rozpis z typického dne platí většinu roku. Výjimky řeší tři vrstvy.</p>
<h3>Vrstva 1: kalendář</h3>
<p>Na 22 křižovatkách se „typický den“ splete o víc než čtvrtinu v 5,2 % hodin. Odkud ty chyby jsou:</p>
<table>
<tr><th>Příčina</th><th class="c">Podíl velkých chyb</th><th>Příčina</th><th class="c">Podíl velkých chyb</th></tr>
<tr><td>svátky</td><td class="c">41 %</td><td>porucha detektoru</td><td class="c">6 %</td></tr>
<tr><td>první týdny prázdnin a září</td><td class="c">17 %</td><td>akce (zápasy, výstavy)</td><td class="c">1 %</td></tr>
<tr><td>prodloužené víkendy</td><td class="c">12 %</td><td>déšť</td><td class="c">0 %</td></tr>
<tr><td>uzavírky</td><td class="c">7 %</td><td>nevysvětleno</td><td class="c">16 %</td></tr>
</table>
<p>Stačí pravidlo „svátek je neděle“ a naučený kalendář a velkých chyb je skoro o polovinu míň (z 5,2 na 2,8 % hodin). Kalendář je známý rok dopředu, takže se dá nahrát do lampy předem.</p>
<h3>Vrstva 2: akce</h3>
<p>Na hlavních křižovatkách nejsou zápasy skoro vidět (+3 až +6 %). Přímo u stadionu ano. Senzor „U Letadla“ měří vjezd na parkoviště 330 m od zimního i Androva stadionu:</p>
<table>
<tr><th>Večer hokeje (začátek 18:00)</th><th class="c">15:00</th><th class="c">16:00</th><th class="c">17:00</th><th class="c">18:00</th><th class="c">19:00</th><th class="c">20:00</th><th class="c">21:00</th></tr>
<tr><td>vjezd, den zápasu (aut za hodinu)</td><td class="c">34</td><td class="c">54</td><td class="c"><b>113</b></td><td class="c">42</td><td class="c">26</td><td class="c">14</td><td class="c">13</td></tr>
<tr><td>vjezd, běžný den</td><td class="c">30</td><td class="c">32</td><td class="c">22</td><td class="c">35</td><td class="c">36</td><td class="c">10</td><td class="c">12</td></tr>
<tr><td>výjezd, den zápasu</td><td class="c">30</td><td class="c">41</td><td class="c">46</td><td class="c">43</td><td class="c">46</td><td class="c"><b>127</b></td><td class="c">40</td></tr>
<tr><td>výjezd, běžný den</td><td class="c">38</td><td class="c">36</td><td class="c">26</td><td class="c">30</td><td class="c">50</td><td class="c">28</td><td class="c">38</td></tr>
</table>
<ul>
<li>Hodinu před hokejem vjede 5× víc aut, dvě hodiny po začátku vyjede 4,6× víc. U fotbalu podobně. Změřeno na 16 zápasech.</li>
<li><b>Naše pravidlo:</b> večer zápasu se v okolí stadionu netlumí, dokud lidé neodjedou. Rozpis zápasů je veřejný týdny dopředu, takže i tohle jde nahrát předem.</li>
<li>S kalendářem zápasů klesne chyba ve špičce u stadionu ze 75 % na 25 %.</li>
<li>Pozor na formulaci: 5× je změřeno na vjezdu parkoviště. Že se má netlumit na okolních ulicích, je náš návrh, ne měření.</li>
</ul>
<h3>Vrstva 3: průběžná oprava ze senzorů</h3>
<p>Když je provoz jiný než obvykle a žádný kalendář to neví (nehoda, objížďka, sníh), senzory to ukážou do čtvrt hodiny. Rozpis se pak pro další hodinu posune. Na datech z křižovatek to snížilo typickou chybu ze 4,8 na 3,4 % a velkých chyb ubylo z 2,5 na 1,0 % hodin. Tahle vrstva funguje jen tam, kde jde lampy řídit na dálku (další kapitola).</p>

<h2><span>8</span>Jak by to běželo naživo</h2>
<table>
<tr><th>Stupeň řízení</th><th>Co je potřeba</th><th>Co umí</th><th>Jak rychle reaguje</th></tr>
<tr><td><b>1. Rozpis v lampě</b></td><td>nic navíc; každá nová lampa má programovatelný zdroj</td><td>typický den, víkend, svátky a akce známé předem</td><td>nereaguje, přehraje se při dalším nahrání (například jednou za měsíc)</td></tr>
<tr><td><b>2. Rozvaděč z dispečinku</b></td><td>řídicí rozvaděč (150–200 tis. Kč); v roce 2021 jich bylo 29</td><td>změní celou ulici najednou</td><td>hned, na povel</td></tr>
<tr><td><b>3. Lampa na dálku</b></td><td>komunikační modul do lampy (2–4 tis. Kč)</td><td>každá lampa zvlášť, průběžná oprava ze senzorů</td><td>do hodiny</td></tr>
</table>
<ul>
<li><b>Základ je stupeň 1.</b> Provoz je tak pravidelný, že rozpis jde nahrát předem. Proto říkáme „bez nového železa“.</li>
<li><b>Co je u nás opravdu v reálném čase:</b> data ze senzorů (každých 15 minut; v prezentaci ukazujeme živé číslo ze senzoru na 17. listopadu) a průběžná oprava rozpisu, kde je stupeň 2 nebo 3.</li>
<li><b>Co neříkat:</b> „lampy řízené v reálném čase“ nebo „chytré lampy v celém městě“. Nové lampy jsou na dálkové řízení připravené, ale kolik jich modul opravdu má, nevíme.</li>
</ul>

<h2><span>9</span>Čím jsme lepší než dosavadní řešení</h2>
<table>
<tr><th></th><th>Plán města z roku 2021</th><th>Světlo na míru</th></tr>
<tr><td><b>Podklad o provozu</b></td><td>sčítání 2016, 40 úseků, jen špičková hodina</td><td>senzory 2026 na 89 místech a 37 křižovatek, každých 15 minut, celých 24 hodin; sčítání 2025; model pro zbytek</td></tr>
<tr><td><b>Rozpis</b></td><td>dva pevné rozpisy pro celé kategorie ulic</td><td>vlastní rozpis pro každou ulici, zvlášť pracovní den a víkend</td></tr>
<tr><td><b>Kdy se tlumí</b></td><td>od 22:00 nebo 23:00, naplno od 5:00</td><td>podle provozu, na rušné ulici od 19–20 h, naplno až od 6–7 h</td></tr>
<tr><td><b>Svátky, prázdniny, zápasy</b></td><td>nezná</td><td>kalendář, rozpis akcí, průběžná oprava</td></tr>
<tr><td><b>Úspora energie na rušné ulici</b></td><td>24 %</td><td>38–42 %</td></tr>
<tr><td><b>Aktualizace</b></td><td>s novým plánem jednou za roky</td><td>přepočet kdykoli, senzory měří pořád</td></tr>
<tr><td><b>Nové železo</b></td><td colspan="2">žádné; rozpis se nahraje do lamp, které město kupuje tak jako tak</td></tr>
</table>
<h3>A proti ostatním</h3>
<ul>
<li><b>Dopravní model města</b> (verze 2025, dělají ho firmy na zakázku): dává denní počty na hlavní síti a výhled do roku 2030. Hodiny, noc a dnešek neřeší. Jsme jeho doplněk, ne náhrada. Na stejných úsecích se se senzory shoduje na 8–10 %.</li>
<li><b>Mapy.cz, Google, Waze:</b> měří rychlost (jestli se někde stojí), ne počet aut. Prázdná i plná ulice jsou zelené, dokud se jede.</li>
<li><b>Čidla pohybu na lampách:</b> existují, ale znamenají nové zařízení na každé lampě. My pracujeme s tím, co město už má.</li>
</ul>

<h2><span>10</span>Kolik to ušetří</h2>
<table>
<tr><th>Ulice podle provozu ve špičce</th><th class="c">Pevný rozpis z plánu</th><th class="c">Podle provozu</th><th class="c">Tlumit lze od</th></tr>
<tr><td>vysoká intenzita</td><td class="c">24 % energie</td><td class="c">38–42 %</td><td class="c">19:00</td></tr>
<tr><td>střední intenzita</td><td class="c">13 %</td><td class="c">21 %</td><td class="c">20:00</td></tr>
<tr><td>nízká intenzita (vedlejší ulice)</td><td class="c">0 %</td><td class="c">0 %</td><td class="c">netlumí se</td></tr>
</table>
<table>
<tr><th>Přepočet na město po výměně za LED (2,9 Kč/kWh)</th><th class="c">Pevný rozpis</th><th class="c">Podle provozu</th><th class="c">Přínos dat</th></tr>
<tr><td>modernizovaná část (295 kW)</td><td class="c">0,45–0,64 mil. Kč</td><td class="c">0,75–1,06 mil. Kč</td><td class="c"><b>0,3–0,4 mil. Kč ročně</b></td></tr>
<tr><td>celé město na LED (626 kW)</td><td class="c">0,6–0,9 mil. Kč</td><td class="c">1,0–1,5 mil. Kč</td><td class="c"><b>0,4–0,6 mil. Kč ročně</b></td></tr>
</table>
<ul>
<li><b>Proč tak málo:</b> miliony ušetří samotná výměna za LED (příkon klesne o 62 %, to je kolem 6 mil. Kč ročně). Tu ale město dělá samo. Z toho, co zbude, se dá stmíváním ubrat už jen část.</li>
<li><b>Platí jen</b>, když město dovolí tlumit už od 19–20 h. Při tlumení až od 21–22 h zbude z přínosu asi 0,1 mil. Kč.</li>
<li><b>Číslo do prezentace: 2,5 mil. Kč ročně.</b> Ověřili jste ho 21. 11. konzultací na hackathonu. Doplňte si, s kým přesně a co se do něj počítá (celková úspora ze stmívání, nebo jen navíc proti dnešnímu rozpisu; dnešní soustava, nebo po výměně za LED).</li>
<li><b>Proč se liší od tabulky výše:</b> náš výpočet bere spotřebu až po výměně za LED a počítá jen přínos navíc proti pevnému rozpisu. S dnešní spotřebou (7,7 GWh) a celkovou úsporou ze stmívání vychází i nám 2,7–3,9 mil. Kč. Na dotaz říct obě čísla a z čeho jsou.</li>
</ul>

<h2><span>11</span>Co je hotové a co je návrh</h2>
<div class="dve">
<div><h3>Hotové a ověřené</h3><ul>
<li>stažená a vyčištěná data: senzory, semafory, sčítání ŘSD, nehody, mapa</li>
<li>model provozu a jeho test na místech, která neviděl</li>
<li>rozpis pro 80 ulic se senzorem a odhad provozu pro 5 477 úseků sítě</li>
<li>výpočet úspory včetně opravy na stav po výměně za LED</li>
<li>test kalendáře, akcí a průběžné opravy na datech</li>
<li>živé číslo ze senzoru na webu prezentace</li>
</ul></div>
<div><h3>Návrh, který jsme v praxi nezkoušeli</h3><ul>
<li>nahrání rozpisu do lamp (k řídicímu systému města přístup nemáme)</li>
<li>pravidlo „večer zápasu se u stadionu netlumí“</li>
<li>průběžná oprava po hodině (ověřeno na datech z křižovatek, ne na lampách)</li>
<li>hranice intenzity závisí na kapacitě ulice, kterou neznáme přesně</li>
<li>jak se dnes doopravdy tlumí, víme jen z plánu z roku 2021</li>
</ul></div>
</div>
<h3>Na co se ještě zeptat města (Tomáš Burian)</h3>
<ol>
<li>Podle čeho se dnes nastavuje stmívání? Pořád podle rozpisů z plánu a sčítání z roku 2016?</li>
<li>Použilo by město podklad z letošních hodinových dat?</li>
<li>Kolik rozvaděčů dnes umí tlumit a kolik lamp má komunikační modul?</li>
<li>Dostaneme přílohu č. 2 plánu (třídy osvětlení a intenzity po ulicích)?</li>
</ol>

<h2><span>12</span>Otázky poroty a krátké odpovědi</h2>
<dl class="qa">
<dt>Je to bezpečné?</dt><dd>Netlumíme pod úroveň, kterou norma pro daný provoz dovoluje. V místech s častými nehodami se netlumí vůbec; na 37 křižovatkách máme spočítané nehody na jedno auto, takže umíme říct kde. Přechody mají vlastní přisvětlení.</dd>
<dt>A chodci?</dt><dd>Na vedlejších ulicích se svítí hlavně kvůli nim a tam se podle aut netlumí. Tlumení se týká hlavních a sběrných ulic.</dd>
<dt>Proč model, když máte senzory?</dt><dd>Senzory jsou na 89 místech, lampy ve všech ulicích. Síť má 5 477 úseků.</dd>
<dt>Jak přesný je model?</dt><dd>Kde je senzor, 3–6 % na den dopředu. Na hlavních silnicích bez senzoru 16 %, proti nezávislému sčítání 29 %. Na vedlejších ulicích 38 % (se všemi senzory 49 %), tam to nejde a tam se podle aut netlumí.</dd>
<dt>Co když senzor vypadne nebo měří špatně?</dt><dd>Rozpis je nahraný předem z typického dne, výpadek jednoho senzoru nic nezmění. Nové senzory nejsou zkalibrované, proto je kontrolujeme proti sčítání ŘSD.</dd>
<dt>Je to v reálném čase?</dt><dd>Data ano, každých 15 minut. Lampy podle toho, co umí: základ je rozpis nahraný předem, na dálku řízené lampy se dají opravit do hodiny.</dd>
<dt>Město už dopravní model má.</dt><dd>Ano, dává denní počty a výhled do roku 2030. My přidáváme hodiny, noc a každodenní data ze senzorů. Jsme doplněk.</dd>
<dt>Kolik to ušetří?</dt><dd>Odhadem 2,5 mil. Kč ročně na elektřině (ověřeno konzultací). Na rušné ulici 39 % energie místo 24 %. Náš opatrný výpočet po výměně za LED: 0,3–0,6 mil. Kč navíc proti pevnému rozpisu.</dd>
<dt>Kolik to stojí?</dt><dd>Data město už sbírá a lampy kupuje. Zbývá výpočet a nahrání rozpisu. Cenu provozu jsme neodhadovali.</dd>
<dt>Proč 900 aut na pruh?</dt><dd>Je to náš předpoklad. Přepočítali jsme to i s vyšší kapacitou; čísla se změní, pořadí ne (kapitola 3).</dd>
<dt>Jak jste použili AI?</dt><dd>Model provozu je pět modelů strojového učení, které jsme natrénovali a ověřili, žádný chatbot. Kód a analýzy psal AI asistent Claude podle našeho zadání. Směr, rozhodnutí a prezentace jsou naše.</dd>
</dl>

<h2><span>13</span>Co neříkat</h2>
<table>
<tr><th>Neříkat</th><th>Říkat</th></tr>
<tr><td>„Rozpis je stejný pro všechny ulice.“</td><td>„Plán tlumí podle hodin, má dva rozpisy podle kategorie ulice.“</td></tr>
<tr><td>„Zhasneme.“</td><td>„Ztlumíme, a jen kam až norma dovolí.“</td></tr>
<tr><td>„Vylepšíme váš plán.“</td><td>„Doplníme plán o data, která v roce 2021 nebyla.“</td></tr>
<tr><td>„Přesný AI model.“</td><td>„Ověřený model, u kterého víme, kde funguje a kde ne.“</td></tr>
<tr><td>„První model provozu v Olomouci“, „živá mapa dopravy“.</td><td>„Kolik aut jezdí v každé ulici po hodinách, i tam, kde senzor není.“</td></tr>
<tr><td>„Ušetříme desítky milionů.“</td><td>„Odhadem 2,5 milionu korun ročně.“</td></tr>
<tr><td>„Senzor je sto metrů odsud.“</td><td>„Čtvrt kilometru odsud“ (je to 260 m).</td></tr>
</table>

<h2><span>14</span>Tahák: čísla na jednom místě</h2>
<div class="dve">
<table>
<tr><th>Ulice u fakulty (17. listopadu)</th><th class="c"></th></tr>
<tr><td>aut za pracovní den</td><td class="c">{AUT_DEN}</td></tr>
<tr><td>ve 3:00 za hodinu</td><td class="c">30</td></tr>
<tr><td>v 15:00 za hodinu (špička)</td><td class="c">1 032</td></tr>
<tr><td>v 19:00 za hodinu</td><td class="c">550</td></tr>
<tr><td>ve 22:00 za hodinu</td><td class="c">152</td></tr>
<tr><td>hodin svícení za rok</td><td class="c">{HODIN}</td></tr>
<tr><td>plán města, úspora energie</td><td class="c">{PLAN_PCT} %</td></tr>
<tr><td>podle provozu, úspora energie</td><td class="c">{PROVOZ_PCT} %</td></tr>
</table>
<table>
<tr><th>Data a model</th><th class="c"></th></tr>
<tr><td>senzorů / míst na ulicích</td><td class="c">167 / 89</td></tr>
<tr><td>křižovatek se semafory</td><td class="c">37</td></tr>
<tr><td>plánovaných dalších míst</td><td class="c">103</td></tr>
<tr><td>míst v testu modelu</td><td class="c">121</td></tr>
<tr><td>chyba: hlavní / sběrné / vedlejší</td><td class="c">16 / 34 / 38 %</td></tr>
<tr><td>kontrola proti ŘSD 2025</td><td class="c">29 %</td></tr>
<tr><td>pod, nebo nad 3 000 aut</td><td class="c">74 z 84</td></tr>
<tr><td>u stadionu před hokejem</td><td class="c">5× víc aut</td></tr>
</table>
</div>

<h2><span>15</span>Slovníček</h2>
<ul>
<li><b>Intenzita dopravy:</b> kolik aut projede za hodinu nebo za den.</li>
<li><b>Třída osvětlení:</b> jak silně má být ulice podle normy osvětlená. Třídy M jsou pro řidiče, P hlavně pro chodce.</li>
<li><b>Rozvaděč:</b> skříň, ze které se zapíná a řídí osvětlení několika ulic.</li>
<li><b>Typická chyba (medián):</b> u poloviny míst je chyba menší, u poloviny větší.</li>
<li><b>Profil:</b> jedno měřicí místo na ulici, obvykle se dvěma senzory, pro každý směr jedním.</li>
</ul>
<p class="male"><b>Zdroje:</b> Plán rozvoje veřejného osvětlení města Olomouce (11/2021) · senzorická síť města Olomouce a balíček dat od organizátorů · otevřená data města (detektory u semaforů) · celostátní sčítání dopravy ŘSD 2025 · nehody Policie ČR 2023–2025 · Plán udržitelné městské mobility Olomouc, aktualizace II (2026) · OpenStreetMap · vlastní výpočty v repozitáři projektu (složky <code>model/</code> a <code>analyzy/</code>, shrnutí v <code>KONTEXT.md</code>). Tenhle přehled sestavuje skript <code>popis/sestav_prehled.py</code> z dat prezentace.</p>
</body></html>
"""
html = (HTML.replace("{GRAF}", graf()).replace("{RADKY_HODIN}", radky_hodin).replace("{AUT_DEN}", cz(sum(auta)))
        .replace("{HODIN}", cz(rok["hodin_sviceni"])).replace("{PLAN_PCT}", str(rok["plan"]["uspora_pct"]).replace(".", ","))
        .replace("{PROVOZ_PCT}", str(rok["provoz"]["uspora_pct"]).replace(".", ",")))
out = R / "popis"; (out / "prehled.html").write_text(html, encoding="utf-8")
pdf = out / "Svetlo-na-miru-prehled-pro-tym.pdf"
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", f"--print-to-pdf={pdf}", f"file://{out / 'prehled.html'}"], capture_output=True, timeout=120)
print("hotovo:", pdf, pdf.stat().st_size // 1000, "kB")
