// Hero modely olomouckých kostelů (katedrála sv. Václava, sv. Mořic, sv. Michal, P. Marie Sněžné).
// Vše procedurálně v create(): jedna sloučená BufferGeometry + jeden ShaderMaterial = 1 draw call.
// Každý model se staví v lokálním rámci (u = podél dlouhé osy od průčelí k presbytáři, y = nahoru, v = napříč, +v ≈ jih)
// a umisťuje se z city.landmarks[key].obb; základový sokl je vytažený přímo ze skutečného půdorysu (pts).
// Světlo: noční slavnostní nasvětlení památek (zlaté, od paty nahoru slábne, NEtlumí se uDim), slabé okenní záře,
// ambient oblohy škálovaný uDaylight, kontaktní stíny ve spárách (vertex AO), reveal růst + azurová hrana, applyFog.

// Druhy materiálu (aK): 0 kámen, 1 střecha (břidlice/tašky), 2 měď (patina), 3 sklo okna, 4 zlacení (kříže/makovice)
const K_STONE = 0, K_ROOF = 1, K_COPPER = 2, K_GLASS = 3, K_GILT = 4;

function makeBuilder() {
  const P = [], N = [], KA = [], AO = [], FL = [], UV = [];
  let X = null; // aktuální transformace lokál → svět
  const st = { k: K_STONE, fl: [1, 18], ao0: 1, ao1: 1, ctr: null }; // ctr: světový střed rotačního tělesa (pro souřadnici podél oblé stěny)
  const toW = (p) => [X.cx + p[0] * X.ux + p[2] * X.vx, p[1], X.cz + p[0] * X.uz + p[2] * X.vz];
  const nW = (n) => [n[0] * X.ux + n[2] * X.vx, n[1], n[0] * X.uz + n[2] * X.vz];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function vert(p, n, ao, uv) {
    const w = toW(p), nw = nW(n);
    P.push(w[0], w[1], w[2]); N.push(nw[0], nw[1], nw[2]); KA.push(st.k); AO.push(ao); FL.push(st.fl[0], st.fl[1]); UV.push(uv ? uv[0] : (st.ctr ? st.ctr[0] : 0), uv ? uv[1] : (st.ctr ? st.ctr[2] : 0));
  }
  // trojúhelník v lokálu; hint = vektor "ven" (orientace se podle něj opraví); ns = volitelné vrcholové normály
  function tri(a, b, c, hint, ao = [1, 1, 1], uv = null, ns = null) {
    let n = norm(cross(sub(b, a), sub(c, a)));
    if (dot(n, hint) < 0) { [b, c] = [c, b]; ao = [ao[0], ao[2], ao[1]]; if (uv) uv = [uv[0], uv[2], uv[1]]; if (ns) ns = [ns[0], ns[2], ns[1]]; n = [-n[0], -n[1], -n[2]]; }
    vert(a, ns ? ns[0] : n, ao[0], uv && uv[0]); vert(b, ns ? ns[1] : n, ao[1], uv && uv[1]); vert(c, ns ? ns[2] : n, ao[2], uv && uv[2]);
  }
  function quad(a, b, c, d, hint, ao = [1, 1, 1, 1], uv = null) {
    tri(a, b, c, hint, [ao[0], ao[1], ao[2]], uv && [uv[0], uv[1], uv[2]]);
    tri(a, c, d, hint, [ao[0], ao[2], ao[3]], uv && [uv[0], uv[2], uv[3]]);
  }
  const aoV = (y, y0, y1) => st.ao0 + (st.ao1 - st.ao0) * Math.min(1, Math.max(0, (y - y0) / Math.max(1e-3, y1 - y0)));
  // kvádr (bez dna)
  function box(u0, u1, y0, y1, v0, v1, top = true) {
    const c = [(u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2], a0 = st.ao0, a1 = st.ao1;
    const ao = [a0, a0, a1, a1];
    quad([u0, y0, v0], [u1, y0, v0], [u1, y1, v0], [u0, y1, v0], [0, 0, -1], ao);
    quad([u0, y0, v1], [u1, y0, v1], [u1, y1, v1], [u0, y1, v1], [0, 0, 1], ao);
    quad([u0, y0, v0], [u0, y0, v1], [u0, y1, v1], [u0, y1, v0], [-1, 0, 0], ao);
    quad([u1, y0, v0], [u1, y0, v1], [u1, y1, v1], [u1, y1, v0], [1, 0, 0], ao);
    if (top) quad([u0, y1, v0], [u1, y1, v0], [u1, y1, v1], [u0, y1, v1], [0, 1, 0], [a1, a1, a1, a1]);
    void c;
  }
  // sedlová střecha podél u (hřeben v ose v), štíty jsou kámen
  function gable(u0, u1, y0, y1, v0, v1, gableKind = K_STONE, hipU1 = 0) {
    const vm = (v0 + v1) / 2, k = st.k;
    const r0 = [u0, y1, vm], r1 = [u1 - hipU1, y1, vm];
    quad([u0, y0, v0], [u1, y0, v0], r1, r0, [0, 0.5, -1], [0.7, 0.7, 1, 1]);
    quad([u0, y0, v1], [u1, y0, v1], r1, r0, [0, 0.5, 1], [0.7, 0.7, 1, 1]);
    st.k = hipU1 > 0 ? k : gableKind;
    if (hipU1 > 0) tri([u1, y0, v0], [u1, y0, v1], r1, [1, 0.3, 0], [0.7, 0.7, 1]);
    else tri([u1, y0, v0], [u1, y0, v1], r1, [1, 0, 0], [0.8, 0.8, 1]);
    st.k = gableKind; tri([u0, y0, v0], [u0, y0, v1], r0, [-1, 0, 0], [0.8, 0.8, 1]);
    st.k = k;
  }
  // pultová střecha boční lodi (od zdi v=vw nahoru k v=vin)
  function shed(u0, u1, yLow, yHigh, vOut, vIn) {
    const s = Math.sign(vOut - vIn);
    quad([u0, yLow, vOut], [u1, yLow, vOut], [u1, yHigh, vIn], [u0, yHigh, vIn], [0, 1, s * 0.5], [0.8, 0.8, 0.6, 0.6]);
  }
  // n-boký hranol / jehlan / komolý jehlan: r0 dole, r1 nahoře (r1 = 0 → špice)
  function prismN(cu, cv, y0, y1, r0, r1, n, rot = Math.PI / 8, top = false) {
    for (let i = 0; i < n; i++) {
      const a0 = rot + (i / n) * Math.PI * 2, a1 = rot + ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
      const p00 = [cu + Math.cos(a0) * r0, y0, cv + Math.sin(a0) * r0], p10 = [cu + Math.cos(a1) * r0, y0, cv + Math.sin(a1) * r0];
      const p01 = [cu + Math.cos(a0) * r1, y1, cv + Math.sin(a0) * r1], p11 = [cu + Math.cos(a1) * r1, y1, cv + Math.sin(a1) * r1];
      const hint = [Math.cos(am), Math.max(0, (r0 - r1)) / Math.max(1e-3, y1 - y0), Math.sin(am)];
      if (r1 <= 1e-4) tri(p00, p10, [cu, y1, cv], hint, [st.ao0, st.ao0, st.ao1]);
      else quad(p00, p10, p11, p01, hint, [st.ao0, st.ao0, st.ao1, st.ao1]);
      if (top && r1 > 1e-4) tri(p01, p11, [cu, y1, cv], [0, 1, 0], [st.ao1, st.ao1, st.ao1]);
    }
  }
  // rotační těleso z profilu [[r, y], …] (zdola nahoru), hladké normály
  function lathe(cu, cv, prof, n) {
    const saveC = st.ctr; st.ctr = toW([cu, 0, cv]);
    for (let j = 0; j + 1 < prof.length; j++) {
      const [ra, ya] = prof[j], [rb, yb] = prof[j + 1];
      const pn = norm([yb - ya, -(rb - ra), 0]); // normála v rovině profilu (radiální, y)
      // vyhlazení: průměr s normálami sousedních segmentů
      const nPrev = j > 0 ? norm([ya - prof[j - 1][1], -(ra - prof[j - 1][0]), 0]) : pn;
      const nNext = j + 2 < prof.length ? norm([prof[j + 2][1] - yb, -(prof[j + 2][0] - rb), 0]) : pn;
      const na = norm([pn[0] + nPrev[0], pn[1] + nPrev[1], 0]), nb = norm([pn[0] + nNext[0], pn[1] + nNext[1], 0]);
      const sharpA = Math.abs(pn[0] * nPrev[0] + pn[1] * nPrev[1]) < 0.7, sharpB = Math.abs(pn[0] * nNext[0] + pn[1] * nNext[1]) < 0.7;
      const A = sharpA ? pn : na, Bn = sharpB ? pn : nb;
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const q00 = [cu + c0 * ra, ya, cv + s0 * ra], q10 = [cu + c1 * ra, ya, cv + s1 * ra], q01 = [cu + c0 * rb, yb, cv + s0 * rb], q11 = [cu + c1 * rb, yb, cv + s1 * rb];
        const n00 = [c0 * A[0], A[1], s0 * A[0]], n10 = [c1 * A[0], A[1], s1 * A[0]], n01 = [c0 * Bn[0], Bn[1], s0 * Bn[0]], n11 = [c1 * Bn[0], Bn[1], s1 * Bn[0]];
        const am = (a0 + a1) / 2, hint = [Math.cos(am) * pn[0], pn[1], Math.sin(am) * pn[0]];
        if (rb > 1e-4) tri(q00, q10, q11, hint, [1, 1, 1], null, [n00, n10, n11]);
        if (ra > 1e-4) tri(q00, q11, q01, hint, [1, 1, 1], null, [n00, n11, n01]);
        else if (rb > 1e-4) tri(q00, q11, q01, hint, [1, 1, 1], null, [n00, n11, n01]);
      }
    }
    st.ctr = saveC;
  }
  // trám mezi dvěma body (oporný oblouk), průřez w × h
  function beam(a, b, w, h) {
    const d = norm(sub(b, a)); let side = norm(cross(d, [0, 1, 0])); const up = norm(cross(side, d));
    const o = (p, s, t) => [p[0] + side[0] * s + up[0] * t, p[1] + side[1] * s + up[1] * t, p[2] + side[2] * s + up[2] * t];
    const A = [o(a, -w / 2, -h / 2), o(a, w / 2, -h / 2), o(a, w / 2, h / 2), o(a, -w / 2, h / 2)];
    const B = [o(b, -w / 2, -h / 2), o(b, w / 2, -h / 2), o(b, w / 2, h / 2), o(b, -w / 2, h / 2)];
    const outs = [[-up[0], -up[1], -up[2]], side, up, [-side[0], -side[1], -side[2]]];
    const pairs = [[0, 1], [1, 2], [2, 3], [3, 0]];
    pairs.forEach(([i, j], f) => quad(A[i], A[j], B[j], B[i], outs[f], [0.85, 0.85, 0.85, 0.85]));
  }
  // okno s lomeným (gotickým) nebo půlkruhovým obloukem na stěně kolmé k ose `axis` ('v' = podélná stěna, 'u' = průčelí)
  // c = poloha středu podél stěny, y0 = parapet, w šířka, h výška (vč. oblouku), plane = souřadnice stěny, out = ±1
  function win(axis, c, y0, w, h, plane, out, pointed = true) {
    const k = st.k; st.k = K_GLASS;
    const off = plane + out * 0.12, hw = w / 2, Rr = w * 0.95, ha = pointed ? Rr * Math.sin(Math.acos((Rr - hw) / Rr)) : hw, ys = y0 + h - ha;
    const P2 = (s, y) => axis === 'v' ? [c + s, y, off] : [off, y, c + s];
    const hint = axis === 'v' ? [0, 0, out] : [out, 0, 0];
    const uvOf = (s, y) => [s / hw, (y - y0) / h];
    const pts = [[-hw, y0], [hw, y0], [hw, ys]];
    const nA = 6;
    for (let i = 1; i < nA; i++) {
      const t = i / nA; let s, y;
      if (pointed) { const ang = t * Math.PI / 2; /* dvě kružnice se středy ±… → lomený oblouk */ const R = w * 0.95; s = hw - R + R * Math.cos(ang * 0.0 + t * Math.acos((R - hw) / R)); y = ys + R * Math.sin(t * Math.acos((R - hw) / R)); }
      else { const ang = t * Math.PI / 2; s = hw * Math.cos(ang); y = ys + ha * Math.sin(ang); }
      pts.push([s, y]);
    }
    pts.push([0, y0 + h]);
    for (let i = nA - 1; i >= 1; i--) { const q = pts[2 + i]; pts.push([-q[0], q[1]]); }
    pts.push([-hw, ys]);
    const ctr = [0, y0 + h * 0.45];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      tri(P2(ctr[0], ctr[1]), P2(a[0], a[1]), P2(b[0], b[1]), hint, [1, 1, 1], [uvOf(ctr[0], ctr[1]), uvOf(a[0], a[1]), uvOf(b[0], b[1])]);
    }
    st.k = k;
  }
  // růžice (kruhové okno) na průčelí (rovina u = plane)
  function rose(cv, cy, r, plane, out) {
    const k = st.k; st.k = K_GLASS; const n = 32, off = plane + out * 0.12;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      tri([off, cy, cv], [off, cy + Math.sin(a0) * r, cv + Math.cos(a0) * r], [off, cy + Math.sin(a1) * r, cv + Math.cos(a1) * r], [out, 0, 0], [1, 1, 1], [[0, 2], [Math.cos(a0), 2 + Math.sin(a0)], [Math.cos(a1), 2 + Math.sin(a1)]]);
    }
    st.k = k;
  }
  // vytažení skutečného půdorysu (sokl) – ve světových souřadnicích
  function plinth(pts, h) {
    const saveX = X; X = { cx: 0, cz: 0, ux: 1, uz: 0, vx: 0, vz: 1 };
    const n = pts.length / 2; let mx = 0, mz = 0; for (let i = 0; i < n; i++) { mx += pts[2 * i]; mz += pts[2 * i + 1]; } mx /= n; mz /= n;
    let area = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += pts[2 * i] * pts[2 * j + 1] - pts[2 * j] * pts[2 * i + 1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, x0 = pts[2 * i], z0 = pts[2 * i + 1], x1 = pts[2 * j], z1 = pts[2 * j + 1];
      // vnější normála podle orientace polygonu
      const nx = -(z1 - z0) * sg, nz = (x1 - x0) * sg;
      quad([x0, 0, z0], [x1, 0, z1], [x1, h, z1], [x0, h, z0], [nx, 0, nz], [0.6, 0.6, 0.9, 0.9]);
    }
    X = saveX; void mx; void mz;
  }
  return { st, P, N, KA, AO, FL, UV, setX: (x) => { X = x; }, box, gable, shed, prismN, lathe, beam, win, rose, plinth, tri, quad };
}

