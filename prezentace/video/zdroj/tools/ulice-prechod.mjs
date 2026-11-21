// Prolnutí snímek 3 -> snímek 4 a zpět (stejná ulice na dvou plátnech) a rozestupy aut: node tools/ulice-prechod.mjs [--prefix P]
// 1) po stisku mezerníku vzorkuje každý snímek (rAF) průhlednost obou snímků; "kryti" = 1 - (1-a_novy)(1-a_stary) je podíl
//    plátna, který ulice zakrývá (1 = bez propadu jasu). Vypíše minimum a časy, kdy je pod 0,98.
// 2) snímky obrazovky během prolnutí (duchové aut by byli vidět jako poloprůhledná auta) -> out/test/ulice/<P>-prechod.jpg
// 3) simulace provozu v prohlížeči (S02.provoz): nejmenší vzdálenost dvou aut v jednom pruhu a průměrný počet aut v obraze.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { ROOT, launch } from './shot.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : (process.argv[i + 1] ?? d); };
const pre = String(arg('prefix', 'P'));
const DECK = path.join(ROOT, (process.env.DECK || '_repo-push/repo/prezentace/deck'));
const OUT = path.join(ROOT, 'out', 'test', 'ulice'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sb = spawnSync('python', ['build.py', '02', '03'], { cwd: DECK, encoding: 'utf-8' });
if (sb.status !== 0) { console.log('build.py selhal:', sb.stdout, sb.stderr); process.exit(1); }
const URL0 = pathToFileURL(path.join(DECK, 'nahled-02-03.html')).href;

const browser = await launch({ w: 1920, h: 1080 });
const page = await browser.newPage();
const problemy = [];
page.on('console', m => { const t = m.type(); if (t === 'error' || t === 'warn' || t === 'warning') problemy.push(`${t}: ${m.text().slice(0, 400)}`); });
page.on('pageerror', e => problemy.push(`VYJIMKA: ${String(e.stack || e).slice(0, 700)}`));
page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) problemy.push(`SIT: ${r.url()}`); });

async function otevri(hash, q = '') {
  await page.goto('about:blank'); await page.goto(URL0 + (q ? '?' + q : '') + hash, { waitUntil: 'load' });
  await page.waitForFunction(() => !!document.documentElement.dataset.ulice, { timeout: 8000 });
  await sleep(1500);
}
// vzorkování průhlednosti: spustí se v prohlížeči, stisk klávesy přijde hned po něm
const vzorkuj = (novy, stary, ms) => page.evaluate((novy, stary, ms) => new Promise(ok => {
  const a = document.getElementById(novy), b = document.getElementById(stary), d = []; const t0 = performance.now();
  const f = t => {
    const ca = getComputedStyle(a), cb = getComputedStyle(b);
    const oa = ca.visibility === 'hidden' ? 0 : +ca.opacity, ob = cb.visibility === 'hidden' ? 0 : +cb.opacity;
    d.push([Math.round(t - t0), +oa.toFixed(3), +ob.toFixed(3), +(1 - (1 - oa) * (1 - ob)).toFixed(3)]);
    if (t - t0 < ms) requestAnimationFrame(f); else ok(d);
  };
  requestAnimationFrame(f);
}), novy, stary, ms);
function shrn(jm, d) {
  const od = d.findIndex(r => r[1] > 0.001 || r[2] < 0.999), akt = d.slice(Math.max(0, od));
  const min = akt.reduce((m, r) => r[3] < m[3] ? r : m, akt[0]);
  const pod = akt.filter(r => r[3] < 0.98);
  console.log(`${jm}: nejmensi kryti ${min[3]} v ${min[0]} ms (novy ${min[1]}, stary ${min[2]}); pod 0,98: ${pod.length ? pod[0][0] + '..' + pod[pod.length - 1][0] + ' ms (' + pod.length + ' snimku)' : 'nikdy'}`);
}
const dl = [];
async function fotky(jm, casy) {
  const t0 = Date.now();
  for (const t of casy) {
    const zb = t - (Date.now() - t0); if (zb > 0) await sleep(zb);
    const sk = Date.now() - t0, buf = await page.screenshot({ type: 'png', clip: { x: 0, y: 840, width: 1920, height: 200 } });
    dl.push({ buf, l: `${jm} +${sk} ms` });
  }
}

// 1) dopředu: snímek 3 krok 2 -> snímek 4
await otevri('#1.2');
let p = vzorkuj('s-vsimli', 's-problem', 1000); await page.keyboard.press('Space'); shrn('dopredu 3->4', await p);
await sleep(600);
p = vzorkuj('s-problem', 's-vsimli', 1000); await page.keyboard.press('ArrowLeft'); shrn('zpet 4->3', await p);
// 2) duchové: snímky pásu silnice během prolnutí
await otevri('#1.2'); await sleep(1200);
await page.keyboard.press('Space'); await fotky('3->4', [90, 220, 360, 520, 700]);
await sleep(900);
await page.keyboard.press('ArrowLeft'); await fotky('4->3', [90, 220, 360, 520]);
const comps = [];
for (let i = 0; i < dl.length; i++) {
  comps.push({ input: dl[i].buf, left: 0, top: i * 224 + 24 });
  comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="24"><text x="6" y="17" font-family="monospace" font-size="15" fill="#7fffd4">${dl[i].l.replace(/>/g, '&gt;')}</text></svg>`), left: 0, top: i * 224 });
}
await sharp({ create: { width: 1920, height: dl.length * 224, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 90 }).toFile(path.join(OUT, `${pre}-prechod.jpg`));
console.log(`arch -> out/test/ulice/${pre}-prechod.jpg`);

// 3) rozestupy aut v pruhu a počet aut v obraze
const sim = await page.evaluate(() => {
  const pr = S02.provoz, v = {};
  for (const aut of [851, 457, 152]) {
    pr.naplnit(aut); let min = 1e9, soucet = 0, n = 0;
    for (let i = 0; i < 60 * 120; i++) {
      pr.tik(1 / 60, aut, i % 600 < 300 ? 1 : 3);
      for (let k = 0; k < 2; k++) { const xs = pr.auta.filter(a => a.pruh === k).map(a => a.x).sort((a, b) => a - b); for (let j = 1; j < xs.length; j++) min = Math.min(min, xs[j] - xs[j - 1]); }
      soucet += pr.auta.filter(a => a.x > 0 && a.x < 1920).length; n++;
    }
    v[aut] = { nejmensi_rozestup_px: +min.toFixed(1), prumer_aut_v_obraze: +(soucet / n).toFixed(2) };
  }
  pr.naplnit(S02.AUT_KONEC);
  return v;
});
console.log('provoz (120 s simulace, vcetne casosberu 3x):', JSON.stringify(sim));
console.log('problemy:', problemy.length ? '\n  ' + [...new Set(problemy)].join('\n  ') : 'zadne');
await browser.close();
