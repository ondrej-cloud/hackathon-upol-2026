// Zkouška popisků ulic ve finále (js/s10c-95-ulice.js): běžící finále, snímky po --krok sekundách, stav popisků do výpisu.
//   DECK=_repo-push/repo-snimky/prezentace/deck node tools/finale-ulice-test.mjs [--od 10] [--krok 3.5] [--n 9] [--q "finale_od=21"] [--tag u1]
// Výstup: out/test/finale/ulice/<tag>-NN.png a <tag>-arch.jpg
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out/test/finale/ulice'); fs.mkdirSync(OUT, { recursive: true });
const OD = +arg('od', 10), KROK = +arg('krok', 3.5), N = +arg('n', 9), Q = String(arg('q', '')), TAG = String(arg('tag', 'u'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = spawnSync('python', ['build.py', '10'], { cwd: DECK, encoding: 'utf8' }); console.log((b.stdout || '').trim().split('\n').slice(-1).join(' '));
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
page.on('pageerror', e => errs.push('výjimka: ' + String(e).slice(0, 500)));
await page.goto(pathToFileURL(path.join(DECK, 'nahled-10.html')).href + '?finale=1' + (Q ? '&' + Q : '') + '#1.1', { waitUntil: 'load' });
await sleep(OD * 1000);
const dl = [];
for (let i = 0; i < N; i++) {
  const st = await page.evaluate(() => ({ u: window.finaleUlice ? window.finaleUlice() : null, i: window.finaleInfo ? (({ T, cas, faze, fps }) => ({ T, cas, faze, fps }))(window.finaleInfo()) : null }));
  const buf = await page.screenshot(); fs.writeFileSync(path.join(OUT, `${TAG}-${String(i).padStart(2, '0')}.png`), buf);
  console.log(`${(OD + i * KROK).toFixed(1)} s  T=${st.i && st.i.T}  ${st.i && st.i.faze}  fps ${st.i && st.i.fps}  ulic ${st.u && st.u.ulic}  ` + (st.u ? st.u.zive.map(z => `${z.jmeno} [${z.aut} aut, ${z.vykon} %, ${z.x};${z.y}, ${z.vek} s]`).join(' | ') : 'modul nenačten'));
  dl.push({ buf, popis: `${(OD + i * KROK).toFixed(1)} s` });
  await sleep(KROK * 1000);
}
const tw = 960, th = 540, cols = 3, comps = [];
for (let i = 0; i < dl.length; i++) comps.push({ input: await sharp(dl[i].buf).resize(tw, th).toBuffer(), left: (i % cols) * tw, top: Math.floor(i / cols) * th });
await sharp({ create: { width: tw * cols, height: th * Math.ceil(dl.length / cols), channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 88 }).toFile(path.join(OUT, `${TAG}-arch.jpg`));
console.log('→ out/test/finale/ulice/' + TAG + '-arch.jpg');
console.log('chyby:', errs.length ? errs.join(' | ') : 'žádné');
await browser.close(); process.exit(0);
