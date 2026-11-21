// Snímek obrazovky jednoho nebo více stavů celé prezentace (index.html v DECK) v plném rozlišení.
//   DECK=_repo-push/repo-snimky/prezentace/deck node tools/int-shot.mjs --stavy "3.2,4.2@3500,11.1?finale=1&finale_hodina=22.5@9000" --out out/test/cela/x
// Stav: N.K[?dotaz][@čekání v ms]. Výstup: <out>-N-K.png pro každý stav. --build 0 přeskočí sestavení.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const out = path.resolve(ROOT, String(arg('out', 'out/test/cela/stav'))); fs.mkdirSync(path.dirname(out), { recursive: true });
if (String(arg('build', '1')) !== '0') { const b = spawnSync('python', ['build.py'], { cwd: DECK, encoding: 'utf8' }); console.log((b.stdout || '').trim().split('\n').slice(-1).join(' '), 'build:', b.status); }
const browser = await launch({ w: 1920, h: 1080 });
const errs = [];
for (const st of String(arg('stavy', '1')).split(',')) {
  const m = st.match(/^([\d.]+)(\?[^@]*)?(?:@(\d+))?$/); if (!m) { console.log('nerozumím stavu', st); continue; }
  const page = await browser.newPage();
  page.on('console', x => { if (x.type() === 'error' || x.type() === 'warn') errs.push(`[${m[1]}] ${x.type()}: ${x.text().slice(0, 260)}`); });
  page.on('pageerror', e => errs.push(`[${m[1]}] výjimka: ${String(e).slice(0, 400)}`));
  await page.goto(pathToFileURL(path.join(DECK, 'index.html')).href + '?zvuk=0' + (m[2] ? '&' + m[2].slice(1) : '') + '#' + m[1], { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, +(m[3] || 3500)));
  const f = `${out}-${m[1].replace('.', '-')}.png`;
  fs.writeFileSync(f, await page.screenshot()); console.log('→', path.relative(ROOT, f));
  await page.close();
}
console.log('chyby:', errs.length ? '\n  ' + [...new Set(errs)].join('\n  ') : 'žádné');
await browser.close(); process.exit(0);
