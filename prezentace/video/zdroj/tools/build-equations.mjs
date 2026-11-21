// TeX → samostatná SVG (bílá výplň, bez font cache) pro holo-panels.  Spuštění: node tools/build-equations.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js';
import { STORY } from '../src/story.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'assets', 'eq');
fs.mkdirSync(OUT, { recursive: true });

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document('', { InputJax: new TeX({ packages: AllPackages }), OutputJax: new SVG({ fontCache: 'none' }) });

// Extra varianty pro holo-panels (užší sazba → větší písmo na panelu): pravidlo úrovně na dva řádky
const EXTRA = [
  { id: 'level-split', tex: '\\begin{gathered}L_{u}(h)=\\begin{cases}100\\,\\% & \\rho>0{,}45\\\\ 75\\,\\% & 0{,}15<\\rho\\le 0{,}45\\\\ 50\\,\\% & \\rho\\le 0{,}15\\end{cases}\\\\[4pt] \\rho=\\dfrac{1{,}2\\,\\hat{y}_{u}(h)}{C_{u}}\\end{gathered}' },
];
for (const eq of STORY.equations.concat(EXTRA)) {
  const node = doc.convert(eq.tex, { display: true, em: 16, ex: 8, containerWidth: 1600 });
  let svg = adaptor.innerHTML(node); // vnitřní <svg …>
  // pevná velikost v px (1 ex = 8 px), bílá výplň, xmlns pro načtení do <img>
  svg = svg.replace(/width="([\d.]+)ex"/, (_, v) => `width="${(+v * 8).toFixed(2)}"`).replace(/height="([\d.]+)ex"/, (_, v) => `height="${(+v * 8).toFixed(2)}"`);
  svg = svg.replace(/currentColor/g, '#ffffff').replace(/style="[^"]*"/, '');
  if (!/xmlns=/.test(svg)) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  if (!/xmlns:xlink=/.test(svg)) svg = svg.replace('<svg', '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  fs.writeFileSync(path.join(OUT, eq.id + '.svg'), '<?xml version="1.0" encoding="UTF-8"?>\n' + svg);
  console.log('eq', eq.id, svg.length, 'B', (svg.match(/viewBox="([^"]+)"/) || [])[1]);
}
