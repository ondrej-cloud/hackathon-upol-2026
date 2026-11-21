// Zpracuje surová OSM data (data/raw) do kompaktních JSON souborů pro render (data/*.json).
// Souřadnice: lokální metry, X = východ, Z = jih (sever = −Z), Y = nahoru. Počátek = Horní náměstí.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, 'data', 'raw'), OUT = path.join(ROOT, 'data');
const lat0 = 49.5938, lon0 = 17.2509, D2R = Math.PI / 180, RE = 6378137;
const kx = Math.cos(lat0 * D2R) * RE * D2R, kz = RE * D2R;
const P = (g) => [(g.lon - lon0) * kx, -(g.lat - lat0) * kz];
const LL = (lat, lon) => P({ lat, lon });
const r2 = (v) => Math.round(v * 100) / 100;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const readRaw = (n) => { try { return JSON.parse(fs.readFileSync(path.join(RAW, n + '.json'), 'utf8')).elements || []; } catch { console.warn('!! chybí raw/' + n); return []; } };
const seedOf = (id, salt = 0) => { let a = (Math.imul((Number(id) % 4294967296) | 0, 0x9E3779B1) + Math.imul(salt + 1, 0x85EBCA6B)) >>> 0; a ^= a >>> 15; a = Math.imul(a, 0x2C1B3C6D) >>> 0; a ^= a >>> 12; a = Math.imul(a, 0x297A2D39) >>> 0; a ^= a >>> 15; return (a >>> 0) / 4294967296; };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const num = (s) => { if (s == null) return NaN; const m = String(s).replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; };

// ---------- geometrie ----------
const areaOf = (p) => { let a = 0; for (let i = 0, n = p.length; i < n; i++) { const u = p[i], v = p[(i + 1) % n]; a += u[0] * v[1] - v[0] * u[1]; } return a / 2; };
function centroidOf(p) { let a = 0, cx = 0, cz = 0; for (let i = 0, n = p.length; i < n; i++) { const u = p[i], v = p[(i + 1) % n], f = u[0] * v[1] - v[0] * u[1]; a += f; cx += (u[0] + v[0]) * f; cz += (u[1] + v[1]) * f; } a *= 0.5; if (Math.abs(a) < 1e-6) { let sx = 0, sz = 0; for (const u of p) { sx += u[0]; sz += u[1]; } return [sx / p.length, sz / p.length]; } return [cx / (6 * a), cz / (6 * a)]; }
const same = (a, b) => Math.abs(a[0] - b[0]) < 0.02 && Math.abs(a[1] - b[1]) < 0.02;
function cleanRing(pts, tol = 0.12) { // odstraní duplicity a téměř kolineární body
  let p = []; for (const q of pts) if (!p.length || !same(p[p.length - 1], q)) p.push(q);
  if (p.length > 1 && same(p[0], p[p.length - 1])) p.pop();
  let changed = true;
  while (changed && p.length > 3) { changed = false; for (let i = 0; i < p.length && p.length > 3; i++) { const a = p[(i - 1 + p.length) % p.length], b = p[i], c = p[(i + 1) % p.length]; const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); const d = L < 1e-6 ? Math.hypot(b[0] - a[0], b[1] - a[1]) : Math.abs((b[0] - a[0]) * dz - (b[1] - a[1]) * dx) / L; if (d < tol) { p.splice(i, 1); changed = true; i--; } } }
  return p;
}
function dpLine(pts, tol) { if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]]; while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const A = pts[a], B = pts[b], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) || 1e-9; for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - A[0]) * dz - (pts[i][1] - A[1]) * dx) / L; if (d > md) { md = d; mi = i; } } if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } } return pts.filter((_, i) => keep[i]); }
function pip(x, z, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function stitch(ways) { const rings = [], pool = ways.filter(w => w.length > 1).map(w => w.slice()); while (pool.length) { let cur = pool.pop(), guard = 0; while (!same(cur[0], cur[cur.length - 1]) && guard++ < 2000) { let found = false; for (let i = 0; i < pool.length; i++) { const w = pool[i], e = cur[cur.length - 1]; if (same(w[0], e)) { cur = cur.concat(w.slice(1)); pool.splice(i, 1); found = true; break; } if (same(w[w.length - 1], e)) { cur = cur.concat(w.slice(0, -1).reverse()); pool.splice(i, 1); found = true; break; } } if (!found) break; } if (cur.length >= 4 && same(cur[0], cur[cur.length - 1])) rings.push(cur.slice(0, -1)); } return rings; }
const flat = (p) => { const o = new Array(p.length * 2); for (let i = 0; i < p.length; i++) { o[2 * i] = r2(p[i][0]); o[2 * i + 1] = r2(p[i][1]); } return o; };
const lenOf = (p) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
function obbOf(pts) { // minimální ohraničující obdélník (zkouší směry hran)
  let best = null; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); const c = Math.cos(ang), s = Math.sin(ang); let mnU = 1e9, mxU = -1e9, mnV = 1e9, mxV = -1e9; for (const q of pts) { const u = q[0] * c + q[1] * s, v = -q[0] * s + q[1] * c; mnU = Math.min(mnU, u); mxU = Math.max(mxU, u); mnV = Math.min(mnV, v); mxV = Math.max(mxV, v); } const A = (mxU - mnU) * (mxV - mnV); if (!best || A < best.A) { const cu = (mnU + mxU) / 2, cv = (mnV + mxV) / 2; let len = mxU - mnU, wid = mxV - mnV, an = ang; if (wid > len) { [len, wid] = [wid, len]; an += Math.PI / 2; } best = { A, cx: r2(cu * c - cv * s), cz: r2(cu * s + cv * c), angle: Math.round(an * 1e4) / 1e4, len: r2(len), wid: r2(wid) }; } }
  delete best.A; return best; }
