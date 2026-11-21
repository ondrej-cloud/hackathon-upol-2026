// Sestavení aplikace. Spouští se ze složky appka-src:
//   node build.mjs                 src/main.js -> ../appka/appka.js (jeden soubor, minifikovaný) a css/*.css (podle abecedy) -> ../appka/appka.css
//   node build.mjs zkouska detail  zkousky/detail.js -> zkousky/_detail.js (samostatná zkušební stránka jedné části, nenasazuje se)
// Když sestavení selže, vypíše chybu a staré soubory nechá být.
import { build } from 'esbuild';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tady = dirname(fileURLToPath(import.meta.url)), [rezim, jmeno] = process.argv.slice(2);
const spolecne = { bundle: true, format: 'iife', target: 'es2020', legalComments: 'none', logLevel: 'warning', charset: 'utf8',
  inject: [join(tady, 'src', 'pismo.js')] };   /* zjištění písma (SF, nebo Inter) se vkládá do každého sestavení */
/* styly: všechny, nebo jen společný základ (00, 10, 15) a soubory jedné části, aby rozdělaný styl jedné části nerozbil zkoušku jiné */
const CSS_CASTI = { detail: ['30-', '90-'], rozpis: ['40-'], 'pohled-model': ['50-'], 'pohled-mesto': ['60-'], zapas: ['70-'], pravidlo: ['75-'], 'o-projektu': ['80-'], predvolby: ['85-'] };
const css = (jen) => readdirSync(join(tady, 'css')).filter(f => f.endsWith('.css') && (!jen || /^(00|10|15)-/.test(f) || jen.some(p => f.startsWith(p)))).sort()
  .map(f => `/* ${f} */\n` + readFileSync(join(tady, 'css', f), 'utf8')).join('\n\n');
const proZkousku = t => t.replaceAll('url("pisma/', 'url("../../appka/pisma/');   /* zkušební stránky berou písmo ze složky hotové aplikace */

try {
  if (rezim === 'zkouska' && jmeno) {
    await build({ ...spolecne, entryPoints: [join(tady, 'zkousky', jmeno + '.js')], outfile: join(tady, 'zkousky', '_' + jmeno + '.js'), minify: false, sourcemap: 'inline' });
    writeFileSync(join(tady, 'zkousky', '_' + jmeno + '.css'), proZkousku(css(CSS_CASTI[jmeno])));
    writeFileSync(join(tady, 'zkousky', '_appka.css'), proZkousku(css()));
    console.log(`zkouška sestavena: zkousky/_${jmeno}.js a zkousky/_${jmeno}.css` + (CSS_CASTI[jmeno] ? ' (společný základ + styly části)' : ' (všechny styly)'));
  } else {
    mkdirSync(join(tady, '..', 'appka'), { recursive: true });
    const v = await build({ ...spolecne, entryPoints: [join(tady, 'src', 'main.js')], outfile: join(tady, '..', 'appka', 'appka.js'), minify: true, metafile: true });
    writeFileSync(join(tady, '..', 'appka', 'appka.css'), css());
    const kB = Object.values(v.metafile.outputs)[0].bytes / 1024;
    console.log(`sestaveno: appka/appka.js ${kB.toFixed(0)} kB, appka/appka.css ${(css().length / 1024).toFixed(0)} kB`);
  }
} catch (e) { console.error('sestavení selhalo'); process.exit(1); }
