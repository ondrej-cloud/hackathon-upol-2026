// Prohlížeč bez okna pro zkoušení aplikace ve skutečném čase (Windows i Mac): otevře adresu, mačká klávesy, hýbe myší, čeká, fotí, měří.
// Na rozdíl od --virtual-time-budget běží přechody a animace doopravdy. Profil prohlížeče je v dočasné složce a po běhu se smaže.
//
// Použití:  node nastroje/prohlizec.mjs <adresa> [--gpu] [--okno=1440x900] [--redukce] <akce…>
//   --gpu           vykreslovat grafickou kartou (jinak pomalé softwarové vykreslování; pro WebGL a měření výkonu vždy --gpu)
//   --okno=ŠxV      velikost okna, výchozí 1920x1080
//   --redukce       předstírat prefers-reduced-motion
//   --tisk          vykreslit stránku tak, jak půjde na papír (@media print); foť s --okno=794x1123 (A4)
//   --telefon       telefon: okno 390x844, dotykové ovládání, prohlížeč se hlásí jako iPhone (snímky mají dvojnásobné rozlišení)
// Akce (po řadě):
//   cekej:800               počká 800 ms
//   foto:cesta.png          snímek obrazovky
//   klavesa:Escape          stisk klávesy (jméno jako KeyboardEvent.key: Escape, Enter, ArrowLeft, 1, /, " " …)
//   text:tovarni            napíše text do zaměřeného pole
//   mys:x,y                 pohyb myši
//   klik:x,y  dvojklik:x,y  kliknutí
//   tah:x1,y1,x2,y2         tažení levým tlačítkem
//   kolo:x,y,delta          kolečko myši (delta > 0 oddaluje)
//   tuk:x,y                 klepnutí prstem (jen s --telefon)
//   tahprst:x1,y1,x2,y2     tažení jedním prstem
//   stah:x,y,meritko        dva prsty: meritko > 1 přiblíží, < 1 oddálí
//   vyraz:<js>              vyhodnotí výraz na stránce a vypíše hodnotu
//   snimky:3000             změří počet snímků za vteřinu během 3 s
//   profil:8000             8 s měří, které funkce berou čas procesoru
// Na konci vypíše chyby a varování z konzole stránky. Návratový kód 1, když se prohlížeč nespustí.
// Naráz běží nejvýš dva prohlížeče (počítač má málo paměti a zkouší na něm víc agentů): další spuštění počká ve frontě, až se místo uvolní.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, existsSync, mkdirSync, statSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

const argumenty = process.argv.slice(2), url = argumenty[0];
const volby = argumenty.filter(a => a.startsWith('--')), akce = argumenty.slice(1).filter(a => !a.startsWith('--'));
const telefon = volby.includes('--telefon');
const okno = (volby.find(v => v.startsWith('--okno=')) || (telefon ? '--okno=390x844' : '--okno=1920x1080')).slice(7).split('x').map(Number);
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(existsSync);
if (!url || !CHROME) { console.log(url ? 'Chrome nenalezen' : 'chybí adresa'); process.exit(1); }

