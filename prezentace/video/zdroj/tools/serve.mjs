// Živá verze v prohlížeči:  node tools/serve.mjs  → otevře http://127.0.0.1:8123/  (mezerník = pauza, ←/→ posun, R od začátku, F celá obrazovka)
import { startServer } from './shot.mjs';
import http from 'node:http';
import { exec } from 'node:child_process';
const NOOPEN = process.argv.includes('--no-open');
const want = +(process.argv.find(a => /^[0-9]+$/.test(a)) || 8123);
const { srv } = await startServer();
const port0 = srv.address().port;
// přesměrování na pevný port kvůli pohodlí (když je volný)
const proxy = http.createServer((req, res) => { const r = http.request({ host: '127.0.0.1', port: port0, path: req.url, method: req.method, headers: req.headers }, (rr) => { res.writeHead(rr.statusCode, rr.headers); rr.pipe(res); }); req.pipe(r); r.on('error', () => { res.writeHead(502); res.end(); }); });
proxy.on('error', () => { console.log(`Port ${want} je obsazený – otevřete http://127.0.0.1:${port0}/`); if (!NOOPEN) exec(`start "" "http://127.0.0.1:${port0}/"`); });
proxy.listen(want, '127.0.0.1', () => { const url = `http://127.0.0.1:${want}/`; console.log('Živá verze běží na ' + url + '   (Ctrl+C ukončí)'); console.log('Ovládání: mezerník = pauza · ←/→ = posun o 0,5 s (se Shift o 5 s) · R = od začátku · F = celá obrazovka'); console.log('Parametry: ?info=0 skryje stavový řádek · ?loop=0 nezačínat znovu · ?t=24 začít od 24. sekundy'); if (!NOOPEN) exec(`start "" "${url}?info=0&w=1600&h=900"`); });
