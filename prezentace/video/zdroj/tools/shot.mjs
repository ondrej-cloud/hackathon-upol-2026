// Vyrenderuje statické snímky v headless Chrome na GPU a uloží PNG (volitelně kontaktní arch).
// Příklady:
//   node tools/shot.mjs --q "solo=buildings,ground&cam=-950,520,1350,120,30,-120,38" --t 5 --out out/test/bld.png
//   node tools/shot.mjs --q "director=1" --t 2,6,10,14,18,22,26,30 --sheet --out out/test/sheet.png
// Parametry: --q <query string> --t <časy oddělené čárkou> --out <png> [--w 1280 --h 720] [--sub 1] [--sheet] [--cols 4] [--tile 640] [--verbose] [--headful]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.bin': 'application/octet-stream', '.f32': 'application/octet-stream', '.glsl': 'text/plain', '.map': 'application/json', '.wav': 'audio/wav', '.mp4': 'video/mp4' };

export function startServer(onPost) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://x');
      if (req.method === 'POST' && onPost) return onPost(req, res, u);
      let p = decodeURIComponent(u.pathname); if (p === '/') p = '/src/index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      fs.readFile(f, (err, buf) => {
        if (err) { res.writeHead(404); return res.end('404'); }
        const type = MIME[path.extname(f).toLowerCase()] || 'application/octet-stream';
        // částečné čtení (Range) – bez něj prohlížeč neumí ve videu přeskakovat
        const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
        if (m && (m[1] || m[2])) {
          let a = m[1] ? +m[1] : buf.length - +m[2], b = m[1] && m[2] ? +m[2] : buf.length - 1;
          a = Math.max(0, a); b = Math.min(buf.length - 1, b);
          if (a > b) { res.writeHead(416, { 'Content-Range': `bytes */${buf.length}` }); return res.end(); }
          res.writeHead(206, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${b}/${buf.length}`, 'Content-Length': b - a + 1 });
          return res.end(buf.subarray(a, b + 1));
        }
        res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'Content-Length': buf.length }); res.end(buf);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

export async function launch({ w, h, headful = false } = {}) {
  return puppeteer.launch({
    executablePath: CHROME, headless: !headful, defaultViewport: { width: w, height: h, deviceScaleFactor: 1 },
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--enable-webgl', '--hide-scrollbars', '--mute-audio', '--no-first-run', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion', `--window-size=${w},${h}`, '--js-flags=--max-old-space-size=8192 --expose-gc'],
    protocolTimeout: 0,
  });
}

export function wireConsole(page, verbose) {
  page.on('console', (m) => { const ty = m.type(); const tx = m.text(); if (ty === 'error') { if (/Failed to load resource/.test(tx)) return; console.log('  [page ERROR] ' + tx.slice(0, 2500)); } else if (ty === 'warn' || ty === 'warning') { if (!/GPU stall|deprecated|nejde načíst|post\.js není/i.test(tx) || verbose) console.log('  [page warn] ' + tx.slice(0, 600)); } else if (verbose || /^\[(main|render)\]/.test(tx)) console.log('  ' + tx.slice(0, 400)); });
  page.on('pageerror', (e) => console.log('  [page EXCEPTION] ' + String(e.stack || e).slice(0, 2500)));
  page.on('requestfailed', (r) => { if (!/favicon/.test(r.url())) console.log('  [request failed] ' + r.url()); });
}

function arg(name, def) { const i = process.argv.indexOf('--' + name); if (i < 0) return def; const v = process.argv[i + 1]; return v === undefined || v.startsWith('--') ? true : v; }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const w = +arg('w', 1280), h = +arg('h', 720), sub = +arg('sub', 1), q = String(arg('q', '')), out = path.resolve(ROOT, String(arg('out', 'out/test/shot.png')));
  const times = String(arg('t', '0')).split(',').map(Number), sheet = !!arg('sheet', false), cols = +arg('cols', Math.min(4, times.length)), tile = +arg('tile', 640), verbose = !!arg('verbose', false);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const { srv, port } = await startServer();
  const browser = await launch({ w, h, headful: !!arg('headful', false) });
  let code = 0;
  try {
    const page = await browser.newPage(); wireConsole(page, verbose);
    const url = `http://127.0.0.1:${port}/${String(arg('src', 'src'))}/index.html?nolive=1&w=${w}&h=${h}${q ? '&' + q.replace(/^[?&]/, '') : ''}`;
    await page.goto(url, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction('window.__ready === true', { timeout: 240000, polling: 200 });
    const files = [];
    for (let i = 0; i < times.length; i++) {
      const r = await page.evaluate((t, o) => window.__capture(t, o), times[i], { sub });
      const buf = Buffer.from(r.url.split(',')[1], 'base64');
      const f = times.length > 1 ? out.replace(/\.png$/i, `_${String(times[i]).replace('.', 'p')}.png`) : out;
      if (!sheet || times.length === 1) fs.writeFileSync(f, buf);
      files.push({ f, buf, t: times[i] });
      console.log(`t=${times[i]}  ${r.ms.toFixed(0)} ms  calls=${r.calls} tris=${(r.tris / 1e6).toFixed(2)}M points=${(r.points / 1e6).toFixed(2)}M geos=${r.geos} tex=${r.tex}${!sheet || times.length === 1 ? '  → ' + path.relative(ROOT, f) : ''}`);
    }
    if (sheet && times.length > 1) {
      const th = Math.round(tile * h / w), rows = Math.ceil(files.length / cols);
      const comps = [];
      for (let i = 0; i < files.length; i++) {
        const img = await sharp(files[i].buf).resize(tile, th).toBuffer();
        const x = (i % cols) * tile, y = Math.floor(i / cols) * th;
        comps.push({ input: img, left: x, top: y });
        comps.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="26"><rect width="92" height="22" fill="#000" opacity=".6"/><text x="6" y="16" font-family="monospace" font-size="14" fill="#7fffd4">t=${files[i].t}</text></svg>`), left: x, top: y });
      }
      await sharp({ create: { width: tile * cols, height: th * rows, channels: 3, background: '#000' } }).composite(comps).png().toFile(out);
      console.log('arch → ' + path.relative(ROOT, out));
    }
  } catch (e) { console.log('CHYBA: ' + (e.stack || e)); code = 1; }
  await browser.close().catch(() => {}); srv.close();
  process.exit(code);
}