// polygon(y) z way/relation
function polysOf(el) { const out = []; if (el.type === 'way' && el.geometry && el.geometry.length >= 4) { const g = el.geometry.map(P); if (same(g[0], g[g.length - 1])) out.push({ outer: g.slice(0, -1), holes: [] }); } else if (el.type === 'relation' && el.members) { const outers = stitch(el.members.filter(m => m.type === 'way' && m.geometry && m.role !== 'inner').map(m => m.geometry.map(P))); const inners = stitch(el.members.filter(m => m.type === 'way' && m.geometry && m.role === 'inner').map(m => m.geometry.map(P))); for (const o of outers) out.push({ outer: o, holes: inners.filter(h => pip(h[0][0], h[0][1], o)) }); } return out; }

// ---------- staré město (elipsa) ----------
const OLD = { cx: 190, cz: -80, a: 680, b: 400, rot: -0.44 };
function inOldTown(x, z) { const dx = x - OLD.cx, dz = z - OLD.cz, c = Math.cos(OLD.rot), s = Math.sin(OLD.rot); const u = dx * c + dz * s, v = -dx * s + dz * c; return (u * u) / (OLD.a * OLD.a) + (v * v) / (OLD.b * OLD.b) < 1; }

// =====================================================================================
// SILNICE
// =====================================================================================
const HCLS = { motorway: 0, motorway_link: 0, trunk: 0, trunk_link: 0, primary: 1, primary_link: 1, secondary: 2, secondary_link: 2, tertiary: 3, tertiary_link: 3, residential: 4, unclassified: 4, living_street: 4, service: 5, pedestrian: 6, footway: 7, path: 7, cycleway: 7, steps: 7, track: 7 };
const HWID = [14, 12, 10, 8.5, 6.5, 4, 5.5, 2.2];
const EVENT = { x: -420, z: -380, r: 430 }; // okolí zimního stadionu (večer s hokejem: 5× víc aut, netlumí se)
const REL = readRaw('relations').filter(e => e.type === 'relation' && e.members && e.members.some(m => m.geometry));
const relT = (f) => REL.filter(e => f(e.tags || {}));
const rawH = readRaw('highways');
const roads = [], plazas = [], drivable = [];
for (const el of rawH) {
  const t = el.tags || {}; const cls = HCLS[t.highway]; if (cls === undefined || !el.geometry || el.geometry.length < 2) continue;
  const g = el.geometry.map(P);
  const closed = g.length >= 4 && same(g[0], g[g.length - 1]);
  if (closed && t.area === 'yes' && g.length >= 4) { const ring = cleanRing(g.slice(0, -1), 0.1); if (ring.length >= 3 && Math.abs(areaOf(ring)) > 30) plazas.push({ id: el.id, p: flat(ring), holes: [], n: t.name || '', k: t.highway }); continue; }
  if (t.area === 'yes') continue;
  const lanes = num(t.lanes);
  const w = cls <= 4 && lanes > 0 ? clamp(lanes * 3.25 + 0.5, 4, 22) : HWID[cls];
  const ow = (t.oneway === 'yes' || t.oneway === '1' || t.oneway === 'true' || t.junction === 'roundabout' || t.highway === 'motorway') ? 1 : (t.oneway === '-1' || t.oneway === 'reverse') ? -1 : 0;
  let seed = Math.min(0.9998, Math.round(seedOf(el.id, 1) * 1e4) / 1e4);
  { let inEv = false; for (const q of g) if (Math.hypot(q[0] - EVENT.x, q[1] - EVENT.z) < EVENT.r) { inEv = true; break; } if (inEv && cls <= 4) seed = Math.round((seed + 0.00005) * 1e5) / 1e5; }
  const tu = (t.tunnel && t.tunnel !== 'no') || t.covered === 'yes' ? 1 : 0, br = t.bridge && t.bridge !== 'no' ? 1 : 0;
  const s = dpLine(g, cls >= 7 ? 0.5 : 0.25);
  const rec = { id: el.id, c: cls, w: r2(w), p: flat(s), s: seed, l: r2(lenOf(g)), ow, br, tu };
  if (t.name) rec.n = t.name;
  if (t.lit === 'yes') rec.lit = 1;
  roads.push(rec);
  if (cls <= 4 && !tu) drivable.push({ el, g, cls, w, ow, seed, nodes: el.geometry.map(q => q.lat.toFixed(7) + ',' + q.lon.toFixed(7)) });
}
for (const el of [...readRaw('plazas').filter(e => e.type === 'way'), ...relT(t => t.highway === 'pedestrian' || t.place === 'square')]) { const t = el.tags || {}; for (const pg of polysOf(el)) { const ring = cleanRing(pg.outer, 0.1); if (ring.length >= 3 && Math.abs(areaOf(ring)) > 30) plazas.push({ id: el.id, p: flat(ring), holes: pg.holes.map(h => flat(cleanRing(h, 0.1))), n: t.name || '', k: t.highway || t.place || 'square' }); } }
console.log(`silnice: ${roads.length}, náměstí/plochy: ${plazas.length}`);

