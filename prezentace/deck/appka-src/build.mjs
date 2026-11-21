// Sestavení aplikace. Spouští se ze složky appka-src:
//   node build.mjs                 src/main.js -> ../appka/appka.js (jeden soubor, minifikovaný) a css/*.css (podle abecedy) -> ../appka/appka.css
//   node build.mjs zkouska detail  zkousky/detail.js -> zkousky/_detail.js (samostatná zkušební stránka jedné části, nenasazuje se)
// Když sestavení selže, vypíše chybu a staré soubory nechá být.
import { build } from 'esbuild';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tady = dirname(fileURLToPath(import.meta.url)), [rezim, jmeno] = process.argv.slice(2);
const spolecne = { bundle: true, format: 'iife', target: 'es2020', legalComments: 'none', logLevel: 'warning', charset: 'utf8' };
const css = () => readdirSync(join(tady, 'css')).filter(f => f.endsWith('.css')).sort().map(f => `/* ${f} */\n` + readFileSync(join(tady, 'css', f), 'utf8')).join('\n\n');

try {
  if (rezim === 'zkouska' && jmeno) {
    await build({ ...spolecne, entryPoints: [join(tady, 'zkousky', jmeno + '.js')], outfile: join(tady, 'zkousky', '_' + jmeno + '.js'), minify: false, sourcemap: 'inline' });
    writeFileSync(join(tady, 'zkousky', '_appka.css'), css().replaceAll('url("pisma/', 'url("../../appka/pisma/'));   /* zkušební stránky berou písmo ze složky hotové aplikace */
    console.log('zkouška sestavena: zkousky/_' + jmeno + '.js a zkousky/_appka.css');
  } else {
    mkdirSync(join(tady, '..', 'appka'), { recursive: true });
    const v = await build({ ...spolecne, entryPoints: [join(tady, 'src', 'main.js')], outfile: join(tady, '..', 'appka', 'appka.js'), minify: true, metafile: true });
    writeFileSync(join(tady, '..', 'appka', 'appka.css'), css());
    const kB = Object.values(v.metafile.outputs)[0].bytes / 1024;
    console.log(`sestaveno: appka/appka.js ${kB.toFixed(0)} kB, appka/appka.css ${(css().length / 1024).toFixed(0)} kB`);
  }
} catch (e) { console.error('sestavení selhalo'); process.exit(1); }
