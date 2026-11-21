// Sestavení mapy (snímek 05). Dva režimy:
//   node tools/mapa-build.mjs                      -> ostrý bundle DECK/js/s05-mapa.js ze všeho v mapa3d-src/src (totéž co npm run build + loadery)
//   node tools/mapa-build.mjs --kdo A --moje scena.js,post.js
//        -> soukromý zkušební bundle DECK/mapa3d-src/test/A/s05-mapa.js: soubory z --moje se berou z src/, všechny ostatní,
//           které existují v mapa3d-src/zaklad/ (zmrazený výchozí stav), se berou odtud; nové soubory (které v zaklad/ nejsou) ze src/.
//           K tomu náhled DECK/nahled-05-A.html (kopie nahled-05.html s přepsanou cestou ke skriptu). Cizí rozpracované soubory tak build nerozbijí.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck')), SRC = path.join(DECK, 'mapa3d-src');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const esbuild = await import(pathToFileURL(path.join(SRC, 'node_modules/esbuild/lib/main.js')).href);
const kdo = arg('kdo', null), moje = String(arg('moje', '')).split(',').filter(Boolean);
const zaklad = path.join(SRC, 'zaklad'), src = path.join(SRC, 'src');
const plugin = {
  name: 'zaklad', setup(b) {
    b.onResolve({ filter: /^\.\.?\// }, a => {
      if (!kdo) return null;
      const cil = path.resolve(a.resolveDir, a.path), rel = path.relative(src, cil).replace(/\\/g, '/'), relZ = path.relative(zaklad, cil).replace(/\\/g, '/');
      const r = !rel.startsWith('..') ? rel : !relZ.startsWith('..') ? relZ : null;      /* cesta vůči src/ (import ze src i ze zaklad míří na stejné jméno) */
      if (r === null) return null;
      const zeZakladu = !moje.includes(r) && fs.existsSync(path.join(zaklad, r));
      return { path: zeZakladu ? path.join(zaklad, r) : path.join(src, r) };
    });
  },
};
const outfile = kdo ? path.join(SRC, 'test', String(kdo), 's05-mapa.js') : path.join(DECK, 'js/s05-mapa.js');
fs.mkdirSync(path.dirname(outfile), { recursive: true });
const tmp = outfile + '.tmp';
const vysl = await esbuild.build({
  entryPoints: [path.join(kdo && !moje.includes('mapa.js') ? zaklad : src, 'mapa.js')], bundle: true, format: 'iife', minify: true, target: 'es2020', legalComments: 'none',
  outfile: tmp, plugins: [plugin], loader: { '.glb': 'base64', '.png': 'dataurl', '.jpg': 'dataurl', '.webp': 'dataurl', '.bin': 'base64', '.glsl': 'text' }, logLevel: 'warning', metafile: true,
});
fs.renameSync(tmp, outfile);     /* zápis najednou: jiný proces nikdy neuvidí půlku souboru */
const vstupy = Object.keys(vysl.metafile.inputs).filter(f => !f.includes('node_modules')).map(f => path.relative(SRC, path.resolve(f)).replace(/\\/g, '/'));
console.log(`${path.relative(ROOT, outfile)}: ${(fs.statSync(outfile).size / 1024).toFixed(0)} kB · ze souborů: ${vstupy.join(', ')}`);
if (kdo) {
  execFileSync('python', ['build.py', '05'], { cwd: DECK, stdio: 'ignore' });
  const h = fs.readFileSync(path.join(DECK, 'nahled-05.html'), 'utf8');
  if (!h.includes('js/s05-mapa.js')) throw new Error('v nahled-05.html není js/s05-mapa.js');
  fs.writeFileSync(path.join(DECK, `nahled-05-${kdo}.html`), h.split('js/s05-mapa.js').join(`mapa3d-src/test/${kdo}/s05-mapa.js`));
  console.log(`náhled: nahled-05-${kdo}.html`);
}
