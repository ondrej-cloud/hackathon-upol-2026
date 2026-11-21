// Zapíše do dat scény výsledky ZAMĚŘENÍ okolí fakulty (data/site/*.json):
//  • data/lamps.json  – v koridoru třídy 17. listopadu nahradí vymyšlené lampy skutečnými (příznak 1 = vysoká silniční lampa
//                       s obloukovým výložníkem, 2 = nízká lampa u chodníku s plochou LED hlavou)
//  • data/nature.json – stromy v zaměřené oblasti nahradí skutečnými polohami
//  • data/buildings.json, data/city.json – Envelopa Hub dostane příznak lm:'envelopa' (má vlastní model, obecná budova se nekreslí)
//  • data/site/lampy.json – přehled skutečných lamp v souřadnicích ulice (pro modeláře)
// Původní soubory se při prvním běhu uloží jako *.orig.json; skript jde pouštět opakovaně.
//   node tools/apply-site.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const D = (f) => path.join(ROOT, 'data', f);
const orig = (f) => { const o = D(f.replace(/\.json$/, '.orig.json')); if (!fs.existsSync(o)) fs.copyFileSync(D(f), o); return JSON.parse(fs.readFileSync(o, 'utf8')); };
const A = [750, 340], Dv = [0.502, -0.865], Rv = [0.865, 0.502];
const SW = (u, v) => [A[0] + Dv[0] * u + Rv[0] * v, A[1] + Dv[1] * u + Rv[1] * v];
const UV = (x, z) => [(x - A[0]) * Dv[0] + (z - A[1]) * Dv[1], (x - A[0]) * Rv[0] + (z - A[1]) * Rv[1]];
const r2 = (v) => Math.round(v * 100) / 100;
const site = {}; for (const k of ['jih', 'stred', 'sever', 'fakulta', 'budovy-jih']) site[k] = JSON.parse(fs.readFileSync(D('site/' + k + '.json'), 'utf8'));

// ---------- lampy ----------
// vysoké silniční lampy na východním okraji (u, v, odhad?) – ze stínů v leteckém snímku; mezi u 5 a 112 je kryjí koruny stromů → doplněný odhad
const TALL = [[-25.3, 10.6, 0], [5.4, 7.0, 0], [40.0, 6.5, 1], [76.0, 6.5, 1], [112.6, 6.3, 0], [145.3, 6.5, 0], [191.3, 6.6, 0], [243.3, 6.3, 0], [298.2, 5.8, 0], [316.7, 4.6, 0], [349.5, 5.0, 0], [405.2, 4.8, 0], [469.0, 4.5, 0], [526.3, 10.7, 1], [431.3, -7.8, 1], [454.6, -8.0, 1]];
// nízké lampy mezi chodníkem a cyklostezkou
const LOW = [[137.7, 10.7], [165.7, 10.8], [193.8, 10.8], [221.9, 10.6], [249.9, 10.7], [276.5, 12.0], [304.8, 12.3],
  [109.5, 13.0], [107.2, 40.0], [107.2, 68.0]];   // roh a severní chodník Šmeralovy (odhad podle fotky 154855 – osvětlují štít fakulty)
const seedAt = (u) => u < 245 ? 0.4884 : u < 459 ? 0.9648 : 0.9468;
const lamps0 = orig('lamps.json');
const keep = lamps0.filter(l => { const [u, v] = UV(l[0], l[1]); return !(u > -70 && u < 560 && Math.abs(v) <= 16); });
const real = [], listing = [];
for (const [u, v, est] of TALL) { const [x, z] = SW(u, v), s = v > 0 ? -1 : 1; real.push([r2(x), r2(z), 10.5, r2(s * Rv[0]), r2(s * Rv[1]), 3, seedAt(u), 1]); listing.push({ u, v, h: 10.5, typ: 'vysoká silniční, obloukový výložník nad vozovku', priznak: 1, odhad: !!est }); }
for (const [u, v] of LOW) { const [x, z] = SW(u, v); real.push([r2(x), r2(z), 5.5, r2(Rv[0]), r2(Rv[1]), 7, 0.5311, 2]); listing.push({ u, v, h: 5.5, typ: 'nízká u chodníku a cyklostezky, plochá LED hlava', priznak: 2, odhad: false }); }
fs.writeFileSync(D('lamps.json'), JSON.stringify(keep.concat(real)));
fs.writeFileSync(D('site/lampy.json'), JSON.stringify({ poznamka: 'skutečné lampy třídy 17. listopadu v souřadnicích ulice (u, v); odhad = poloha nepotvrzená (kryly ji stromy)', lampy: listing }, null, 1));
console.log(`lampy: ${lamps0.length} → ${keep.length} + ${real.length} skutečných`);

// ---------- stromy ----------
const nat0 = orig('nature.json');
const inArea = (u, v) => u > -140 && u < 570 && v >= -30 && v < 170;
const treesKeep = nat0.trees.filter(t => { const [u, v] = UV(t[0], t[1]); return !inArea(u, v); });
const add = [];
for (const k of Object.keys(site)) for (const t of (site[k].trees || [])) {
  if (!(t.r > 0) || !inArea(t.u, t.v)) continue;
  if (add.some(o => Math.hypot(o.u - t.u, o.v - t.v) < 2.5)) continue;
  add.push({ u: t.u, v: t.v, r: Math.min(9, t.r), h: t.h, kind: /conifer/i.test(t.kind || '') ? 1 : 0, shrub: /shrub/i.test(t.kind || '') });
}
let sd = 0.137; const rnd = () => { sd = (sd * 9301 + 0.2113) % 1; return sd; };
const treesNew = add.filter(t => !t.shrub).map(t => { const [x, z] = SW(t.u, t.v); const h = t.h > 3 ? Math.min(24, t.h) : Math.max(6, Math.min(22, 2.5 * t.r + 4)); return [r2(x), r2(z), r2(h), r2(t.r), Math.round(rnd() * 1000) / 1000, t.kind]; });
fs.writeFileSync(D('nature.json'), JSON.stringify({ ...nat0, trees: treesKeep.concat(treesNew) }));
console.log(`stromy: ${nat0.trees.length} → ${treesKeep.length} + ${treesNew.length} zaměřených (keřů vynecháno ${add.filter(t => t.shrub).length})`);

// ---------- Envelopa Hub jako dominanta ----------
const B0 = orig('buildings.json'), city0 = orig('city.json');
const bl = Array.isArray(B0) ? B0 : B0.buildings;
const env = bl.filter(b => /Envelopa Hub/i.test(b.n || '')).sort((a, b) => (b.a || 0) - (a.a || 0))[0];
if (env) {
  env.lm = 'envelopa';
  // půdorys u země podle zaměření (obdélník 50,6 × 26 m) – rohy v souřadnicích ulice
  const corners = [[111.0, 105.7], [124.2, 128.0], [80.5, 153.9], [67.4, 131.5]].map(([u, v]) => SW(u, v).map(r2));
  city0.landmarks.envelopa = { x: env.c[0], z: env.c[1], pts: env.p, rect: corners.flat(), name: 'Envelopa Hub', approx: false, storeys: 4, h: 15.5 };
  console.log('Envelopa Hub: střed', env.c, 'výška v datech', env.h, '→ příznak lm:envelopa');
} else console.log('!! Envelopa Hub v budovách nenalezen');
fs.writeFileSync(D('buildings.json'), JSON.stringify(B0));
fs.writeFileSync(D('city.json'), JSON.stringify(city0));