// ---------------- jednotlivé stavby ----------------

// gotická fiála: hranolek + jehlanek s kytkou
function pinnacle(B, u, v, y0, s, h) {
  B.st.ao0 = 0.75; B.st.ao1 = 1; B.box(u - s, u + s, y0, y0 + h * 0.45, v - s, v + s, false);
  B.prismN(u, v, y0 + h * 0.45, y0 + h, s * 1.3, 0, 4, Math.PI / 4);
}

function cathedral(B, L, Wd) {
  const st = B.st; const u0 = -L / 2, u1 = L / 2;
  // tělo: hlavní loď v ∈ [-12, 0], boční lodě, jižní věž v ∈ [8, 20]
  const vN = -Wd / 2 + 1.0, vS = Wd / 2 - 11.5;  // vnější zdi bočních lodí
  const nv0 = vN + 7.5, nv1 = vS - 7.5;           // hlavní loď
  const fu1 = u0 + 13;                             // konec západního průčelí
  const ce = u1 - 9;                               // začátek polygonálního závěru
  const nH = 23, ridge = 34, aH = 12.5;
  // hlavní loď + chór
  st.k = K_STONE; st.fl = [1.0, 22]; st.ao0 = 0.72; st.ao1 = 1;
  B.box(fu1, ce, 0, nH, nv0, nv1, false);
  st.k = K_ROOF; st.fl = [0.35, 40]; B.gable(fu1 - 0.5, ce + 0.3, nH, ridge, nv0 - 0.6, nv1 + 0.6, K_STONE, 0);
  // boční lodě
  st.k = K_STONE; st.fl = [1.0, 14]; st.ao0 = 0.7; B.box(fu1, ce - 4, 0, aH, vN, nv0, false); B.box(fu1, ce - 4, 0, aH, nv1, vS, false);
  st.ao0 = 0.9; st.ao1 = 1; st.fl = [1.0, 18];
  B.box(fu1, ce - 4, aH - 0.7, aH, vN - 0.35, vN + 0.2, false); B.box(fu1, ce - 4, aH - 0.7, aH, vS - 0.2, vS + 0.35, false);
  B.box(fu1, ce, nH - 0.8, nH, nv0 - 0.4, nv0 + 0.2, false); B.box(fu1, ce, nH - 0.8, nH, nv1 - 0.2, nv1 + 0.4, false);
  B.box(fu1, ce - 4, 1.3, 2.0, vN - 0.3, vN + 0.2, false); B.box(fu1, ce - 4, 1.3, 2.0, vS - 0.2, vS + 0.3, false);
  st.k = K_ROOF; st.fl = [0.4, 30]; B.shed(fu1, ce - 4, aH, aH + 4.2, vN - 0.4, nv0); B.shed(fu1, ce - 4, aH, aH + 4.2, vS + 0.4, nv1);
  // polygonální závěr (apsida) – osmiboký hranol + jehlanová střecha
  const vc = (nv0 + nv1) / 2, ar = (nv1 - nv0) / 2 / Math.cos(Math.PI / 8);
  st.k = K_STONE; st.fl = [1.0, 22]; B.prismN(ce, vc, 0, nH, ar, ar, 8, Math.PI / 8);
  st.k = K_ROOF; st.fl = [0.35, 40]; B.prismN(ce, vc, nH, ridge - 1, ar + 0.6, 0, 8, Math.PI / 8);
  // věnec kaplí kolem závěru (nízké polygonální kaple s jehlanovými stříškami)
  {
    const rIn = ar * Math.cos(Math.PI / 8);
    for (const fa of [-Math.PI / 4, 0, Math.PI / 4]) {
      const cu = ce + Math.cos(fa) * (rIn + 1.6), cv = vc + Math.sin(fa) * (rIn + 1.6), rc = 3.0;
      st.k = K_STONE; st.fl = [1.1, 12]; st.ao0 = 0.62; st.ao1 = 1;
      B.prismN(cu, cv, 0, aH, rc, rc, 6, fa + Math.PI / 6);
      winOnFacet(B, cu + Math.cos(fa) * rc * 0.86, cv + Math.sin(fa) * rc * 0.86, fa, 1.5, 3.0, 6.5);
      st.k = K_ROOF; st.fl = [0.4, 20]; st.ao0 = 0.9; B.prismN(cu, cv, aH, aH + 4.0, rc + 0.4, 0, 6, fa + Math.PI / 6);
      st.k = K_STONE; st.fl = [1.0, 20]; pinnacle(B, cu + Math.cos(fa) * (rc + 0.4), cv + Math.sin(fa) * (rc + 0.4), 0, 0.45, aH + 5.5);
    }
  }
  // příčná loď (transept) – severní rameno předstupuje před boční loď; hřeben napříč
  {
    const ta = ce - 15, tb = ce - 6, tm = (ta + tb) / 2, va = vN - 4.5, vb = vS - 1;
    st.k = K_STONE; st.fl = [1.05, 22]; st.ao0 = 0.68; st.ao1 = 1;
    B.box(ta, tb, 0, nH, va, vb, false);
    st.ao0 = 0.9; B.box(ta - 0.35, tb + 0.35, nH - 0.8, nH, va - 0.35, vb, false);
    // střecha: dvě plochy podél v + kamenný štít na severu
    st.k = K_ROOF; st.fl = [0.35, 40]; st.ao0 = 1;
    B.quad([ta - 0.5, nH, va - 0.6], [ta - 0.5, nH, vb], [tm, ridge, vb], [tm, ridge, va - 0.6], [-1, 0.6, 0], [0.7, 0.7, 1, 1]);
    B.quad([tb + 0.5, nH, va - 0.6], [tb + 0.5, nH, vb], [tm, ridge, vb], [tm, ridge, va - 0.6], [1, 0.6, 0], [0.7, 0.7, 1, 1]);
    st.k = K_STONE; st.fl = [1.0, 30]; B.tri([ta - 0.5, nH, va - 0.6], [tb + 0.5, nH, va - 0.6], [tm, ridge, va - 0.6], [0, 0, -1], [0.85, 0.85, 1]);
    // severní průčelí transeptu: vysoké kružbové okno + nárožní opěráky s fiálami
    st.fl = [1.1, 22]; B.win('v', tm, 4.0, 4.2, 15.5, va, -1, true);
    st.ao0 = 0.6; st.ao1 = 1;
    for (const uu of [ta - 0.9, tb - 0.6]) { B.box(uu, uu + 1.5, 0, nH - 3, va - 2.2, va, true); pinnacle(B, uu + 0.75, va - 1.1, nH - 3, 0.5, 8.5); }
    st.fl = [1.0, 30]; pinnacle(B, tm, va - 0.6, ridge - 0.4, 0.45, 4.5);
    // sanktusník (štíhlá věžička na křížení)
    const cv0 = (nv0 + nv1) / 2;
    st.k = K_STONE; st.fl = [0.9, 50]; st.ao0 = 0.85; B.prismN(tm, cv0, ridge - 3, ridge + 3.5, 1.3, 1.25, 8, Math.PI / 8);
    st.k = K_COPPER; B.prismN(tm, cv0, ridge + 3.5, ridge + 13, 1.35, 0, 8, Math.PI / 8);
    st.k = K_GILT; B.prismN(tm, cv0, ridge + 12.8, ridge + 14.2, 0.07, 0.07, 4, 0, true);
  }
  // příporové pilíře + fiály + oporné oblouky po stranách
  const bays = 9, bu0 = fu1 + 2, bu1 = ce - 3;
  for (let i = 0; i <= bays; i++) {
    const u = bu0 + (bu1 - bu0) * i / bays;
    for (const side of [-1, 1]) {
      const vw = side < 0 ? vN : vS, vn = side < 0 ? nv0 : nv1;
      st.k = K_STONE; st.fl = [1.15, 12]; st.ao0 = 0.6; st.ao1 = 1;
      B.box(u - 0.75, u + 0.75, 0, aH + 3, Math.min(vw, vw + side * 2.6), Math.max(vw, vw + side * 2.6), true);
      B.box(u - 0.6, u + 0.6, aH + 3, aH + 7, Math.min(vw, vw + side * 1.6), Math.max(vw, vw + side * 1.6), true);
      st.fl = [1.0, 20]; pinnacle(B, u, vw + side * 0.8, aH + 7, 0.55, 6.5);
      // oporný oblouk z pilíře k hornímu okraji zdi hlavní lodi
      st.k = K_STONE; st.fl = [0.9, 24]; st.ao0 = 0.85; st.ao1 = 0.85;
      B.beam([u, aH + 6.0, vw + side * 0.8], [u, nH - 2.5, vn + side * 0.3], 0.7, 1.0);
      // fiály na koruně zdi hlavní lodi
      if (i % 1 === 0) { st.fl = [0.8, 30]; pinnacle(B, u, vn + side * 0.25, nH, 0.4, 4.0); }
      // okna: boční loď + světlík (klerestorium)
      if (i < bays) {
        const um = u + (bu1 - bu0) / bays / 2;
        st.fl = [1, 14]; B.win('v', um, 2.6, 2.4, 7.6, vw, side, true);
        B.win('v', um, nH - 9.5, 2.6, 7.4, vn, side, true);
      }
    }
  }
  // okna závěru
  for (let i = 0; i < 5; i++) {
    const ang = -Math.PI / 2 + Math.PI / 8 + i * Math.PI / 4 * 1.0 - Math.PI / 8 + Math.PI / 4 * 0;
    const a = (-3 + i) * Math.PI / 4 + Math.PI / 4; // stěny osmibokého hranolu směřující na východ
    const a0 = Math.PI / 8 + (i - 2) * Math.PI / 4 - Math.PI / 8; void ang; void a0;
    const fa = (i - 2) * Math.PI / 4; // úhel normály stěny
    const rIn = ar * Math.cos(Math.PI / 8);
    // okno na šikmé stěně: postav v lokálním rámci stěny pomocí dočasné transformace
    const cu = ce + Math.cos(fa) * rIn, cv = vc + Math.sin(fa) * rIn;
    winOnFacet(B, cu, cv, fa, 2.4, 4.0, nH - 7);
    void a;
  }
  // ---- západní průčelí s dvojicí věží ----
  const tw = 9.0, tN0 = vN, tN1 = vN + tw, tS1 = vS, tS0 = vS - tw;
  st.k = K_STONE; st.fl = [1.1, 30]; st.ao0 = 0.8; st.ao1 = 1;
  B.box(u0, fu1, 0, 26, tN1, tS0, false);
  // štít průčelí
  st.k = K_STONE; st.fl = [1.0, 30]; st.ao0 = 1; B.gable(u0, u0 + 1.2, 26, 34, tN1, tS0, K_STONE, 0);
  B.rose((tN1 + tS0) / 2, 19.5, 3.6, u0, -1);
  B.win('u', (tN1 + tS0) / 2, 2.0, 3.6, 10.5, u0, -1, true);
  st.fl = [1, 30]; pinnacle(B, u0 + 0.6, (tN1 + tS0) / 2, 33.4, 0.5, 4);
  for (const [a, b] of [[tN0, tN1], [tS0, tS1]]) {
    const vc2 = (a + b) / 2, h1 = 44, h2 = 55, top = 74.5;
    st.k = K_STONE; st.fl = [1.35, 46]; st.ao0 = 0.7; st.ao1 = 1;
    B.box(u0, u0 + tw, 0, h1, a, b, true);
    // nárožní opěráky věže
    st.fl = [1.4, 30]; st.ao0 = 0.6;
    for (const du of [u0 - 0.9, u0 + tw - 0.6]) for (const dv of [a - 0.9, b - 0.6]) B.box(du, du + 1.5, 0, h1 - 6, dv, dv + 1.5, true);
    st.ao0 = 0.85; for (const y of [8.5, 22.5, 36]) B.box(u0 - 0.3, u0 + tw + 0.3, y, y + 0.55, a - 0.3, b + 0.3, false);
    // okna věže (patra) na průčelí a bocích
    st.fl = [1.3, 46];
    B.win('u', vc2, 10, 2.2, 7, u0, -1, true); B.win('u', vc2, 25, 2.6, 9, u0, -1, true);
    B.win('v', u0 + tw / 2, 25, 2.6, 9, a < 0 ? a : b, a < 0 ? -1 : 1, true);
    // osmiboká zvonice + jehla
    const ucx = u0 + tw / 2, r8 = tw / 2 / Math.cos(Math.PI / 8) * 0.88;
    st.fl = [1.2, 60]; st.ao0 = 0.75; B.prismN(ucx, vc2, h1, h2, r8, r8 * 0.96, 8, Math.PI / 8, false);
    for (let f = 0; f < 4; f++) winOnFacet(B, ucx + Math.cos(f * Math.PI / 2) * r8 * 0.9, vc2 + Math.sin(f * Math.PI / 2) * r8 * 0.9, f * Math.PI / 2, 1.6, h1 + 2.0, 6.5);
    for (const [du, dv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { st.fl = [1.1, 60]; pinnacle(B, ucx + du * (tw / 2 - 0.4), vc2 + dv * (tw / 2 - 0.4), h1, 0.55, 7); }
    st.ao0 = 1; st.fl = [0.9, 80];
    st.k = K_STONE; B.prismN(ucx, vc2, h2, h2 + 0.7, r8 * 1.02, r8 * 1.02, 8, Math.PI / 8, true);
    B.prismN(ucx, vc2, h2 + 0.7, h2 + (top - h2) * 0.55, r8 * 0.74, r8 * 0.3, 8, Math.PI / 8);
    for (let j = 1; j < 6; j++) { const t = j / 6, y = h2 + 0.7 + ((top - h2) * 0.55 - 0.7) * t, r = r8 * (0.74 + (0.3 - 0.74) * t); for (let f = 0; f < 8; f++) { const aa = Math.PI / 8 + f * Math.PI / 4; B.prismN(ucx + Math.cos(aa) * r, vc2 + Math.sin(aa) * r, y, y + 0.7, 0.22, 0, 4, aa); } }
    st.k = K_COPPER; B.prismN(ucx, vc2, h2 + (top - h2) * 0.55, top, r8 * 0.3, 0, 8, Math.PI / 8);
    st.k = K_GILT; B.prismN(ucx, vc2, top - 0.2, top + 1.6, 0.18, 0.18, 4, 0, true);
  }
  // ---- hlavní jižní věž 100,65 m ----
  const mu0 = u1 - 30, ms = 12.5, mv0 = vS - 0.5, mv1 = mv0 + ms, mcu = mu0 + ms / 2, mcv = (mv0 + mv1) / 2;
  const s1 = 60, s2 = 71;
  st.k = K_STONE; st.fl = [1.5, 70]; st.ao0 = 0.65; st.ao1 = 1;
  B.box(mu0, mu0 + ms, 0, s1, mv0, mv1, true);
  st.fl = [1.55, 45]; st.ao0 = 0.55;
  for (const du of [mu0 - 1.2, mu0 + ms - 0.6]) for (const dv of [mv0 - 0.4, mv1 - 0.6]) { B.box(du, du + 1.8, 0, s1 - 14, dv, dv + 1.8, true); B.box(du + 0.3, du + 1.5, s1 - 14, s1 - 3, dv + 0.3, dv + 1.5, true); }
  st.fl = [1.4, 70];
  for (const [y, h] of [[14, 9], [30, 11], [46, 12]]) {
    B.win('v', mcu - 2.2, y, 2.2, h, mv1, 1, true); B.win('v', mcu + 2.2, y, 2.2, h, mv1, 1, true);
    B.win('u', mcv - 2.2, y, 2.2, h, mu0, -1, true); B.win('u', mcv + 2.2, y, 2.2, h, mu0, -1, true);
    B.win('u', mcv - 2.2, y, 2.2, h, mu0 + ms, 1, true); B.win('u', mcv + 2.2, y, 2.2, h, mu0 + ms, 1, true);
  }
  st.ao0 = 0.85; st.ao1 = 1; st.fl = [1.4, 70];
  for (const y of [12.5, 28.5, 44.5]) B.box(mu0 - 0.3, mu0 + ms + 0.3, y, y + 0.6, mv0 - 0.3, mv1 + 0.3, false);
  // ochoz + nárožní fiály
  st.fl = [1.2, 80]; st.ao0 = 0.8; B.box(mu0 - 0.5, mu0 + ms + 0.5, s1, s1 + 1.4, mv0 - 0.5, mv1 + 0.5, true);
  for (const [du, dv] of [[0, 0], [1, 0], [1, 1], [0, 1]]) pinnacle(B, mu0 + du * ms, mv0 + dv * ms, s1 + 1.4, 0.75, 11);
  for (const [du, dv] of [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]) pinnacle(B, mu0 + du * ms, mv0 + dv * ms, s1 + 1.4, 0.45, 6);
  const r8 = ms / 2 / Math.cos(Math.PI / 8) * 0.78;
  st.fl = [1.3, 90]; st.ao0 = 0.7; B.prismN(mcu, mcv, s1 + 1.4, s2, r8, r8 * 0.95, 8, Math.PI / 8);
  for (let f = 0; f < 8; f++) winOnFacet(B, mcu + Math.cos(f * Math.PI / 4) * r8 * 0.94, mcv + Math.sin(f * Math.PI / 4) * r8 * 0.94, f * Math.PI / 4, 1.3, s1 + 2.5, 6.0);
  st.ao0 = 1; st.fl = [1.0, 120];
  const top = 100.65;
  B.prismN(mcu, mcv, s2, s2 + 0.8, r8 * 1.05, r8 * 1.05, 8, Math.PI / 8, true);
  st.k = K_STONE; B.prismN(mcu, mcv, s2 + 0.8, s2 + (top - s2) * 0.62, r8 * 0.66, r8 * 0.19, 8, Math.PI / 8);
  // kytky (kraby) – drobné výstupky po hranách jehly
  for (let j = 1; j < 7; j++) { const t = j / 8, y = s2 + 0.8 + (top - s2 - 0.8) * 0.62 * t, r = r8 * (0.66 + (0.19 - 0.66) * t); for (let f = 0; f < 8; f++) { const a = Math.PI / 8 + f * Math.PI / 4; B.prismN(mcu + Math.cos(a) * r, mcv + Math.sin(a) * r, y, y + 0.9, 0.28, 0, 4, a); } }
  st.k = K_COPPER; B.prismN(mcu, mcv, s2 + (top - s2) * 0.62, top - 1.6, r8 * 0.19, 0.12, 8, Math.PI / 8);
  st.k = K_GILT; B.lathe(mcu, mcv, [[0.12, top - 1.6], [0.45, top - 1.2], [0.5, top - 0.8], [0.12, top - 0.4], [0.08, top + 1.5], [0, top + 1.6]], 8);
  B.box(mcu - 0.6, mcu + 0.6, top + 0.5, top + 0.75, mcv - 0.06, mcv + 0.06, true);
}

// okno na šikmé stěně (normála pod úhlem fa v rovině u–v)
function winOnFacet(B, cu, cv, fa, w, y0, h) {
  // dočasně přetransformujeme rámec – zachováme původní X přes setX trik: vygenerujeme body ručně
  const k = B.st.k; B.st.k = K_GLASS;
  const nx = Math.cos(fa), nz = Math.sin(fa), tx = -nz, tz = nx, hw = w / 2, ha = w * 0.95 * Math.sin(Math.acos(0.5 / 0.95)), ys = y0 + h - ha;
  const P = (s, y) => [cu + nx * 0.12 + tx * s, y, cv + nz * 0.12 + tz * s];
  const pts = [[-hw, y0], [hw, y0], [hw, ys]]; const nA = 5;
  const R = w * 0.95, th = Math.acos((R - hw) / R);
  for (let i = 1; i < nA; i++) { const t = i / nA; pts.push([hw - R + R * Math.cos(t * th), ys + R * Math.sin(t * th)]); }
  pts.push([0, y0 + h]); for (let i = nA - 1; i >= 1; i--) { const q = pts[2 + i]; pts.push([-q[0], q[1]]); } pts.push([-hw, ys]);
  const c = [0, y0 + h * 0.45], uv = (s, y) => [s / hw, (y - y0) / h];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; B.tri(P(c[0], c[1]), P(a[0], a[1]), P(b[0], b[1]), [nx, 0, nz], [1, 1, 1], [uv(c[0], c[1]), uv(a[0], a[1]), uv(b[0], b[1])]); }
  B.st.k = k;
}

function moric(B, L, Wd) {
  const st = B.st, u0 = -L / 2, u1 = L / 2, v0 = -Wd / 2 + 1.5, v1 = Wd / 2 - 1.5;
  const fu1 = u0 + 12.5, ce = u1 - 8, wH = 19, ridge = 19 + (v1 - v0) * 0.5 * 1.5;
  st.k = K_STONE; st.fl = [1.0, 16]; st.ao0 = 0.7; st.ao1 = 1;
  B.box(fu1, ce, 0, wH, v0, v1, false);
  const ar = (v1 - v0) / 2 / Math.cos(Math.PI / 8) * 0.8;
  B.prismN(ce, 0, 0, wH, ar, ar, 8, Math.PI / 8);
  st.k = K_ROOF; st.fl = [0.55, 28]; B.gable(fu1, ce, wH, ridge, v0 - 0.7, v1 + 0.7, K_STONE, 0);
  B.prismN(ce, 0, wH, ridge - 2, ar + 0.7, 0, 8, Math.PI / 8);
  // opěráky + vysoká okna
  const bays = 7;
  for (let i = 0; i <= bays; i++) {
    const u = fu1 + 1.5 + (ce - fu1 - 3) * i / bays;
    for (const side of [-1, 1]) {
      const vw = side < 0 ? v0 : v1;
      st.k = K_STONE; st.fl = [1.2, 12]; st.ao0 = 0.6; st.ao1 = 1;
      B.box(u - 0.8, u + 0.8, 0, wH - 5, Math.min(vw, vw + side * 2.2), Math.max(vw, vw + side * 2.2), true);
      B.box(u - 0.65, u + 0.65, wH - 5, wH - 1, Math.min(vw, vw + side * 1.2), Math.max(vw, vw + side * 1.2), true);
      if (i < bays) { st.fl = [1, 14]; B.win('v', u + (ce - fu1 - 3) / bays / 2, 3.5, 2.6, 12.5, vw, side, true); }
    }
  }
  for (let i = 0; i < 5; i++) { const fa = (i - 2) * Math.PI / 4, r = ar * Math.cos(Math.PI / 8); winOnFacet(B, ce + Math.cos(fa) * r, Math.sin(fa) * r, fa, 2.4, 3.5, 12); }
  // západní dvojice hranolových věží (jižní vyšší, plochá s ochozem)
  st.k = K_STONE; st.fl = [1.1, 26]; st.ao0 = 0.75; B.box(u0 + 2, fu1, 0, 24, v0 + 9, v1 - 9, false);
  st.k = K_ROOF; st.fl = [0.3, 35]; B.gable(u0 + 2, fu1, 24, 30, v0 + 9, v1 - 9, K_STONE, 0);
  st.k = K_STONE; B.win('u', 0, 3, 3.4, 11, u0 + 2, -1, true);
  const towers = [[v0 - 0.5, v0 + 9.5, 39, false], [v1 - 10.5, v1 + 0.5, 46, true]];
  for (const [a, b, h, gallery] of towers) {
    const vc = (a + b) / 2, tu0 = u0, tu1 = u0 + 11;
    st.k = K_STONE; st.fl = [1.4, 40]; st.ao0 = 0.7; st.ao1 = 1;
    B.box(tu0, tu1, 0, h, a, b, true);
    st.fl = [1.45, 26]; st.ao0 = 0.55;
    for (const du of [tu0 - 0.8, tu1 - 0.8]) for (const dv of [a - 0.8, b - 0.8]) B.box(du, du + 1.6, 0, h * 0.55, dv, dv + 1.6, true);
    // kordonové římsy
    st.fl = [1.3, 40]; st.ao0 = 0.85; st.ao1 = 1;
    for (const y of [h * 0.35, h * 0.62]) B.box(tu0 - 0.25, tu1 + 0.25, y, y + 0.5, a - 0.25, b + 0.25, true);
    st.fl = [1.3, 40];
    const outV = gallery ? 1 : -1;
    for (const yy of [h * 0.66, h * 0.4]) { B.win('u', vc - 1.8, yy, 1.8, 6, tu0, -1, true); B.win('u', vc + 1.8, yy, 1.8, 6, tu0, -1, true); B.win('v', (tu0 + tu1) / 2, yy, 2.2, 6, gallery ? b : a, outV, true); B.win('u', vc, yy, 2.0, 6, tu1, 1, true); }
    if (gallery) {
      // ochoz s cimbuřím + nízká stanová stříška strážní věžičky
      st.fl = [1.2, 50]; st.ao0 = 0.8;
      B.box(tu0 - 0.6, tu1 + 0.6, h, h + 0.6, a - 0.6, b + 0.6, true);
      for (let i = 0; i < 9; i++) for (const side of [0, 1]) {
        const uu = tu0 - 0.6 + (tu1 - tu0 + 1.2) * (i + 0.5) / 9; const vv = side ? b + 0.2 : a - 0.2;
        B.box(uu - 0.35, uu + 0.35, h + 0.6, h + 1.7, vv - 0.4, vv + 0.4, true);
        const vv2 = a - 0.6 + (b - a + 1.2) * (i + 0.5) / 9; const uu2 = side ? tu1 + 0.2 : tu0 - 0.2;
        B.box(uu2 - 0.4, uu2 + 0.4, h + 0.6, h + 1.7, vv2 - 0.35, vv2 + 0.35, true);
      }
      st.fl = [1.0, 50]; B.box((tu0 + tu1) / 2 - 2, (tu0 + tu1) / 2 + 2, h + 0.6, h + 4.5, vc - 2, vc + 2, false);
      st.k = K_ROOF; B.prismN((tu0 + tu1) / 2, vc, h + 4.5, h + 7.0, 3.1, 0, 4, Math.PI / 4);
      st.k = K_GILT; B.prismN((tu0 + tu1) / 2, vc, h + 6.8, h + 8.2, 0.08, 0.08, 4, 0, true);
    } else {
      // nižší věž: ochoz s kamennou poprsnicí + nárožní fiály, nad ním strmější stanová střecha
      st.k = K_STONE; st.fl = [1.2, 50]; st.ao0 = 0.8; st.ao1 = 1;
      B.box(tu0 - 0.5, tu1 + 0.5, h, h + 0.5, a - 0.5, b + 0.5, true);
      for (const [pu, pv] of [[tu0 - 0.2, a - 0.2], [tu1 + 0.2, a - 0.2], [tu1 + 0.2, b + 0.2], [tu0 - 0.2, b + 0.2]]) pinnacle(B, pu, pv, h + 0.5, 0.4, 3.6);
      for (const [pu0, pu1, pv0, pv1] of [[tu0 - 0.5, tu1 + 0.5, a - 0.5, a - 0.2], [tu0 - 0.5, tu1 + 0.5, b + 0.2, b + 0.5], [tu0 - 0.5, tu0 - 0.2, a - 0.5, b + 0.5], [tu1 + 0.2, tu1 + 0.5, a - 0.5, b + 0.5]]) B.box(pu0, pu1, h + 0.5, h + 1.6, pv0, pv1, true);
      st.k = K_ROOF; st.fl = [0.5, 50]; B.prismN((tu0 + tu1) / 2, vc, h + 0.5, h + 6.5, (tu1 - tu0) / 2 * 1.2, 0, 4, Math.PI / 4);
      st.k = K_GILT; B.prismN((tu0 + tu1) / 2, vc, h + 6.3, h + 7.6, 0.08, 0.08, 4, 0, true);
    }
  }
  // hřebenová lišta střechy + sanktusník uprostřed hřebene
  st.k = K_ROOF; st.fl = [0.5, 30]; st.ao0 = 1; st.ao1 = 1; B.box(fu1, ce, ridge - 0.15, ridge + 0.35, -0.22, 0.22, true);
  { const su = (fu1 + ce) / 2 + 6; st.k = K_STONE; st.fl = [0.9, 40]; B.prismN(su, 0, ridge - 2, ridge + 2.6, 0.9, 0.9, 6, 0);
    st.k = K_COPPER; B.prismN(su, 0, ridge + 2.6, ridge + 8.5, 1.05, 0, 6, 0); st.k = K_GILT; B.prismN(su, 0, ridge + 8.3, ridge + 9.4, 0.06, 0.06, 4, 0, true); }
}

function michal(B, L, Wd) {
  const st = B.st, u0 = -L / 2 + 1, u1 = L / 2 - 1, v0 = -Wd / 2 + 1, v1 = Wd / 2 - 1, wH = 17;
  st.k = K_STONE; st.fl = [1.0, 16]; st.ao0 = 0.7; st.ao1 = 1;
  B.box(u0, u1, 0, wH, v0, v1, false);
  // hlavní římsa
  st.ao0 = 0.9; B.box(u0 - 0.4, u1 + 0.4, wH, wH + 0.8, v0 - 0.4, v1 + 0.4, false);
  // nízké valbové střechy mezi kopulemi
  st.k = K_ROOF; st.fl = [0.35, 30]; st.ao0 = 1;
  B.gable(u0 - 0.4, u1 + 0.4, wH + 0.8, wH + 6.0, v0 - 0.4, v1 + 0.4, K_STONE, 0);
  // barokní pilastry + okna s půlkruhem
  const bays = 9;
  for (let i = 0; i <= bays; i++) {
    const u = u0 + 1 + (u1 - u0 - 2) * i / bays;
    for (const side of [-1, 1]) {
      const vw = side < 0 ? v0 : v1;
      st.k = K_STONE; st.fl = [1.15, 14]; st.ao0 = 0.7; B.box(u - 0.6, u + 0.6, 0, wH, Math.min(vw, vw + side * 0.5), Math.max(vw, vw + side * 0.5), false);
      if (i < bays) { st.fl = [1, 14]; const um = u + (u1 - u0 - 2) / bays / 2; B.win('v', um, 4, 2.2, 6.5, vw, side, false); B.win('v', um, 12, 1.6, 2.6, vw, side, false); }
    }
  }
  // tři kopule v řadě s bubny a lucernami
  const R = Math.min(6.0, (v1 - v0) / 2 - 2.5), cs = [-(u1 - u0) / 3.1, 0, (u1 - u0) / 3.1];
  for (let d = 0; d < 3; d++) {
    const cu = cs[d], yb = wH + 0.8, yd = yb + 5.0;
    st.k = K_STONE; st.fl = [1.1, 30]; st.ao0 = 0.7; st.ao1 = 1;
    B.prismN(cu, 0, yb, yd, R, R, 16, 0, false);
    st.ao0 = 1; B.prismN(cu, 0, yd, yd + 0.6, R + 0.4, R + 0.4, 16, 0, true);
    for (let f = 0; f < 8; f++) winOnFacet(B, cu + Math.cos(f * Math.PI / 4 + Math.PI / 16) * R * 0.99, Math.sin(f * Math.PI / 4 + Math.PI / 16) * R * 0.99, f * Math.PI / 4 + Math.PI / 16, 1.2, yb + 0.9, 2.6);
    st.k = K_COPPER; st.fl = [0.55, 40];
    const prof = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * Math.PI / 2; prof.push([R * Math.cos(a) * (1 - 0.06 * Math.sin(a * 2)), yd + 0.6 + R * 0.92 * Math.sin(a)]); }
    prof[prof.length - 1][0] = 1.4; // otvor pro lucernu
    B.lathe(cu, 0, prof, 32);
    const yl = yd + 0.6 + R * 0.92 - 0.3;
    st.k = K_STONE; st.fl = [1.0, 60]; B.prismN(cu, 0, yl, yl + 2.6, 1.4, 1.4, 8, 0, false);
    winOnFacet(B, cu + 1.39, 0, 0, 0.6, yl + 0.5, 1.6); winOnFacet(B, cu - 1.39, 0, Math.PI, 0.6, yl + 0.5, 1.6);
    st.k = K_COPPER; B.lathe(cu, 0, [[1.7, yl + 2.6], [1.5, yl + 3.0], [0.9, yl + 3.5], [0.3, yl + 4.4], [0.0, yl + 4.6]], 16);
    st.k = K_GILT; B.box(cu - 0.06, cu + 0.06, yl + 4.4, yl + 6.2, -0.06, 0.06, true); B.box(cu - 0.45, cu + 0.45, yl + 5.4, yl + 5.55, -0.06, 0.06, true);
  }
  // barokní průčelí (štít s volutami naznačen stupňovitě)
  st.k = K_STONE; st.fl = [1.2, 24]; st.ao0 = 0.8;
  B.box(u0 - 1.2, u0, 0, wH + 2, v0 + 1, v1 - 1, true);
  B.box(u0 - 1.2, u0, wH + 2, wH + 6, v0 + 5, v1 - 5, true);
  B.gable(u0 - 1.2, u0 + 0.5, wH + 6, wH + 8.5, v0 + 4.6, v1 - 4.6, K_STONE, 0);
  B.win('u', 0, 3, 3.0, 7.5, u0 - 1.2, -1, false); B.win('u', 0, 12.5, 2.2, 4, u0 - 1.2, -1, false);
  // štíhlá zvonice u východního konce (severní strana)
  const tu = u1 - 4, tv = v0 - 2.8, ts = 2.4;
  st.k = K_STONE; st.fl = [1.4, 34]; st.ao0 = 0.65; B.box(tu - ts, tu + ts, 0, 31, tv - ts, tv + ts, true);
  st.ao0 = 0.9; B.box(tu - ts - 0.3, tu + ts + 0.3, 31, 31.6, tv - ts - 0.3, tv + ts + 0.3, true);
  st.fl = [1.3, 40]; B.win('v', tu, 24, 1.4, 4.5, tv - ts, -1, false); B.win('u', tv, 24, 1.4, 4.5, tu - ts, -1, false); B.win('u', tv, 24, 1.4, 4.5, tu + ts, 1, false);
  st.k = K_COPPER; st.fl = [0.7, 60];
  B.lathe(tu, tv, [[ts * 1.35, 31.6], [ts * 1.2, 32.6], [ts * 0.6, 33.8], [ts * 0.7, 35.0], [ts * 0.35, 36.2], [0.35, 37.0], [0.5, 37.8], [0.15, 38.6], [0.0, 39.2]], 16);
  st.k = K_GILT; B.box(tu - 0.05, tu + 0.05, 39, 40.6, tv - 0.05, tv + 0.05, true);
}

