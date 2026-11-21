// Průchod celou prezentací:
//   1) skoky z adresy na konečný krok každého snímku (#N.K, čerstvé načtení) → out/test/cela/<tag>-skoky.jpg
//   2) průchod mezerníkem od snímku --od (výchozí 2 = titul) až na konec hlavních snímků → out/test/cela/<tag>-klavesy.jpg
// Vypisuje chyby konzole, výjimky a nenačtené soubory s číslem snímku, na kterém nastaly.
//   DECK=_repo-push/repo-snimky/prezentace/deck node tools/test-pruchod.mjs [--tag int] [--od 2] [--cekej 2600] [--jen skoky|klavesy] [--finale 14]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const DECK = path.join(ROOT, process.env.DECK || (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out', 'test', 'cela'); fs.mkdirSync(OUT, { recursive: true });
const TAG = String(arg('tag', 'pruchod')), OD = +arg('od', 2), CEKEJ = +arg('cekej', 2600), JEN = arg('jen', null), FINALE = +arg('finale', 14);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = spawnSync('python', ['build.py'], { cwd: DECK, encoding: 'utf8' });
console.log((b.stdout || '').trim().split('\n').slice(-1).join(' '), 'build:', b.status);
const URL0 = pathToFileURL(path.join(DECK, 'index.html')).href + '?zvuk=0';
const IGNORUJ = /GPU stall due to ReadPixels|Automatic fallback to software WebGL|swiftshader/i;

const browser = await launch({ w: 1920, h: 1080 });
const chyby = [];
async function novaStrana(kde) {
  const page = await browser.newPage();
  page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warn') && !IGNORUJ.test(m.text())) chyby.push(`[${kde()}] ${m.type()}: ${m.text().slice(0, 260)}`); });
  page.on('pageerror', e => chyby.push(`[${kde()}] výjimka: ${String(e).slice(0, 400)}`));
  /* přerušený požadavek na video po přeskoku v čase (net::ERR_ABORTED, prohlížeč si hned řekne o jiný úsek souboru) není chyba */
  page.on('requestfailed', r => { if (r.resourceType() === 'media' && r.failure() && r.failure().errorText === 'net::ERR_ABORTED') return; chyby.push(`[${kde()}] nenačteno: ${r.url().slice(-90)}`); });
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) chyby.push(`[${kde()}] síť: ${r.url().slice(0, 120)}`); });
  return page;
}
async function arch(jmeno, dlazdice, cols = 6) {
  if (!dlazdice.length) return;
  const tw = 480, th = 270, rows = Math.ceil(dlazdice.length / cols), comps = [];
  for (let i = 0; i < dlazdice.length; i++) {
    const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    comps.push({ input: await sharp(dlazdice[i].buf).resize(tw, th).toBuffer(), left: x, top: y });
    const t = dlazdice[i].popis.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${tw}" height="22"><rect width="${Math.min(tw, 9 * t.length + 12)}" height="20" fill="#000" opacity=".65"/><text x="6" y="15" font-family="monospace" font-size="13" fill="#7fd6a4">${t}</text></svg>`), left: x, top: y });
  }
  const f = path.join(OUT, `${TAG}-${jmeno}.jpg`);
  await sharp({ create: { width: tw * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 86 }).toFile(f);
  console.log('→', path.relative(ROOT, f));
}

/* seznam snímků */
let kde = 'start';
let page = await novaStrana(() => kde);
await page.goto(URL0, { waitUntil: 'load' }); await sleep(1200);
const SNIMKY = await page.evaluate(() => [...document.querySelectorAll('section.slajd')].map(s => ({ id: s.id, kroky: +s.dataset.kroky || 0, zaloha: s.hasAttribute('data-zaloha'), nazev: s.dataset.nazev || '' })));
const HLAVNICH = SNIMKY.filter(s => !s.zaloha).length;
console.log(`snímků ${SNIMKY.length}, hlavních ${HLAVNICH}: ` + SNIMKY.map((s, i) => `${i + 1}:${s.id.replace(/^s-/, '')}(${s.kroky})`).join(' '));
await page.close();

/* 1) skoky na konečný krok */
if (JEN !== 'klavesy') {
  const dl = [];
  for (let n = 1; n <= SNIMKY.length; n++) {
    const s = SNIMKY[n - 1]; kde = `skok #${n}.${s.kroky} ${s.id}`;
    page = await novaStrana(() => kde);
    await page.goto(URL0 + `#${n}` + (s.kroky ? '.' + s.kroky : ''), { waitUntil: 'load' });
    await sleep(/mapa|vykyvy|naslepo|prinos|zaver|uvod/.test(s.id) ? 5200 : 3200);
    dl.push({ buf: await page.screenshot(), popis: `#${n}.${s.kroky} ${s.id}` });
    await page.close();
  }
  await arch('skoky', dl);
}

/* 2) průchod mezerníkem */
if (JEN !== 'skoky') {
  const dl = [];
  kde = 'klávesy start';
  page = await novaStrana(() => kde);
  await page.goto(URL0 + '#' + OD, { waitUntil: 'load' }); await sleep(4500);
  const stav = () => page.evaluate(() => ({ n: window.deck.slajd + 1, k: window.deck.krok }));
  let st = await stav(); kde = `klávesy #${st.n}.${st.k}`;
  dl.push({ buf: await page.screenshot(), popis: `#${st.n}.${st.k} start` });
  let pojistka = 0;
  while (pojistka++ < 80) {
    const pred = st;
    await page.keyboard.press('Space');
    await sleep(900); st = await stav(); kde = `klávesy #${st.n}.${st.k}`;
    if (st.n !== pred.n) dl.push({ buf: await page.screenshot(), popis: `#${st.n}.${st.k} 0,9 s po vstupu` });
    await sleep(Math.max(0, CEKEJ - 900));
    dl.push({ buf: await page.screenshot(), popis: `#${st.n}.${st.k} ${SNIMKY[st.n - 1].id}` });
    if (st.n === pred.n && st.k === pred.k) { console.log('stisk nic nezměnil na', kde); break; }
    if (st.n >= HLAVNICH && st.k >= SNIMKY[st.n - 1].kroky) break;
  }
  console.log('konec průchodu na', kde);
  /* závěr: nechat běžet finále */
  for (const t of [4, FINALE]) { await sleep((t === 4 ? 4 : FINALE - 4) * 1000); dl.push({ buf: await page.screenshot(), popis: `závěr + ${t} s` }); }
  const info = await page.evaluate(() => { try { return typeof window.finaleInfo === 'function' ? window.finaleInfo() : null; } catch (e) { return 'finaleInfo: ' + e; } });
  if (info) console.log('finaleInfo:', JSON.stringify(info).slice(0, 400));
  await page.close();
  await arch('klavesy', dl);
}
console.log('chyby:', chyby.length ? '\n  ' + [...new Set(chyby)].join('\n  ') : 'žádné');
await browser.close(); process.exit(0);
