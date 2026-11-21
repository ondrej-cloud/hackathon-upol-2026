// BUDOVY: ~18 000 skutečných budov z OSM (bez hero památek s polem lm) jako sloučené BufferGeometry po dlaždicích.
// Geometrie: stěny (vnější obrys + dvory), střechy ploché s atikou / sedlové / valbové / mansardová aproximace.
// Vzhled „noční město jako model na stole“ (ZADANI-ANIMACE §5): matné stěny v úzké rodině tmavě modrošedých tónů
// (ve dne světle šedé), hrany zaoblené v shaderu (ohnutá normála u svislých rohů a u okapu), měkké ztmavení u země,
// klidná pravidelná mřížka zapuštěných oken, pár teplých rozsvícených podle windowLitProb(uSimHour) (z dálky průměr),
// teplý „wash“ od lamp na spodních patrech přes lampBrightness(); střechy čisté (bez komínů/klimatizací/antén),
// v noci o stupeň světlejší, aby se město četlo z výšky. Zhmotnění = jen klidný růst + vystoupení z tmy (žádný hologram).
export default {
  name: 'buildings',
  async create(ctx) {
    const { THREE, G, glsl, C } = ctx;
    const B = await ctx.load('buildings');
    // delaunator importuje holý specifikátor 'robust-predicates', který importmapa nezná → načíst zdroj a přesměrovat import
    const Delaunator = await (async () => { const base = new URL('/node_modules/', location.href).href;
      const src = (await (await fetch(base + 'delaunator/index.js')).text()).replace(/from\s+['"]robust-predicates['"]/, "from '" + base + "robust-predicates/index.js'");
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); try { return (await import(url)).default; } finally { URL.revokeObjectURL(url); } })();
    const group = new THREE.Group(); group.name = 'buildings'; ctx.scene.add(group);

    // ---------- dynamický zápisník vrcholů jedné dlaždice ----------
    // layout: pos3 nor3 uv2 B4 M4 road2 W4  (W = začátek u stěny, délka stěny, výška okapu, výška střechy)
    class Buf {
      constructor() { this.n = 0; this.cap = 4096; this.f = new Float32Array(this.cap * 22); this.idx = []; }
      grow() { this.cap *= 2; const f = new Float32Array(this.cap * 22); f.set(this.f); this.f = f; }
      v(x, y, z, nx, ny, nz, u, vv, bd) { if (this.n >= this.cap) this.grow(); const o = this.n * 22, f = this.f;
        f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = nx; f[o + 4] = ny; f[o + 5] = nz; f[o + 6] = u; f[o + 7] = vv;
        for (let i = 0; i < 14; i++) f[o + 8 + i] = bd[i]; return this.n++; }
    }
    const TILE_TRY = [600, 700, 800, 900, 1000, 1200];
    const list = B.filter(b => !b.lm && b.p && b.p.length >= 6 && b.h > 0.5);
    let T = 600, key;
    for (const t of TILE_TRY) { const s = new Set(list.map(b => Math.floor(b.c[0] / t) + ',' + Math.floor(b.c[1] / t))); T = t; if (s.size <= 64) break; }
    const tiles = new Map();
    const tileOf = (b) => { key = Math.floor(b.c[0] / T) + ',' + Math.floor(b.c[1] / T); let t = tiles.get(key); if (!t) { t = new Buf(); tiles.set(key, t); } return t; };

    const ringArea = (p) => { let a = 0; const n = p.length / 2; for (let i = 0; i < n; i++) { const j = (i + 1) % n; a += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]; } return a / 2; };
    const reverseRing = (p) => { const r = []; for (let i = p.length / 2 - 1; i >= 0; i--) r.push(p[2 * i], p[2 * i + 1]); return r; };
    const clampf = (x, a, b) => Math.min(b, Math.max(a, x));

    // přidá konvexní polygon (pole [x,y,z]) s plochou normálou orientovanou podle nápovědy hint; uvf(P) → [u,v]
    function addPoly(buf, P, hint, uvf, bd) {
      const a = P[0], b = P[1], c = P[2];
      let nx = 0, ny = 0, nz = 0; // Newellova normála
      for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]); }
      let L = Math.hypot(nx, ny, nz); if (L < 1e-9) return; nx /= L; ny /= L; nz /= L;
      // Newell dává normálu pro pořadí CCW při pohledu shora (pravotočivá soustava); pokud míří proti hint, otočíme pořadí
      let flip = nx * hint[0] + ny * hint[1] + nz * hint[2] < 0; if (flip) { nx = -nx; ny = -ny; nz = -nz; }
      const ids = P.map(p => { const uv = uvf(p); return buf.v(p[0], p[1], p[2], nx, ny, nz, uv[0], uv[1], bd); });
      for (let i = 1; i + 1 < ids.length; i++) {
        // trojúhelník (0, i, i+1); ověř orientaci podle skutečné normály
        const p0 = P[0], p1 = P[i], p2 = P[i + 1];
        const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
        const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
        if (cx * nx + cy * ny + cz * nz >= 0) buf.idx.push(ids[0], ids[i], ids[i + 1]); else buf.idx.push(ids[0], ids[i + 1], ids[i]);
      }
    }

    // ---- geometrie pomocníci ----
    const ringsInside = (rings, x, z) => { let c = false; for (const r of rings) { const m = r.length / 2; for (let i = 0, j = m - 1; i < m; j = i++) { const xi = r[2 * i], zi = r[2 * i + 1], xj = r[2 * j], zj = r[2 * j + 1]; if (((zi > z) !== (zj > z)) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } } return c; };
    const ringsDist = (E, x, z) => { let d = 1e18; for (let k = 0; k < E.length; k += 4) { const ax = E[k], az = E[k + 1], ex = E[k + 2] - ax, ez = E[k + 3] - az; const l2 = ex * ex + ez * ez || 1e-9; let u = ((x - ax) * ex + (z - az) * ez) / l2; u = u < 0 ? 0 : u > 1 ? 1 : u; const dx = x - ax - u * ex, dz = z - az - u * ez, q = dx * dx + dz * dz; if (q < d) d = q; } return Math.sqrt(d); };
    // Výšková mapa valbové střechy: výška = min(vzdálenost k nejbližší hraně · tan(sklon), strop).
    // Body: vrcholy obrysu + jejich zhuštění + vnitřní mřížka natočená podle nejdelší hrany → Delaunay, trojúhelníky mimo půdorys pryč.
    function hipField(outer, holes, A, tanA, cap) {
      const rings = [outer, ...holes]; const E = [];
      for (const r of rings) { const m = r.length / 2; for (let i = 0; i < m; i++) { const j = (i + 1) % m; E.push(r[2 * i], r[2 * i + 1], r[2 * j], r[2 * j + 1]); } }
      const s = clampf(Math.sqrt(A) / 14, 1.25, 1.8);
      const P = [], hr = [];
      for (let k = 0; k < E.length; k += 4) { const ax = E[k], az = E[k + 1], ex = E[k + 2] - ax, ez = E[k + 3] - az, L = Math.hypot(ex, ez); const ns = Math.max(1, Math.round(L / s)); for (let q = 0; q < ns; q++) { P.push(ax + ex * q / ns, az + ez * q / ns); hr.push(0); } }
      let bi = 0, bl = 0; for (let k = 0; k < E.length; k += 4) { const L = Math.hypot(E[k + 2] - E[k], E[k + 3] - E[k + 1]); if (L > bl) { bl = L; bi = k; } }
      const ux = (E[bi + 2] - E[bi]) / (bl || 1), uz = (E[bi + 3] - E[bi + 1]) / (bl || 1);
      let a0 = 1e9, a1 = -1e9, c0 = 1e9, c1 = -1e9;
      for (let i = 0; i < outer.length; i += 2) { const a = outer[i] * ux + outer[i + 1] * uz, c = -outer[i] * uz + outer[i + 1] * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
      let top = 0;
      for (let a = a0 + s * 0.5; a < a1; a += s) for (let c = c0 + s * 0.5; c < c1; c += s) {
        const x = a * ux - c * uz, z = a * uz + c * ux;
        if (!ringsInside(rings, x, z)) continue; const d = ringsDist(E, x, z); if (d < s * 0.35) continue;
        const hh = Math.min(d * tanA, cap); P.push(x, z); hr.push(hh); if (hh > top) top = hh;
      }
      if (P.length < 6 || top < 0.5) return null;
      let D; try { D = new Delaunator(Float64Array.from(P)); } catch (e) { return null; }
      const tri = [], T3 = D.triangles;
      for (let i = 0; i < T3.length; i += 3) { const i0 = T3[i], i1 = T3[i + 1], i2 = T3[i + 2]; const gx = (P[2 * i0] + P[2 * i1] + P[2 * i2]) / 3, gz = (P[2 * i0 + 1] + P[2 * i1 + 1] + P[2 * i2 + 1]) / 3; if (ringsInside(rings, gx, gz)) tri.push(i0, i1, i2); }
      return { P, hr, tri, top, rings };
    }
    // čtyřúhelník s explicitními bd na vrchol (lemování: římsa / komín — kind 4)
    function quad(buf, Q, N, uvs, bds) {
      const ids = Q.map((q, i) => buf.v(q[0], q[1], q[2], N[0], N[1], N[2], uvs[i][0], uvs[i][1], bds[i]));
      const ux = Q[1][0] - Q[0][0], uy = Q[1][1] - Q[0][1], uz = Q[1][2] - Q[0][2], vx = Q[2][0] - Q[0][0], vy = Q[2][1] - Q[0][1], vz = Q[2][2] - Q[0][2];
      const ok = (uy * vz - uz * vy) * N[0] + (uz * vx - ux * vz) * N[1] + (ux * vy - uy * vx) * N[2] >= 0;
      if (ok) buf.idx.push(ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]); else buf.idx.push(ids[0], ids[2], ids[1], ids[0], ids[3], ids[2]);
    }
    // natočený kvádr (komín, strojovna, klimatizace…) — bez posunu proti z-fightingu (aW.xy = 0)
    function boxGeo(buf, x, z, ux, uz, hw, hd, ya, yb, bd0) {
      const bd = bd0.slice(); bd[6] = 4; bd[10] = 0; bd[11] = 0;
      const vx = -uz, vz = ux, C = (sa, sb, y) => [x + ux * hw * sa + vx * hd * sb, y, z + uz * hw * sa + vz * hd * sb];
      const faces = [[[1, -1], [1, 1], ux, uz], [[1, 1], [-1, 1], vx, vz], [[-1, 1], [-1, -1], -ux, -uz], [[-1, -1], [1, -1], -vx, -vz]];
      for (const [p0, p1, nx, nz] of faces) { const w = p0[0] !== p1[0] ? 2 * hw : 2 * hd; quad(buf, [C(p0[0], p0[1], ya), C(p1[0], p1[1], ya), C(p1[0], p1[1], yb), C(p0[0], p0[1], yb)], [nx, 0, nz], [[0, ya], [w, ya], [w, yb], [0, yb]], [bd, bd, bd, bd]); }
      quad(buf, [C(-1, -1, yb), C(1, -1, yb), C(1, 1, yb), C(-1, 1, yb)], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], [bd, bd, bd, bd]);
      nTri += 10;
    }

    let nTri = 0, nBalc = 0; const BALC_MAX = 9000;
    const LANE = C.MIRU.lane;
    const laneDist = (x, z) => { let d = 1e9; for (let i = 0; i + 1 < LANE.length; i++) { const [ax, az] = LANE[i], [bx2, bz2] = LANE[i + 1]; const ex = bx2 - ax, ez = bz2 - az, l2 = ex * ex + ez * ez; let u = ((x - ax) * ex + (z - az) * ez) / l2; u = Math.max(0, Math.min(1, u)); d = Math.min(d, Math.hypot(x - ax - u * ex, z - az - u * ez)); } return d; };
    for (const b of list) {
      const buf = tileOf(b);
      let outer = b.p.slice(); if (ringArea(outer) < 0) outer = reverseRing(outer);
      const holes = (b.holes || []).filter(h => h.length >= 6).map(h => ringArea(h) > 0 ? reverseRing(h) : h.slice());
      const n = outer.length / 2, H = b.h, y0 = Math.min(b.mh || 0, H - 0.5), t = b.t, hc = b.hc ? 1 : 0;
      const cx = b.c[0], cz = b.c[1], A = b.a || Math.abs(ringArea(outer));
      const road = b.nr || [-1, 0];
      // ---- volba střechy ----
      let perim = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; perim += Math.hypot(outer[2 * j] - outer[2 * i], outer[2 * j + 1] - outer[2 * i + 1]); }
      let roof = 'flat', roofH = 0, rect = null;
      const pitchedOK = (t === 0 && A < 900) || (hc && A < 3000 && t !== 3 && t !== 5);
      if (pitchedOK && !holes.length && H > 4.5) {
        if (n === 4) {
          let ok = true; const E = [];
          for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; E.push([outer[2 * j] - outer[2 * i], outer[2 * j + 1] - outer[2 * i + 1]]); }
          for (let i = 0; i < 4; i++) { const e = E[i], f = E[(i + 1) % 4]; const c = Math.abs(e[0] * f[0] + e[1] * f[1]) / (Math.hypot(...e) * Math.hypot(...f) + 1e-9); if (c > 0.26) ok = false; }
          if (ok) {
            const l0 = (Math.hypot(...E[0]) + Math.hypot(...E[2])) / 2, l1 = (Math.hypot(...E[1]) + Math.hypot(...E[3])) / 2, sh = Math.min(l0, l1);
            roofH = clampf((0.35 + 0.15 * b.s) * sh, 2.5, 6); if (H - roofH >= 2.6) { roof = (hc && b.s > 0.35) || (!hc && b.s > 0.7) ? 'hip' : 'gable'; rect = l0 >= l1 ? 0 : 1; }
          }
        }
      }
      // obecná valbová střecha (výšková mapa vzdálenosti k obrysu) pro libovolný půdorys v centru a u domků
      let HF = null;
      if (roof === 'flat' && (hc || t === 0 || (t === 6 && A < 350 && H < 11)) && t !== 3 && t !== 5 && H > 4.5 && A > 25 && A < 6000) {
        const tanA = hc ? 0.84 + 0.2 * b.s : 0.75 + 0.2 * b.s;
        const cap = clampf(0.26 * Math.sqrt(A), 2.4, hc ? 6.0 : 5.0);
        HF = hipField(outer, holes, A, tanA, cap);
        if (HF) {
          let k = 1; if (H - HF.top < 2.6) k = (H - 2.6) / HF.top;
          if (k < 0.45 || HF.top * k < 1.0) HF = null;
          else { if (k < 1) for (let i = 0; i < HF.hr.length; i++) HF.hr[i] *= k; roofH = HF.top * k; roof = 'hf'; }
        }
      }
      if (roof === 'flat') roofH = 0;
      const eave = H - roofH;
      const parapet = roof === 'flat' && (t === 1 || t === 2 || t === 3 || A > 700 || n > 14) && H > 6 ? 0.9 : 0;
      const bd = [cx, cz, b.s, H, t, hc, 0, b.lv || Math.max(1, Math.round(H / 3.1)), road[0], road[1], 0, 0, eave, roofH];
      // ---- stěny ----
      const rings = [outer, ...holes];
      let uAcc = 0;
      for (const r of rings) {
        const m = r.length / 2;
        for (let i = 0; i < m; i++) {
          const j = (i + 1) % m, x0 = r[2 * i], z0 = r[2 * i + 1], x1 = r[2 * j], z1 = r[2 * j + 1];
          const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); if (L < 0.05) continue;
          const nx = dz / L, nz = -dx / L;
          bd[6] = 0; bd[10] = uAcc; bd[11] = L;
          const a = buf.v(x0, y0, z0, nx, 0, nz, uAcc, y0, bd), bb = buf.v(x1, y0, z1, nx, 0, nz, uAcc + L, y0, bd), c = buf.v(x1, eave, z1, nx, 0, nz, uAcc + L, eave, bd), d = buf.v(x0, eave, z0, nx, 0, nz, uAcc, eave, bd);
          buf.idx.push(a, c, bb, a, d, c); nTri += 2;
          if (parapet) { // vnitřní líc atiky (střešní materiál)
            bd[6] = 3; const e = buf.v(x0, H - parapet, z0, -nx, 0, -nz, uAcc, H - parapet, bd), f = buf.v(x1, H - parapet, z1, -nx, 0, -nz, uAcc + L, H - parapet, bd), g = buf.v(x1, H, z1, -nx, 0, -nz, uAcc + L, H, bd), h = buf.v(x0, H, z0, -nx, 0, -nz, uAcc, H, bd);
            buf.idx.push(e, f, g, e, g, h); nTri += 2;
          }
          uAcc += L;
        }
        uAcc += 7.3;
      }
      bd[10] = 0; bd[11] = 0;
      // ---- korunní římsa / oplechování atiky (kind 4): vnější hrany se posouvají se stěnou, vnitřní ne → bez škvír ----
      if (H > 4 && t !== 5 && (roof !== 'flat' || parapet || t <= 2)) {
        const d = roof === 'flat' ? (parapet ? 0.1 : 0.18) : hc ? 0.5 : t === 0 ? 0.38 : 0.25;
        const hh = roof === 'flat' ? 0.22 : hc ? 0.55 : 0.32;
        const yT = (roof === 'flat' ? H : eave) + 0.03, yB = yT - hh;
        for (const r of rings) {
          const m = r.length / 2;
          for (let i = 0; i < m; i++) {
            const j = (i + 1) % m, x0 = r[2 * i], z0 = r[2 * i + 1], x1 = r[2 * j], z1 = r[2 * j + 1];
            const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); if (L < 0.3) continue;
            const ex = dx / L, ez = dz / L, nx = ez, nz = -ex, ext = Math.min(d, L * 0.5);
            const bIn = bd.slice(), bOut = bd.slice(); bIn[6] = bOut[6] = 4; bIn[10] = 0; bIn[11] = 0; bOut[10] = nx; bOut[11] = nz;
            const iA = [x0, z0], iB = [x1, z1], oA = [x0 + nx * d - ex * ext, z0 + nz * d - ez * ext], oB = [x1 + nx * d + ex * ext, z1 + nz * d + ez * ext];
            const P3 = (q, y) => [q[0], y, q[1]];
            quad(buf, [P3(oA, yB), P3(oB, yB), P3(oB, yT), P3(oA, yT)], [nx, 0, nz], [[0, yB], [L, yB], [L, yT], [0, yT]], [bOut, bOut, bOut, bOut]);
            quad(buf, [P3(iA, yT), P3(iB, yT), P3(oB, yT), P3(oA, yT)], [0, 1, 0], [[0, yT], [L, yT], [L, yT], [0, yT]], [bIn, bIn, bOut, bOut]);
            quad(buf, [P3(iA, yB), P3(oA, yB), P3(oB, yB), P3(iB, yB)], [0, -1, 0], [[0, yB], [0, yB], [L, yB], [L, yB]], [bIn, bOut, bOut, bIn]);
            nTri += 6;
          }
        }
      }
      // ---- střechy ----
      if (roof === 'flat') {
        bd[6] = 1; const yR = H - parapet * 0.85;
        const cont = []; for (let i = 0; i < n; i++) cont.push(new THREE.Vector2(outer[2 * i], outer[2 * i + 1]));
        const hv = holes.map(h => { const a = []; for (let i = 0; i < h.length / 2; i++) a.push(new THREE.Vector2(h[2 * i], h[2 * i + 1])); return a; });
        let tris; try { tris = THREE.ShapeUtils.triangulateShape(cont, hv); } catch (e) { tris = []; }
        const all = cont.concat(...hv); const base = buf.n;
        for (const p of all) buf.v(p.x, yR, p.y, 0, 1, 0, p.x, p.y, bd);
        for (const tr of tris) { const p0 = all[tr[0]], p1 = all[tr[1]], p2 = all[tr[2]]; const cy = (p1.y - p0.y) * (p2.x - p0.x) - (p1.x - p0.x) * (p2.y - p0.y);
          if (cy > 0) buf.idx.push(base + tr[0], base + tr[1], base + tr[2]); else buf.idx.push(base + tr[0], base + tr[2], base + tr[1]); nTri++; }
      } else if (roof === 'gable' || roof === 'hip') {
        bd[6] = 2;
        const P = []; for (let i = 0; i < 4; i++) P.push([outer[2 * i], eave, outer[2 * i + 1]]);
        // dlouhé hrany: (k,k+1) a (k+2,k+3); hřeben spojuje středy krátkých hran
        const k = rect; const A0 = P[k], A1 = P[(k + 1) % 4], A2 = P[(k + 2) % 4], A3 = P[(k + 3) % 4];
        const mid = (p, q) => [(p[0] + q[0]) / 2, H, (p[2] + q[2]) / 2];
        let R1 = mid(A3, A0), R2 = mid(A1, A2);
        if (roof === 'hip') { const lx = R2[0] - R1[0], lz = R2[2] - R1[2], LL = Math.hypot(lx, lz), sh = Math.hypot(A0[0] - A3[0], A0[2] - A3[2]); const ins = Math.min(0.42 * LL, 0.5 * sh * 0.85) / LL; R1 = [R1[0] + lx * ins, H, R1[2] + lz * ins]; R2 = [R2[0] - lx * ins, H, R2[2] - lz * ins]; }
        const slopeUV = (e0, e1) => { const ex = e1[0] - e0[0], ez = e1[2] - e0[2], el = Math.hypot(ex, ez) || 1; const ux = ex / el, uz = ez / el; return (p) => { const px = p[0] - e0[0], pz = p[2] - e0[2]; const along = px * ux + pz * uz, across = Math.abs(px * uz - pz * ux); return [along, Math.hypot(across, p[1] - eave)]; }; };
        const up = [0, 1, 0];
        addPoly(buf, [A0, A1, R2, R1], up, slopeUV(A0, A1), bd);
        addPoly(buf, [A2, A3, R1, R2], up, slopeUV(A2, A3), bd);
        if (roof === 'hip') { addPoly(buf, [A1, A2, R2], up, slopeUV(A1, A2), bd); addPoly(buf, [A3, A0, R1], up, slopeUV(A3, A0), bd); }
        else { // štíty = svislé stěny (materiál fasády)
          bd[6] = 0;
          const gab = (p, q, r) => { const dx = q[0] - p[0], dz = q[2] - p[2], L = Math.hypot(dx, dz) || 1; bd[10] = 0; bd[11] = L; addPoly(buf, [p, q, r], [dz / L, 0, -dx / L], (P2) => [Math.hypot(P2[0] - p[0], P2[2] - p[2]), P2[1]], bd); };
          gab(A1, A2, R2); gab(A3, A0, R1);
        }
        nTri += 6;
      } else if (roof === 'hf') {
        bd[6] = 2;
        const { P, hr, tri } = HF;
        for (let i = 0; i < tri.length; i += 3) {
          const V = [0, 1, 2].map(q => { const k = tri[i + q]; return [P[2 * k], eave + hr[k], P[2 * k + 1]]; });
          const ux = V[1][0] - V[0][0], uy = V[1][1] - V[0][1], uz = V[1][2] - V[0][2], wx = V[2][0] - V[0][0], wy = V[2][1] - V[0][1], wz = V[2][2] - V[0][2];
          let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const L = Math.hypot(nx, ny, nz); if (L < 1e-9) continue;
          let flip = ny < 0; if (flip) { nx = -nx; ny = -ny; nz = -nz; } nx /= L; ny /= L; nz /= L;
          // UV: podél vrstevnice / po spádnici (řady tašek navazují mezi trojúhelníky téže roviny)
          const sl = Math.hypot(nx, nz);
          const uvf = sl > 0.05 ? (q) => [(-q[0] * nz + q[2] * nx) / sl, (q[1] - eave) / sl] : (q) => [q[0], q[2]];
          const ids = V.map(q => { const uv = uvf(q); return buf.v(q[0], q[1], q[2], nx, ny, nz, uv[0], uv[1], bd); });
          if (flip) buf.idx.push(ids[0], ids[2], ids[1]); else buf.idx.push(ids[0], ids[1], ids[2]);
          nTri++;
        }
      } else if (roof === 'mansard') {
        bd[6] = 2; const k = 0.62;
        const O = [], I = [];
        for (let i = 0; i < n; i++) { const x = outer[2 * i], z = outer[2 * i + 1]; O.push([x, eave, z]); I.push([cx + (x - cx) * k, H, cz + (z - cz) * k]); }
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; const ex = O[j][0] - O[i][0], ez = O[j][2] - O[i][2], el = Math.hypot(ex, ez) || 1;
          addPoly(buf, [O[i], O[j], I[j], I[i]], [0, 1, 0], (p) => { const px = p[0] - O[i][0], pz = p[2] - O[i][2]; return [(px * ex + pz * ez) / el, Math.hypot((px * ez - pz * ex) / el, p[1] - eave)]; }, bd); }
        bd[6] = 1; const ctr = [cx, H, cz];
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; addPoly(buf, [ctr, I[i], I[j]], [0, 1, 0], (p) => [p[0], p[2]], bd); }
        nTri += n * 3;
      }
      // ---- balkony paneláků (skutečná geometrie: deska + plné zábradlí + boční sloupky), jen kolem trasy úvodní jízdy ----
      if (t === 1 && H > 9 && b.s > 0.3 && nBalc < BALC_MAX && laneDist(cx, cz) < 520) {
        const sq = Math.round(b.s * 8192) / 8192, fr = (x) => x - Math.floor(x);
        const pitch = 2.4 + 0.7 * fr(sq * 17), storey = 3.0 + 0.3 * fr(sq * 23), gH = 3.3;
        const nFl = 1 + Math.floor((eave - gH - 0.6) / storey), off = Math.floor(b.s * 7) % 3, stOff = Math.floor(sq * 5);
        const m = outer.length / 2; let uA = 0;
        for (let i = 0; i < m; i++) {
          const j = (i + 1) % m, x0 = outer[2 * i], z0 = outer[2 * i + 1], dx = outer[2 * j] - x0, dz = outer[2 * j + 1] - z0, L = Math.hypot(dx, dz);
          const ex = dx / L, ez = dz / L, nx = ez, nz = -ex;
          const nCol = Math.floor(L / pitch), px = L / Math.max(nCol, 1);
          if (L > 12 && nCol >= 4) for (let c = 0; c < nCol; c++) {
            if ((c + off) % 3 !== 1) continue;
            if (nCol >= 6 && (((c + stOff) % 6) + 6) % 6 === 0) continue;   // schodiště
            const uc = (c + 0.5) * px, hw = Math.min(px * 0.47, 1.6), dep = 1.15;
            for (let k = 1; k < nFl; k++) {
              const y = gH + (k - 1) * storey, bx = x0 + ex * uc + nx * dep * 0.5, bz = z0 + ez * uc + nz * dep * 0.5;
              boxGeo(buf, bx, bz, ex, ez, hw, dep * 0.5, y - 0.16, y, bd);                                           // deska
              boxGeo(buf, bx + nx * (dep * 0.5 - 0.04), bz + nz * (dep * 0.5 - 0.04), ex, ez, hw, 0.04, y, y + 1.0, bd); // čelní plné zábradlí
              for (const sgn of [-1, 1]) boxGeo(buf, bx + ex * sgn * (hw - 0.03), bz + ez * sgn * (hw - 0.03), ex, ez, 0.03, dep * 0.5, y, y + 1.0, bd); // boční
              nBalc++;
            }
          }
          uA += L;
        }
      }
      // ---- střešní příslušenství (deterministicky ze seedu budovy) ----
      const R = ctx.util.rng(Math.floor(b.s * 1e6) + 17);
      const ex0 = outer[2] - outer[0], ez0 = outer[3] - outer[1], el0 = Math.hypot(ex0, ez0) || 1, ax = ex0 / el0, az = ez0 / el0;
      // Vzhled „model na stole“: střechy čisté — bez komínů, klimatizací, větracích trubek a antén.
      // Zůstává jen jedna strojovna na vyšších panelácích (jednoduchý kvádr, čte se jako tvar, ne jako šum).
      if (roof === 'flat' && H > 13 && t === 1 && A > 150) {
        const rings0 = [outer, ...holes];
        const pick = (margin) => { for (let tr = 0; tr < 12; tr++) { const x = cx + (R() - 0.5) * Math.sqrt(A) * 1.1, z = cz + (R() - 0.5) * Math.sqrt(A) * 1.1; if (ringsInside(rings0, x, z) && ringsInside(rings0, x + margin, z) && ringsInside(rings0, x - margin, z) && ringsInside(rings0, x, z + margin) && ringsInside(rings0, x, z - margin)) return [x, z]; } return null; };
        const yR = H - parapet * 0.85 - 0.25;
        const q = pick(4); if (q) boxGeo(buf, q[0], q[1], ax, az, 2.0 + R(), 1.6, yR, yR + 2.8, bd);
      }
    }

    // ---------- materiál ----------
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const v3 = (a) => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;
    const vs = /* glsl */`${head}
      attribute vec2 aUV; attribute vec4 aB; attribute vec4 aM; attribute vec2 aRoad; attribute vec4 aW;
      varying vec3 vW; varying vec3 vN; varying vec2 vUV; varying vec4 vB; varying vec4 vM; varying vec2 vRoad; varying vec4 vWl; varying float vRev; varying float vH;
      void main(){
        float m = revealMask(aB.xy);
        vec3 p = position;
        // proti z-fightingu překrývajících se OSM částí: drobný posun stěn podél normály a střech nahoru podle seedu budovy
        float zo = 0.04 + 0.42 * fract(aB.z * 97.31 + aB.w * 0.137);
        // lemování (kind 4) nese vlastní posun v aW.xy (vnější hrana římsy jde se stěnou, vnitřní zůstává); šikmé střechy se nezvedají
        bool trimV = aM.z > 3.5;
        float pitchedV = step(1.5, aM.z) * step(aM.z, 2.5);
        p.xz += (trimV ? aW.xy : normal.xz * (1.0 - pitchedV)) * zo;
        p.y += step(0.5, normal.y) * step(0.5, aM.z) * step(aM.z, 1.5) * zo * 0.6;
        // zhmotnění: klidný růst bez překmitu (easeOutCubic)
        float g = 1.0 - sat(m); g = 1.0 - g * g * g;
        p.y *= g;
        vW = p; vN = normal; vUV = aUV; vB = aB; vM = aM; vRoad = aRoad; vWl = aW; vRev = m; vH = position.y;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`;
    // Vzhled „noční město jako model na stole“: matné stěny v úzké rodině tmavě modrošedých tónů (ve dne světle šedé),
    // hrany zaoblené v shaderu (ohnutá normála u rohů a okapu), měkké ztmavení u země, klidná pravidelná mřížka oken.
    const fs = /* glsl */`${head}
      varying vec3 vW; varying vec3 vN; varying vec2 vUV; varying vec4 vB; varying vec4 vM; varying vec2 vRoad; varying vec4 vWl; varying float vRev; varying float vH;
      const vec3 COL_LIGHT = ${v3(C.COL.light)};
      // vyhlazený obdélníkový puls 0..1 na intervalu [a,b], šířka filtru w
      float boxf(float f, float a, float b, float w){ return sat((f - a) / w + 0.5) * sat((b - f) / w + 0.5); }
      void main(){
        float m = vRev; if (m <= 0.001) discard;
        vec3 n = normalize(vN);
        vec3 V = normalize(uCamPos - vW);
        float t = floor(vM.x + 0.5), hc = vM.y, kind = floor(vM.z + 0.5), seed = floor(vB.z * 8192.0 + 0.5) / 8192.0; /* kvantováno: hash nejiskří */
        float h = vH; // výška nad zemí (neškálovaná)
        float dl = uDaylight, hod = mod(uSimHour, 24.0);
        float dayK = smoothstep(0.05, 0.85, dl), nightK = 1.0 - dayK;
        // ---------- světlo: tmavě modrá noční obloha / měkké denní světlo ----------
        vec3 skyA = mix(vec3(0.0085, 0.0125, 0.030), vec3(0.24, 0.258, 0.29), dayK);
        vec3 gndA = mix(vec3(0.0025, 0.003, 0.0065), vec3(0.095, 0.092, 0.09), dayK);
        // klíčové světlo: v noci chladné „měsíční“ shora (plochy se od sebe oddělí), ve dne slunce (měkké, neutrální)
        vec3 sunD = normalize(vec3(uSunDir.x, max(uSunDir.y, 0.22), uSunDir.z));
        vec3 keyL = normalize(mix(vec3(-0.35, 0.85, -0.40), sunD, dayK));
        vec3 keyC = mix(vec3(0.006, 0.0085, 0.018), vec3(1.0, 0.95, 0.88) * 0.26, dayK);
        float lampB = vRoad.x < -0.5 ? 0.0 : lampBrightness(vRoad.x, vRoad.y);
        // jedna úzká rodina tónů; typ budovy jen jemně posune jas
        float tone = 0.50 + 0.07 * (fract(seed * 37.0) - 0.5);
        if (t > 2.5 && t < 3.5) tone *= 0.86; else if (t > 4.5 && t < 5.5) tone *= 0.9; else if (hc > 0.5) tone *= 1.04;
        vec3 wallAlb = vec3(tone) * vec3(0.97, 0.985, 1.02);
        float fres = pow(1.0 - sat(abs(dot(n, V))), 3.0);
        vec3 col; vec3 emis = vec3(0.0);
        bool isWall = kind < 0.5 || kind > 3.5;
        if (isWall) {
          // ---------- fasáda (kind 0) / lemování římsy a strojovny (kind 4) ----------
          bool trim = kind > 3.5;
          float lu = trim ? vUV.x : vUV.x - vWl.x, len = trim ? 0.0 : vWl.y, eave = trim ? 1.0e3 : vWl.z;
          float eid = trim ? 0.0 : floor(vWl.x * 4.0 + 0.5);   // identita stěny (začátek u)
          vec3 alb = wallAlb * (trim ? 1.05 : 1.0);
          float fwU = max(fwidth(vUV.x), 1e-4), fwH = max(fwidth(h), 1e-4);
          float fw = max(fwU * 1.2, 0.03), fh = max(fwH * 1.2, 0.03);
          // ---------- pravidelná mřížka oken (metry) ----------
          float storey = 3.1 + 0.2 * fract(seed * 23.0);
          float gH = hc > 0.5 ? 4.0 : 3.2;
          float pitch = hc > 0.5 ? 3.2 + 0.4 * fract(seed * 17.0) : 2.8 + 0.6 * fract(seed * 17.0);
          float wM = 1.25 + 0.25 * fract(seed * 29.0), hM = 1.5, sill = 0.9;
          if (t > 1.5 && t < 2.5) { pitch = 2.4 + 0.6 * fract(seed * 17.0); wM = pitch * 0.68; hM = storey * 0.52; }
          if (t > 2.5 && t < 3.5) { pitch = 5.0; wM = 3.0; hM = 1.0; sill = 1.8; }
          float nCol = floor(len / pitch);
          float px = max(len / max(nCol, 1.0), 0.5);   // lemování má len = 0 → ochrana proti NaN
          float cxw = lu / px, colI = floor(cxw);
          float hy = h < gH ? h / gH : 1.0 + (h - gH) / storey;
          float flI = floor(hy);
          float nFl = 1.0 + floor((eave - gH - 0.6) / storey);
          bool stair = t > 0.5 && t < 1.5 && nCol >= 6.0 && mod(colI + floor(seed * 5.0), 6.0) < 0.5 && flI > 0.5;
          if (stair) { wM = 0.8; hM = 1.2; sill = 1.0; }
          wM = min(wM, px - 0.5);
          bool hasWin = !trim && nCol >= 1.0 && len > 2.2 && t != 5.0 && t != 4.0 && flI < nFl && h < eave - 0.3;
          float sH = flI < 0.5 ? gH : storey;
          float yL = stair ? fract(hy + 0.5) * storey : fract(hy) * sH;
          float xL = (fract(cxw) - 0.5) * px;
          float far = smoothstep(0.18, 0.5, max(fwU / px, fwH / sH));
          float win = hasWin ? boxf(xL, -wM * 0.5, wM * 0.5, fw) * boxf(yL, sill, sill + hM, fh) : 0.0;
          float cover = hasWin ? wM * hM / (px * sH) : 0.0;
          // ---------- svit oken: windowLitProb (řidší ve 3:00, víc večer) ----------
          float wid = colI + eid * 0.731;
          float r1 = hash13(vec3(wid, flI, seed * 917.0 + 3.0));
          float r2 = hash13(vec3(wid, flI, seed * 51.0 + 9.0));
          float prob = windowLitProb(uSimHour);
          float h24 = hod < 12.0 ? hod + 24.0 : hod; float deepK = smoothstep(22.5, 26.0, h24) * (1.0 - smoothstep(28.0, 29.5, h24)); prob *= 1.0 - 0.95 * deepK;   // hluboká noc: svítí jen ojedinělá okna, ať lampy nepřebíjí
          float tf = t < 1.5 ? 1.0 : t < 2.5 ? 0.12 : t < 3.5 ? 0.08 : t < 4.5 ? 0.0 : 0.4;
          if (hc > 0.5) tf *= 0.9;
          float lit = step(r1, prob * tf);
          float pAvg = min(prob * tf, 1.0);
          if (t > 1.5 && t < 2.5) {   // kanceláře: v pracovní době, v noci jen ojedinělá patra
            float work = smoothstep(7.0, 8.0, hod) * (1.0 - smoothstep(17.0, 19.5, hod));
            float floorLit = step(hash12(vec2(flI, seed * 331.0)), 0.06) * step(0.5, flI);
            lit = max(lit, max(floorLit * step(r1, 0.8), step(r1, 0.5 * work))); pAvg = max(pAvg, 0.05 + 0.5 * work);
          }
          if (stair) { float sp = 0.4 * nightK * (1.0 - 0.92 * deepK); lit = step(hash12(vec2(colI + eid, seed * 77.0)), sp); pAvg = sp; }   // schodiště: ve tři ráno skoro žádné
          float dayCut = 1.0 - 0.97 * dayK;   // ve dne okna nesvítí (jen tmavší sklo)
          vec3 lc = mix(vec3(1.0, 0.60, 0.30), vec3(1.0, 0.74, 0.47), r2);
          if (stair || (t > 1.5 && t < 2.5)) lc = vec3(1.0, 0.80, 0.60) * 0.8;
          float inten = 1.3 + 0.6 * hash13(vec3(wid, flI, seed * 13.0 + 1.7));
          float ym = sat((yL - sill) / max(hM, 0.1));
          vec3 litE = lc * inten * (0.75 + 0.35 * ym);   // klidný přechod, světlejší pod stropem
          vec3 avgE = vec3(1.0, 0.67, 0.38) * 1.5 * cover * pAvg;
          emis = mix(litE * lit * win, avgE, far) * dayCut;
          float winM = mix(win, cover, far);
          float litM = mix(lit, pAvg, far) * dayCut;
          // ---------- zaoblené hrany: ohnutá normála u svislých rohů a u okapu ----------
          float eC = trim ? 1.0e3 : min(lu, len - lu);
          float sgn = lu < len - lu ? -1.0 : 1.0;
          float edgeV = 1.0 - smoothstep(0.0, 0.5 + fwU, eC);
          float edgeT = trim ? 0.0 : 1.0 - smoothstep(0.0, 0.5 + fwH, eave - h);
          vec3 eT = vec3(-n.z, 0.0, n.x);
          vec3 nb = normalize(n + vec3(0.0, 1.0, 0.0) * edgeT * 1.2 + eT * sgn * edgeV * 1.1);
          float bevel = (0.45 * edgeV + edgeT) * (1.0 - far * 0.5);   // horní hrana chytá světlo víc než svislé rohy
          // měkké ztmavení u země (kontaktní stín modelu na stole)
          float ao = mix(0.42, 1.0, smoothstep(0.0, 2.6, h)) * mix(0.82, 1.0, smoothstep(0.0, 8.0, h));
          vec3 baseA = alb * (1.0 - 0.66 * winM);   // okno = zapuštěná tmavší plocha
          vec3 light = mix(gndA, skyA, 0.5 + 0.5 * nb.y) + keyC * sat(dot(nb, keyL));
          col = baseA * light * ao * (1.0 + 0.6 * bevel);
          // nesvícené sklo: jemný odlesk oblohy
          col += skyA * 0.16 * (0.3 + 0.7 * fres) * winM * (1.0 - litM);
          // ---------- teplý wash od pouličních lamp (spodní patra) ----------
          float swv = sin(vUV.x * PI / 29.0 + seed * 6.0); float pool = 0.35 + 0.65 * swv * swv;
          col += baseA * COL_LIGHT * lampB * exp(-h / 3.2) * 0.22 * pool;
        } else {
          // ---------- střechy: čisté matné plochy, šikmé o stupeň tmavší ----------
          vec3 alb = (kind > 1.5 && kind < 2.5) ? wallAlb * 0.78 : kind > 2.5 ? wallAlb * 0.85 : wallAlb * 0.9;
          // v noci střechy o stupeň světlejší než stěny i zem (model nasvícený shora) → město se čte i z výšky
          col = alb * (mix(gndA, skyA, 0.5 + 0.5 * n.y) + keyC * sat(dot(n, keyL))) * (1.0 + 1.3 * nightK);
          col += alb * COL_LIGHT * lampB * exp(-h / 3.2) * 0.08;
        }
        col += wallAlb * 0.6 * carLight(vW, n);   // světlomety scénovaného auta (spodek fasád)
        // jemný chladný lem – oddělí siluetu od tmavé země
        col += skyA * 0.12 * pow(1.0 - sat(abs(dot(n, V))), 3.0);
        col += emis;
        // zhmotnění: jen měkké vystoupení z tmy (žádný hologram)
        col *= smoothstep(0.0, 0.85, m);
        col = applyFog(col, vW);
        gl_FragColor = vec4(clamp(col, 0.0, 40.0), 1.0); // clamp zároveň odstraní případné NaN (D3D min/max)
      }`;
    const mat = new THREE.ShaderMaterial({ uniforms: { ...G }, vertexShader: vs, fragmentShader: fs, side: THREE.FrontSide, extensions: { derivatives: true } });
    mat.name = 'buildings';

    let nVert = 0;
    for (const [k, buf] of tiles) {
      const N = buf.n, f = buf.f;
      const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), aB = new Float32Array(N * 4), aM = new Float32Array(N * 4), aR = new Float32Array(N * 2), aW = new Float32Array(N * 4);
      let maxY = 0;
      for (let i = 0; i < N; i++) { const o = i * 22;
        pos[i * 3] = f[o]; pos[i * 3 + 1] = f[o + 1]; pos[i * 3 + 2] = f[o + 2]; if (f[o + 1] > maxY) maxY = f[o + 1];
        nor[i * 3] = f[o + 3]; nor[i * 3 + 1] = f[o + 4]; nor[i * 3 + 2] = f[o + 5];
        uv[i * 2] = f[o + 6]; uv[i * 2 + 1] = f[o + 7];
        for (let j = 0; j < 4; j++) { aB[i * 4 + j] = f[o + 8 + j]; aM[i * 4 + j] = f[o + 12 + j]; aW[i * 4 + j] = f[o + 18 + j]; }
        aR[i * 2] = f[o + 16]; aR[i * 2 + 1] = f[o + 17]; }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setAttribute('aUV', new THREE.BufferAttribute(uv, 2));
      geo.setAttribute('aB', new THREE.BufferAttribute(aB, 4));
      geo.setAttribute('aM', new THREE.BufferAttribute(aM, 4));
      geo.setAttribute('aRoad', new THREE.BufferAttribute(aR, 2));
      geo.setAttribute('aW', new THREE.BufferAttribute(aW, 4));
      geo.setIndex(N > 65535 ? new THREE.BufferAttribute(new Uint32Array(buf.idx), 1) : new THREE.BufferAttribute(new Uint16Array(buf.idx), 1));
      // obalová koule pro plnou výšku + překmit easeOutBack (~10 %)
      geo.computeBoundingBox(); geo.boundingBox.max.y = Math.max(geo.boundingBox.max.y, maxY * 1.15 + 2);
      geo.boundingSphere = geo.boundingBox.getBoundingSphere(new THREE.Sphere());
      const mesh = new THREE.Mesh(geo, mat); mesh.name = 'buildings_' + k; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      group.add(mesh); nVert += N;
    }
    console.log(`[buildings] ${list.length} budov, ${tiles.size} dlaždic (${T} m), ${nVert} vrcholů, ~${nTri} trojúhelníků`);

    return {
      group, material: mat,
      update(p) { group.visible = p.reveal >= 0; },
    };
  },
};