function snezna(B, L, Wd) {
  const st = B.st, u0 = -L / 2, u1 = L / 2, v0 = -Wd / 2 + 0.6, v1 = Wd / 2 - 0.6;
  const fu1 = u0 + 9, wH = 18.5, ridge = 28;
  const nv0 = v0 + 2.5, nv1 = v1 - 2.5;
  st.k = K_STONE; st.fl = [1.0, 16]; st.ao0 = 0.7; st.ao1 = 1;
  const ae = u1 - (nv1 - nv0) / 2;
  B.box(fu1, ae, 0, wH, nv0, nv1, false);
  // půlkruhový závěr
  const rr = (nv1 - nv0) / 2;
  B.lathe(ae, 0, [[rr, 0], [rr, wH]], 24);
  for (let i = 0; i < 5; i++) { const fa = (i - 2) * Math.PI / 5; winOnFacet(B, ae + Math.cos(fa) * rr, Math.sin(fa) * rr, fa, 2.2, 5, 8); }
  st.ao0 = 0.9; B.box(fu1, ae, wH, wH + 0.7, nv0 - 0.4, nv1 + 0.4, false);
  st.k = K_ROOF; st.fl = [0.35, 30]; st.ao0 = 1;
  B.gable(fu1, ae, wH + 0.7, ridge, nv0 - 0.5, nv1 + 0.5, K_STONE, 0);
  B.lathe(ae, 0, [[rr + 0.5, wH + 0.7], [rr * 0.55, wH + 6], [0, ridge]], 24);
  const bays = 6;
  for (let i = 0; i <= bays; i++) {
    const u = fu1 + 1 + (ae - fu1 - 2) * i / bays;
    for (const side of [-1, 1]) {
      const vw = side < 0 ? nv0 : nv1;
      st.k = K_STONE; st.fl = [1.15, 14]; st.ao0 = 0.7; B.box(u - 0.6, u + 0.6, 0, wH, Math.min(vw, vw + side * 0.6), Math.max(vw, vw + side * 0.6), false);
      if (i < bays) { st.fl = [1, 14]; const um = u + (ae - fu1 - 2) / bays / 2; B.win('v', um, 5, 2.4, 8, vw, side, false); }
    }
  }
  // dvouvěžové barokní průčelí
  st.k = K_STONE; st.fl = [1.25, 26]; st.ao0 = 0.75;
  B.box(u0, fu1, 0, 24, v0 + 7.5, v1 - 7.5, false);
  B.box(u0 - 0.8, u0, 0, 22, v0 + 8.5, v1 - 8.5, true);   // předstupující střední rizalit
  st.ao0 = 1; B.gable(u0 - 0.8, u0 + 1.5, 24, 28.5, v0 + 7.2, v1 - 7.2, K_STONE, 0); // trojúhelný štít
  B.win('u', 0, 3, 2.8, 7, u0 - 0.8, -1, false); B.win('u', 0, 13, 2.4, 5.5, u0 - 0.8, -1, false);
  for (const [a, b] of [[v0, v0 + 7.5], [v1 - 7.5, v1]]) {
    const vc = (a + b) / 2, tu0 = u0, tu1 = u0 + 8, cu = (tu0 + tu1) / 2, h = 34;
    st.k = K_STONE; st.fl = [1.4, 36]; st.ao0 = 0.65; st.ao1 = 1;
    B.box(tu0, tu1, 0, h, a, b, true);
    st.ao0 = 0.85;
    for (const y of [12, 24]) B.box(tu0 - 0.35, tu1 + 0.35, y, y + 0.7, a - 0.35, b + 0.35, true);
    B.box(tu0 - 0.4, tu1 + 0.4, h, h + 0.8, a - 0.4, b + 0.4, true);
    st.fl = [1.3, 40];
    B.win('u', vc, 14, 1.8, 5, tu0, -1, false); B.win('u', vc, 26, 2.0, 5.5, tu0, -1, false);
    B.win('v', cu, 26, 2.0, 5.5, a < 0 ? a : b, a < 0 ? -1 : 1, false);
    // cibulová helmice s lucernou
    st.k = K_COPPER; st.fl = [0.8, 60];
    const y0 = h + 0.8, s = (tu1 - tu0) / 2;
    B.lathe(cu, vc, [[s * 1.05, y0], [s * 1.0, y0 + 1.0], [s * 0.55, y0 + 2.6], [s * 0.82, y0 + 4.3], [s * 0.72, y0 + 5.6], [s * 0.3, y0 + 6.8], [s * 0.2, y0 + 7.4]], 24);
    st.k = K_STONE; B.prismN(cu, vc, y0 + 7.4, y0 + 9.4, s * 0.22, s * 0.22, 8, 0, false);
    st.k = K_COPPER; B.lathe(cu, vc, [[s * 0.3, y0 + 9.4], [s * 0.34, y0 + 10.1], [s * 0.12, y0 + 11.0], [s * 0.2, y0 + 11.6], [0.12, y0 + 12.3], [0, y0 + 12.6]], 16);
    st.k = K_GILT; B.box(cu - 0.06, cu + 0.06, y0 + 12.4, y0 + 14.4, vc - 0.06, vc + 0.06, true); B.box(cu - 0.06, cu + 0.06, y0 + 13.5, y0 + 13.65, vc - 0.5, vc + 0.5, true);
  }
}

