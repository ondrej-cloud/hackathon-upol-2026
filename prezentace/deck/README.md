# Prezentace Světlo na míru

Živě: https://svetlo-na-miru.vercel.app (veřejný odkaz, vyhledávače ho neindexují)

## Jak přidat nebo upravit snímek

1. Snímek je soubor `slajdy/NN-nazev.html` (pořadí určuje číslo). Styl patří do `css/sNN-nazev.css`, skript do `js/sNN-nazev.js`.
2. Náhled u sebe: `python3 prezentace/deck/build.py` a otevřít `prezentace/deck/index.html` v prohlížeči.
3. Nasazení: pushni svou větev (`dan`, `honza`) a napiš Ondrovi. Do `main` ji přidá on; GitHub pak prezentaci sám sestaví
   a nahraje, za minutu je na odkazu nahoře. Průběh je vidět na GitHubu v záložce Actions.
   **Přímo do `main` nepushuj:** web běží na Ondrově účtu u Vercelu v bezplatném tarifu a ten nasadí jen commity od majitele účtu.

`index.html` se skládá automaticky, do repa se nedává.

## Ovládání

| Klávesa | Co dělá |
|---|---|
| mezerník, šipka vpravo | další krok nebo snímek |
| šipka vlevo | zpět |
| F | celá obrazovka |
| N | poznámky řečníka a stopky |
| B | černá obrazovka |

Adresa `#2.1` otevře druhý snímek v prvním kroku.

## Jak je snímek postavený

- Plocha má 1920 × 1080 px a sama se zmenší na okno.
- `data-kroky="2"` na sekci říká, kolik má snímek kroků. Prvek s `data-krok="2"` se objeví ve druhém kroku.
- Skript snímku může poslouchat události `vstup`, `krok` a `odchod` na své sekci.
- Barvy a tmavé téma jsou v `css/00-tema.css`.
- Poznámky řečníka: `<script type="application/json" class="poznamky-data">["čas · kdo", "odstavec", "[mezerník] co se stane"]</script>`.

## Nasazení a přístupy

- Projekt na Vercelu se jmenuje `svetlo-na-miru` a je pod účtem Ondry.
- Nasazuje GitHub Action `.github/workflows/prezentace.yml` pomocí tokenu uloženého v tajných hodnotách repa (`VERCEL_TOKEN`).
- Vercel v bezplatném tarifu nasadí jen tehdy, když poslední commit v `main` napsal majitel účtu (Ondra). Ostatní proto pracují
  ve vlastních větvích a do `main` je slučuje Ondra (`git merge --no-ff dan`).
- Token vytvoří Ondra na https://vercel.com/account/settings/tokens (platnost týden) a uloží příkazem
  `gh secret set VERCEL_TOKEN -R ondrej-cloud/hackathon-upol-2026`.
- Ruční nasazení z počítače s přihlášeným Vercelem: `cd prezentace/deck && python3 build.py && vercel deploy --prod --yes`.
