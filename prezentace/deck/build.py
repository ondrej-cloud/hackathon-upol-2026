"""Složí index.html ze spolecne/sablona.html a slajdů slajdy/NN-*.html (v pořadí podle čísla),
připojí css/*.css a js/*.js. Spuštění odkudkoli: python3 prezentace/deck/build.py"""
import json
from pathlib import Path
D = Path(__file__).resolve().parent
cfg = json.loads((D / 'balik.json').read_text(encoding='utf-8'))
slajdy = sorted((D / 'slajdy').glob('[0-9][0-9]*-*.html'))
html = '\n\n'.join(p.read_text(encoding='utf-8').strip() for p in slajdy)
css = '\n'.join(f'<link rel="stylesheet" href="css/{p.name}">' for p in sorted((D / 'css').glob('*.css')))
js = '\n'.join(f'<script src="js/{p.name}"></script>' for p in sorted((D / 'js').glob('*.js')))
out = (D / 'spolecne' / 'sablona.html').read_text(encoding='utf-8')
for co, cim in (('<!--PRUBEH-->', cfg.get('prubeh', '')), ('<!--TITULEK-->', cfg['titulek']), ('<!--AKCENT-->', cfg['akcent']),
                ('<!--SLAJDY-->', html), ('<!--CSS-->', css), ('<!--JS-->', js)):
    out = out.replace(co, cim)
(D / 'index.html').write_text(out, encoding='utf-8')
print(f'index.html: {len(slajdy)} slajdů, {css.count("<link")} css, {js.count("<script")} js')
