// Rychlé měření jasu úseku filmu bez renderu celého videa (malé snímky přímo z motoru).
//   node tools/jas-useku.mjs 20 24.5 [29.8 33 ...] [--dt 0.1] [--q "clk=3"] [--w 480 --h 270]
// Vypíše průměrný jas (0–255, stejná škála jako tools/jas-videa.mjs) po krocích dt a největší změnu za 0,5 s a 1 s.
import sharp from 'sharp';
import { startServer, launch, wireConsole } from './shot.mjs';
const argv = process.argv.slice(2); const opt = {}; const nums = [];
for (let i = 0; i < argv.length; i++) { if (argv[i].startsWith('--')) { opt[argv[i].slice(2)] = argv[i + 1]; i++; } else nums.push(+argv[i]); }
const w = +(opt.w || 480), h = +(opt.h || 270), dt = +(opt.dt || 0.1), q = opt.q || '';
const { srv, port } = await startServer();
const browser = await launch({ w, h });
try {
  const page = await browser.newPage(); wireConsole(page, false);
  await page.goto(`http://127.0.0.1:${port}/src/index.html?nolive=1&w=${w}&h=${h}&director=1${q ? '&' + q : ''}`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.__ready === true', { timeout: 240000, polling: 200 });
  for (let r = 0; r + 1 < nums.length; r += 2) {
    const a = nums[r], b = nums[r + 1]; const ys = [];
    for (let t = a; t <= b + 1e-6; t += dt) {
      const c = await page.evaluate((tt) => window.__capture(tt, { sub: 1 }), +t.toFixed(4));
      const { data, info } = await sharp(Buffer.from(c.url.split(',')[1], 'base64')).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      let s = 0; for (let i = 0; i < data.length; i += 3) s += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      ys.push(s / (info.width * info.height));
    }
    const n05 = Math.round(0.5 / dt), n10 = Math.round(1 / dt); let d05 = 0, t05 = 0, d10 = 0, t10 = 0;
    for (let i = 0; i < ys.length; i++) { const e5 = Math.abs(ys[Math.min(ys.length - 1, i + n05)] - ys[i]), e10 = Math.abs(ys[Math.min(ys.length - 1, i + n10)] - ys[i]); if (e5 > d05) { d05 = e5; t05 = a + i * dt; } if (e10 > d10) { d10 = e10; t10 = a + i * dt; } }
    console.log(`[${a}–${b} s]  ` + ys.map((v, i) => `${(a + i * dt).toFixed(1)}:${v.toFixed(0)}`).join('  '));
    console.log(`   rozsah ${Math.min(...ys).toFixed(0)}–${Math.max(...ys).toFixed(0)}; největší změna za 0,5 s: ${d05.toFixed(0)} (od ${t05.toFixed(1)} s), za 1 s: ${d10.toFixed(0)} (od ${t10.toFixed(1)} s)`);
  }
} catch (e) { console.log('CHYBA: ' + (e.stack || e)); }
await browser.close().catch(() => {}); srv.close(); process.exit(0);
