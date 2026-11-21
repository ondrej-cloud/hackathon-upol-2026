// Auta ve finále: výřezy stojících stavů a rozdíl dvou snímků běžícího stavu.
// node tools/finale-auta.mjs --qs "finale=1&finale_hodina=18|..." --out out/test/finale/auta/x [--pred] [--beh "finale_od=17.6"] [--kus 500,560,960,520]
// --pred podstrčí zálohu out/test/finale/auta/s10c-3-svetla.js.zaloha místo současného souboru (snímky „před“).
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); if (i < 0) return d; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; };
const qs = arg('qs', ''), out = arg('out', 'out/test/finale/auta/x'), pred = !!arg('pred', false), beh = arg('beh', '');
const [kl, kt, kw, kh] = String(arg('kus', '500,560,960,520')).split(',').map(Number);
const kus = { left: kl, top: kt, width: kw, height: kh };
const URLN = pathToFileURL(path.join(ROOT, '_repo-push/repo/prezentace/deck/nahled-10.html')).href;
const zaloha = fs.readFileSync(path.join(ROOT, 'out/test/finale/auta/s10c-3-svetla.js.zaloha'), 'utf8');
const b = await launch({ w: 1920, h: 1080 });
async function stranka() {
  const p = await b.newPage();
  p.on('pageerror', e => console.log('  [EXCEPTION] ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warn') console.log('  [' + m.type() + '] ' + m.text().slice(0, 300)); });
  if (pred) {
    await p.setRequestInterception(true);
    p.on('request', r => { if (/s10c-3-svetla\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: zaloha }); else r.continue(); });
  }
  return p;
}
fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
let i = 0;
for (const q of String(qs).split('|').filter(Boolean)) {
  const p = await stranka();
  await p.goto(URLN + '?' + q + '#1.1', { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 3000));
  const a = await p.screenshot();
  const f = path.join(ROOT, `${out}-${i++}.png`);
  await sharp(a).extract(kus).png().toFile(f); console.log(q, '->', f);
  await p.close();
}
if (beh) {
  const p = await stranka();
  await p.goto(URLN + '?' + beh + '#1.1', { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 5000));
  const a = await p.screenshot(); await new Promise(r => setTimeout(r, 900)); const c = await p.screenshot();
  console.log(JSON.stringify(await p.evaluate(() => window.finaleInfo && window.finaleInfo())));
  const ra = await sharp(a).removeAlpha().raw().toBuffer(), rc = await sharp(c).removeAlpha().raw().toBuffer();
  const d = Buffer.alloc(ra.length); for (let j = 0; j < ra.length; j++) d[j] = Math.min(255, Math.abs(ra[j] - rc[j]) * 3);
  const k1 = await sharp(a).extract(kus).toBuffer(), k2 = await sharp(d, { raw: { width: 1920, height: 1080, channels: 3 } }).extract(kus).png().toBuffer();
  const f = path.join(ROOT, `${out}-beh.png`);
  await sharp({ create: { width: kw * 2, height: kh, channels: 3, background: '#000' } }).composite([{ input: k1, left: 0, top: 0 }, { input: k2, left: kw, top: 0 }]).png().toFile(f);
  console.log('beh ->', f);
}
await b.close();
