// ULICE-PEC: jeden příkaz od EXR z Cycles po window.ULICE_DATA.
//   1) blender -b -P blender/ulice/pec.py   (lens glare, kódování, PNG)      2) tools/ulice-data.mjs (WebP, base64, kontrola, nahled.jpg)
//
// Příkazy (ze složky zdroj, DECK=../../deck):
//   node tools/ulice-pec.mjs                       # jedno upečení z out/ulice/exr -> DECK/media/ulice/ulice-data.js
//   node tools/ulice-pec.mjs --watch               # každých 10 s kontroluje out/ulice/exr/HOTOVO.txt a při změně peče znovu
//   node tools/ulice-pec.mjs --exr <dir> --glare 0 # jiný adresář EXR, glare vypnuto (1 = výchozí, násobek vah)
//   node tools/ulice-pec.mjs --zkouska             # procedurální zkušební data -> ulice-data-zkouska.js (cycles=false)
//   --masky 0 : bez masek karoserie aut (jen světla aut)
//   další volby: --budget <MB, výchozí 14>, --verify 0, pro zkoušky čtečky --pec <dir> --js <soubor.js> --testdir <dir>
// Souběh je bezpečný: zámek out/ulice/pec.lock (starší než 15 min se považuje za mrtvý); druhý proces počká.
// Skončí kódem 0 při úspěchu, 1 při chybě.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, bake } from './ulice-data.mjs';

const BLENDER = process.env.BLENDER_PATH || 'C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe';
const a = process.argv;
const flag = (n) => a.includes('--' + n);
const val = (n, d) => { const i = a.indexOf('--' + n); return i < 0 || a[i + 1] === undefined || a[i + 1].startsWith('--') ? d : a[i + 1]; };
const ZK = flag('zkouska');
const EXR = path.resolve(ROOT, val('exr', path.join('out', 'ulice', 'exr')));
const GLARE = val('glare', '1');
const PEC = val('pec', null), JS = val('js', null), TESTDIR = val('testdir', null);   // jen pro zkoušky, aby se nepřepsala ostrá data
const LOCK = path.join(ROOT, 'out', 'ulice', ZK ? 'pec-zkouska.lock' : 'pec.lock');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function zamknout() {
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  const t0 = Date.now();
  for (;;) {
    try { fs.writeFileSync(LOCK, JSON.stringify({ pid: process.pid, cas: Date.now() }), { flag: 'wx' }); zamknout.hlaseno = false; return; }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let stary = false;
      try { stary = Date.now() - fs.statSync(LOCK).mtimeMs > 15 * 60 * 1000; } catch { /* zámek zmizel */ }
      if (stary) { try { fs.unlinkSync(LOCK); } catch { /* jiný proces */ } continue; }
      if (Date.now() - t0 > 20 * 60 * 1000) throw new Error('zámek ' + LOCK + ' se neuvolnil do 20 minut');
      if (!zamknout.hlaseno) { zamknout.hlaseno = true; console.log('PEC čekám na zámek (běží jiné pečení) ...'); }
      await sleep(3000);
    }
  }
}
function odemknout() { try { fs.unlinkSync(LOCK); } catch { /* nic */ } }

function spustPec() {
  return new Promise((resolve, reject) => {
    const args = ['-b', '-P', path.join(ROOT, 'blender', 'ulice', 'pec.py'), '--', '--exr', EXR, '--glare', GLARE];
    if (ZK) args.push('--zkouska');
    if (PEC) args.push('--out', path.resolve(ROOT, PEC));
    const p = spawn(BLENDER, args, { cwd: ROOT });
    let out = '';
    const pass = (d) => { const s = d.toString(); out += s; for (const l of s.split(/\r?\n/)) if (/^(PEC|Traceback|\s+File|\w*Error)/.test(l) || /Error|Traceback/.test(l)) console.log(l); };
    p.stdout.on('data', pass); p.stderr.on('data', pass);
    p.on('error', reject);
    p.on('close', (c) => (c === 0 && /PEC hotovo/.test(out) ? resolve() : reject(new Error('pec.py skončil s kódem ' + c))));
  });
}

async function upect() {
  const t0 = Date.now();
  await zamknout();
  try {
    console.log(`PEC start ${new Date().toLocaleTimeString('cs-CZ')} (${ZK ? 'zkouška' : EXR}, glare ${GLARE})`);
    const stamp = ZK ? 0 : (fs.existsSync(path.join(EXR, 'HOTOVO.txt')) ? fs.statSync(path.join(EXR, 'HOTOVO.txt')).mtimeMs : 0);
    await spustPec();
    const r = await bake({ zkouska: ZK, exr: EXR, masky: val('masky', '1') !== '0', pec: PEC, out: JS, testdir: TESTDIR, budget: parseFloat(val('budget', '14')), verify: val('verify', '1') !== '0' });
    console.log(`PEC celkem ${((Date.now() - t0) / 1000).toFixed(1)} s; ${r.outJs}: ${(r.size / 1048576).toFixed(2)} MB (${r.kodovani})${r.koncept ? ' KONCEPT (menší render zvětšený)' : ''}`);
    if (r.verify && !r.verify.polohaOk && !ZK) console.log('PEC !!!!! poloha lamp se liší od cíle o více než 2 px, viz VERIFY nahoře !!!!!');
    return { stamp, r };
  } finally { odemknout(); }
}

(async () => {
  if (!flag('watch')) { await upect(); return; }
  const hot = path.join(EXR, 'HOTOVO.txt');
  const cil = JS ? path.resolve(ROOT, JS) : path.join(ROOT, '_repo-push', 'repo', 'prezentace', 'deck', 'media', 'ulice', ZK ? 'ulice-data-zkouska.js' : 'ulice-data.js');
  let posledni = 0;
  try { if (fs.existsSync(cil)) posledni = fs.statSync(cil).mtimeMs; } catch { /* nic */ }
  console.log(`PEC watch: sleduji ${hot} (každých 10 s); poslední pečení ${posledni ? new Date(posledni).toLocaleTimeString('cs-CZ') : 'žádné'}`);
  for (;;) {
    try {
      if (fs.existsSync(hot)) {
        const m = fs.statSync(hot).mtimeMs;
        if (m > posledni) {
          const tStart = Date.now();
          const { r } = await upect().catch((e) => { console.log('PEC !!! pečení selhalo: ' + e.message); return {}; });
          posledni = r ? tStart : m;                  // při chybě zkusit znovu až po další změně HOTOVO.txt
        }
      }
    } catch (e) { console.log('PEC watch chyba: ' + e.message); }
    await sleep(10000);
  }
})().catch((e) => { console.error('PEC CHYBA: ' + e.message); odemknout(); process.exit(1); });