// mřížka úseků silnic (pro "nejbližší silnici")
const RC = 60, roadGrid = new Map();
const rkey = (ix, iz) => ix * 100003 + iz;
roads.forEach((r, ri) => { if (r.c > 6 || r.tu) return; const p = r.p; for (let i = 0; i + 3 < p.length; i += 2) { const x0 = p[i], z0 = p[i + 1], x1 = p[i + 2], z1 = p[i + 3]; const ax = Math.floor(Math.min(x0, x1) / RC), bx = Math.floor(Math.max(x0, x1) / RC), az = Math.floor(Math.min(z0, z1) / RC), bz = Math.floor(Math.max(z0, z1) / RC); for (let ix = ax; ix <= bx; ix++) for (let iz = az; iz <= bz; iz++) { const k = rkey(ix, iz); let a = roadGrid.get(k); if (!a) roadGrid.set(k, a = []); a.push(ri, x0, z0, x1, z1); } } });
function nearestRoad(x, z, maxD = 70) { const ix = Math.floor(x / RC), iz = Math.floor(z / RC); let best = maxD, bi = -1; for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const a = roadGrid.get(rkey(ix + dx, iz + dz)); if (!a) continue; for (let i = 0; i < a.length; i += 5) { const x0 = a[i + 1], z0 = a[i + 2], x1 = a[i + 3], z1 = a[i + 4]; const vx = x1 - x0, vz = z1 - z0, L2 = vx * vx + vz * vz || 1e-9; const t = clamp(((x - x0) * vx + (z - z0) * vz) / L2, 0, 1); const d = Math.hypot(x - (x0 + vx * t), z - (z0 + vz * t)) - roads[a[i]].w * 0.5 + (roads[a[i]].c >= 5 ? 6 : 0); if (d < best) { best = d; bi = a[i]; } } } return bi; }

