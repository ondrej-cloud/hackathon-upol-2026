// Sousedé snímku 05: náhled 04+05+06, mezerníkem projít tam, šipkou zpět; hlásí chyby konzole, síť a aktivní snímek.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, launch } from './shot.mjs';
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const f = fs.readdirSync(DECK).filter(x => /^nahled-04-05-06.*\.html$/.test(x) || /^nahled-04.*06.*\.html$/.test(x))[0] || process.argv[2];
const browser = await launch({ w: 1920, h: 1080 }); const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (['error', 'warn'].includes(m.type()) && !/GPU stall|swiftshader|Automatic fallback/i.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 200)); });
page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
page.on('request', r => { const u = r.url(); if (!/^(file|data|blob):/.test(u)) errs.push('síť: ' + u); });
await page.goto(pathToFileURL(path.join(DECK, f)).href); await new Promise(r => setTimeout(r, 2500));
const kde = () => page.evaluate(() => { const a = document.querySelector('.slajd.aktivni, .slajd.je, .slajd[data-aktivni]') ; return (a ? a.id : '?') + ' ' + location.hash; });
const stopa = [];
for (let i = 0; i < 22; i++) { await page.keyboard.press('Space'); await new Promise(r => setTimeout(r, 900)); stopa.push(await kde()); }
await page.screenshot({ path: path.join(ROOT, 'out/test/mapa/rev/soused-konec.png') });
for (let i = 0; i < 8; i++) { await page.keyboard.press('ArrowLeft'); await new Promise(r => setTimeout(r, 700)); stopa.push('< ' + await kde()); }
await page.screenshot({ path: path.join(ROOT, 'out/test/mapa/rev/soused-zpet.png') });
console.log(f); console.log(stopa.join(' | ')); console.log('chyby:', errs.length ? errs.join('\n') : 'žádné');
await browser.close();
