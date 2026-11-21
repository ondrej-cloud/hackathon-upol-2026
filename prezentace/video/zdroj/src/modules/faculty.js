// Přírodovědecká fakulta UP (třída 17. listopadu 12) – hrdinská budova č. 1, postavená podle zaměření
// (data/site/fakulta.json, souřadnice ulice u/v) a fotek z 21. 11. 2026.
// Co fotky ukazují a model tedy dělá:
//  - kamenná deska (tmavá hnědošedá žula, skoro antracit, v rastru desek) nad ustoupeným
//    proskleným parterem na bílých kulatých sloupech (jen nasvícené lampami, nikdy samosvítící);
//    nahoře ustoupené BÍLÉ/světle šedé podlaží s okny po dvojicích a bílé zábradlí na hraně desky,
//  - dlouhé fasády: 5 řad širokých trojdílných oken (4.3 × 1.95 m) s úzkými pilíři v poli 5 m,
//  - vstupní křídlo (u 226.5–257, předsunuté k ulici na v = 20.1): 4 pásy oken se zelenými panely mezi okny,
//    pod ním otevřený parter s 5 bílými sloupy a hluboko ustoupenou proskleně halou,
//  - boční stěny obou křídel: tmavá prosklená obvodová stěna,
//  - štíty (JZ a SV): široké pásy oken na uliční polovině, jinak kámen,
//  - střecha: technika v zónách A–I podle zaměření, kruhový prosklený světlík, dřevěné terasy na křídlech
//    a na JZ bloku, nízká přístavba s proskleným válcem a malou bílou kopulí,
//  - tři bílé stožáry, totem jako hladká deska BEZ textu, cortenová socha jako jednoduchý abstraktní tvar.
// Žádný text, písmo ani logo. Jedna sloučená geometrie = 1 draw call.
export default {
  name: 'faculty',
  async create(ctx) {
    const { THREE, G, glsl, C } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const group = new THREE.Group(); group.name = 'faculty'; ctx.scene.add(group);

    // ---------- souřadnice ulice → svět ----------
    const A0 = C.FAK.axisA, D = C.FAK.dir, R = C.FAK.right;
    const W = (u, v) => [A0[0] + u * D[0] + v * R[0], A0[1] + u * D[1] + v * R[1]];
    const Wp = (poly) => poly.map(([u, v]) => W(u, v));

    // ---------- geometrie ----------
    const pos = [], nor = [], uv = [], kd = [], ed = [], idx = [];
    // kind: 0 kámen, 2 prosklený parter, 3 bílé (sloupy, stožáry, lem světlíku), 4 střešní fólie, 5 ustoupené patro,
    //       6 podhled, 7 šedý kov (technika, totem), 8 dlažba, 10 tmavá prosklená stěna, 11 dřevo teras,
    //       12 sklo světlíku, 13 corten
    // style (kámen): 0 dlouhá fasáda – trojdílná okna, 1 vstupní křídlo – pás oken se zelenými panely,
    //       2 štít – široký pás oken, 3 bez oken;  lim = délka úseku s okny (aUV.x ∈ [0, lim])
    function vtx(x, y, z, nx, ny, nz, u, v, k, s, lim) { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(u, v); kd.push(k, s, lim); ed.push(-1, 0, 0, 0); return pos.length / 3 - 1; }
    const area = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a; };
    // svislá stěna a→b (svět x,z); normála ven podle orientace polygonu (sg)
    function wall(a, b, y0, y1, k, s, sg, u0 = 0, lim = 0) {
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
      const n = [sg * dz / L, -sg * dx / L];
      const i0 = vtx(a[0], y0, a[1], n[0], 0, n[1], u0, y0, k, s, lim), i1 = vtx(b[0], y0, b[1], n[0], 0, n[1], u0 + L, y0, k, s, lim);
      const i2 = vtx(b[0], y1, b[1], n[0], 0, n[1], u0 + L, y1, k, s, lim), i3 = vtx(a[0], y1, a[1], n[0], 0, n[1], u0, y1, k, s, lim);
      // hrany stěny pro zaoblení (bevel) a kontaktní stín: (s podél stěny, délka, y0, y1)
      [[i0, 0], [i1, L], [i2, L], [i3, 0]].forEach(([i, s]) => { ed[i * 4] = s; ed[i * 4 + 1] = L; ed[i * 4 + 2] = y0; ed[i * 4 + 3] = y1; });
      const crossY = -(dz * n[0] - dx * n[1]);
      if (crossY > 0) idx.push(i0, i1, i2, i0, i2, i3); else idx.push(i0, i2, i1, i0, i3, i2);
    }
    function cap(poly, y, k, down = false) {
      const tris = THREE.ShapeUtils.triangulateShape(poly.map(p => new THREE.Vector2(p[0], p[1])), []);
      const base = pos.length / 3;
      for (const p of poly) vtx(p[0], y, p[1], 0, down ? -1 : 1, 0, p[0], p[1], k, 0, 0);
      for (const t of tris) {
        const a = poly[t[0]], b = poly[t[1]], c = poly[t[2]];
        const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
        if (up !== down) idx.push(base + t[0], base + t[1], base + t[2]); else idx.push(base + t[0], base + t[2], base + t[1]);
      }
    }
    // hranol z polygonu ve světových souřadnicích; styleOf(i) → [kind, style, u0, lim]
    function prism(poly, y0, y1, k, s, capK = 4, styleOf = null) {
      const sg = area(poly) > 0 ? 1 : -1;
      for (let i = 0; i < poly.length; i++) {
        const st = styleOf ? styleOf(i) : [k, s, 0, 0];
        wall(poly[i], poly[(i + 1) % poly.length], y0, y1, st[0], st[1], sg, st[2] || 0, st[3] || 0);
      }
      if (capK >= 0) cap(poly, y1, capK);
    }
    // obdélník v u/v (u0..u1, v0..v1) jako hranol
    const rectUV = (u0, u1, v0, v1) => Wp([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    const boxUV = (u0, u1, v0, v1, y0, y1, k, capK = k) => prism(rectUV(u0, u1, v0, v1), y0, y1, k, 3, capK);
    function cyl(x, z, r, y0, y1, k, seg = 12, topK = k) {
      const base = pos.length / 3;
      for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a);
        vtx(x + cx * r, y0, z + sz * r, cx, 0, sz, i / seg * 2 * Math.PI * r, y0, k, 3, 0); vtx(x + cx * r, y1, z + sz * r, cx, 0, sz, i / seg * 2 * Math.PI * r, y1, k, 3, 0); }
      for (let i = 0; i < seg; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const t = vtx(x, y1, z, 0, 1, 0, x, z, topK, 3, 0);
      const tb = pos.length / 3;
      for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; vtx(x + Math.cos(a) * r, y1, z + Math.sin(a) * r, 0, 1, 0, x + Math.cos(a) * r, z + Math.sin(a) * r, topK, 3, 0); }
      for (let i = 0; i < seg; i++) idx.push(t, tb + i + 1, tb + i);
    }
    // šikmá trubka p0→p1 (pro sochu)
    function tube(p0, p1, r, k, seg = 5) {
      const d = new THREE.Vector3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]); const L = d.length(); d.normalize();
      const a = Math.abs(d.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const e1 = new THREE.Vector3().crossVectors(d, a).normalize(), e2 = new THREE.Vector3().crossVectors(d, e1);
      const base = pos.length / 3;
      for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
        const n = [e1.x * c + e2.x * s, e1.y * c + e2.y * s, e1.z * c + e2.z * s];
        vtx(p0[0] + n[0] * r, p0[1] + n[1] * r, p0[2] + n[2] * r, n[0], n[1], n[2], 0, 0, k, 3, 0);
        vtx(p1[0] + n[0] * r, p1[1] + n[1] * r, p1[2] + n[2] * r, n[0], n[1], n[2], L, 0, k, 3, 0); }
      for (let i = 0; i < seg; i++) { const q = base + i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    }

    // výšky (m): parter, 4 kamenná podlaží, atika desky, křídla/JZ blok, ustoupené patro
    const Y_GF = 4.4, FH = 3.75, YTOP = Y_GF + 4 * FH + 0.6 /* 20.0 */, Y_WING = 21.7, Y_ROOF = 22.7;

    // celý půdorys podle zaměření (u, v), pořadí hran:
    // 0 uliční fasáda JZ | 1 bok vstupního křídla JZ | 2 čelo vstupního křídla | 3 bok křídla SV | 4 uliční fasáda SV
    // 5 štít SV | 6 zadní fasáda SV | 7 bok zadního křídla SV | 8 čelo zadního křídla | 9 bok zadního křídla JZ
    // 10 zadní fasáda JZ | 11 štít JZ
    const FP = [[112.3, 31.2], [226.5, 32], [226.5, 20.1], [257, 20.1], [257, 32], [321, 32], [321, 48.2], [257.1, 48.2], [257.1, 61.9], [226.5, 61.9], [226.5, 48.2], [112.3, 49.5]];
    const P = Wp(FP);
    const elen = (i) => Math.hypot(FP[(i + 1) % 12][0] - FP[i][0], FP[(i + 1) % 12][1] - FP[i][1]);
    // dlouhé fasády: pole 5.0 m, rytmus vycentrovaný na úsek
    const bays = (i) => { const L = elen(i), n = Math.floor((L - 1.0) / 5.0); return [-(L - n * 5.0) / 2, n * 5.0]; };
    const facadeStyle = (i) => {
      if (i === 1 || i === 3 || i === 7 || i === 9) return [10, 0, 0, 0];                      // tmavá prosklená stěna
      if (i === 2 || i === 8) { const L = elen(i); return [0, 1, -(L - 25.55) / 2, 25.55]; }   // pás oken se zelenými panely
      if (i === 11) return [0, 2, -6.6, 10.3];                                                  // štít JZ (začíná vzadu)
      if (i === 5) return [0, 2, -1.4, 10.3];                                                   // štít SV (začíná u ulice)
      const b = bays(i); return [0, 0, b[0], b[1]];
    };

    // 1) parter: prosklený, ustoupený; pod vstupním křídlem hluboko vzadu (hala)
    const GFp = Wp([[113.8, 32.9], [228.0, 33.1], [228.0, 29.0], [255.5, 29.0], [255.5, 33.1], [319.6, 33.1], [319.6, 46.9], [255.6, 46.9], [255.6, 60.4], [228.0, 60.4], [228.0, 47.0], [113.8, 48.1]]);
    prism(GFp, 0, Y_GF, 2, 0, -1, (i) => [2, i === 2 ? 5 : 0, 0, 0]);   // hrana 2 = čelo vstupní haly
    // 2) podhled (spodní líc hmoty nad parterem)
    cap(P, Y_GF, 6, true);
    // 3) kamenná hmota 4 podlaží + atika
    prism(P, Y_GF, YTOP, 0, 0, 4, facadeStyle);
    // 3b) JZ blok a obě křídla vyšší (atika do 21.7), na střeše dřevěné terasy
    const Pblk = Wp([[112.3, 31.2], [126.5, 31.3], [126.5, 49.34], [112.3, 49.5]]);
    prism(Pblk, YTOP, Y_WING, 0, 3, 4);
    prism(rectUV(226.5, 257, 20.1, 32.0), YTOP, Y_WING, 0, 3, 4, (i) => (i === 1 || i === 3 ? [10, 0] : [0, 3]));
    prism(rectUV(226.5, 257.1, 48.2, 61.9), YTOP, Y_WING, 0, 3, 4, (i) => (i === 1 || i === 3 ? [10, 0] : [0, 3]));
    // tenká plechová krycí lišta atik
    const lip = (poly, y) => { const c = poly.reduce((s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length], [0, 0]);
      prism(poly.map(p => [c[0] + (p[0] - c[0]) * 1.0015, c[1] + (p[1] - c[1]) * 1.0015]), y, y + 0.1, 7, 3, -1); };
    lip(P, YTOP); lip(Pblk, Y_WING); lip(rectUV(226.5, 257, 20.1, 32.0), Y_WING); lip(rectUV(226.5, 257.1, 48.2, 61.9), Y_WING);
    // dřevěné terasy (paluby) – křídla a JZ blok
    boxUV(227.0, 256.5, 20.6, 31.6, Y_WING, Y_WING + 0.08, 11);
    boxUV(227.0, 256.6, 48.6, 54.5, Y_WING, Y_WING + 0.08, 11);
    boxUV(113.0, 126.0, 37.5, 44.3, Y_WING, Y_WING + 0.08, 11);
    // čtyři tmavé truhlíky / štěrková pole na terasách křídel
    for (let j = 0; j < 4; j++) { const uu = 230.5 + j * 7.0; boxUV(uu, uu + 3.0, 25.0, 28.5, Y_WING, Y_WING + 0.45, 7); boxUV(uu, uu + 3.0, 49.5, 53.0, Y_WING, Y_WING + 0.45, 7); }
    // 4) ustoupené nejvyšší podlaží nad deskou (ne nad JZ blokem)
    prism(rectUV(128.0, 319.4, 33.7, 46.6), YTOP, Y_ROOF, 5, 1, 4);
    lip(rectUV(128.0, 319.4, 33.7, 46.6), Y_ROOF);
    // 4b) bílé zábradlí na hraně kamenné desky před ustoupeným patrem (madlo + sloupky), uliční i zadní strana
    {
      const vS = (u) => 31.2 + (u - 112.3) * (0.8 / 114.2);
      const vB = (u) => 49.5 - (u - 112.3) * (1.3 / 114.2);
      const rail = (u0, u1, f0, f1, inward) => {
        const a0 = f0(u0) + inward * 0.25, a1 = f1(u1) + inward * 0.25;
        prism(Wp([[u0, a0], [u1, a1], [u1, a1 + 0.08 * inward], [u0, a0 + 0.08 * inward]]), YTOP + 1.0, YTOP + 1.1, 14, 3, 14);
        prism(Wp([[u0, a0], [u1, a1], [u1, a1 + 0.04 * inward], [u0, a0 + 0.04 * inward]]), YTOP + 0.1, YTOP + 0.22, 14, 3, 14);
        for (let u = u0 + 0.6; u < u1; u += 2.5) { const v = (f0 === f1 ? f0(u) : f0(u)) + inward * 0.29; const c = W(u, v); cyl(c[0], c[1], 0.03, YTOP, YTOP + 1.0, 14, 5, 14); }
      };
      rail(126.6, 226.4, vS, vS, 1);
      rail(257.1, 320.9, () => 32.0, () => 32.0, 1);
      rail(126.6, 226.4, vB, vB, -1);
      rail(257.2, 320.9, () => 48.2, () => 48.2, -1);
    }
    // 5) technika na střeše – zóny A–I ze zaměření (oříznuté na ustoupené podlaží)
    const zone = (u0, u1, v0, v1, h) => boxUV(u0, u1, Math.max(v0, 34.2), Math.min(v1, 46.1), Y_ROOF, Y_ROOF + h, 7);
    zone(134.7, 142.5, 40.2, 46.2, 2.8); zone(128.5, 133.5, 35.0, 39.0, 1.4); zone(145.0, 153.0, 35.5, 39.0, 1.2);
    zone(156, 168, 33.7, 44.7, 1.6); zone(170, 194, 38.6, 41.8, 1.1); zone(200.5, 218, 33.2, 44.7, 2.4);
    zone(228, 235, 31.5, 48, 1.8); zone(252, 261, 31.5, 48, 1.8); zone(262, 274, 33.7, 46.7, 1.5);
    zone(278, 296, 35.7, 45.7, 2.0); zone(296, 313, 37.5, 41.5, 1.3); zone(305, 313, 34.5, 44.7, 1.3);
    // kulaté konce potrubí nad uliční atikou (u manifoldů E a F)
    for (const uu of [229.5, 233.5, 253.5, 257.5]) { const c = W(uu, 34.4); cyl(c[0], c[1], 0.45, Y_ROOF, Y_ROOF + 2.2, 7, 10); }
    // kruhový prosklený světlík (Ø 10.2 m)
    { const c = W(242.8, 40.3); cyl(c[0], c[1], 5.1, Y_ROOF, Y_ROOF + 0.9, 3, 28, 3); cyl(c[0], c[1], 4.75, Y_ROOF + 0.9, Y_ROOF + 1.15, 3, 28, 12); }
    // 6) nízká přístavba za JZ blokem + prosklený válec + malá bílá kopule
    boxUV(122.6, 133.0, 49.4, 59.8, 0, 4.0, 7, 4);
    { const c = W(126.3, 54.3); cyl(c[0], c[1], 4.0, 0, 8.2, 10, 24, 4);
      const d = W(126.5, 56.0); cyl(d[0], d[1], 1.0, 8.2, 8.9, 3, 12, 3); cyl(d[0], d[1], 0.7, 8.9, 9.3, 3, 10, 3); }
    boxUV(130.8, 133.7, 54.0, 58.7, 4.0, 5.2, 3);
    // 7) bílé kulaté sloupy parteru
    const col = (u, v) => { const c = W(u, v); cyl(c[0], c[1], 0.30, 0, Y_GF, 3, 14); };
    for (let u = 116.0; u < 225; u += 7.4) col(u, 31.9 + (u - 112.3) * (0.8 / 114.2));
    for (let u = 262.0; u < 320; u += 7.4) col(u, 32.9);
    for (let j = 0; j < 5; j++) col(227.6 + j * 7.1, 21.0);              // 5 sloupů pod vstupním křídlem
    col(227.6, 26.5); col(255.9, 26.5);
    for (let v = 35.5; v < 49; v += 6.5) col(113.2, v);                  // pod JZ štítem
    col(113.2, 32.2); col(320.1, 32.9);
    // 8) dlažba náměstíčka pod vstupním křídlem a k ulici
    boxUV(226.5, 257, 14.7, 29.0, 0, 0.09, 8);
    // 9) tři bílé stožáry, JZ od vstupu
    for (const [u, v] of [[205.0, 21.3], [207.8, 21.2], [210.5, 21.0]]) { const c = W(u, v); cyl(c[0], c[1], 0.075, 0, 14.0, 3, 8); cyl(c[0], c[1], 0.13, 14.0, 14.2, 3, 8); }
    // 10) totem: hladká deska na nízkém podstavci, BEZ textu a loga
    { const c = W(217.5, 17.6); const r = [D[0], D[1]];
      const q = (a, b) => [c[0] + r[0] * a + R[0] * b, c[1] + r[1] * a + R[1] * b];
      prism([q(-1.35, -0.12), q(1.35, -0.12), q(1.35, 0.12), q(-1.35, 0.12)].reverse(), 0.35, 1.75, 7, 3, 7);
      prism([q(-1.2, -0.18), q(1.2, -0.18), q(1.2, 0.18), q(-1.2, 0.18)].reverse(), 0, 0.35, 7, 3, 7); }
    // 11) cortenová socha (abstraktní): vějíř 13 ohnutých pásů, nakloněný, na trávníku u JZ rohu
    {
      const c = W(108.5, 22.5), up = [0, 1, 0];
      const lean = [D[0] * 0.8 - R[0] * 0.6, D[1] * 0.8 - R[1] * 0.6], side = [-lean[1], lean[0]];
      const N = 13, S = 7;
      for (let i = 0; i < N; i++) {
        const a = -1 + 2 * i / (N - 1);
        let prev = null;
        for (let j = 0; j <= S; j++) {
          // asymetrický vějíř: vysoká vypouklá skořepina na jednom konci, pásy dobíhají nízko po trávě
          const t = j / S, arc = Math.sin(Math.pow(t, 0.55) * Math.PI);
          const h = arc * (2.5 - 0.9 * a * a) * (1.0 - 0.15 * t) + 0.04;
          const fw = t * 4.6 - 0.6 + 0.5 * a * a, sw = a * (0.35 + 1.5 * t) + 0.35 * arc * (1 - Math.abs(a));
          const p = [c[0] + lean[0] * fw + side[0] * sw, Math.max(0, h + up[1] * 0.0), c[1] + lean[1] * fw + side[1] * sw];
          // jen vystouplé části pásů – nic nesmí ležet plošně na trávě (četlo se jako bílá deska s mřížkou)
          if (prev && Math.min(prev[1], p[1]) > 0.35) tube(prev, p, 0.035, 13);
          prev = p;
        }
      }
    }

    // ---------- semínka lamp ulice a skutečné lampy u fakulty ----------
    const cen = W(216, 40);
    let seedN = 0.9648, seedS = 0.4884;
    const NL = 24, lampPos = [], lampCS = [], lampT = [];
    try {
      const LA = await ctx.load('lamps');
      const cand = [];
      for (const l of LA) {
        const dx = l[0] - A0[0], dz = l[1] - A0[1];
        const u = dx * D[0] + dz * D[1], v = dx * R[0] + dz * R[1];
        if (u < 60 || u > 340 || v < -14 || v > 75) continue;
        cand.push({ l, dc: Math.abs(u - 216) + Math.abs(v) * 0.5 });
      }
      cand.sort((a, b) => a.dc - b.dc);
      for (const cd of cand.slice(0, NL)) { const l = cd.l, arm = l[7] === 1 ? 2.0 : 0.0;
        lampPos.push(new THREE.Vector4(l[0] + l[3] * arm, Math.max(l[2], 3.5), l[1] + l[4] * arm, l[6])); lampCS.push(l[5]); lampT.push(l[7] || 0); }
      if (cand.length) { seedS = cand[0].l[6]; }
    } catch (e) { /* bez lamp */ }
    const nLamps = lampPos.length;
    while (lampPos.length < NL) { lampPos.push(new THREE.Vector4(0, -1000, 0, 0)); lampCS.push(3); lampT.push(0); }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('aUV', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('aK', new THREE.Float32BufferAttribute(kd, 3));
    geo.setAttribute('aE', new THREE.Float32BufferAttribute(ed, 4));
    geo.setIndex(idx);
    geo.computeBoundingSphere();

    const entC = W(241.8, 25.0);
    const sky = W(242.8, 40.3);
    const U = { uCen: { value: new THREE.Vector2(cen[0], cen[1]) }, uSeedN: { value: seedN }, uSeedS: { value: seedS },
      uDir: { value: new THREE.Vector2(D[0], D[1]) }, uStreet: { value: new THREE.Vector2(-R[0], -R[1]) },
      uL: { value: lampPos }, uLc: { value: lampCS }, uLt: { value: lampT }, uNL: { value: nLamps }, uA0: { value: new THREE.Vector2(A0[0], A0[1]) },
      uEnt: { value: new THREE.Vector2(entC[0], entC[1]) }, uSky: { value: new THREE.Vector2(sky[0], sky[1]) } };

    const vs = `${head}
      attribute vec2 aUV; attribute vec3 aK; attribute vec4 aE; uniform vec2 uCen;
      varying vec3 vW; varying vec3 vN; varying vec2 vUV; varying vec3 vK; varying vec4 vE;
      void main(){
        float m = revealMask(uCen);
        vec3 p = position; p.y *= smoothstep(0.0, 1.0, m);
        vW = p; vN = normal; vUV = aUV; vK = aK; vE = aE;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`;

    const fs = `${head}
      uniform vec2 uCen; uniform float uSeedN, uSeedS; uniform vec2 uDir; uniform vec2 uStreet;
      uniform vec4 uL[${NL}]; uniform float uLc[${NL}]; uniform float uLt[${NL}]; uniform float uNL; uniform vec2 uEnt; uniform vec2 uSky; uniform vec2 uA0;
      varying vec3 vW; varying vec3 vN; varying vec2 vUV; varying vec3 vK; varying vec4 vE;
      const float YGF = ${Y_GF.toFixed(2)}, FH = ${FH.toFixed(3)}, YTOP = ${YTOP.toFixed(2)}, YROOF = ${Y_ROOF.toFixed(2)};
      // difuzní světlo skutečných lamp: cos, strmý pokles se vzdáleností (svítidlo míří na ulici, ne na fasádu),
      // clonění svítidla (svítí dolů) → teplé skvrny u lamp v parteru a 1. patře, výš modrá tma.
      // Nízké lampy chodníku (typ 2) svítí měkce do stran – na štít a parter.
      vec3 lampDiffuse(vec3 p, vec3 n){
        float e = 0.0;
        for (int i = 0; i < ${NL}; i++){
          if (float(i) >= uNL) break;
          vec3 l = uL[i].xyz - p; float d2 = dot(l, l) + 9.0; vec3 ld = l * inversesqrt(d2);
          float path = step(1.5, uLt[i]);
          float cut = mix((0.03 + 0.97 * smoothstep(-0.10, 0.30, ld.y)) * exp(-max(p.y - 6.0, 0.0) / 3.5), 0.12 + 0.88 * smoothstep(-0.35, 0.10, ld.y), path);
          float k = mix(484.0 / d2, 0.0255, path);
          // + měkký útlum se vzdáleností: teplé skvrny jen u lamp, mezi nimi modrá tma
          e += lampBrightness(uLc[i], uL[i].w) * sat(dot(n, ld) * 0.9 + 0.1) * cut * min(k / d2, 0.0014) * 1.5 * exp(-d2 / 420.0);
        }
        return vec3(1.0, 0.62, 0.26) * e * 800.0;
      }
      vec3 lampSpec(vec3 p, vec3 r){
        float e = 0.0;
        for (int i = 0; i < ${NL}; i++){
          if (float(i) >= uNL) break;
          vec3 ld = normalize(uL[i].xyz - p);
          e += lampBrightness(uLc[i], uL[i].w) * pow(sat(dot(r, ld)), 20000.0);
        }
        return vec3(1.0, 0.70, 0.38) * e * 5.0;
      }
      // obloha v odrazu: noc tmavě modrá, den světle šedomodrá (zataženo)
      vec3 skyCol(vec3 r){ float h = clamp(r.y, -0.2, 1.0);
        vec3 night = mix(vec3(0.012, 0.016, 0.030), vec3(0.030, 0.040, 0.075), sat(h * 2.0 + 0.3));
        vec3 day = mix(vec3(0.35, 0.38, 0.42), vec3(0.55, 0.60, 0.68), sat(h * 1.6));
        return mix(night, day, sat(uDaylight * 1.6)); }
      // okna v kameni: (okno, rám, id, zelený panel)
      vec4 windows(vec2 q, float style, float lim){
        if (style > 2.5 || q.y < YGF + 0.05 || q.x < 0.0 || q.x > lim) return vec4(0.0);
        float fl = floor((q.y - YGF) / FH); float fy = q.y - YGF - fl * FH;
        float win = 0.0, frame = 0.0, green = 0.0, id = 0.0;
        if (style < 0.5) {
          // dlouhá fasáda (foto 154947): 5 řad širokých trojdílných oken 4.3 × 1.95 m v poli 5.0 m,
          // mezi okny jen úzké kamenné pilíře 0.7 m, mezi řadami kamenný pás ~1.05 m
          float FH5 = 3.0;
          fl = floor((q.y - YGF) / FH5); fy = q.y - YGF - fl * FH5;
          if (fl > 4.5) return vec4(0.0);
          float cu = floor(q.x / 5.0), fu = q.x - cu * 5.0;
          win = step(0.35, fu) * step(fu, 4.65) * step(0.62, fy) * step(fy, 2.57);
          float inner = step(0.45, fu) * step(fu, 4.55) * step(0.72, fy) * step(fy, 2.47);
          float lx = (fu - 0.35) / 1.4333; float mul = step(abs(lx - floor(lx + 0.5)) * 1.4333, 0.035);
          frame = win * sat(1.0 - inner + mul);
          id = cu * 17.0 + fl;
          return vec4(win, frame, id, 0.0);
        }
        if (fl > 3.5) return vec4(0.0);
        if (style < 1.5) {          // vstupní křídlo: okna 5.0 m, mezi nimi zelené panely 1.85 m
          float k = floor(q.x / 6.85), f = q.x - k * 6.85;
          float wy = step(0.75, fy) * step(fy, 2.95);
          win = step(f, 5.0) * wy;
          green = step(5.0, f) * step(k, 2.5) * wy;
          float inner = step(0.07, f) * step(f, 4.93) * step(0.82, fy) * step(fy, 2.88);
          float mul = step(abs(f - 2.5), 0.035) + step(abs(fy - 2.35), 0.03) * 0.0;
          frame = win * sat(1.0 - inner + mul);
          id = 400.0 + k * 9.0 + fl;
        } else {                           // štít: dva široké díly, uprostřed úzký zelený panel
          float wy = step(0.8, fy) * step(fy, 2.9);
          float g = step(4.55, q.x) * step(q.x, 5.75);
          win = (1.0 - g) * wy; green = g * wy;
          float f = q.x < 4.55 ? q.x : q.x - 5.75;
          float inner = step(0.07, f) * step(f, 4.48) * step(0.87, fy) * step(fy, 2.83);
          float mul = step(abs(f - 2.27), 0.035);
          frame = win * sat(1.0 - inner + mul);
          id = 700.0 + step(5.0, q.x) * 9.0 + fl;
        }
        return vec4(win, frame, id, green);
      }
      void main(){
        float m = revealMask(uCen); if (m < 0.002) discard;
        vec3 n = normalize(vN); float kind = floor(vK.x + 0.5), style = floor(vK.y + 0.5), lim = vK.z;
        vec3 V = normalize(uCamPos - vW); float ndv = sat(dot(n, V));
        float hod = mod(uSimHour, 24.0);
        float along = dot(vW.xz - uCen, uDir);
        float lamp = mix(lampBrightness(3.0, uSeedS), lampBrightness(3.0, uSeedN), smoothstep(-15.0, 15.0, along));
        float facing = sat(dot(n.xz, uStreet) * 0.8 + 0.35) * (1.0 - abs(n.y));
        vec3 lampCol = vec3(1.0, 0.62, 0.26);
        vec3 LW = lampDiffuse(vW, n) + lampCol * 0.06 * lamp * facing * exp(-max(vW.y, 0.0) / 2.5);
        LW = LW / (1.0 + LW * 0.7);
        float dl = sat(uDaylight * 1.6);
        // noc: tmavě modré nebe → chladné ambientní světlo (tvary čitelné); den: měkké zatažené světlo
        // svislé plochy dostávají měkké chladné světlo noční oblohy (fill), aby rastr, okna a sloupy četly jako tmavě modré tvary
        vec3 amb = mix(vec3(0.050, 0.072, 0.165), vec3(0.42, 0.43, 0.45), dl);
        amb *= 0.80 + 0.20 * (n.y * 0.5 + 0.5);
        amb += vec3(0.030, 0.040, 0.070) * max(n.y, 0.0) * (1.0 - dl);   // střechy chytají noční oblohu (čitelné shora)
        float sunL = sat(dot(n, normalize(uSunDir + vec3(0.0, 0.3, 0.0)))) * dl * 0.25;
        vec3 Rf = reflect(-V, n);
        vec3 refl = skyCol(Rf) * (0.25 + 0.75 * sat(Rf.y * 4.0 + 0.1));
        float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
        // podíl rozsvícených oken: model + pracovní doba; hluboká noc jen ~3 %
        float day = floor(mod(uSimHour, 168.0) / 24.0);
        float office = (day < 4.5 ? 1.0 : 0.25) * smoothstep(7.0, 8.0, hod) * (1.0 - smoothstep(17.6, 19.5, hod));
        float litP = clamp(windowLitProb(uSimHour) * 1.1 + office * 0.25, 0.0, 0.85);
        float deepN = (1.0 - smoothstep(4.5, 6.0, hod)) + smoothstep(23.5, 24.0, hod);
        litP = mix(litP, 0.012, sat(deepN));        // ve tři ráno je fakulta skoro celá tmavá: jedinou silnou barvou obrazu je světlo lamp
        float dayDim = 1.0 - 0.88 * dl;      // ve dne rozsvícená okna skoro nejsou vidět
        vec3 col;
        if (kind == 0.0) {
          // šedoolivový kropenatý kámen: rastr desek 1.25 × 0.75 m, jemné tónové rozdíly desek
          vec2 t = vec2(vUV.x / 1.25, vUV.y / 0.75); vec2 ti = floor(t), tf = fract(t);
          float hv = hash12(ti + 3.7);
          float jx = min(tf.x, 1.0 - tf.x) * 1.25, jy = min(tf.y, 1.0 - tf.y) * 0.75;
          float grout = smoothstep(0.0, 0.018, jx) * smoothstep(0.0, 0.018, jy);
          // tmavá hnědošedá žula (skoro antracit), jemný kropenatý povrch
          vec3 base = mix(vec3(0.094, 0.085, 0.066), vec3(0.110, 0.099, 0.077), hv) * (0.94 + 0.06 * hash12(ti * 1.7 + 9.1));
          base *= 0.92 + 0.16 * hash12(floor(vUV * 9.0) + ti * 0.37);
          base *= mix(0.72, 1.0, grout);
          // lampy na tmavém kameni: méně saturované, ať to nikdy nečte jako žlutý písek
          vec3 LWs = mix(vec3(dot(LW, vec3(0.333))), LW, 0.65) * 0.8;
          col = base * (amb * mix(1.45, 1.1, dl) + vec3(sunL) + LWs);
          col += (refl * 0.5 + lampCol * lamp * 0.03 * exp(-max(vW.y, 0.0) / 10.0)) * fres * 0.5;   // leštěný kámen
          vec4 w = windows(vUV, style, lim);
          if (w.x + w.w > 0.0) {
            // hloubka otvoru (parallax): sklo 0.22 m za lícem kamene
            vec3 T = cross(vec3(0.0, 1.0, 0.0), n);
            float Vn = max(dot(V, n), 0.06);
            vec2 off = -vec2(dot(V, T), V.y) / Vn * 0.22;
            // směr vUV.x vůči T: zjistíme z derivace
            float sx = sign(dot(dFdx(vW.xz), T.xz) * dFdx(vUV.x) + dot(dFdy(vW.xz), T.xz) * dFdy(vUV.x) + 1e-6);
            off.x *= sx;
            vec2 q = vUV + off;
            vec4 wg = windows(q, style, lim);
            float same = step(0.5, wg.x + wg.w) * step(abs(wg.z - w.z), 0.5);
            float fhS = style < 0.5 ? 3.0 : FH;
            float fyM = q.y - YGF - floor((q.y - YGF) / fhS) * fhS;
            vec3 ng = normalize(n + T * (hash11(w.z * 3.3 + n.x) - 0.5) * 0.012 + vec3(0.0, (hash11(w.z * 5.9 + n.z) - 0.5) * 0.010, 0.0));
            vec3 Rg = reflect(-V, ng);
            vec3 lampRefl = lampSpec(vW - n * 0.22, Rg) * fres;
            float rid = hash12(vec2(w.z, n.x * 3.0 + n.z * 7.0 + floor(vUV.x / 60.0)));
            float lit = step(rid, litP);
            // pár deterministicky rozsvícených oken na uliční fasádě u 120–150, 2.–4. podlaží (bokeh za lampou)
            float cu = floor(w.z / 17.0 + 0.01), flw = w.z - cu * 17.0;
            float onSt = step(0.7, dot(n.xz, uStreet)) * step(dot(vW.xz - uA0, uDir), 165.0) * step(style, 0.5);
            float pick = (abs(cu - 13.0) + abs(flw - 1.0) < 0.5 || abs(cu - 7.0) + abs(flw - 3.0) < 0.5 || abs(cu - 10.0) + abs(flw - 2.0) < 0.5) ? 1.0 : 0.0;   // tři tlumená okna dál od lampy (ne za popiskem „100 %“)
            float forced = onSt * pick * (1.0 - step(0.3, dl));
            lit = max(lit, forced);
            // za hlavní lampou (u 118–152) zůstává uliční fasáda ve tři ráno tmavá: hlava lampy a údaj o výkonu mají čisté pozadí
            float uF = dot(vW.xz - uA0, uDir);
            lit *= 1.0 - sat(deepN) * step(0.7, dot(n.xz, uStreet)) * step(118.0, uF) * step(uF, 152.0);
            float h2 = hash11(w.z * 1.31 + n.x * 5.1), h3 = hash11(w.z * 2.9 + n.z * 3.7);
            float bri = mix(0.30, 1.1, h2 * h2) * mix(1.0, 0.40, sat(deepN)) * dayDim;
            bri = mix(bri, 0.24 + 0.12 * h2, forced);   // v noci jen tlumeně: jedinou silnou barvou obrazu je světlo lamp
            vec3 tint = mix(vec3(1.0, 0.62, 0.34), vec3(1.0, 0.80, 0.62), h3);
            // žaluzie u části oken (lamely tlumí světlo)
            float blindTo = h3 > 0.62 ? mix(2.6, 1.4, hash11(w.z * 7.7)) : 9.0;
            float slat = 0.55 + 0.25 * step(0.5, fract(fyM * 9.0));
            vec3 room = tint * bri * lit * (0.45 + 0.75 * smoothstep(0.9, 2.5, fyM));
            room = mix(room, tint * bri * lit * 0.5 * slat, step(blindTo, fyM));
            // ve dne: šedé interiéry za sklem
            room += vec3(0.025, 0.025, 0.027) * dl;
            vec3 glass = vec3(0.004, 0.005, 0.008) + refl * (0.25 + 0.75 * fres) + lampRefl;
            vec3 gw = glass + room * (1.0 - fres * 0.6);
            // zelené panely (svěží žlutozelená z fotek)
            vec3 green = mix(vec3(0.17, 0.27, 0.08), vec3(0.20, 0.31, 0.09), dl) * (amb * 1.3 + vec3(sunL) + LW * 0.6) + refl * 0.15 * fres;
            vec3 frameC = vec3(0.018, 0.018, 0.020) * (amb * 3.0 + LW + 0.12) + room * 0.05;
            vec3 inside = mix(gw, green, wg.w * (1.0 - wg.x));
            inside = mix(inside, frameC, wg.y);
            vec3 revealC = col * (off.y > 0.0 ? 0.35 : 0.8) + room * 0.10;
            col = mix(revealC, inside, same);
          }
        } else if (kind == 10.0) {
          // tmavá prosklená obvodová stěna: svislé příčle 1.25 m, parapetní pás u každé stropní desky
          float fu = fract(vUV.x / 1.25) * 1.25;
          float fy = vUV.y - YGF - floor((vUV.y - YGF) / FH) * FH;
          float mull = 1.0 - smoothstep(0.03, 0.05, fu) * smoothstep(1.25, 1.23, fu);
          float spand = step(fy, 0.85) * step(YGF, vUV.y);
          float fl = floor((vUV.y - YGF) / FH);
          float tid = floor(vUV.x / 2.5) * 13.0 + fl + n.x * 31.0 + n.z * 17.0;
          float lit = step(hash11(tid * 1.37), litP * 0.4) * step(fl, 3.5) * step(YGF, vUV.y);
          vec3 room = mix(vec3(1.0, 0.64, 0.36), vec3(1.0, 0.82, 0.64), hash11(tid * 2.1)) * mix(0.2, 0.55, hash11(tid * 3.3)) * lit * mix(1.0, 0.5, sat(deepN)) * dayDim;
          vec3 g = vec3(0.004, 0.005, 0.008) + refl * (0.35 + 0.65 * fres) + lampSpec(vW, Rf) * fres + room * (1.0 - fres * 0.6) * (1.0 - spand);
          g = mix(g, vec3(0.012, 0.013, 0.016) * (amb * 3.0 + LW) + refl * fres * 0.6, spand * 0.85);
          col = mix(g, vec3(0.03, 0.03, 0.034) * (amb * 3.0 + LW + 0.05), mull);
        } else if (kind == 2.0) {
          // prosklený parter: příčle 1.5 m, hala za sklem (interior mapping)
          float fu = fract(vUV.x / 1.5) * 1.5, fv = vUV.y;
          float mull = 1.0 - smoothstep(0.03, 0.06, fu) * smoothstep(1.5, 1.47, fu);
          float tr = step(abs(fv - 3.0), 0.05) + step(fv, 0.15);
          float bay = floor(vUV.x / 6.0);
          // v noci: haly slabě živé (nouzové a noční osvětlení), vstupní hala (style 5) víc
          float lobby = style == 5.0 ? 1.0 : (0.18 + 0.45 * step(0.55, hash11(bay * 1.7)) * (0.6 + 0.4 * hash11(bay * 9.1)));
          lobby *= style == 5.0 ? 0.40 + 0.60 * office : 0.30 + 0.70 * office;
          lobby *= dayDim;
          vec3 dI = -V; float Vn2 = max(dot(V, n), 0.05);
          float tB = 6.0 / Vn2;
          float tC = (dI.y > 0.001 && vW.y < 3.7) ? (3.7 - vW.y) / dI.y : 1e5;
          float tF = dI.y < -0.001 ? (0.02 - vW.y) / dI.y : 1e5;
          float tt = min(tB, min(tC, tF));
          vec3 hp = vW + dI * tt;
          float sC = step(tC, min(tB, tF)), sF = step(tF, min(tB, tC)), sB = 1.0 - sC - sF;
          float dl2 = smoothstep(0.30, 0.08, length(fract(hp.xz / 2.4) - 0.5));
          vec3 L0 = vec3(1.0, 0.74, 0.48) * 0.70 * lobby;
          vec3 inside = sC * L0 * (0.18 + 1.2 * dl2) + sF * L0 * 0.25 + sB * L0 * (0.28 + 0.22 * smoothstep(0.0, 3.0, hp.y));
          inside *= exp(-tt * Vn2 * 0.05) * step(vW.y, 3.7);
          inside += vec3(0.06, 0.06, 0.062) * dl * step(vW.y, 3.7);
          vec3 glass = vec3(0.004, 0.005, 0.008) + refl * (0.12 + 0.6 * fres);
          col = glass + inside * (1.0 - fres * 0.5);
          col = mix(col, vec3(0.03, 0.03, 0.033) * (amb * 4.0 + LW), sat(mull + tr));
        } else if (kind == 3.0) {
          // bílé sloupy, stožáry, lem světlíku: světlo lamp + slabá záře haly zdola
          // NIKDY samosvítící: jen nasvícené lampami (jasné u lampy, jinde tlumeně šedomodré)
          vec3 base = mix(vec3(0.30, 0.30, 0.30), vec3(0.55, 0.55, 0.54), dl);
          vec3 LWc = lampDiffuse(vW, n);
          LWc = LWc / (1.0 + LWc * 0.7);
          col = base * (amb * 0.9 + vec3(sunL) + LWc * mix(0.75, 1.0, dl)) + refl * fres * 0.12;
        } else if (kind == 4.0) {
          // střešní fólie (světle béžově šedá) s okrajem štěrku
          col = vec3(0.46, 0.44, 0.40) * (amb + vec3(sunL) + LW * 0.3);
        } else if (kind == 5.0) {
          // ustoupené světle šedé patro s pásem oken
          // foto 154947: bílé/světle šedé obložení, nejsvětlejší linie budovy – světlejší než kámen i v noci
          vec3 base = vec3(0.70, 0.71, 0.72) * (0.95 + 0.05 * hash11(floor(vUV.x / 1.25)));
          vec3 ambG = mix(vec3(dot(amb, vec3(0.333))), amb, 0.55);    // světle šedá, ne svítivě modrá
          col = base * (ambG * 1.35 + vec3(sunL) + LW * 0.5 + vec3(0.007, 0.008, 0.012) * (1.0 - dl));
          float fy = vUV.y - YTOP;
          // okna po dvojicích s bílými pilíři mezi nimi (pole 5 m: 2 × 1.9 m skla)
          float wy = step(0.75, fy) * step(fy, 2.05), fu = fract(vUV.x / 5.0) * 5.0;
          float win = wy * (step(0.55, fu) * step(fu, 2.45) + step(2.55, fu) * step(fu, 4.45));
          float tid = floor(vUV.x / 5.0) + n.x * 13.0 + n.z * 29.0;
          float lit = step(hash12(vec2(tid, 77.0)), litP * 0.6);
          float tb = mix(0.25, 0.9, hash11(tid * 1.7)) * mix(1.0, 0.5, sat(deepN)) * dayDim;
          vec3 tt = mix(vec3(1.0, 0.62, 0.34), vec3(1.0, 0.80, 0.62), hash11(tid * 4.1));
          vec3 gw = vec3(0.004, 0.005, 0.008) + refl * (0.3 + 0.7 * fres) + tt * tb * lit * (0.5 + 0.5 * smoothstep(0.6, 2.0, fy)) * (1.0 - fres * 0.6);
          float wyF = step(0.69, fy) * step(fy, 2.11);
          float winF = wyF * (step(0.49, fu) * step(fu, 2.51) + step(2.49, fu) * step(fu, 4.51));
          col = mix(col, vec3(0.02, 0.02, 0.022) * (amb * 4.0 + LW + 0.1), sat(winF - win));
          col = mix(col, gw, win);
        } else if (kind == 14.0) {
          // bílé zábradlí / madlo nad kamennou atikou – světlá linie i v noci
          vec3 ambG = mix(vec3(dot(amb, vec3(0.333))), amb, 0.55);
          col = vec3(0.78, 0.78, 0.78) * (ambG * 1.5 + vec3(sunL) + LW * 0.5 + vec3(0.008, 0.009, 0.014) * (1.0 - dl));
        } else if (kind == 6.0) {
          // podhled nad parterem: světlý, s bodovými svítidly; nasvícený halou a lampami
          vec2 sp = fract(vW.xz / 3.0) - 0.5;
          float spot = smoothstep(0.10, 0.04, length(sp));
          col = vec3(0.50, 0.50, 0.49) * (amb * 0.6 + LW * 0.5 + lampCol * lamp * 0.03 + vec3(1.0, 0.8, 0.55) * 0.035 * (1.0 - dl));
          col += vec3(1.0, 0.82, 0.6) * spot * 0.9 * (0.35 + 0.65 * office) * (1.0 - dl) * step(vW.y, YGF + 0.1);
        } else if (kind == 7.0) {
          col = vec3(0.22, 0.225, 0.23) * (amb + vec3(sunL) + LW) + refl * fres * 0.3;
        } else if (kind == 11.0) {
          // dřevěná paluba teras: prkna podél ulice
          float b = fract(dot(vW.xz, vec2(-uDir.y, uDir.x)) / 0.16);
          vec3 base = vec3(0.30, 0.19, 0.11) * (0.85 + 0.15 * step(0.12, b));
          col = base * (amb + vec3(sunL) + LW * 0.3);
        } else if (kind == 12.0) {
          // kruhový světlík: kosočtverečná mřížka, zespodu slabě teplá záře (chodby pod ním)
          vec2 d = vW.xz - uSky; float r = length(d);
          vec2 g2 = vec2(dot(d, vec2(0.7071, 0.7071)), dot(d, vec2(-0.7071, 0.7071))) / 1.2;
          vec2 gg = abs(fract(g2) - 0.5);
          float grid = smoothstep(0.44, 0.48, max(gg.x, gg.y)) + smoothstep(4.55, 4.7, r);
          vec3 glow = vec3(1.0, 0.76, 0.48) * (0.14 + 0.10 * office) * (1.0 - dl) * (1.0 - 0.4 * r / 4.75);
          vec3 glass = glow + refl * (0.3 + 0.7 * fres) + vec3(0.05) * dl;
          col = mix(glass, vec3(0.6, 0.6, 0.58) * (amb + vec3(sunL)), sat(grid));
        } else if (kind == 13.0) {
          col = vec3(0.085, 0.038, 0.020) * (amb * 1.5 + vec3(sunL) + LW * 0.45) + refl * fres * 0.2;
        } else {
          // dlažba (světle šedý beton) + teplá záře vstupní haly
          float g = smoothstep(0.0, 0.03, fract(vW.x * 0.5)) * smoothstep(0.0, 0.03, fract(vW.z * 0.5));
          vec3 base = vec3(0.34, 0.335, 0.32) * (0.85 + 0.15 * g);
          col = base * (amb + LW + lampCol * lamp * 0.12 + vec3(sunL));
          float de = length(vW.xz - uEnt);
          col += base * vec3(1.0, 0.74, 0.48) * 0.12 * exp(-de / 6.0) * (0.5 + 0.5 * office) * (1.0 - dl);
        }
        // zaoblené hrany: svislé rohy, atiky a hrany křídel chytají měkké světlo (jako oblé hrany modelu)
        if (vE.x >= 0.0 && abs(n.y) < 0.5) {
          float dE = min(vE.x, vE.y - vE.x);
          float dT = vE.w - vW.y;
          float bev = (1.0 - smoothstep(0.0, 0.30, dE)) * step(1.0, vE.y) + (1.0 - smoothstep(0.0, 0.22, dT)) * step(0.5, vE.w - vE.z);
          bev = sat(bev);
          vec3 edgeL = vec3(0.035, 0.05, 0.095) * (1.0 - dl) + vec3(0.09) * dl + LW * 0.30;
          col += edgeL * bev * bev * 0.28 * (kind == 0.0 || kind == 5.0 || kind == 3.0 ? 1.0 : 0.4);
        }
        // světlomety scénovaného auta: přibližné albedo podle druhu plochy (sklo jen slabě)
        if (uCarA.w > 0.0) {
          float ka = kind == 0.0 ? 0.10 : (kind == 2.0 || kind == 10.0 || kind == 12.0) ? 0.03 : kind == 5.0 ? 0.55 : kind == 14.0 ? 0.6
                   : (kind == 4.0 || kind == 6.0) ? 0.4 : kind == 3.0 ? 0.3 : kind == 7.0 ? 0.22 : kind == 11.0 ? 0.2 : kind == 13.0 ? 0.08 : 0.3;
          col += ka * carLight(vW, n);
        }
        // kontaktní stín: u země a pod zvednutou hmotou (mezi sloupy, u podhledu)
        float ao = 1.0;
        if (abs(n.y) < 0.5) {
          ao *= mix(0.45, 1.0, smoothstep(0.0, 1.1, vW.y));
          if (vW.y < YGF + 0.02 && (kind == 2.0 || kind == 3.0)) ao *= mix(0.55, 1.0, smoothstep(0.0, 1.0, YGF - vW.y));
        } else if (kind == 6.0) {
          ao *= 0.8;
        }
        col *= ao;
        // jemný chladný obrys proti noční obloze
        col += vec3(0.010, 0.014, 0.024) * pow(1.0 - ndv, 3.0) * (1.0 - dl);
        // zhmotnění: neutrální bílá hrana
        float fr = revealFront(uCen);
        if (fr > 0.001) col += vec3(${C.COL.data.join(', ')}) * fr * 0.25;
        col = applyFog(col, vW);
        gl_FragColor = vec4(clamp(col, 0.0, 30.0), 1.0);
      }`;

    const mat = new THREE.ShaderMaterial({ uniforms: { ...G, ...U }, vertexShader: vs, fragmentShader: fs });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; group.add(mesh);

    return {
      group,
      update(p) { group.visible = !(p.reveal !== undefined && p.reveal < 0); },
    };
  },
};