// =====================================================================================
// BUDOVY
// =====================================================================================
const CAT = { house: 0, detached: 0, semidetached_house: 0, terrace: 0, bungalow: 0, villa: 0, cabin: 0, farm: 0, apartments: 1, residential: 1, dormitory: 1, hotel: 1, commercial: 2, office: 2, retail: 2, supermarket: 2, civic: 2, public: 2, government: 2, school: 2, university: 2, hospital: 2, kindergarten: 2, college: 2, train_station: 2, transportation: 2, sports_hall: 2, stadium: 2, museum: 2, theatre: 2, industrial: 3, warehouse: 3, manufacture: 3, hangar: 3, service: 3, church: 4, cathedral: 4, chapel: 4, monastery: 4, synagogue: 4, religious: 4, temple: 4, garage: 5, garages: 5, shed: 5, hut: 5, roof: 5, carport: 5, greenhouse: 5, kiosk: 5, allotment_house: 5 };
const LMRX = [['envelopa', /^Envelopa Hub$/i], ['prf', /^P[řr][ií]rodov[ěe]deck[aá] fakulta UP$/i], ['cathedral', /V[aá]clav/i], ['townhall', /radnic/i], ['moric', /Mo[rř]ic/i], ['michal', /^(kostel\s+)?sv(at[eé]ho|\.)?\s*Michal/i], ['snezna', /Sn[eě][zž]n/i], ['column', /Sloup Nejsv/i]];
const LM_APPROX = { envelopa: [910, 322], prf: [896, 170], cathedral: LL(49.59780, 17.26250), townhall: LL(49.59385, 17.25105), column: LL(49.59403, 17.25020), moric: LL(49.59545, 17.25180), michal: LL(49.59310, 17.25520), snezna: LL(49.59520, 17.25690) };
const buildings = [], landmarks = {};
for (const el of [...readRaw('buildings').filter(e => e.type === 'way'), ...relT(t => t.building && t.building !== 'no')]) {
  const t = el.tags || {}; if (!t.building || t.building === 'no' || t.location === 'underground') continue;
  for (const pg of polysOf(el)) {
    let ring = cleanRing(pg.outer); if (ring.length < 3) continue;
    let A = areaOf(ring); if (A < 0) { ring.reverse(); A = -A; }
    if (A < 10) continue;
    const c = centroidOf(ring), cat = CAT[t.building] ?? 6, hc = inOldTown(c[0], c[1]);
    const rnd = rng((seedOf(el.id, 7) * 4294967296) >>> 0);
    let h = num(t.height), lv = num(t['building:levels']);
    if (!(h > 0) && lv > 0) h = lv * 3.1 + (num(t['roof:levels']) > 0 ? num(t['roof:levels']) * 2.6 : 1.0);
    if (!(h > 0)) {
      const u = rnd();
      if (cat === 5) h = 2.6 + u * 0.9; else if (cat === 0) h = 6.5 + u * 3; else if (cat === 1) h = A > 600 ? 16 + u * 12 : 10 + u * 6;
      else if (cat === 2) h = 9 + u * 9; else if (cat === 3) h = 7 + u * 6; else if (cat === 4) h = 14 + u * 8;
      else h = hc ? 13 + u * 6 : A < 60 ? 3 + u * 2 : A < 250 ? 6.5 + u * 3.5 : 9 + u * 7;
    }
    h = clamp(h, 2.4, 110);
    let mh = num(t.min_height); if (!(mh > 0)) { const ml = num(t['building:min_level']); mh = ml > 0 ? ml * 3.1 : 0; }
    if (t.building === 'roof') mh = Math.max(mh, h - 0.7);
    if (mh >= h) mh = 0;
    if (!(lv > 0)) lv = Math.max(1, Math.round((h - 1) / 3.1));
    const nr = nearestRoad(c[0], c[1]);
    const b = { id: el.id, p: flat(ring), h: r2(h), lv, t: cat, c: [r2(c[0]), r2(c[1])], a: Math.round(A), hc: hc ? 1 : 0, nr: nr >= 0 ? [roads[nr].c, roads[nr].s] : [-1, 0], s: Math.round(seedOf(el.id, 3) * 1e4) / 1e4 };
    if (mh > 0) b.mh = r2(mh);
    if (pg.holes.length) b.holes = pg.holes.map(hh => flat(cleanRing(hh))).filter(hh => hh.length >= 6);
    if (t.name) b.n = t.name;
    if (t['roof:shape']) b.rs = t['roof:shape'];
    if (t.name) for (const [key, rx] of LMRX) if (rx.test(t.name)) { const ap = LM_APPROX[key], d = Math.hypot(c[0] - ap[0], c[1] - ap[1]); if (d < 260 && (!landmarks[key] || b.a > landmarks[key].area)) landmarks[key] = { _d: d, _b: b, x: b.c[0], z: b.c[1], pts: b.p, obb: obbOf(ring), area: b.a, name: t.name, osmHeight: num(t.height) || null }; }
    buildings.push(b);
  }
}
if (!landmarks.townhall) { let best = null; for (const b of buildings) { const d = Math.hypot(b.c[0] - LM_APPROX.townhall[0], b.c[1] - LM_APPROX.townhall[1]); if (d < 75 && (!best || b.a > best.a)) best = b; } if (best) { const ring = []; for (let i = 0; i < best.p.length; i += 2) ring.push([best.p[i], best.p[i + 1]]); landmarks.townhall = { _d: 0, _b: best, x: best.c[0], z: best.c[1], pts: best.p, obb: obbOf(ring), area: best.a, name: best.n || 'Radnice', osmHeight: null }; } }
for (const key of Object.keys(LM_APPROX)) { if (landmarks[key]) { landmarks[key]._b.lm = key; delete landmarks[key]._b; delete landmarks[key]._d; landmarks[key].approx = false; } else landmarks[key] = { x: r2(LM_APPROX[key][0]), z: r2(LM_APPROX[key][1]), approx: true }; }
console.log(`budovy: ${buildings.length}; nalezené dominanty: ${Object.keys(landmarks).filter(k => !landmarks[k].approx).join(', ')}`);

// mřížka budov (bod v budově)
const BC = 40, bGrid = new Map();
buildings.forEach((b, bi) => { let mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9; for (let i = 0; i < b.p.length; i += 2) { mnx = Math.min(mnx, b.p[i]); mxx = Math.max(mxx, b.p[i]); mnz = Math.min(mnz, b.p[i + 1]); mxz = Math.max(mxz, b.p[i + 1]); } for (let ix = Math.floor(mnx / BC); ix <= Math.floor(mxx / BC); ix++) for (let iz = Math.floor(mnz / BC); iz <= Math.floor(mxz / BC); iz++) { const k = rkey(ix, iz); let a = bGrid.get(k); if (!a) bGrid.set(k, a = []); a.push(bi); } });
const unflat = (f) => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };
const bPolyCache = new Map();
function inBuilding(x, z) { const a = bGrid.get(rkey(Math.floor(x / BC), Math.floor(z / BC))); if (!a) return false; for (const bi of a) { let pl = bPolyCache.get(bi); if (!pl) bPolyCache.set(bi, pl = unflat(buildings[bi].p)); if (pip(x, z, pl)) return true; } return false; }