const cekej = ms => new Promise(r => setTimeout(r, ms));
/* fronta: místo je složka v dočasném adresáři (vytvoření složky je nedělitelné); místo po spadlém běhu se uvolní samo po 3 minutách bez známky života */
const ZAMKY = join(tmpdir(), 'svetlo-prohlizec-fronta'), MIST = 2; mkdirSync(ZAMKY, { recursive: true });
let zamek = null;
for (let pokus = 0; !zamek; pokus++) {
  for (let i = 0; i < MIST && !zamek; i++) {
    const z = join(ZAMKY, 'misto-' + i);
    try { mkdirSync(z); zamek = z; } catch (e) { try { if (Date.now() - statSync(z).mtimeMs > 180000) rmSync(z, { recursive: true, force: true }); } catch (e2) {} }
  }
  if (!zamek) {
    if (pokus === 0) console.log('  čekám ve frontě na prohlížeč (běží jiné zkoušky)…');
    if (pokus > 720) { console.log('prohlížeč je obsazený déle než 6 minut, zkus to znovu'); process.exit(1); }
    await cekej(500);
  }
}
setInterval(() => { try { utimesSync(zamek, new Date(), new Date()); } catch (e) {} }, 20000).unref();
process.on('exit', () => { try { rmSync(zamek, { recursive: true, force: true }); } catch (e) {} });
const port = 9300 + Math.floor(Math.random() * 600), profil = mkdtempSync(join(tmpdir(), 'prohlizec-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profil}`, `--window-size=${okno[0]},${okno[1]}`,
  '--hide-scrollbars', '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files',
  ...(volby.includes('--gpu') ? [] : ['--disable-gpu']), 'about:blank'], { stdio: 'ignore' });
const uklid = async kod => { try { chrome.kill(); } catch (e) {} await cekej(400); try { rmSync(profil, { recursive: true, force: true }); } catch (e) {} process.exit(kod); };

