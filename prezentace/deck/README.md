# Prezentace Světlo na míru

Živě: https://svetlo-na-miru.vercel.app

Čisté HTML, CSS a JavaScript bez knihoven, plátno 1920 × 1080. Sdílená 3D mapa Olomouce je ve three.js (`mapa3d-src/`).

## Sestavení

```
python3 prezentace/deck/build.py        # složí index.html ze šablony a snímků
python3 -m http.server -d prezentace/deck 8000
```

`index.html` se skládá automaticky a do repa se nedává. Po pushi do větve `main` prezentaci sestaví a nasadí GitHub Action.

## Jak je složená

- Snímek je soubor `slajdy/NN-nazev.html`, pořadí určuje číslo. Styl patří do `css/sNN-nazev.css`, skript do `js/sNN-nazev.js`.
- Společné věci: `spolecne/` (šablona, ovládání), `js/00-*.js` a `css/00-*.css` (data, pravidlo tlumení, kreslení světla, písmo).
- Některé snímky mají víc podob (soubory s příponou `-b`, `-c`…), výchozí vybírá `js/00-varianty.js`.
- 3D mapa: `cd mapa3d-src && npm install && npm run build` vytvoří `js/s05-mapa.js`.
- Aplikace: `cd appka-src && npm install && npm run build` vytvoří `appka/appka.js` a `appka/appka.css`.

## Ovládání

Mezerník nebo šipka vpravo jde dál, šipka vlevo zpět. Klávesa N ukáže poznámky řečníka, F celou obrazovku, Z první záložní snímek.