// =====================================================================================
// POI + dominanty mimo budovy (sloup)
// =====================================================================================
const pois = [];
for (const el of readRaw('pois')) { const t = el.tags || {}; if (!t.name) continue; const g = el.type === 'node' ? el : el.center; if (!g) continue; const [x, z] = P(g); pois.push({ n: t.name, x: r2(x), z: r2(z), k: t.historic || t.amenity || t.tourism || t.man_made || t.railway || '', h: num(t.height) || undefined }); }
if (landmarks.column.approx) { const col = pois.filter(p => /Sloup Nejsv/i.test(p.n)).sort((a, b) => Math.hypot(a.x - LM_APPROX.column[0], a.z - LM_APPROX.column[1]) - Math.hypot(b.x - LM_APPROX.column[0], b.z - LM_APPROX.column[1]))[0]; if (col) landmarks.column = { x: col.x, z: col.z, approx: false, name: col.n }; }
const fountains = pois.filter(p => p.k === 'fountain' && inOldTown(p.x, p.z)).map(p => ({ n: p.n, x: p.x, z: p.z }));

// =====================================================================================
// GRAF + TRASY pro dopravu
// =====================================================================================
const use = new Map();
for (const d of drivable) { const ns = d.nodes; ns.forEach((n, i) => use.set(n, (use.get(n) || 0) + (i === 0 || i === ns.length - 1 ? 2 : 1))); }
const edges = [], adj = new Map();
for (const d of drivable) { const ns = d.nodes; let start = 0; for (let i = 1; i < ns.length; i++) { if (use.get(ns[i]) >= 2 || i === ns.length - 1) { const pts = d.g.slice(start, i + 1); if (pts.length >= 2 && ns[start] !== ns[i]) { const e = { idx: edges.length, a: ns[start], b: ns[i], pts, len: lenOf(pts), cls: d.cls, w: d.w, ow: d.ow, seed: d.seed }; edges.push(e); if (e.ow >= 0) { let l = adj.get(e.a); if (!l) adj.set(e.a, l = []); l.push({ e, dir: 1 }); } if (e.ow <= 0) { let l = adj.get(e.b); if (!l) adj.set(e.b, l = []); l.push({ e, dir: -1 }); } } start = i; } } }
const CW = [6, 6, 4.2, 2.6, 1.0], SPD = [22, 14.5, 13.5, 12, 9];
const cum = []; { let s = 0; for (const e of edges) { const c = Math.hypot((e.pts[0][0] + e.pts[e.pts.length - 1][0]) / 2, (e.pts[0][1] + e.pts[e.pts.length - 1][1]) / 2); s += e.len * CW[e.cls] * (c < 3300 ? 1 : 0.05); cum.push(s); } }
const R0 = rng(20261121), routes = [], STEP = 5, NROUTES = 1050;
const eDir = (e, dir, atEnd) => { const p = e.pts, n = p.length; let a, b; if (dir > 0) { a = atEnd ? p[n - 2] : p[0]; b = atEnd ? p[n - 1] : p[1]; } else { a = atEnd ? p[1] : p[n - 1]; b = atEnd ? p[0] : p[n - 2]; } const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
let guardR = 0;
while (routes.length < NROUTES && guardR++ < NROUTES * 6) {
  const u = R0() * cum[cum.length - 1]; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u) lo = m + 1; else hi = m; }
  let e = edges[lo], dir = e.ow > 0 ? 1 : e.ow < 0 ? -1 : (R0() < 0.5 ? 1 : -1);
  const target = 1000 + R0() * 2500, visited = new Set([e.idx]); let total = 0; const pts = [], offs = [], clsLen = [0, 0, 0, 0, 0];
  const push = (e, dir) => { const pp = dir > 0 ? e.pts : e.pts.slice().reverse(); const off = e.ow === 0 ? Math.min(e.w * 0.25, 3.2) : 0; for (let i = pts.length ? 1 : 0; i < pp.length; i++) { pts.push(pp[i]); offs.push(off); } total += e.len; clsLen[e.cls] += e.len; };
  push(e, dir);
  for (let hop = 0; hop < 400 && total < target; hop++) {
    const node = dir > 0 ? e.b : e.a, out = eDir(e, dir, true); const end = pts[pts.length - 1]; if (Math.abs(end[0]) > 3700 || Math.abs(end[1]) > 3700) break;
    const cands = (adj.get(node) || []).filter(c => c.e.idx !== e.idx); if (!cands.length) break;
    let sum = 0; const sc = cands.map(c => { const d = eDir(c.e, c.dir, false), cs = out[0] * d[0] + out[1] * d[1]; const s = CW[c.e.cls] * Math.pow(Math.max(0.04, (cs + 1) / 2), 4) * (visited.has(c.e.idx) ? 0.1 : 1); sum += s; return s; });
    let v = R0() * sum, k = 0; while (k < sc.length - 1 && v > sc[k]) { v -= sc[k]; k++; }
    e = cands[k].e; dir = cands[k].dir; visited.add(e.idx); push(e, dir);
  }
  if (total < 350) continue;
  // boční posun do jízdního pruhu (vpravo ve směru jízdy)
  const op = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L; return [p[0] - tz * offs[i], p[1] + tx * offs[i]]; });
  // převzorkování po STEP metrech
  const out = []; let acc = 0, next = 0; out.push(op[0]);
  for (let i = 1; i < op.length; i++) { const a = op[i - 1], b = op[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (acc + L >= next + STEP) { next += STEP; const f = (next - acc) / L; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } acc += L; }
  if (out.length < 40) continue;
  const cls = clsLen.indexOf(Math.max(...clsLen));
  let rs = Math.min(0.9998, Math.round(R0() * 1e4) / 1e4); if (out.some(q => Math.hypot(q[0] - EVENT.x, q[1] - EVENT.z) < 260)) rs = Math.round((rs + 0.00005) * 1e5) / 1e5;
  routes.push({ c: cls, s: rs, v: r2(SPD[cls] * (0.85 + R0() * 0.3)), l: (out.length - 1) * STEP, p: flat(out) });
}
console.log(`graf: ${edges.length} hran; trasy: ${routes.length}, celkem ${(routes.reduce((s, r) => s + r.l, 0) / 1000).toFixed(0)} km`);