let cil;
for (let i = 0; i < 60 && !cil; i++) { await cekej(150); try { cil = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch (e) {} }
if (!cil) { console.log('prohlížeč se nespustil'); await uklid(1); }
const ws = new WebSocket(cil.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const ceka = new Map(), chyby = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && ceka.has(m.id)) { ceka.get(m.id)(m.result || {}); ceka.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') chyby.push('chyba: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) chyby.push(m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description).join(' '));
};
const posli = (method, params = {}) => new Promise(r => { ceka.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const vyraz = async js => (await posli('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true })).result?.value;
await posli('Runtime.enable'); await posli('Page.enable');
await posli('Emulation.setDeviceMetricsOverride', { width: okno[0], height: okno[1], deviceScaleFactor: telefon ? 2 : 1, mobile: telefon });
if (telefon) {
  await posli('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await posli('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
}
if (volby.includes('--redukce') || volby.includes('--tisk')) await posli('Emulation.setEmulatedMedia', { media: volby.includes('--tisk') ? 'print' : '', features: volby.includes('--redukce') ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] });
await posli('Page.navigate', { url }); await cekej(1500);

const KODY = { ' ': ['Space', 32], Enter: ['Enter', 13], Escape: ['Escape', 27], Tab: ['Tab', 9], Backspace: ['Backspace', 8],
  ArrowLeft: ['ArrowLeft', 37], ArrowUp: ['ArrowUp', 38], ArrowRight: ['ArrowRight', 39], ArrowDown: ['ArrowDown', 40] };
const klavesa = async key => {
  const [code, kc] = KODY[key] || [key.length === 1 && /[a-z]/i.test(key) ? 'Key' + key.toUpperCase() : /\d/.test(key) ? 'Digit' + key : key, key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0];
  const text = key.length === 1 ? key : key === 'Enter' ? '\r' : undefined;
  await posli('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key, code, windowsVirtualKeyCode: kc, nativeVirtualKeyCode: kc, text });
  await posli('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: kc, nativeVirtualKeyCode: kc });
};
const mys = (type, x, y, dalsi = {}) => posli('Input.dispatchMouseEvent', { type, x, y, ...dalsi });
const cisla = s => s.split(',').map(Number);

for (const a of akce) {
  const [co, ...zb] = a.split(':'), arg = zb.join(':');
  if (co === 'cekej') await cekej(+arg);
  else if (co === 'mezernik') await klavesa(' ');
  else if (co === 'zpet') await klavesa('ArrowLeft');
  else if (co === 'klavesa') await klavesa(arg);
  else if (co === 'text') await posli('Input.insertText', { text: arg });
  else if (co === 'mys') { const [x, y] = cisla(arg); await mys('mouseMoved', x, y); }
  else if (co === 'klik' || co === 'dvojklik') {
    const [x, y] = cisla(arg); await mys('mouseMoved', x, y);
    for (let n = 1; n <= (co === 'klik' ? 1 : 2); n++) { await mys('mousePressed', x, y, { button: 'left', clickCount: n }); await mys('mouseReleased', x, y, { button: 'left', clickCount: n }); }
  }
  else if (co === 'tah') {
    const [x1, y1, x2, y2] = cisla(arg); await mys('mouseMoved', x1, y1); await mys('mousePressed', x1, y1, { button: 'left', clickCount: 1 });
    for (let k = 1; k <= 12; k++) { await mys('mouseMoved', x1 + (x2 - x1) * k / 12, y1 + (y2 - y1) * k / 12, { button: 'left', buttons: 1 }); await cekej(16); }
    await mys('mouseReleased', x2, y2, { button: 'left', clickCount: 1 });
  }
  else if (co === 'tuk') { const [x, y] = cisla(arg); await posli('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await cekej(40); await posli('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  else if (co === 'tahprst') {
    const [x1, y1, x2, y2] = cisla(arg); await posli('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
    for (let k = 1; k <= 12; k++) { await posli('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * k / 12, y: y1 + (y2 - y1) * k / 12 }] }); await cekej(16); }
    await posli('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  else if (co === 'stah') { const [x, y, m] = cisla(arg); await posli('Input.synthesizePinchGesture', { x, y, scaleFactor: m, relativeSpeed: 600, gestureSourceType: 'touch' }); }
  else if (co === 'kolo') { const [x, y, d] = cisla(arg); await mys('mouseWheel', x, y, { deltaX: 0, deltaY: d }); }
  else if (co === 'vyraz') console.log('  ' + arg.slice(0, 70) + ' =>', JSON.stringify(await vyraz(arg)));
  else if (co === 'snimky') console.log('  snímků za vteřinu:', await vyraz(`new Promise(r => { let n = 0; const t0 = performance.now(); (function t() { n++; performance.now() - t0 < ${+arg} ? requestAnimationFrame(t) : r((n * 1000 / (performance.now() - t0)).toFixed(1)); })(); })`));
  else if (co === 'foto') { const r = await posli('Page.captureScreenshot', { format: 'png' }); mkdirSync(dirname(arg), { recursive: true }); writeFileSync(arg, Buffer.from(r.data, 'base64')); console.log('  foto', arg); }
  else if (co === 'profil') {
    await posli('Profiler.enable'); await posli('Profiler.setSamplingInterval', { interval: 500 }); await posli('Profiler.start');
    await cekej(+arg);
    const { profile } = await posli('Profiler.stop'), cas = new Map(), jmeno = new Map();
    for (const n of profile.nodes) jmeno.set(n.id, (n.callFrame.functionName || '(anonymní)') + ' · ' + (n.callFrame.url.split('/').pop() || '-'));
    profile.samples.forEach((s, i) => cas.set(jmeno.get(s), (cas.get(jmeno.get(s)) || 0) + (profile.timeDeltas[i] || 0)));
    const radky = [...cas.entries()].filter(([k]) => !k.startsWith('(idle)')).sort((p, q) => q[1] - p[1]);
    const prace = radky.filter(([k]) => !k.startsWith('(program)')).reduce((x, [, v]) => x + v, 0);
    console.log(`  profil ${arg} ms: skripty ${(prace / 1000).toFixed(0)} ms = ${(100 * prace / 1000 / +arg).toFixed(1)} % času`);
    radky.slice(0, 9).forEach(([k, v]) => console.log('     ' + (v / 1000).toFixed(0).padStart(6) + ' ms  ' + k));
  }
  else console.log('  neznámá akce:', a);
}
console.log('konzole stránky:', chyby.length ? chyby.length + ' hlášení' : 'bez chyb', chyby.slice(0, 8).map(c => String(c).slice(0, 220)));
ws.close(); await uklid(0);
