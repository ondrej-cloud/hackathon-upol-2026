// Výřez ze snímku náhledu 02 03 ve zvětšení: node tools/ulice-vyrez.mjs "<query>" "<hash>" x y w h zoom out.png [gamma]
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const [q, hash, x, y, w, h, z, out, gam] = process.argv.slice(2);
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
page.on('pageerror', e => console.log('E:', String(e).slice(0, 400)));
await page.goto(pathToFileURL(path.join(DECK, 'nahled-02-03.html')).href + (q ? '?' + q : '') + hash, { waitUntil: 'load' });
await page.waitForFunction(() => !!document.documentElement.dataset.ulice, { timeout: 8000 });
await new Promise(r => setTimeout(r, 900));
if (process.env.AUTA) { await page.evaluate(a => { S02.provoz.auta = a.map(([pruh, x]) => ({ pruh, x, v: 0 })); S02.provoz.zasoba = [-1e6, -1e6]; }, JSON.parse(process.env.AUTA)); await new Promise(r => setTimeout(r, 300)); }
const buf = await page.screenshot({ type: 'png', clip: { x: +x, y: +y, width: +w, height: +h } });
let im = sharp(buf).resize(Math.round(+w * +z), Math.round(+h * +z), { kernel: 'nearest' });
if (gam) im = im.gamma(+gam);
await im.png().toFile(path.join(ROOT, 'out/test/ulice', out));
console.log('auta:', JSON.stringify(await page.evaluate(() => S02.provoz.auta.map(a => [a.pruh, Math.round(a.x)]))));
await browser.close();
