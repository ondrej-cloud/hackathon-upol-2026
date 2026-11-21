// Projde prezentaci ve skutečném čase v prohlížeči bez okna: mačká klávesy, čeká a fotí. Na rozdíl od --virtual-time-budget
// běží přechody a animace doopravdy, takže jdou vyfotit i uprostřed.
// Použití: node tools/prohlizec.mjs <adresa> <akce…>   akce: cekej:800 · mezernik · zpet · stav · foto:cesta.png · [--gpu]
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [url, ...akce] = process.argv.slice(2);
const port = 9300 + Math.floor(Math.random() * 400), profil = mkdtempSync(join(tmpdir(), 'prohlizec-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profil}`,
  '--window-size=1920,1080', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', ...(akce.includes('--gpu') ? ['--use-angle=metal'] : ['--disable-gpu']), 'about:blank'], { stdio: 'ignore' });
/* úklid: profil prohlížeče má přes 50 MB a dřív po každém spuštění zůstával v dočasné složce (za večer zaplnil disk) */
const uklid = () => { try { chrome.kill('SIGKILL'); } catch (e) {} try { rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 }); } catch (e) {} };
process.on('exit', uklid);
process.on('SIGINT', () => process.exit(130)); process.on('SIGTERM', () => process.exit(143));
process.on('uncaughtException', e => { console.error(String(e && e.stack || e)); process.exit(1); });
process.on('unhandledRejection', e => { console.error(String(e && e.stack || e)); process.exit(1); });
const cekej = ms => new Promise(r => setTimeout(r, ms));
let cil;
for (let i = 0; i < 50 && !cil; i++) { await cekej(150); try { cil = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch (e) {} }
const ws = new WebSocket(cil.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const ceka = new Map(), chyby = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && ceka.has(m.id)) { ceka.get(m.id)(m.result); ceka.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') chyby.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') chyby.push(m.params.args.map(a => a.value || a.description).join(' ')); };
const posli = (method, params = {}) => new Promise(r => { ceka.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
await posli('Runtime.enable'); await posli('Page.enable');
await posli('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await posli('Page.navigate', { url }); await cekej(1500);
const klavesa = async (key, code, kc) => { for (const type of ['keyDown', 'keyUp']) await posli('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: kc, nativeVirtualKeyCode: kc }); };
for (const a of akce) {
  if (a.startsWith('cekej:')) await cekej(+a.slice(6));
  else if (a === 'mezernik') await klavesa(' ', 'Space', 32);
  else if (a === 'zpet') await klavesa('ArrowLeft', 'ArrowLeft', 37);
  else if (a === 'stav') { const r = await posli('Runtime.evaluate', { expression: "location.hash + ' | aktivní: ' + (document.querySelector('.slajd.aktivni') || {}).id + ' k=' + ((document.querySelector('.slajd.aktivni') || {}).dataset || {}).k + ' | načteno před ' + Math.round(performance.now()) + ' ms'", returnByValue: true }); console.log('  ', r.result.value); }
  else if (a.startsWith('foto:')) { const r = await posli('Page.captureScreenshot', { format: 'png' }); writeFileSync(a.slice(5), Buffer.from(r.data, 'base64')); }
}
const stav = await posli('Runtime.evaluate', { expression: 'location.hash', returnByValue: true });
console.log('konec na', stav.result.value, '| chyb v konzoli:', chyby.length, chyby.slice(0, 5).map(c => String(c).slice(0, 160)));
ws.close(); chrome.kill();
process.exit(0);
