// Hrdinské modely Horního náměstí: radnice (skutečný půdorys s dvorem, věž 75 m, orloj, gotický arkýř kaple),
// Sloup Nejsvětější Trojice (35 m, UNESCO) a barokní kašny. Vše = JEDNA sloučená BufferGeometry + JEDEN ShaderMaterial.
// Noční slavnostní nasvícení zdola (C.COL.gold), zlacené části se třpytí, orloj září zlatou mozaikou.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// materiály (aMat)
const M = { FACADE: 0, ROOF: 1, STONE: 2, GOLD: 3, CLOCK: 4, ORLOJ: 5, WATER: 6, ORIEL: 7, LANTERN: 8, SLATE: 9, STATUE: 10 };

export default {
  name: 'landmarks-civic',
  async create(ctx) {
    const { THREE, G, glsl, C } = ctx;
    const city = await ctx.load('city');
    const B = await ctx.load('buildings');
    const parts = [];
    // Delaunator: ESM verze potřebuje 'robust-predicates' (není v importmap) → načteme samostatný UMD bundle
    const Delaunator = await fetch('/node_modules/delaunator/delaunator.min.js').then(r => r.text()).then(src => { const mod = { exports: {} }; new Function('module', 'exports', src)(mod, mod.exports); return mod.exports; });
    const V3 = THREE.Vector3;

    // ---- pomocníci ----
    // anchor = [ax, az, lightBaseY, lightScaleH] → růst při odhalení a směr/útlum nasvícení
    function put(geo, mat, anchor, matrix) {
      if (matrix) geo.applyMatrix4(matrix);
      let g = geo.index ? geo.toNonIndexed() : geo;
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.normal) g.computeVertexNormals();
      const n = g.attributes.position.count;
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
      const am = new Float32Array(n).fill(mat), aa = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) aa.set(anchor, i * 4);
      g.setAttribute('aMat', new THREE.BufferAttribute(am, 1));
      g.setAttribute('aAnchor', new THREE.BufferAttribute(aa, 4));
      g.morphAttributes = {};
      parts.push(g);
      return g;
    }
    function raw(pos, nor, uv) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv || new Array(pos.length / 3 * 2).fill(0)), 2));
      return g;
    }
    const area = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
    const ring = (flat) => { const r = []; for (let i = 0; i < flat.length; i += 2) r.push([flat[i], flat[i + 1]]); return r; };
    // svislé stěny prstence (outward = pryč od hmoty)
    function wallsOf(r, y0, y1, isHole) {
      const sg = (area(r) > 0 ? 1 : -1) * (isHole ? -1 : 1);
      const pos = [], nor = [], uv = []; let u = 0;
      for (let i = 0; i < r.length; i++) {
        const [x0, z0] = r[i], [x1, z1] = r[(i + 1) % r.length];
        let nx = (z1 - z0) * sg, nz = -(x1 - x0) * sg; const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
        const len = Math.hypot(x1 - x0, z1 - z0);
        const q = [[x0, y0, z0, u], [x1, y0, z1, u + len], [x1, y1, z1, u + len], [x0, y1, z0, u]];
        for (const id of [0, 1, 2, 0, 2, 3]) { const c = q[id]; pos.push(c[0], c[1], c[2]); nor.push(nx, 0, nz); uv.push(c[3], c[1]); }
        u += len;
      }
      return raw(pos, nor, uv);
    }
    function capOf(r, y, holes = [], down = false) {
      const pts = r.map(p => new THREE.Vector2(p[0], p[1])), hs = holes.map(h => h.map(p => new THREE.Vector2(p[0], p[1])));
      const tri = THREE.ShapeUtils.triangulateShape(pts, hs); const all = pts.concat(...hs);
      const pos = [], nor = [];
      for (const t of tri) for (const id of t) { pos.push(all[id].x, y, all[id].y); nor.push(0, down ? -1 : 1, 0); }
      return raw(pos, nor);
    }
    // lokální rám na fasádě: X = podél stěny, Y = nahoru, Z = ven
    function wallFrame(px, pz, ox, oz) {
      const m = new THREE.Matrix4();
      m.makeBasis(new V3(oz, 0, -ox), new V3(0, 1, 0), new V3(ox, 0, oz)); m.setPosition(px, 0, pz); return m;
    }
    const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
    const RY = (a) => new THREE.Matrix4().makeRotationY(a);
    const mul = (...ms) => ms.reduce((a, b) => a.multiply(b), new THREE.Matrix4());

    // stylizovaná socha: plášť (lathe) + hlava + náznak paže
    function statue(mat, anchor, M4, h = 2.2, seed = 0) {
      const s = h / 2.2;
      const prof = [[0.001, 0], [0.42, 0], [0.40, 0.25], [0.33, 0.9], [0.27, 1.45], [0.30, 1.62], [0.22, 1.78], [0.09, 1.84], [0.001, 1.86]].map(p => new THREE.Vector2(p[0] * s, p[1] * s));
      put(new THREE.LatheGeometry(prof, 9), mat, anchor, M4.clone());
      put(new THREE.SphereGeometry(0.15 * s, 9, 7).translate(0, 1.99 * s, 0.02 * s), mat, anchor, M4.clone());
      const arm = new THREE.CylinderGeometry(0.07 * s, 0.09 * s, 0.75 * s, 6).rotateZ(0.9 + seed * 0.8).translate(0.32 * s, 1.45 * s, 0.12 * s);
      put(arm, mat, anchor, M4.clone());
    }

    // ================= RADNICE =================
    const thB = B.find(b => b.lm === 'townhall');
    const LT = city.landmarks.townhall;
    const outer = ring(thB ? thB.p : LT.pts), holes = thB && thB.holes ? thB.holes.map(ring) : [];
    const EAVE = 18;
    const thA = [LT.obb.cx, LT.obb.cz, 0, 13];
    put(wallsOf(outer, 0, EAVE, false), M.FACADE, thA);
    for (const h of holes) put(wallsOf(h, 0, EAVE, true), M.FACADE, thA);

    // střecha = výšková funkce vzdálenosti od okapu (dává skutečné valbové plochy i kolem dvora)
    {
      const rings = [outer, ...holes];
      const segs = []; for (const r of rings) for (let i = 0; i < r.length; i++) segs.push([r[i], r[(i + 1) % r.length]]);
      const pin = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) c = !c; } return c; };
      const inside = (x, z) => pin(x, z, outer) && !holes.some(h => pin(x, z, h));
      const dist = (x, z) => { let d = 1e9; for (const [a, b] of segs) { const ex = b[0] - a[0], ez = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))); d = Math.min(d, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t)); } return d; };
      const SL = 1.55, CAP = 10.5, ST = 0.55;
      const P = [];
      for (const r of rings) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / ST)); for (let k = 0; k < n; k++) P.push(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); }
      let mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9; for (const [x, z] of outer) { mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mnz = Math.min(mnz, z); mxz = Math.max(mxz, z); }
      for (let x = mnx; x <= mxx; x += ST) for (let z = mnz; z <= mxz; z += ST) { const jx = x + ((Math.round(z / ST) & 1) ? ST / 2 : 0); if (inside(jx, z) && dist(jx, z) > ST * 0.55) P.push(jx, z); }
      const D = new Delaunator(P);
      const hgt = (x, z) => EAVE + Math.min(dist(x, z) * SL, CAP);
      const pos = [], nor = [], uv = [];
      for (let t = 0; t < D.triangles.length; t += 3) {
        const ia = D.triangles[t], ib = D.triangles[t + 1], ic = D.triangles[t + 2];
        const cx = (P[2 * ia] + P[2 * ib] + P[2 * ic]) / 3, cz = (P[2 * ia + 1] + P[2 * ib + 1] + P[2 * ic + 1]) / 3;
        if (!inside(cx, cz)) continue;
        const v = [ia, ib, ic].map(i => new V3(P[2 * i], hgt(P[2 * i], P[2 * i + 1]), P[2 * i + 1]));
        const n = new V3().subVectors(v[1], v[0]).cross(new V3().subVectors(v[2], v[0])).normalize();
        if (n.y < 0) { n.negate(); v.reverse(); }
        for (const p of v) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(0, p.y); }
      }
      put(raw(pos, nor, uv), M.ROOF, thA);
    }

    // pomocník pro body na hraně půdorysu
    const cen = [LT.obb.cx, LT.obb.cz];
    function onEdge(i, t) {
      const a = outer[i % outer.length], b = outer[(i + 1) % outer.length];
      const px = a[0] + (b[0] - a[0]) * t, pz = a[1] + (b[1] - a[1]) * t;
      let ox = b[1] - a[1], oz = -(b[0] - a[0]); const L = Math.hypot(ox, oz); ox /= L; oz /= L;
      if (ox * (px - cen[0]) + oz * (pz - cen[1]) < 0) { ox = -ox; oz = -oz; }
      return { px, pz, ox, oz, len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
    }
    // najdi nejdelší JV hranu (normála k jihovýchodu) a SZ hranu pro orloj
    let seI = 0, seBest = -1e9;
    for (let i = 0; i < outer.length; i++) { const e = onEdge(i, 0.5); const sc = (e.ox * 0.6 + e.oz * 0.8) * e.len; if (sc > seBest) { seBest = sc; seI = i; } }

    // ---- věž (renesanční, ~75 m) ----
    {
      const e = onEdge(seI, 0.36);
      const tx = e.px - e.ox * 5.2, tz = e.pz - e.oz * 5.2;
      const ang = Math.atan2(e.ox, e.oz);
      const A = [tx, tz, EAVE, 22];
      const F = (g, mat) => put(g, mat, A, mul(T(tx, 0, tz), RY(ang)));
      const S = 8.6;
      F(new THREE.BoxGeometry(S, 46, S).translate(0, 23, 0), M.STONE);
      for (const y of [EAVE + 0.4, 31, 45.4]) F(new THREE.BoxGeometry(S + 0.7, 0.7, S + 0.7).translate(0, y, 0), M.STONE);
      // nárožní lizény
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F(new THREE.BoxGeometry(0.9, 27, 0.9).translate(sx * (S / 2 - 0.2), EAVE + 13.5, sz * (S / 2 - 0.2)), M.STONE);
      // ciferníky na 4 stranách
      for (let k = 0; k < 4; k++) {
        const c = new THREE.CircleGeometry(1.55, 40); const uvA = c.attributes.uv; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getX(i) * 2 - 1, uvA.getY(i) * 2 - 1);
        F(c.translate(0, 38.5, S / 2 + 0.4).rotateY(k * Math.PI / 2), M.CLOCK);
        F(new THREE.TorusGeometry(1.62, 0.13, 6, 40).translate(0, 38.5, S / 2 + 0.38).rotateY(k * Math.PI / 2), M.GOLD);
      }
      // ochoz s balustrádou
      F(new THREE.BoxGeometry(S + 2.0, 0.6, S + 2.0).translate(0, 46.3, 0), M.STONE);
      const R = (S + 2.0) / 2 - 0.15;
      for (let k = 0; k < 4; k++) {
        for (let j = 0; j <= 12; j++) { const x = -R + (2 * R) * j / 12; F(new THREE.CylinderGeometry(0.09, 0.12, 1.0, 5).translate(x, 47.1, R).rotateY(k * Math.PI / 2), M.STONE); }
        F(new THREE.BoxGeometry(2 * R + 0.3, 0.16, 0.34).translate(0, 47.65, R).rotateY(k * Math.PI / 2), M.STONE);
      }
      // nárožní věžičky
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F(new THREE.CylinderGeometry(0.55, 0.55, 2.4, 8).translate(sx * R, 47.8, sz * R), M.STONE);
        F(new THREE.ConeGeometry(0.62, 2.4, 8).translate(sx * R, 50.2, sz * R), M.SLATE);
        F(new THREE.SphereGeometry(0.16, 8, 6).translate(sx * R, 51.5, sz * R), M.GOLD);
      }
      // osmiboký tambur
      F(new THREE.CylinderGeometry(3.7, 3.9, 8.2, 8).rotateY(Math.PI / 8).translate(0, 50.7, 0), M.STONE);
      F(new THREE.CylinderGeometry(4.25, 4.0, 0.7, 8).rotateY(Math.PI / 8).translate(0, 55.1, 0), M.STONE);
      // malé ciferníky/okna tamburu (zlacené rámy)
      for (let k = 0; k < 8; k += 2) F(new THREE.TorusGeometry(0.75, 0.09, 5, 24).translate(0, 51.2, 3.78).rotateY(k * Math.PI / 4 + Math.PI / 8 - Math.PI / 8), M.GOLD);
      // cibulovitá helmice
      const helm = [[4.15, 0], [4.55, 1.2], [4.4, 2.6], [3.4, 4.2], [2.0, 5.6], [1.15, 6.6], [1.05, 7.4], [0.001, 7.45]].map(p => new THREE.Vector2(p[0], p[1]));
      F(new THREE.LatheGeometry(helm, 8, Math.PI / 8).translate(0, 55.45, 0), M.SLATE);
      // lucerna
      F(new THREE.CylinderGeometry(1.15, 1.15, 3.2, 8).rotateY(Math.PI / 8).translate(0, 64.4, 0), M.LANTERN);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; F(new THREE.BoxGeometry(0.22, 3.2, 0.22).translate(Math.sin(a) * 1.22, 64.4, Math.cos(a) * 1.22), M.STONE); }
      F(new THREE.CylinderGeometry(1.45, 1.3, 0.35, 8).rotateY(Math.PI / 8).translate(0, 66.15, 0), M.STONE);
      const helm2 = [[1.4, 0], [1.6, 0.6], [1.2, 1.6], [0.55, 2.5], [0.2, 3.1], [0.001, 3.2]].map(p => new THREE.Vector2(p[0], p[1]));
      F(new THREE.LatheGeometry(helm2, 8, Math.PI / 8).translate(0, 66.3, 0), M.SLATE);
      F(new THREE.SphereGeometry(0.45, 12, 9).translate(0, 69.9, 0), M.GOLD);
      F(new THREE.CylinderGeometry(0.06, 0.11, 4.6, 6).translate(0, 72.3, 0), M.GOLD);
      F(new THREE.SphereGeometry(0.22, 10, 8).translate(0, 72.6, 0), M.GOLD);
      F(new THREE.ConeGeometry(0.35, 1.6, 6).translate(0, 75.0, 0), M.GOLD);
    }

    // ---- gotický arkýř kaple sv. Jeronýma (jižní strana) ----
    {
      const e = onEdge(seI, 0.72);
      const Fm = wallFrame(e.px, e.pz, e.ox, e.oz);
      const A = [...cen, 0, 13];
      const r = 2.3;
      put(new THREE.CylinderGeometry(r, r, 6.2, 3, 1, true, -Math.PI / 2, Math.PI).translate(0, 9.6, 0), M.ORIEL, A, Fm.clone());
      put(new THREE.CylinderGeometry(r + 0.15, r + 0.15, 0.45, 3, 1, true, -Math.PI / 2, Math.PI).translate(0, 6.6, 0), M.STONE, A, Fm.clone());
      put(new THREE.CylinderGeometry(r, 0.25, 3.4, 3, 1, true, -Math.PI / 2, Math.PI).translate(0, 4.8, 0), M.STONE, A, Fm.clone());
      put(new THREE.CylinderGeometry(r + 0.2, r + 0.2, 0.4, 3, 1, true, -Math.PI / 2, Math.PI).translate(0, 12.85, 0), M.STONE, A, Fm.clone());
      put(new THREE.ConeGeometry(r + 0.2, 5.2, 3, 1, true, -Math.PI / 2, Math.PI).translate(0, 15.65, 0), M.SLATE, A, Fm.clone());
      put(new THREE.CylinderGeometry(0.04, 0.08, 1.6, 5).translate(0, 18.8, 0.3), M.GOLD, A, Fm.clone());
      // fiály po stranách
      for (const s of [-1, 1]) {
        put(new THREE.BoxGeometry(0.35, 6.6, 0.35).translate(s * (r + 0.1), 9.6, 0.15), M.STONE, A, Fm.clone());
        put(new THREE.ConeGeometry(0.28, 2.2, 4).translate(s * (r + 0.1), 14.0, 0.15), M.STONE, A, Fm.clone());
      }
    }

    // ---- orloj: vysoká lomená nika na severní fasádě ----
    {
      let nI = 0, nBest = -1e9;
      for (let i = 0; i < outer.length; i++) { const e = onEdge(i, 0.5); if (e.len < 4.5) continue; const sc = -(e.ox * 0.45 + e.oz * 0.9) * 10 - Math.hypot(e.px - LT.x, e.pz - LT.z - (-22)) * 0.0; if (sc > nBest && e.len < 9) { nBest = sc; nI = i; } }
      const e = onEdge(nI, 0.5);
      const Fm = wallFrame(e.px, e.pz, e.ox, e.oz);
      const A = [...cen, 0, 13];
      const arch = (w, hs, y0, segs = 14) => { // lomený (rovnostranný) oblouk
        const s = new THREE.Shape(); s.moveTo(-w / 2, y0); s.lineTo(w / 2, y0); s.lineTo(w / 2, hs);
        for (let k = 1; k <= segs; k++) { const a = (k / segs) * Math.PI / 3; s.lineTo(-w / 2 + w * Math.cos(a), hs + w * Math.sin(a)); }
        for (let k = 1; k <= segs; k++) { const a = Math.PI * 2 / 3 + (k / segs) * Math.PI / 3; s.lineTo(w / 2 + w * Math.cos(a), hs + w * Math.sin(a)); }
        s.lineTo(-w / 2, y0); return s;
      };
      const wIn = 4.4, hsIn = 10.2;
      const outerS = arch(6.4, 10.6, 0.0); const holeS = arch(wIn, hsIn, 0.9);
      const hp = new THREE.Path(holeS.getPoints().reverse()); outerS.holes.push(hp);
      const fr = new THREE.ExtrudeGeometry(outerS, { depth: 0.85, bevelEnabled: false, curveSegments: 4 });
      const fuv = fr.attributes.uv; for (let i = 0; i < fuv.count; i++) fuv.setXY(i, 0, 0);
      put(fr, M.STONE, A, Fm.clone());
      // reveal (ostění) niky
      const pan = new THREE.ShapeGeometry(arch(wIn, hsIn, 0.9), 12);
      put(pan.translate(0, 0, 0.12), M.ORLOJ, A, Fm.clone()); // uv = lokální metry (x, y)
      // fiály a kružba nad nikou
      for (const s of [-1, 1]) {
        put(new THREE.BoxGeometry(0.55, 16.4, 0.6).translate(s * 3.45, 8.2, 0.35), M.STONE, A, Fm.clone());
        put(new THREE.ConeGeometry(0.42, 3.2, 4).rotateY(Math.PI / 4).translate(s * 3.45, 18.0, 0.35), M.STONE, A, Fm.clone());
        put(new THREE.SphereGeometry(0.14, 8, 6).translate(s * 3.45, 19.7, 0.35), M.GOLD, A, Fm.clone());
      }
      put(new THREE.ConeGeometry(0.5, 3.0, 4).rotateY(Math.PI / 4).translate(0, 18.6, 0.4), M.STONE, A, Fm.clone());
      put(new THREE.BoxGeometry(7.6, 0.5, 1.1).translate(0, 0.25, 0.45), M.STONE, A, Fm.clone());
    }

    // ================= SLOUP NEJSVĚTĚJŠÍ TROJICE =================
    {
      const L = city.landmarks.column; const cx = L.x, cz = L.z;
      const A = [cx, cz, 0, 15];
      const base = ring(L.pts).map(([x, z]) => [x - cx, z - cz]);
      // vyhlazený laločnatý obrys (stabilní pro odsazení)
      const N = 48, prof = [];
      for (let k = 0; k < N; k++) {
        const a = k / N * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a); let best = 0;
        for (let i = 0; i < base.length; i++) { const [x0, z0] = base[i], [x1, z1] = base[(i + 1) % base.length];
          const ex = x1 - x0, ez = z1 - z0, den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
          const t = (x0 * ez - z0 * ex) / den, u = (x0 * dz - z0 * dx) / den; if (t > 0 && u >= 0 && u <= 1) best = Math.max(best, t); }
        prof.push(best || 6);
      }
      const sm = prof.map((r, k) => (prof[(k + N - 1) % N] + 2 * r + prof[(k + 1) % N]) / 4);
      const shape = (s, add = 0) => sm.map((r, k) => { const a = k / N * Math.PI * 2; const rr = r * s + add; return [cx + Math.cos(a) * rr, cz + Math.sin(a) * rr]; });
      const tier = (s, y0, y1, mat = M.STONE, add = 0) => { const r = shape(s, add); put(wallsOf(r, y0, y1, false), mat, A); put(capOf(r, y1), mat, A); put(capOf(r, y0, [], true), mat, A); };
      tier(1.12, 0, 0.32); tier(1.06, 0.32, 0.64);
      tier(1.0, 0.64, 6.0);
      tier(1.0, 6.0, 6.7, M.STONE, 0.45);
      tier(0.74, 6.7, 11.2);
      tier(0.74, 11.2, 11.75, M.STONE, 0.4);
      tier(0.5, 11.75, 15.4);
      tier(0.5, 15.4, 15.9, M.STONE, 0.35);
      // balustrády teras (kuželky + madlo)
      const balu = (s, add, y) => {
        for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; const rr = sm[k] * s + add - 0.22;
          put(new THREE.CylinderGeometry(0.07, 0.1, 0.75, 5).translate(cx + Math.cos(a) * rr, y + 0.375, cz + Math.sin(a) * rr), M.STONE, A); }
        const rIn = shape(s, add - 0.32), rOut = shape(s, add - 0.12);
        put(wallsOf(rOut, y + 0.75, y + 0.92, false), M.STONE, A); put(capOf(rOut, y + 0.92, [rIn]), M.STONE, A);
      };
      balu(1.0, 0.45, 6.7); balu(0.74, 0.4, 11.75); balu(0.5, 0.35, 15.9);
      // sochy na terasách
      const ring3 = (s, y, n, h, off, gold) => { for (let k = 0; k < n; k++) { const a = (k + off) / n * Math.PI * 2; const idx = Math.round(a / (Math.PI * 2) * N) % N; const r = sm[idx] * s - 0.75;
        const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        const m4 = mul(T(x, y, z), RY(Math.atan2(Math.cos(a), Math.sin(a))));
        put(new THREE.BoxGeometry(0.9, 0.5, 0.9).translate(0, 0.25, 0), M.STONE, A, m4.clone());
        statue(M.STATUE, A, mul(m4.clone(), T(0, 0.5, 0)), h, (k * 0.37) % 1);
        if (gold) put(new THREE.TorusGeometry(0.24 * h / 2.2, 0.035, 4, 16).translate(0, 2.3 * h / 2.2 + 0.5, -0.12), M.GOLD, A, m4.clone());
      } };
      ring3(1.0, 6.7, 9, 2.3, 0.5, true);
      ring3(0.74, 11.75, 6, 2.0, 0.0, true);
      ring3(0.5, 15.9, 6, 1.7, 0.5, false);
      // dvířka kaple (tmavé portály se zlatým rámem)
      for (let k = 0; k < 3; k++) { const a = (k / 3 + 1 / 6) * Math.PI * 2; const idx = Math.round(a / (Math.PI * 2) * N) % N; const r = sm[idx] + 0.3;
        const m4 = mul(T(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r), RY(Math.atan2(Math.cos(a), Math.sin(a))));
        const s = new THREE.Shape(); s.moveTo(-0.8, 0.64); s.lineTo(0.8, 0.64); s.lineTo(0.8, 3.0); s.absarc(0, 3.0, 0.8, 0, Math.PI, false); s.lineTo(-0.8, 0.64);
        put(new THREE.ShapeGeometry(s, 10), M.LANTERN, A, m4.clone());
        put(new THREE.TorusGeometry(0.9, 0.08, 4, 18, Math.PI).translate(0, 3.0, 0.03), M.GOLD, A, m4.clone());
      }
      // dřík sloupu s oblaky a sousošími
      put(new THREE.CylinderGeometry(1.55, 1.75, 1.6, 16).translate(cx, 16.7, cz), M.STONE, A);
      const shaft = []; for (let i = 0; i <= 14; i++) { const t = i / 14; shaft.push(new THREE.Vector2(1.2 - 0.32 * t + 0.08 * Math.sin(t * Math.PI), 17.5 + 13.5 * t)); }
      put(new THREE.LatheGeometry(shaft, 20), M.STONE, A, T(cx, 0, cz));
      const rr = ctx.util.rng(77);
      for (let i = 0; i < 38; i++) { const t = i / 38, a = t * Math.PI * 7.0 + rr() * 0.6, y = 17.8 + t * 12.6, r = 0.95 - 0.28 * t;
        const s = 0.5 + rr() * 0.4; const g = new THREE.IcosahedronGeometry(s, 2); g.scale(1.15, 0.9, 1.0);
        put(g.translate(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r), M.STATUE, A); }
      // zlacené sousoší Nanebevzetí uprostřed dříku
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.4; const r = 1.25;
        const m4 = mul(T(cx + Math.cos(a) * r, 22.0, cz + Math.sin(a) * r), RY(Math.atan2(Math.cos(a), Math.sin(a))));
        statue(M.GOLD, A, m4, 1.9, k * 0.3); }
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 1.45; const r = 1.05;
        statue(M.STATUE, A, mul(T(cx + Math.cos(a) * r, 26.6, cz + Math.sin(a) * r), RY(Math.atan2(Math.cos(a), Math.sin(a)))), 1.6, k * 0.4); }
      put(new THREE.CylinderGeometry(1.25, 0.95, 0.9, 16).translate(cx, 31.4, cz), M.STONE, A);
      // vrcholové zlaté sousoší Nejsvětější Trojice + paprsčitá gloriola a hvězda
      put(new THREE.IcosahedronGeometry(1.15, 2).scale(1.25, 0.7, 1.1).translate(cx, 32.3, cz), M.GOLD, A);
      statue(M.GOLD, A, mul(T(cx - 0.6, 32.4, cz), RY(0.5)), 2.1, 0.2);
      statue(M.GOLD, A, mul(T(cx + 0.6, 32.4, cz), RY(-0.5)), 2.1, 0.7);
      put(new THREE.SphereGeometry(0.42, 12, 9).translate(cx, 32.9, cz + 0.6), M.GOLD, A);
      for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; const len = k % 2 ? 1.2 : 2.1;
        const g = new THREE.ConeGeometry(0.07, len, 4).translate(0, len / 2 + 0.25, 0).rotateZ(a);
        put(g.clone().rotateY(0.6).translate(cx, 35.0, cz), M.GOLD, A); put(g.rotateY(0.6 + Math.PI / 2).translate(cx, 35.0, cz), M.GOLD, A); }
      put(new THREE.OctahedronGeometry(0.5, 0).scale(0.6, 1.25, 0.6).translate(cx, 35.6, cz), M.GOLD, A);
      put(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 5).translate(cx, 36.3, cz), M.GOLD, A);
      put(new THREE.BoxGeometry(0.7, 0.08, 0.08).translate(cx, 36.45, cz), M.GOLD, A);
    }

    // ================= KAŠNY =================
    {
      const list = [];
      for (const f of [...(city.fountains || []), ...(city.pois || []).filter(p => /kašn/i.test(p.n))]) if (!list.some(q => Math.hypot(q.x - f.x, q.z - f.z) < 8)) list.push(f);
      const fountainSet = list.filter(f => Math.hypot(f.x, f.z) < 2500);
      for (const f of fountainSet) {
        const name = f.n || '';
        const big = /Caesar|Arion|Herkul/.test(name);
        const R = /Arion/.test(name) ? 6.5 : big ? 5.6 : 4.4;
        const A = [f.x, f.z, 0, 6];
        const lobes = /Arion/.test(name) ? 0 : 4;
        const rO = [], rI = [], NS = 48;
        for (let k = 0; k < NS; k++) { const a = k / NS * Math.PI * 2, w = 1 + (lobes ? 0.09 * Math.cos(lobes * a) : 0);
          rO.push([f.x + Math.cos(a) * R * w, f.z + Math.sin(a) * R * w]); rI.push([f.x + Math.cos(a) * (R * w - 0.45), f.z + Math.sin(a) * (R * w - 0.45)]); }
        put(wallsOf(rO, 0, 0.85, false), M.STONE, A); put(wallsOf(rI, 0.3, 0.85, true), M.STONE, A); put(capOf(rO, 0.85, [rI]), M.STONE, A);
        put(wallsOf(rO.map(([x, z]) => [f.x + (x - f.x) * 1.04, f.z + (z - f.z) * 1.04]), 0, 0.18, false), M.STONE, A);
        put(capOf(rI, 0.62), M.WATER, A);
        // podstavec + sousoší
        const ph = /Herkul/.test(name) ? 5.5 : /Caesar/.test(name) ? 2.6 : /Arion/.test(name) ? 1.4 : 2.4;
        put(new THREE.CylinderGeometry(1.25, 1.6, 0.6, 8).translate(f.x, 0.9, f.z), M.STONE, A);
        put(new THREE.CylinderGeometry(0.75, 1.0, ph, 8).translate(f.x, 1.2 + ph / 2, f.z), M.STONE, A);
        put(new THREE.CylinderGeometry(1.05, 0.8, 0.4, 8).translate(f.x, 1.2 + ph + 0.2, f.z), M.STONE, A);
        if (/Caesar/.test(name)) { const g = new THREE.BoxGeometry(1.0, 1.6, 2.6).translate(f.x, 1.6 + ph + 0.8, f.z); put(g, M.STATUE, A); statue(M.STATUE, A, T(f.x, 1.6 + ph + 1.4, f.z), 2.0, 0.3); }
        else statue(M.STATUE, A, mul(T(f.x, 1.6 + ph, f.z), RY(f.x * 0.1)), /Herkul/.test(name) ? 2.8 : 2.0, (f.z * 0.13) % 1);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.3; put(new THREE.IcosahedronGeometry(0.42, 1).scale(1, 0.7, 1.3).translate(f.x + Math.cos(a) * 1.4, 1.35, f.z + Math.sin(a) * 1.4), M.STATUE, A); }
      }
    }

    const geo = mergeGeometries(parts, false);
    for (const g of parts) g.dispose();
    geo.computeBoundingSphere();

    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const gold = C.COL.gold, dat = C.COL.data;
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...G, uFlood: { value: 1 } },
      side: THREE.DoubleSide,
      vertexShader: /* glsl */`${head}
        attribute float aMat; attribute vec4 aAnchor;
        varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying float vMat; varying vec4 vA; varying float vY0; varying float vGrow;
        void main(){
          vec3 p = position;
          float m = revealMask(aAnchor.xy);
          float g = smoothstep(0.0, 0.8, m);
          vY0 = p.y;
          p.y *= mix(0.02, 1.0, g);
          vGrow = m;
          vW = p; vN = normal; vUv = uv; vMat = aMat; vA = aAnchor;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */`${head}
        uniform float uFlood;
        varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying float vMat; varying vec4 vA; varying float vY0; varying float vGrow;
        const vec3 GOLD = vec3(${gold.join(',')});
        const vec3 DATA = vec3(${dat.join(',')});
        // antialiasovaná čára mřížky (šířka w v jednotkách buňky); při malém rozlišení přechází v průměr → žádné moiré
        float gridLine(float x, float w){ float fw = fwidth(x); float f = abs(fract(x + 0.5) - 0.5); float l = 1.0 - smoothstep(w - fw, w + fw, f); return mix(l, 2.0 * w, sat(fw * 1.6 - 0.25)); }
        float box1(float x, float a, float b){ float fw = fwidth(x) + 1e-4; return smoothstep(a - fw, a + fw, x) * (1.0 - smoothstep(b - fw, b + fw, x)); }
        bool isM(float k){ return abs(vMat - k) < 0.5; }
        void main(){
          if (vGrow < 0.01) discard;
          vec3 n = normalize(vN);
          vec3 V = normalize(uCamPos - vW);
          vec2 rad = vW.xz - vA.xy; float rl = length(rad); rad = rl > 1e-3 ? rad / rl : vec2(0.0, 1.0);
          vec3 Ld = normalize(vec3(rad.x * 0.7, -1.0, rad.y * 0.7)); // ke světlometům: dolů a ven
          float h = max(vW.y - vA.z, 0.0) / vA.w;
          float night = uLampsOn * lampNight(uSimHour) * uFlood;
          vec2 tg = normalize(vec2(-n.z, n.x) + 1e-5);
          float u = dot(vW.xz, tg);
          bool vert = abs(n.y) < 0.35;

          // ---- albedo + vzory ----
          vec3 alb = vec3(0.50, 0.46, 0.39);
          float rough = 1.0; vec3 emis = vec3(0.0); float spec = 0.0;
          if (isM(${M.FACADE}.0) || isM(${M.STONE}.0) || isM(${M.STATUE}.0)){
            float course = isM(${M.FACADE}.0) ? 0.52 : 0.42;
            float row = floor(vW.y / course);
            float bu = (vert ? u : vW.x + vW.z * 0.7) / (course * 2.1) + row * 0.5;
            float bid = hash12(vec2(floor(bu), row) + vA.xy);
            float mort = max(gridLine(vW.y / course, 0.05), vert ? gridLine(bu, 0.03) : 0.0);
            float blockVar = mix(0.88 + 0.22 * bid, 1.0, sat(fwidth(bu) * 2.0));
            alb = (isM(${M.FACADE}.0) ? vec3(0.56, 0.50, 0.41) : isM(${M.STATUE}.0) ? vec3(0.60, 0.57, 0.52) : vec3(0.62, 0.58, 0.50));
            alb *= blockVar * (1.0 - 0.28 * mort);
            alb *= 0.85 + 0.3 * vnoise(vW.xz * 0.35 + vW.y * 0.4); // patina
            alb *= 1.0 - 0.25 * smoothstep(1.2, 0.0, vW.y) * (1.0 - n.y); // vlhký sokl
          }
          if (isM(${M.ROOF}.0)){ alb = vec3(0.11, 0.085, 0.075) * (0.8 + 0.4 * vnoise(vW.xz * 0.6)); float tl = gridLine(vW.y / 0.32, 0.12); alb *= 1.0 - 0.35 * tl; spec = 0.55; }
          if (isM(${M.SLATE}.0)){ alb = vec3(0.11, 0.115, 0.12); spec = 0.8; }
          if (isM(${M.GOLD}.0)){ alb = vec3(1.0, 0.71, 0.29); spec = 1.0; }

          // ---- osvětlení ----
          float floodFall = exp(-h * 1.15) * 0.9 + 0.1;
          float sc = fract(u / 5.5) - 0.5; float spread = 0.09 + 0.45 * sat(h * 0.9);
          float pool = vert ? mix(exp(-sc * sc / (spread * spread)), 1.0, 0.35 + 0.65 * sat(h * 1.1)) : 1.0;
          pool = mix(pool, 0.75, sat(fwidth(u / 5.5) * 2.0));
          float lam = max(dot(n, Ld), 0.0) + 0.12 * max(-n.y, 0.0);
          float accent = 1.0 + 0.9 * float(isM(${M.STATUE}.0)) + 0.6 * float(vA.w > 20.0) + 0.1 * float(abs(vA.w - 15.0) < 0.5); // sochy a věž jsou akcenty
          vec3 flood = GOLD * 1.25 * floodFall * pool * lam * accent * night;
          vec3 skyC = mix(vec3(0.010, 0.014, 0.026), vec3(0.30, 0.33, 0.40), uDaylight);
          vec3 amb = skyC * (0.55 + 0.45 * n.y) + vec3(0.025, 0.017, 0.010) * night * (0.6 - 0.4 * n.y); // + teplý odraz od náměstí
          vec3 sun = vec3(1.0, 0.72, 0.5) * 1.4 * max(dot(n, uSunDir), 0.0) * sat(uSunDir.y * 6.0) * uDaylight;
          vec3 col = alb * (flood + amb + sun);

          // okna radnice (3 podlaží, kamenné ostění, občas rozsvícené)
          if (isM(${M.FACADE}.0) && vert && vW.y < 17.4){
            float fl = floor(vW.y / 6.0); float yl = fract(vW.y / 6.0);
            float cu = u / 3.6; float cid = floor(cu); float fu = fract(cu);
            float wH = fl < 0.5 ? 0.5 : 0.55;
            float win = box1(fu, 0.32, 0.68) * box1(yl, 0.28, 0.28 + wH);
            float frame = box1(fu, 0.27, 0.73) * box1(yl, 0.22, 0.34 + wH) - win;
            float detail = 1.0 - sat(fwidth(cu) * 2.5 - 0.3);
            float lit = step(1.0 - windowLitProb(uSimHour) * 0.35, hash12(vec2(cid, fl) + vA.xy * 0.37));
            vec3 glass = vec3(0.004, 0.005, 0.008) + skyC * 0.4 + GOLD * 0.03 * night;
            vec3 inside = vec3(1.0, 0.68, 0.38) * (0.9 + 0.6 * hash12(vec2(fl, cid) * 1.7)) * lit * 1.3;
            col = mix(col, col * 1.35, frame * detail);
            col = mix(col, glass + inside, win * detail);
            // okapová římsa
            col *= 1.0 + 0.5 * box1(vW.y, 16.8, 17.6) * detail;
          }
          if (isM(${M.FACADE}.0) && vert) col *= 1.0 + 0.35 * box1(vW.y, 5.6, 6.2) * (1.0 - sat(fwidth(vW.y) * 2.0)); // kordonová římsa
          // okna věže (lomená, tmavá, slabě teplá)
          if (isM(${M.STONE}.0) && vA.w > 20.0 && vert && vW.y > 21.0 && vW.y < 36.0){
            float uc = u - dot(vA.xy, tg);
            float wv = max(box1(vW.y, 24.0, 27.6), box1(vW.y, 32.4, 35.4));
            float topY = vW.y < 30.0 ? 27.6 : 35.4;
            float arch = 1.0 - smoothstep(0.55 - fwidth(uc), 0.55 + fwidth(uc), length(vec2(uc, max(vW.y - topY + 0.55, 0.0))));
            float w = box1(uc, -0.55, 0.55) * wv * arch;
            float fr2 = box1(uc, -0.8, 0.8) * max(box1(vW.y, 23.7, 27.9), box1(vW.y, 32.1, 35.7)) - w;
            col = mix(col, col * 1.3, sat(fr2));
            col = mix(col, vec3(0.006, 0.006, 0.008) + vec3(1.0, 0.62, 0.3) * 0.25 * night, w);
          }
          if (isM(${M.ROOF}.0)) col += GOLD * 0.10 * exp(-(vW.y - 18.0) * 0.9) * night * alb * 8.0; // záře světlometů na okapu
          // lesk (kov, taška, zlato): odraz teplého náměstí dole / tmavé oblohy nahoře
          if (spec > 0.0){
            vec3 R = reflect(-V, n);
            float fres = 0.04 + 0.96 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
            vec3 env = mix(GOLD * 0.55 * night + skyC * 0.6, skyC * 0.7, smoothstep(-0.35, 0.25, R.y));
            float hl = pow(max(dot(R, -Ld), 0.0), 24.0) * night;
            if (isM(${M.GOLD}.0)){
              float spark = pow(hash13(floor(vW * 9.0)), 60.0) * (0.5 + 0.5 * sin(uTime * 3.0 + hash13(floor(vW * 9.0)) * 40.0));
              col = alb * (env * 0.9 + flood * 1.3 + sun + hl * 2.5) * vec3(1.0, 0.82, 0.55) + GOLD * GOLD * (0.16 * night + 0.03) + GOLD * spark * 2.5 * night;
            } else col += (env * fres + hl * vec3(1.0, 0.8, 0.5) * 0.4) * spec * 0.5;
          }
          // ciferníky věže
          if (isM(${M.CLOCK}.0)){
            vec2 q = vUv; float r = length(q); float a = atan(q.y, q.x);
            float ticks = box1(r, 0.78, 0.9) * step(0.82, abs(cos(a * 6.0)));
            float hand1 = box1(abs(dot(q, vec2(-0.866, 0.5))), -1.0, 0.03) * step(0.0, dot(q, vec2(0.5, 0.866))) * step(r, 0.55);
            float hand2 = box1(abs(dot(q, vec2(1.0, 0.0))), -1.0, 0.025) * step(0.0, q.y) * step(r, 0.78);
            vec3 face = vec3(1.0, 0.86, 0.62) * (0.9 + 0.25 * (1.0 - r));
            float mk = max(ticks, max(hand1, hand2)) + box1(r, 0.94, 1.01);
            col = mix(face * (0.85 + 0.6 * night) + vec3(0.05), vec3(0.03, 0.025, 0.02), sat(mk));
          }
          // orloj – zlatá mozaika se dvěma ciferníky
          if (isM(${M.ORLOJ}.0)){
            vec2 q = vUv; // lokální metry: x ∈ ±2.2, y ∈ 0.9..14
            vec2 tc = q / 0.13; vec2 ti = floor(tc);
            float tess = hash12(ti + 3.1);
            float grout = max(gridLine(tc.x, 0.06), gridLine(tc.y, 0.06));
            vec3 m1 = mix(vec3(1.0, 0.58, 0.18), vec3(1.0, 0.76, 0.38), tess) * (0.75 + 0.35 * vnoise(q * 1.3));
            // tmavší stylizované postavy po stranách a pruhy
            float fig = box1(abs(q.x), 1.25, 2.0) * box1(fract(q.y / 2.3), 0.15, 0.85);
            m1 = mix(m1, vec3(0.42, 0.18, 0.08), 0.65 * fig);
            float band = box1(fract(q.y / 2.3), 0.0, 0.06);
            m1 *= 1.0 - 0.4 * band;
            // velký astronomický ciferník a menší kalendářní
            vec2 d1 = q - vec2(0.0, 5.6); float r1 = length(d1);
            vec2 d2 = q - vec2(0.0, 10.4); float r2 = length(d2);
            float dial = box1(r1, 0.0, 1.55) ; float dial2 = box1(r2, 0.0, 0.95);
            vec3 dcol = mix(vec3(0.05, 0.09, 0.22), vec3(1.0, 0.9, 0.62), box1(r1, 1.25, 1.55) + box1(r1, 0.55, 0.62) + step(0.94, abs(cos(atan(d1.y, d1.x) * 12.0))) * box1(r1, 0.95, 1.25));
            vec3 dcol2 = mix(vec3(0.20, 0.08, 0.04), vec3(1.0, 0.88, 0.6), box1(r2, 0.78, 0.95) + step(0.9, abs(cos(atan(d2.y, d2.x) * 6.0))) * box1(r2, 0.2, 0.78));
            m1 = mix(m1, dcol, dial); m1 = mix(m1, dcol2, dial2);
            m1 *= 1.0 - 0.45 * grout;
            float vfall = 0.75 + 0.45 * smoothstep(14.0, 1.0, q.y);
            col = m1 * m1 * (0.62 * night + 0.05) * vfall + alb * amb;
            col *= 0.92 + 0.16 * sin(uTime * 0.7 + tess * 6.0) * (1.0 - sat(fwidth(tc.x)));
          }
          // arkýř kaple: lomená okénka s teplým světlem
          if (isM(${M.ORIEL}.0)){
            float cu = fract(atan(n.z, n.x) * 3.0 / PI + 0.5);
            float yl = vW.y;
            float lan = box1(fract(u / 1.53), 0.3, 0.7) * box1(yl, 7.6, 11.6);
            col = mix(col, vec3(1.0, 0.66, 0.34) * 1.6 * (0.6 + 0.4 * night) * (0.75 + 0.25 * vnoise(vW.xz * 3.0 + yl)), lan * (1.0 - sat(fwidth(u) * 1.5)));
          }
          // lucerna věže a portály kaple – teplé světlo zevnitř
          if (isM(${M.LANTERN}.0)) col = vec3(1.0, 0.7, 0.38) * (0.35 + 1.4 * night) * (0.8 + 0.2 * vnoise(vW.xy * 2.0)) * (abs(vA.w - 15.0) < 0.5 ? 0.25 : 1.0);
          // voda kašen
          if (isM(${M.WATER}.0)){
            vec2 p = vW.xz - vA.xy; float rr = length(p);
            float rip = sin(rr * 7.0 - uTime * 3.2) * 0.5 + 0.5;
            vec2 slope = p / max(rr, 1e-3) * (rip - 0.5) * 0.12 + 0.3 * vec2(vnoise(vW.xz * 2.3 + uTime * 0.6) - 0.5, vnoise(vW.zx * 2.1 - uTime * 0.5) - 0.5);
            vec3 nn = normalize(vec3(slope.x, 1.0, slope.y));
            vec3 R = reflect(-V, nn); float fres = 0.02 + 0.98 * pow(1.0 - max(dot(nn, V), 0.0), 5.0);
            vec3 refl = mix(GOLD * 0.30 * night + skyC * 0.6, skyC * 1.2, smoothstep(0.0, 0.6, R.y));
            float glit = pow(sat(vnoise(vW.xz * 3.1 + vec2(uTime * 0.5, -uTime * 0.4)) * vnoise(vW.zx * 4.3 - vec2(uTime * 0.35, uTime * 0.45)) * 1.25), 6.0) * 0.9 * night * (1.0 - sat(fwidth(vW.x) * 4.0));
            col = vec3(0.004, 0.009, 0.012) + GOLD * 0.10 * night * (1.0 - smoothstep(0.0, 5.0, rr)) + refl * fres + GOLD * glit;
          }

          // ---- zhmotnění: azurový hologram → kámen ----
          float fr = revealFront(vA.xy);
          if (vGrow < 0.999 || fr > 0.002){
            float lines = max(gridLine(vY0 / 3.0, 0.035), vert ? gridLine(u / 3.0, 0.035) : gridLine((vW.x + vW.z) / 3.0, 0.035));
            float fres = pow(1.0 - abs(dot(n, V)), 2.0);
            vec3 holo = DATA * (0.035 + 0.25 * fres + 1.1 * lines);
            float solid = smoothstep(0.6, 1.0, vGrow);
            col = mix(holo, col, solid);
            col += DATA * DATA * fr * (0.06 + 0.6 * lines) * (1.0 - 0.5 * solid);
          }
          gl_FragColor = vec4(applyFog(col, vW), 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'landmarks-civic';
    mesh.frustumCulled = false;
    ctx.scene.add(mesh);
    const tris = geo.attributes.position.count / 3;
    console.log(`[landmarks-civic] ${parts.length} dílů → ${tris} trojúhelníků, 1 draw call`);

    return {
      mesh, triangles: tris,
      update(p) {
        mesh.visible = p.reveal >= 0;
      },
    };
  },
};