const BUILD = { cathedral, moric, michal, snezna };

export default {
  name: 'landmarks-sacral',
  async create(ctx) {
    const { THREE, G, glsl } = ctx;
    const city = await ctx.load('city');
    const B = makeBuilder();
    const placed = [];
    for (const key of Object.keys(BUILD)) {
      const lm = city.landmarks && city.landmarks[key]; if (!lm || !lm.obb) continue;
      const o = lm.obb; let a = o.angle, ux = Math.cos(a), uz = Math.sin(a);
      // u má mířit od průčelí k závěru: u západně orientovaných kostelů je průčelí na straně menšího x,
      // u P. Marie Sněžné (orientace S–J) je průčelí na severu (menší z)
      if (key === 'snezna' ? uz < 0 : ux < 0) { ux = -ux; uz = -uz; }
      B.setX({ cx: o.cx, cz: o.cz, ux, uz, vx: -uz, vz: ux });
      B.st.k = K_STONE; B.st.fl = [1.1, 8]; B.st.ao0 = 1; B.st.ao1 = 1;
      if (lm.pts) B.plinth(lm.pts, 1.3);
      BUILD[key](B, o.len, o.wid);
      placed.push(key);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(B.P, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(B.N, 3));
    geo.setAttribute('aK', new THREE.Float32BufferAttribute(B.KA, 1));
    geo.setAttribute('aAO', new THREE.Float32BufferAttribute(B.AO, 1));
    geo.setAttribute('aFl', new THREE.Float32BufferAttribute(B.FL, 2));
    geo.setAttribute('aUV', new THREE.Float32BufferAttribute(B.UV, 2));
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const gold = ctx.C.COL.gold, dataC = ctx.C.COL.data;
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...G, uFlood: { value: 1 }, uGold: { value: new THREE.Vector3(...gold) }, uData: { value: new THREE.Vector3(...dataC) } },
      vertexShader: `${head}
        attribute float aK; attribute float aAO; attribute vec2 aFl; attribute vec2 aUV;
        varying vec3 vW; varying vec3 vN; varying float vK; varying float vAO; varying vec2 vFl; varying vec2 vUV; varying float vM;
        void main(){
          vec3 p = position; float m = revealMask(p.xz);
          // růst ze země při průchodu vlny (jemně zrychlený nahoře)
          p.y *= smoothstep(0.0, 0.75, m);
          vW = p; vN = normal; vK = aK; vAO = aAO; vFl = aFl; vUV = aUV; vM = m;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `${head}
        uniform float uFlood; uniform vec3 uGold; uniform vec3 uData;
        varying vec3 vW; varying vec3 vN; varying float vK; varying float vAO; varying vec2 vFl; varying vec2 vUV; varying float vM;
        // kamenné kvádrování s antialiasingem (vyhasíná podle velikosti pixelu → žádné moaré)
        float blocks(vec2 q, out float tint){
          float row = floor(q.y / 0.68);
          vec2 g = vec2(q.x / 1.7 + 0.5 * mod(row, 2.0) + 0.23 * hash11(row), q.y / 0.68);
          vec2 id = floor(g), f = fract(g);
          vec2 fw = fwidth(g);
          float dx = min(f.x, 1.0 - f.x) / max(fw.x, 1e-4), dy = min(f.y, 1.0 - f.y) / max(fw.y, 1e-4);
          float lineW = 0.035;
          float mx = 1.0 - smoothstep(lineW / max(fw.x,1e-4) * 0.0 + 0.0, 1.0, dx - lineW / max(fw.x, 1e-4));
          float my = 1.0 - smoothstep(0.0, 1.0, dy - lineW * 2.2 / max(fw.y, 1e-4));
          float fade = 1.0 - smoothstep(0.12, 0.45, max(fw.x, fw.y));
          tint = mix(1.0, 0.92 + 0.16 * hash12(id), fade);
          return max(mx, my) * fade;
        }
        void main(){
          if (vM < 0.01) discard;
          vec3 n = normalize(vN);
          float k = vK + 0.5; // kind
          vec3 alb; float rough = 1.0;
          vec2 tdir = normalize(vec2(-n.z, n.x) + vec2(1e-5));
          float s = dot(vW.xz, tdir);
          // oblé plochy (rotační tělesa): souřadnice podél obvodu kolem jejich středu → žádné svislé pruhy
          if (vK < 2.5 && dot(vUV, vUV) > 1.0) { vec2 dc = vW.xz - vUV; s = atan(dc.y, dc.x) * length(dc); }
          float up = n.y;
          // velkoplošná patina / stékání špíny
          float grime = 0.78 + 0.35 * vnoise(vec2(s * 0.35, vW.y * 0.06)) + 0.12 * vnoise(vec2(s * 2.1, vW.y * 0.7));
          vec3 col = vec3(0.0);
          float flood = 0.0;
          // slavnostní nasvětlení se ráno vypíná → za svítání tmavá silueta proti jasnému obzoru
          float night = uLampsOn * lampNight(uSimHour) * uFlood * (1.0 - 0.4 * smoothstep(0.08, 0.45, uDaylight));
          // --- slavnostní nasvětlení: světla u paty stěn svítí vzhůru ---
          float H = vFl.y * 0.6, I = vFl.x;
          float hv = max(vW.y, 0.0);
          float fall = 0.07 + 0.93 * exp(-hv / (H * 0.62));
          // svislé "laloky" jednotlivých reflektorů u paty (rozmazávají se s výškou)
          float lobeW = 7.0;
          float lob = pow(0.5 + 0.5 * cos(TAU * s / lobeW), 2.0);
          float lobes = mix(1.0, 0.55 + 0.9 * lob, exp(-hv / (H * 0.6)) * (1.0 - abs(up)));
          float horiz = length(n.xz);
          vec2 nh = n.xz / max(horiz, 1e-4);
          float dirB = 0.5 + 0.5 * dot(nh, normalize(vec2(-0.55, 0.83)));
          float facing = horiz * (0.45 + 0.75 * dirB) + max(-up, 0.0) * 1.0 + max(up, 0.0) * 0.18;
          // horký pás těsně u země
          float base = 1.0 + 1.1 * exp(-hv / 2.2) * horiz;
          flood = I * fall * lobes * facing * base;
          if (k < 1.0) { // kámen
            float tint; float mortar = blocks(vec2(s, vW.y), tint);
            alb = vec3(0.58, 0.54, 0.47) * grime * tint * (1.0 - 0.2 * mortar);
            if (up > 0.6) alb *= 0.75;
          } else if (k < 2.0) { // střecha
            float row = fract(vW.y / 0.32); float fw = fwidth(vW.y / 0.32);
            float r = smoothstep(0.0, max(fw, 0.02) * 1.5, row) * (1.0 - smoothstep(1.0 - max(fw, 0.02) * 3.0, 1.0, row));
            float fade = 1.0 - smoothstep(0.15, 0.5, fw);
            alb = vec3(0.21, 0.19, 0.19) * (0.75 + 0.5 * vnoise(vec2(s * 0.8, vW.y * 0.3))) * mix(1.0, 0.75 + 0.25 * r, fade);
          } else if (k < 3.0) { // měď (zelená patina)
            float pn = vnoise(vec2(s * 1.3, vW.y * 0.4)) * 0.6 + 0.4 * vnoise(vec2(s * 5.0, vW.y * 2.0));
            // pravidlo vzhledu: jediná barva je teplé světlo → patina jen jako tlumená neutrální šeď (žádná zelená)
            alb = mix(vec3(0.15, 0.155, 0.15), vec3(0.27, 0.27, 0.26), pn) * (0.85 + 0.3 * smoothstep(0.0, 1.0, vW.y / 60.0));
            float ribs = 0.5 + 0.5 * cos(atan(n.z, n.x) * 32.0); alb *= 0.9 + 0.1 * ribs * (1.0 - smoothstep(0.3, 1.0, fwidth(atan(n.z, n.x) * 32.0)));
          } else if (k < 4.0) { // sklo – teplá záře interiéru + kružby
            vec2 uv = vUV;
            float t = 0.0;
            if (uv.y > 1.5) { // růžice
              vec2 q = vec2(uv.x, uv.y - 2.0); float r = length(q); float a = atan(q.y, q.x);
              float sp = abs(fract(a / TAU * 16.0) - 0.5); float ring = abs(fract(r * 3.0) - 0.5);
              t = max(1.0 - smoothstep(0.03, 0.09, sp * r * 2.0), 1.0 - smoothstep(0.05, 0.12, ring));
            } else {
              float mull = abs(fract(uv.x * 1.0 + 0.5) - 0.5); // středový sloupek
              float tran = abs(fract(uv.y * 4.0) - 0.5);
              t = max(1.0 - smoothstep(0.03, 0.07, abs(uv.x) * 0.5) , 1.0 - smoothstep(0.015, 0.04, abs(tran - 0.5)));
              t = max(t, smoothstep(0.85, 0.96, abs(uv.x)));
              t = max(t, 1.0 - smoothstep(0.0, 0.05, uv.y));
            }
            float glow = (0.18 + 0.16 * hash12(floor(vW.xz * 0.5) + floor(vW.y / 6.0))) * (0.75 + 0.25 * smoothstep(0.0, 1.0, vUV.y));
            vec3 gl = mix(uGold, vec3(1.0, 0.55, 0.25), 0.4) * glow * night * 1.7 * (1.25 - 0.5 * sat(vUV.y));
            vec3 dark = vec3(0.012, 0.013, 0.018);
            col = mix(dark + gl, vec3(0.03, 0.025, 0.02) + uGold * flood * 0.18 * night, t);
            col += vec3(0.05, 0.06, 0.09) * uDaylight * 0.3;
          } else { // zlacení
            alb = vec3(1.0, 0.72, 0.32);
          }
          if (k < 3.0 || k >= 4.0) {
            float ao = vAO;
            vec3 lit = mix(uGold, vec3(1.0, 0.86, 0.68), 0.18) * flood * night * 1.1 * ao * ao;
            if (k >= 4.0) lit = uGold * night * 2.0 + uGold * 0.4;
            // ambient oblohy (svítání: teplá strana k východu)
            vec3 sun = normalize(uSunDir + vec3(0.0, 0.25, 0.0));
            vec3 amb = (vec3(0.26, 0.30, 0.42) * (0.55 + 0.45 * up) + vec3(0.55, 0.36, 0.25) * max(dot(n, normalize(vec3(sun.x, 0.15, sun.z))), 0.0) * 0.7) * uDaylight * 0.42 * ao;
            amb += vec3(0.012, 0.014, 0.022) * (0.6 + 0.4 * up) * ao; // noční obloha
            col = alb * (lit + amb);
            // lesk mědi / zlata od nasvícení
            if (k >= 2.0) { vec3 vd = normalize(uCamPos - vW); float sp = pow(max(dot(reflect(-vd, n), normalize(vec3(-n.x, 0.6, -n.z) + vec3(0.0, 0.4, 0.0))), 0.0), 8.0); col += uGold * sp * night * (k >= 4.0 ? 1.5 : 0.15); }
          }
          // čelo skenovací vlny – azurová hologramová hrana
          float fr = revealFront(vW.xz);
          if (fr > 0.001) {
            float g = vW.y / 2.5; float fw = fwidth(g); float d = min(fract(g), 1.0 - fract(g));
            float ln = (1.0 - smoothstep(fw * 0.5, fw * 1.5 + 0.03, d)) * (1.0 - smoothstep(0.3, 0.8, fw));
            float rim = 1.0 - smoothstep(0.0, 0.35, abs(dot(n, normalize(uCamPos - vW))));
            col = mix(col, col * 0.12, fr * 0.85) + uData * fr * (0.12 + 1.3 * ln + 0.8 * rim);
          }
          // svítání: tenký teplý obrys siluety na straně k východu (zadní světlo z jasného obzoru)
          {
            vec3 vd = normalize(uCamPos - vW);
            float fres = pow(1.0 - abs(dot(n, vd)), 3.0);
            vec2 sh = normalize(uSunDir.xz + vec2(1e-4));
            float back = sat(0.35 + dot(n.xz, sh)) * sat(dot(-vd.xz, sh) * 0.6 + 0.6);
            col += uGold * fres * back * smoothstep(0.03, 0.3, uDaylight) * 0.55;
          }
          col = min(col, vec3(4.0)); // bez extrémního HDR
          gl_FragColor = vec4(applyFog(col, vW), 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(geo, mat); mesh.name = 'landmarks-sacral'; mesh.frustumCulled = false; mesh.renderOrder = 0;
    ctx.scene.add(mesh);
    // --- slabý teplý rozptyl reflektorů na zemi kolem každého kostela (1 aditivní draw call, vrstva světelných skvrn) ---
    const SP = [], SQ = [];
    for (const key of placed) {
      const o = city.landmarks[key].obb, a = o.angle, ux = Math.cos(a), uz = Math.sin(a), vx = -uz, vz = ux;
      const hl = o.len / 2, hw = o.wid / 2, m = 38;
      const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([su, sv]) => [o.cx + ux * su * (hl + m) + vx * sv * (hw + m), o.cz + uz * su * (hl + m) + vz * sv * (hw + m), su * (hl + m), sv * (hw + m)]);
      for (const i of [0, 1, 2, 0, 2, 3]) { SP.push(cs[i][0], 0.13, cs[i][1]); SQ.push(cs[i][2], cs[i][3], hl, hw); }
    }
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute('position', new THREE.Float32BufferAttribute(SP, 3));
    sgeo.setAttribute('aQ', new THREE.Float32BufferAttribute(SQ, 4));
    const smat = new THREE.ShaderMaterial({
      uniforms: { ...G, uGold: mat.uniforms.uGold },
      vertexShader: `${head}
        attribute vec4 aQ; varying vec4 vQ; varying vec3 vW;
        void main(){ vQ = aQ; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `${head}
        uniform vec3 uGold; varying vec4 vQ; varying vec3 vW;
        void main(){
          // vzdálenost od obdélníku půdorysu (lokální u,v) → měkký pokles
          vec2 d = max(abs(vQ.xy) - vQ.zw, 0.0); float r = length(d);
          float inside = step(r, 0.001);
          float f = exp(-r / 9.0) * 0.8 + exp(-r / 22.0) * 0.2;
          f *= (1.0 - smoothstep(26.0, 38.0, r)) * (1.0 - 0.7 * inside);
          float night = uLampsOn * lampNight(uSimHour) * (1.0 - 0.4 * smoothstep(0.08, 0.45, uDaylight));
          float m = revealMask(vW.xz);
          vec3 c = uGold * f * night * m * 0.55 * fogTransmit(vW);
          gl_FragColor = vec4(c, 1.0);
        }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true,
    });
    const spill = new THREE.Mesh(sgeo, smat); spill.name = 'landmarks-sacral-spill'; spill.renderOrder = 5; spill.frustumCulled = false;
    ctx.scene.add(spill);
    const tris = B.P.length / 9;
    console.log(`[landmarks-sacral] ${placed.join(', ')}: ${tris} tri`);
    return {
      mesh, keys: placed,
      update(p) {
        mesh.visible = !(p.reveal < 0);
        spill.visible = mesh.visible && (p.lampsOn ?? 1) > 0.001;
      },
    };
  },
};
