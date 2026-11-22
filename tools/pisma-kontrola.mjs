// Kontrola písem: projde všechny snímky a kroky prezentace dvakrát (písmo počítače, na Macu SF Pro, a přibalený Inter přes ?pismo=inter)
// a porovná polohu a rozměr každého viditelného textu. Hlásí text, který přeteče plátno 1920 × 1080, zalomí se na jiný počet řádků
// nebo se výrazně rozšíří. Použití: node tools/pisma-kontrola.mjs http://127.0.0.1:8791/index.html [zprava.json]
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [zaklad, vystup] = process.argv.slice(2);
const port = 9300 + Math.floor(Math.random() * 400), profil = mkdtempSync(join(tmpdir(), 'prohlizec-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profil}`,
  '--window-size=1920,1080', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', '--use-angle=metal', 'about:blank'], { stdio: 'ignore' });
const uklid = () => { try { chrome.kill('SIGKILL'); } catch (e) {} try { rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 }); } catch (e) {} };
process.on('exit', uklid); process.on('SIGINT', () => process.exit(130)); process.on('SIGTERM', () => process.exit(143));
const cekej = ms => new Promise(r => setTimeout(r, ms));
let cil;
for (let i = 0; i < 50 && !cil; i++) { await cekej(150); try { cil = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch (e) {} }
const ws = new WebSocket(cil.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const ceka = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && ceka.has(m.id)) { ceka.get(m.id)(m.result); ceka.delete(m.id); } };
const posli = (method, params = {}) => new Promise(r => { ceka.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const vyhodnot = async vyraz => (await posli('Runtime.evaluate', { expression: vyraz, returnByValue: true })).result.value;
await posli('Runtime.enable'); await posli('Page.enable');
await posli('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await posli('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });   /* konečné stavy bez čekání na animace */

const otevri = async (dotaz, hash, ms) => { await posli('Page.navigate', { url: 'about:blank' }); await cekej(120); await posli('Page.navigate', { url: `${zaklad}?${dotaz}#${hash}` }); await cekej(ms); };
/* seznam snímků a kroků z první stránky */
await otevri('x=1', '1', 2500);
const snimky = await vyhodnot("JSON.stringify([...document.querySelectorAll('.slajd')].map(s => ({ id: s.id, kroku: +(s.dataset.kroky || 0) })))").then(JSON.parse);
const MER = `(() => { const s = document.querySelector('.slajd.aktivni'); if (!s) return '[]';
  const ven = []; const vidim = e => { for (let x = e; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } return true; };
  s.querySelectorAll('h1, h2, p, li, small, span, b, div').forEach(e => {
    const vlastni = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim();
    if (!vlastni || !vidim(e)) return; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const c = getComputedStyle(e), lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.2;
    ven.push({ kdo: e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).join('.') : ''), text: vlastni.slice(0, 48),
      x: Math.round(r.left), y: Math.round(r.top), s: Math.round(r.width), v: Math.round(r.height), radku: Math.max(1, Math.round(r.height / lh)), pismo: parseFloat(c.fontSize) }); });
  return JSON.stringify({ rodina: getComputedStyle(document.body).fontFamily.slice(0, 40), prvky: ven }); })()`;
const stavy = []; snimky.forEach((s, n) => { for (let k = 0; k <= s.kroku; k++) stavy.push({ n: n + 1, k, id: s.id }); });
const mereni = { sf: {}, inter: {} }; let rodiny = {};
for (const [jmeno, dotaz] of [['sf', 'x=1'], ['inter', 'pismo=inter']]) {
  for (const st of stavy) {
    await otevri(dotaz, st.k ? `${st.n}.${st.k}` : `${st.n}`, 1700);
    const m = JSON.parse(await vyhodnot(MER) || '{}'); mereni[jmeno][`${st.n}.${st.k}`] = m.prvky || []; rodiny[jmeno] = m.rodina;
  }
  console.error(`${jmeno}: ${stavy.length} stavů změřeno (${rodiny[jmeno]})`);
}
/* porovnání */
const nalezy = [];
for (const st of stavy) {
  const klic = `${st.n}.${st.k}`, A = mereni.sf[klic], B = mereni.inter[klic];
  const najdi = (pole, p) => pole.find(q => q.kdo === p.kdo && q.text === p.text);
  for (const [jm, pole] of [['SF', A], ['Inter', B]]) for (const p of pole) {
    if (p.x + p.s > 1920 + 2 || p.x < -2 || p.y + p.v > 1080 + 2 || p.y < -2) nalezy.push({ snimek: klic, id: st.id, druh: 'mimo plátno (' + jm + ')', kdo: p.kdo, text: p.text, x: p.x, y: p.y, s: p.s, v: p.v });
  }
  for (const p of A) {
    const q = najdi(B, p); if (!q) { nalezy.push({ snimek: klic, id: st.id, druh: 'v Interu chybí nebo má jiný text', kdo: p.kdo, text: p.text }); continue; }
    if (q.radku !== p.radku) nalezy.push({ snimek: klic, id: st.id, druh: `jiný počet řádků: SF ${p.radku}, Inter ${q.radku}`, kdo: p.kdo, text: p.text, sf: p.s + '×' + p.v, inter: q.s + '×' + q.v });
    else if (p.pismo >= 28 && Math.abs(q.s - p.s) > Math.max(24, p.s * 0.06)) nalezy.push({ snimek: klic, id: st.id, druh: `šířka se liší o ${q.s - p.s} px`, kdo: p.kdo, text: p.text, sf: p.s, inter: q.s });
    else if (Math.abs(q.y - p.y) > 14 || Math.abs(q.x - p.x) > 30) nalezy.push({ snimek: klic, id: st.id, druh: `posun o ${q.x - p.x}, ${q.y - p.y} px`, kdo: p.kdo, text: p.text });
  }
}
const zprava = { rodiny, stavu: stavy.length, textu: Object.values(mereni.sf).reduce((a, p) => a + p.length, 0), nalezy };
if (vystup) writeFileSync(vystup, JSON.stringify(zprava, null, 1));
console.log(`stavů ${zprava.stavu}, textů ${zprava.textu}, nálezů ${nalezy.length}; písma: ${JSON.stringify(rodiny)}`);
const souhrn = {}; nalezy.forEach(n => { const k = n.snimek + ' ' + n.id; (souhrn[k] = souhrn[k] || []).push(`${n.druh} · ${n.kdo} „${n.text}“`); });
Object.keys(souhrn).slice(0, 60).forEach(k => { console.log(k); souhrn[k].slice(0, 6).forEach(r => console.log('   ' + r.slice(0, 200))); if (souhrn[k].length > 6) console.log(`   … a dalších ${souhrn[k].length - 6}`); });
ws.close(); chrome.kill();