// =====================================================================================
// LAMPY (generované podél ulic) : [x, z, výška, dirX, dirZ, třída, seed, typ]
// =====================================================================================
const LSP = [38, 36, 34, 32, 30, 0, 26, 0], LH = [11, 11, 10, 9, 7.5, 0, 5, 0];
const lamps = []; const lampCell = new Set();
function addLamp(x, z, h, dx, dz, cls, seed, type) { if (Math.abs(x) > 3500 || Math.abs(z) > 3500) return; const k = rkey(Math.round(x / 9), Math.round(z / 9)); if (lampCell.has(k)) return; lampCell.add(k); lamps.push([r2(x), r2(z), h, Math.round(dx * 1e3) / 1e3, Math.round(dz * 1e3) / 1e3, cls, seed, type]); }
for (const r of roads) {
  if (r.tu || !LSP[r.c]) continue; const p = unflat(r.p), sp = LSP[r.c], both = r.c <= 2; let dist = sp * (0.2 + 0.6 * r.s), acc = 0, k = 0; const side0 = r.s < 0.5 ? 1 : -1;
  for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
    while (dist <= acc + L) { const f = (dist - acc) / L, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; const hc = inOldTown(x, z); const type = (hc && r.c >= 3) || r.c === 6 ? 1 : 0; const h = type === 1 ? 4.6 : LH[r.c];
      const sides = both ? [side0 * (k % 2 ? 1 : -1)] : [side0];
      for (const sd of sides) { let off = r.w / 2 + 0.9, lx = x - tz * off * sd, lz = z + tx * off * sd; if (inBuilding(lx, lz)) { off = Math.max(0.6, r.w / 2 - 0.8); lx = x - tz * off * sd; lz = z + tx * off * sd; if (inBuilding(lx, lz)) continue; } addLamp(lx, lz, h, tz * sd, -tx * sd, r.c, r.s, type); }
      k++; dist += both ? sp * 0.5 : sp; }
    acc += L; }
}
for (const pl of plazas) { const p = unflat(pl.p), n = p.length, c = centroidOf(p); let dist = 8, acc = 0; const seed = Math.round(seedOf(pl.id, 5) * 1e4) / 1e4; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; while (dist <= acc + L) { const f = (dist - acc) / L; let x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; const dx = c[0] - x, dz = c[1] - z, D = Math.hypot(dx, dz) || 1; x += dx / D * 3; z += dz / D * 3; if (!inBuilding(x, z)) addLamp(x, z, 4.6, dx / D, dz / D, 6, seed, 1); dist += 24; } acc += L; } }
const lampsByClass = [0, 0, 0, 0, 0, 0, 0, 0]; for (const l of lamps) lampsByClass[l[5]]++;
console.log(`lampy: ${lamps.length}  dle třídy: ${lampsByClass.join(', ')}`);

// =====================================================================================
// KOLEJE, VODA, ZELEŇ, STROMY
// =====================================================================================
const rails = []; for (const el of readRaw('rails')) { const t = el.tags || {}; if (!el.geometry || el.geometry.length < 2) continue; if (t.railway === 'rail' && t.service) continue; rails.push({ k: t.railway, p: flat(dpLine(el.geometry.map(P), 0.2)), br: t.bridge && t.bridge !== 'no' ? 1 : 0, tu: t.tunnel && t.tunnel !== 'no' ? 1 : 0 }); }
const water = { polys: [], lines: [] };
for (const el of [...readRaw('water').filter(e => e.type === 'way'), ...relT(t => t.natural === 'water' || t.waterway === 'riverbank')]) { const t = el.tags || {}; if (t.waterway && t.waterway !== 'riverbank' && el.type === 'way' && !(t.natural === 'water')) { if (!el.geometry) continue; const w = num(t.width); if (t.tunnel && t.tunnel !== 'no') continue; water.lines.push({ k: t.waterway, n: t.name || '', w: w > 0 ? w : t.waterway === 'river' ? 26 : t.waterway === 'canal' ? 9 : 3.5, p: flat(dpLine(el.geometry.map(P), 0.4)) }); continue; } for (const pg of polysOf(el)) { const ring = cleanRing(pg.outer, 0.2); if (ring.length >= 3 && Math.abs(areaOf(ring)) > 40) water.polys.push({ n: t.name || '', k: t.water || t.waterway || 'water', p: flat(ring), holes: pg.holes.map(h => flat(cleanRing(h, 0.2))).filter(h => h.length >= 6), a: Math.round(Math.abs(areaOf(ring))) }); } }
const green = [];
for (const el of [...readRaw('green').filter(e => e.type === 'way'), ...relT(t => /^(park|garden)$/.test(t.leisure || '') || /^(forest|grass|meadow|cemetery)$/.test(t.landuse || '') || t.natural === 'wood')]) { const t = el.tags || {}; const kind = t.leisure || t.landuse || t.natural; for (const pg of polysOf(el)) { const ring = cleanRing(pg.outer, 0.3); if (ring.length >= 3 && Math.abs(areaOf(ring)) > 80) green.push({ k: kind, n: t.name || '', p: flat(ring), holes: pg.holes.map(h => flat(cleanRing(h, 0.3))).filter(h => h.length >= 6), a: Math.round(Math.abs(areaOf(ring))) }); } }
const trees = []; const TR = rng(777); const treeCell = new Set();
const addTree = (x, z, h, forest) => { if (Math.abs(x) > 3500 || Math.abs(z) > 3500) return; const k = rkey(Math.round(x / 3.5), Math.round(z / 3.5)); if (treeCell.has(k)) return; treeCell.add(k); const hh = h > 0 ? clamp(h, 4, 32) : (forest ? 13 + TR() * 11 : 7 + TR() * 10); trees.push([r2(x), r2(z), r2(hh), r2(hh * (0.24 + TR() * 0.14)), Math.round(TR() * 1e3) / 1e3, forest ? 1 : 0]); };
let osmTrees = 0, osmLamps = 0;
for (const el of readRaw('nodes')) { const t = el.tags || {}; if (el.type === 'node' && t.natural === 'tree') { const [x, z] = P(el); addTree(x, z, num(t.height), 0); osmTrees++; } else if (el.type === 'node' && t.highway === 'street_lamp') osmLamps++; else if (el.type === 'way' && t.natural === 'tree_row' && el.geometry) { const g = el.geometry.map(P); let acc = 0, next = 0; for (let i = 1; i < g.length; i++) { const a = g[i - 1], b = g[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (next <= acc + L) { const f = (next - acc) / (L || 1); addTree(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0, 0); next += 9; } acc += L; } } }
for (const gp of green) { const forest = /forest|wood/.test(gp.k), park = /park|garden|cemetery|village_green|orchard|recreation/.test(gp.k); if (!forest && !park) continue; const p = unflat(gp.p); let mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9; for (const q of p) { mnx = Math.min(mnx, q[0]); mxx = Math.max(mxx, q[0]); mnz = Math.min(mnz, q[1]); mxz = Math.max(mxz, q[1]); } const st = forest ? 8.5 : 15, prob = forest ? 0.9 : 0.6; const holes = (gp.holes || []).map(unflat); for (let x = mnx; x <= mxx; x += st) for (let z = mnz; z <= mxz; z += st) { if (TR() > prob) { TR(); TR(); continue; } const xx = x + (TR() - 0.5) * st * 0.9, zz = z + (TR() - 0.5) * st * 0.9; if (trees.length > 110000) break; if (!pip(xx, zz, p) || holes.some(h => pip(xx, zz, h)) || inBuilding(xx, zz)) continue; const nr = nearestRoad(xx, zz, 12); if (nr >= 0 && roads[nr].c <= 5) continue; addTree(xx, zz, 0, forest); } }
console.log(`koleje: ${rails.length}, voda: ${water.polys.length} ploch + ${water.lines.length} toků, zeleň: ${green.length}, stromy: ${trees.length} (OSM ${osmTrees}), OSM lampy: ${osmLamps}`);

// =====================================================================================
// SENZORY (ilustrační rozmístění na křižovatkách hlavních tahů)
// =====================================================================================
const cand = []; for (const [node, list] of adj) { const major = new Set(list.filter(c => c.e.cls <= 2).map(c => c.e.idx)); if (major.size < 2 || list.length < 3) continue; const e = list.slice().sort((a, b) => a.e.cls - b.e.cls)[0]; const p0 = e.dir > 0 ? e.e.pts[0] : e.e.pts[e.e.pts.length - 1]; if (Math.hypot(p0[0], p0[1]) > 2700) continue; const d = eDir(e.e, e.dir, false); cand.push({ x: p0[0], z: p0[1], dx: d[0], dz: d[1], cls: e.e.cls, w: e.e.w }); }
const sensors = []; if (cand.length) { cand.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)); sensors.push(cand.find(c => Math.hypot(c.x, c.z) > 250) || cand[0]); while (sensors.length < 18) { let best = null, bd = 0; for (const c of cand) { let md = 1e9; for (const s of sensors) md = Math.min(md, Math.hypot(c.x - s.x, c.z - s.z)); if (md > bd) { bd = md; best = c; } } if (!best || bd < 320) break; sensors.push(best); } }
let sensorsOut = sensors.map((s, i) => ({ id: 'B-' + String(i + 1).padStart(2, '0'), name: '', kind: 'ilustracni', x: r2(s.x), z: r2(s.z), dx: Math.round(s.dx * 1e3) / 1e3, dz: Math.round(s.dz * 1e3) / 1e3, cls: s.cls, w: s.w }));
let project = null; try { project = JSON.parse(fs.readFileSync(path.join(OUT, 'project.json'), 'utf8')); } catch {}
if (project && project.sensors && project.sensors.length > 10) { sensorsOut = project.sensors.map(s => { const ri = nearestRoad(s.x, s.z, 80); let dx = 1, dz = 0, cls = 3, w = 8; if (ri >= 0) { const r = roads[ri]; cls = r.c; w = r.w; let bd = 1e9; for (let i = 0; i + 3 < r.p.length; i += 2) { const mx = (r.p[i] + r.p[i + 2]) / 2, mz = (r.p[i + 1] + r.p[i + 3]) / 2, d = Math.hypot(mx - s.x, mz - s.z); if (d < bd) { bd = d; const L = Math.hypot(r.p[i + 2] - r.p[i], r.p[i + 3] - r.p[i + 1]) || 1; dx = (r.p[i + 2] - r.p[i]) / L; dz = (r.p[i + 3] - r.p[i + 1]) / L; } } } return { id: s.id, name: s.name, kind: s.kind, x: s.x, z: s.z, dx: Math.round(dx * 1e3) / 1e3, dz: Math.round(dz * 1e3) / 1e3, cls, w, autDen: s.autDen }; }).filter(s => Math.abs(s.x) < 3600 && Math.abs(s.z) < 3600); console.log('senzory: použity SKUTEČNÉ polohy z repozitáře projektu:', sensorsOut.length); }
console.log(`senzory: ${sensorsOut.length}`);

// =====================================================================================
// VÝSTUP
// =====================================================================================
let mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9; for (const b of buildings) { mnx = Math.min(mnx, b.c[0]); mxx = Math.max(mxx, b.c[0]); mnz = Math.min(mnz, b.c[1]); mxz = Math.max(mxz, b.c[1]); }
const roadKm = roads.filter(r => r.c <= 4).reduce((s, r) => s + r.l, 0) / 1000;
const city = {
  origin: { lat: lat0, lon: lon0, note: 'Horní náměstí, Olomouc' }, event: { ...EVENT, name: 'Zimní stadion' }, bounds: { minX: r2(mnx), maxX: r2(mxx), minZ: r2(mnz), maxZ: r2(mxz) }, oldTown: OLD,
  stats: { buildings: buildings.length, roads: roads.length, roadKm: Math.round(roadKm), lamps: lamps.length, lampsByClass, trees: trees.length, routes: routes.length, sensors: sensorsOut.length, osmStreetLamps: osmLamps },
  landmarks, fountains, sensors: sensorsOut, pois: pois.filter(p => Math.hypot(p.x, p.z) < 3400),
};
const w = (n, o) => { const s = JSON.stringify(o); fs.writeFileSync(path.join(OUT, n), s); console.log(`  → data/${n}  ${(s.length / 1e6).toFixed(2)} MB`); };
w('city.json', city); w('buildings.json', buildings); w('roads.json', { roads, plazas, rails }); w('nature.json', { water, green, trees }); w('lamps.json', lamps); w('routes.json', { step: STEP, routes });
console.log('stats:', JSON.stringify(city.stats)); console.log('landmarks:', JSON.stringify(Object.fromEntries(Object.entries(landmarks).map(([k, v]) => [k, { x: v.x, z: v.z, approx: v.approx, obb: v.obb, name: v.name }]))));
