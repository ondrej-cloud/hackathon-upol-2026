// Envelopa Hub (místo konání hackathonu) – vlastní model druhé hlavní budovy na zaměřeném půdorysu.
// Podle fotek 21. 11. 2026 (03, 04, 06, 08, 11, 12) a zaměření data/site/budovy-jih.json:
//  - dva čtyřpodlažní bloky z tmavých cihel se svislými pásy zelené stěny mezi okny (sever / jih),
//  - nižší spojovací část: cihlový parter s dřevěným obkladem a proskleným vstupem, nad ním prosklená
//    patra se světlými vodorovnými pásy, prosklená schodišťová věž, na východě střešní terasa s truhlíky,
//  - na střechách bloků černé ocelové pergoly a technika, skleněné zábradlí,
//  - předprostor z dlažby s dlouhými betonovými truhlíky a trávami, 4 štíhlé šedé lampy s plochou LED hlavou.
// Vše v jedné sloučené geometrii (1 draw call) + 1 aditivní mesh pro záři lamp a jejich světelné kruhy.
export default {
  name: 'envelopa',
  async create(ctx) {
    const { THREE, G, glsl } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const group = new THREE.Group(); group.name = 'envelopa'; ctx.scene.add(group);
    let LM = null;
    try { const city = await ctx.load('city'); LM = city.landmarks && city.landmarks.envelopa; } catch (e) { LM = null; }

    // ---------- lokální báze: s = podél budovy od severního rohu k jihu, w = napříč od západní fasády na východ ----------
    // souřadnice ulice → svět (docs/ZABERY.json)
    const UV = (u, v) => [750 + 0.502 * u + 0.865 * v, 340 - 0.865 * u + 0.502 * v];
    let NW, NE, SW;
    if (LM && LM.rect && LM.rect.length >= 8) { const r = LM.rect; NW = [r[0], r[1]]; NE = [r[2], r[3]]; SW = [r[6], r[7]]; }
    else { NW = UV(111.0, 105.7); NE = UV(124.2, 128.0); SW = UV(67.4, 131.5); }
    const LEN = Math.hypot(SW[0] - NW[0], SW[1] - NW[1]), WID = Math.hypot(NE[0] - NW[0], NE[1] - NW[1]);
    const Ls = [(SW[0] - NW[0]) / LEN, (SW[1] - NW[1]) / LEN], Wd = [(NE[0] - NW[0]) / WID, (NE[1] - NW[1]) / WID];
    const P = (s, w) => [NW[0] + Ls[0] * s + Wd[0] * w, NW[1] + Ls[1] * s + Wd[1] * w];
    const CEN = P(LEN / 2, WID / 2);

    // ---------- konstrukce geometrie ----------
    const pos = [], nor = [], uv = [], kd = [], idx = [];
    // kind: 0 cihla bloku (okna + zelené pásy), 1 prosklená patra spojovací části se světlými pásy, 2 skleněná věž,
    //       3 parter (cihla / dřevo / výlohy / vstup podle s), 4 světlá střecha, 5 tmavá ocel, 6 dlažba terasy,
    //       7 dlažba předprostoru, 8 beton (truhlíky, atika), 9 rostliny (style 0 keř, 1 suchá tráva), 10 skleněné zábradlí,
    //       11 hlava lampy (spodek = LED), 12 technika na střeše
    function vtx(x, y, z, nx, ny, nz, u, v, k, s) { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(u, v); kd.push(k, s); return pos.length / 3 - 1; }
    // svislá stěna a→b s normálou směrem od bodu c (střed tělesa)
    function wall(a, b, y0, y1, k, s, c, u0 = 0) {
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
      let n = [dz / L, -dx / L];
      const mx = (a[0] + b[0]) / 2 - c[0], mz = (a[1] + b[1]) / 2 - c[1];
      if (n[0] * mx + n[1] * mz < 0) n = [-n[0], -n[1]];
      const i0 = vtx(a[0], y0, a[1], n[0], 0, n[1], u0, y0, k, s), i1 = vtx(b[0], y0, b[1], n[0], 0, n[1], u0 + L, y0, k, s);
      const i2 = vtx(b[0], y1, b[1], n[0], 0, n[1], u0 + L, y1, k, s), i3 = vtx(a[0], y1, a[1], n[0], 0, n[1], u0, y1, k, s);
      idx.push(i0, i1, i2, i0, i2, i3);
    }
    function quadUp(q, y, k, s = 0, down = false) {
      const b = pos.length / 3, ny = down ? -1 : 1;
      for (const p of q) vtx(p[0], y, p[1], 0, ny, 0, p[0], p[1], k, s);
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    // kvádr v lokálních souřadnicích (s0..s1, w0..w1, y0..y1); styl stěny lze zadat po stranách [N, E, S, W]
    function lbox(s0, s1, w0, w1, y0, y1, k, s = 0, top = -1, sides = null) {
      const q = [P(s0, w0), P(s0, w1), P(s1, w1), P(s1, w0)];
      const c = P((s0 + s1) / 2, (w0 + w1) / 2);
      for (let i = 0; i < 4; i++) {
        const st = sides ? sides[i] : [k, s]; if (!st) continue;
        wall(q[i], q[(i + 1) % 4], y0, y1, st[0], st[1], c);
      }
      if (top !== null) quadUp(q, y1, top < 0 ? k : top, 0);
    }
    // kvádr libovolně natočený ve světě (střed c, jednotkový směr d)
    function obox(c, d, l, w, y0, y1, k, s = 0, bottomK = -1) {
      const r = [-d[1], d[0]], hl = l / 2, hw = w / 2;
      const q = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([a, b]) => [c[0] + d[0] * a + r[0] * b, c[1] + d[1] * a + r[1] * b]);
      for (let i = 0; i < 4; i++) wall(q[i], q[(i + 1) % 4], y0, y1, k, s, c);
      quadUp(q, y1, k, s);
      if (bottomK >= 0) quadUp(q, y0, bottomK, 1, true);
    }
    function cyl(x, z, r, y0, y1, k, seg = 8) {
      const base = pos.length / 3;
      for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a);
        vtx(x + cx * r, y0, z + sz * r, cx, 0, sz, 0, y0, k, 0); vtx(x + cx * r, y1, z + sz * r, cx, 0, sz, 0, y1, k, 0); }
      for (let i = 0; i < seg; i++) { const a = base + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }

    const YGF = 4.6, HN = (LM && LM.h) || 15.5, HS = 15.0;
    const S_N = 14.75, S_S = 35.0;           // hranice bloků podél s (ze zaměření)
    // 1) bloky: parter (výlohy) + tři patra cihly s okny a zelení + atika + skleněné zábradlí
    const blocks = [[0, S_N, HN], [S_S, LEN, HS]];
    for (const [s0, s1, H] of blocks) {
      lbox(s0, s1, 0, WID, 0, YGF, 3, 0, null);
      lbox(s0, s1, 0, WID, YGF, H, 0, 0, 4);
      // atika (cihla, lehce vystupující krycí lišta) + skleněné zábradlí odsazené od hrany
      lbox(s0 - 0.08, s1 + 0.08, -0.08, WID + 0.08, H, H + 0.25, 8, 3, 8);
      const g = 0.6;
      lbox(s0 + g, s1 - g, g, WID - g, H + 0.25, H + 1.25, 10, 0, null);
      // vodorovné cihlové římsy v úrovni stropů (vystupují 0.12 m)
      for (let f = 1; f <= 3; f++) { const y = YGF + (f - 1) * ((H - YGF) / 3); lbox(s0 - 0.12, s1 + 0.12, -0.12, WID + 0.12, y - 0.05, y + 0.32, 0, 9, 0); }
    }
    // 2) spojovací část: cihlový parter (vstup, dřevo) přes celou šířku, terasa na střeše parteru
    lbox(S_N, S_S, 0, WID, 0, YGF + 0.4, 3, 1, 6);
    // prosklená patra na západní polovině (světlé vodorovné pásy), nižší než bloky → terasa za nimi je vidět shora
    const WV = 10.5, HL = 12.0;
    lbox(S_N, S_S, 0.6, WV, YGF + 0.4, HL, 1, 0, 4);
    lbox(S_N, S_S, 0.6, WV, HL, HL + 1.0, 10, 0, null, [null, null, null, [10, 0]]);
    // skleněná schodišťová věž (vystupuje před líc, převyšuje bloky)
    const T0 = 21.0, T1 = 27.4;
    lbox(T0, T1, -0.3, 6.2, 0, HN + 0.6, 2, 0, 4);
    // ocelový nosník z věže ke střeše jižního bloku (jak je vidět na fotce 04)
    lbox(T1, S_S, 0.2, 0.7, HN - 0.2, HN + 0.35, 5, 0);
    lbox(T1, S_S, 5.2, 5.7, HN - 0.2, HN + 0.35, 5, 0);
    // skleněné zábradlí terasy nad parterem (před proskleným patrem)
    lbox(S_N, S_S, -0.05, 0.6, YGF + 0.4, YGF + 1.4, 10, 0, null, [null, null, null, [10, 0]]);
    // terasa na východě: truhlíky se stromky + nízké světlé zídky
    const rng = ctx.util.rng(5150);
    const tufts = [];  // [x, z, y0, výška, poloměr, styl]
    for (const [sc, wc, l, w] of [[18.5, 15.5, 5.0, 1.4], [25.0, 20.0, 1.4, 5.0], [31.5, 14.5, 4.0, 1.4], [20.5, 23.5, 3.2, 1.3]]) {
      lbox(sc - l / 2, sc + l / 2, wc - w / 2, wc + w / 2, YGF + 0.4, YGF + 1.0, 8, 3, 8);
      const n = Math.max(2, Math.round(Math.max(l, w) / 1.1));
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5; const p = P(sc + (l > w ? t * l : 0), wc + (l > w ? 0 : t * w));
        tufts.push([p[0], p[1], YGF + 1.0, 0.9 + rng() * 1.3, 0.55 + rng() * 0.3, 0]); }
    }
    lbox(S_N, S_S, WID - 0.3, WID, YGF + 0.4, YGF + 1.3, 8, 3, 8);
    // světlíky v nižší střeše (dva čtverce)
    // 3) pergoly z černé oceli + technika na střechách bloků
    function pergola(s0, s1, w0, w1, y) {
      const hgt = 3.0, b = 0.22;
      for (const [s, w] of [[s0, w0], [s0, w1], [s1, w0], [s1, w1]]) lbox(s - b, s + b, w - b, w + b, y, y + hgt, 5, 0);
      lbox(s0 - b, s1 + b, w0 - b, w0 + b, y + hgt - 0.35, y + hgt, 5, 0); lbox(s0 - b, s1 + b, w1 - b, w1 + b, y + hgt - 0.35, y + hgt, 5, 0);
      lbox(s0 - b, s0 + b, w0, w1, y + hgt - 0.35, y + hgt, 5, 0); lbox(s1 - b, s1 + b, w0, w1, y + hgt - 0.35, y + hgt, 5, 0);
      // lehké příčné lamely (stínění)
      for (let s = s0 + 1.5; s < s1 - 0.5; s += 1.5) lbox(s - 0.06, s + 0.06, w0, w1, y + hgt - 0.3, y + hgt - 0.12, 5, 0);
    }
    pergola(2.0, 12.5, 1.8, 9.8, HN);
    pergola(37.0, 48.5, 1.8, 9.5, HS);
    // technika: šedé skříně + bílý box
    lbox(3.0, 12.0, 14.0, 23.5, HN, HN + 1.6, 12, 0, 12);
    lbox(5.0, 9.0, 16.0, 21.0, HN + 1.6, HN + 2.4, 12, 0, 12);
    lbox(38.0, 49.0, 13.0, 24.0, HS, HS + 1.4, 12, 0, 12);
    lbox(44.0, 47.5, 15.0, 18.5, HS + 1.4, HS + 2.6, 8, 3, 8);
    // stropní deska nad vstupem (markýza) – tenká, vystupující
    lbox(15.0, 21.0, -1.6, 0.0, YGF - 0.25, YGF + 0.05, 8, 3, 8);

    // 4) předprostor: dlažba, dlouhé betonové truhlíky s trávami, keře u jižního rohu
    const FW = 11.0;   // šířka předprostoru směrem na západ
    {
      const q = [P(-6, -FW), P(-6, 0), P(LEN + 8, 0), P(LEN + 8, -FW)];
      quadUp(q, 0.07, 7, 0);
      // obrubník předprostoru
      lbox(-6, LEN + 8, -FW - 0.25, -FW, 0, 0.14, 8, 3, 8);
      // pás dlažby podél jižního bloku (k servisní cestě)
      quadUp([P(LEN, -FW), P(LEN, WID + 6), P(LEN + 8, WID + 6), P(LEN + 8, -FW)], 0.075, 7, 0);
    }
    function planter(s0, s1, w0, w1, h) {
      lbox(s0, s1, w0, w1, 0, h, 8, 3, 8);
      // vnitřek (hlína) – tmavá deska těsně pod hranou
      const L = Math.abs(s1 - s0), W = Math.abs(w1 - w0);
      const n = Math.max(2, Math.round(Math.max(L, W) / 1.6));
      for (let i = 0; i < n; i++) { if (rng() < 0.25) continue; const t = (i + 0.5 + (rng() - 0.5) * 0.5) / n;
        const p = P(L > W ? s0 + t * L : (s0 + s1) / 2, L > W ? (w0 + w1) / 2 : w0 + t * W);
        tufts.push([p[0], p[1], h, 0.8 + rng() * 0.6, 0.35 + rng() * 0.15, 1]); }
    }
    planter(15.0, 28.0, -6.6, -5.2, 0.8);
    planter(38.5, 44.0, -6.8, -5.3, 0.75);
    planter(-3.0, 2.5, -6.2, -4.8, 0.7);
    // lavice na kraji truhlíku (dřevěná deska)
    lbox(17.0, 25.0, -7.15, -6.6, 0.42, 0.5, 3, 4, 3);
    // nízké keře (živý plot) podél jižní fasády – jako na fotce 11
    for (let w = 1; w < WID - 1; w += 1.5) { const p = P(LEN + 1.3, w); tufts.push([p[0], p[1], 0.05, 0.7 + rng() * 0.2, 0.85, 0]); }
    // trávy: svazky úzkých listů (vějíř), keře: nízké osmiboké „polštáře“
    for (const [x, z, y0, h, r, st] of tufts) {
      if (st === 1) {
        const nb = 9;
        for (let j = 0; j < nb; j++) {
          const a = j / nb * Math.PI * 2 + rng(), lean = 0.25 + rng() * 0.35, hh = h * (0.7 + rng() * 0.4);
          const dx = Math.cos(a), dz = Math.sin(a), wx = -dz * 0.05, wz = dx * 0.05;
          const tx = x + dx * r * lean * 1.6, tz = z + dz * r * lean * 1.6;
          const b = pos.length / 3;
          vtx(x - wx, y0, z - wz, dx, 0.5, dz, 0, 0, 9, 1); vtx(x + wx, y0, z + wz, dx, 0.5, dz, 1, 0, 9, 1); vtx(tx, y0 + hh, tz, dx, 0.5, dz, 0.5, 1, 9, 1);
          idx.push(b, b + 1, b + 2);
        }
      } else {
        // keř: dvě vrstvy osmiúhelníku (zaoblený polštář)
        const seg = 8, b = pos.length / 3;
        for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
          vtx(x + c * r, y0, z + s * r, c, 0.1, s, 0, 0, 9, 0);
          vtx(x + c * r * 0.85, y0 + h * 0.7, z + s * r * 0.85, c * 0.8, 0.6, s * 0.8, 0, 0.7, 9, 0); }
        const t = vtx(x, y0 + h, z, 0, 1, 0, 0, 1, 9, 0);
        for (let i = 0; i < seg; i++) { const a = b + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3, a + 1, a + 3, t); }
      }
    }

    // 5) štíhlé šedé lampy s plochou obdélníkovou LED hlavou (fotky 09, 10) – na kraji předprostoru
    const LAMPH = 6.2;
    const lampDefs = [[-2.0, -FW + 1.0], [16.0, -FW + 1.0], [33.0, -FW + 1.0], [50.0, -FW + 1.0]];
    const lampHeads = [];
    for (const [s, w] of lampDefs) {
      const p = P(s, w);
      cyl(p[0], p[1], 0.075, 0, LAMPH, 5, 8);
      cyl(p[0], p[1], 0.11, 0, 0.9, 5, 8);   // tmavý spodní díl (fotka 04)
      // hlava: plochá deska 0.75 × 0.28 m, vysunutá směrem k fasádě (+w)
      const c = [p[0] + Wd[0] * 0.3, p[1] + Wd[1] * 0.3];
      obox(c, Wd, 0.78, 0.30, LAMPH - 0.02, LAMPH + 0.08, 11, 0, 11);
      lampHeads.push(new THREE.Vector4(c[0], LAMPH - 0.05, c[1], 1));
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('aUV', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('aK', new THREE.Float32BufferAttribute(kd, 2));
    geo.setIndex(idx);
    geo.computeBoundingSphere();

    const U = { uCen: { value: new THREE.Vector2(CEN[0], CEN[1]) }, uO: { value: new THREE.Vector2(NW[0], NW[1]) },
      uLs: { value: new THREE.Vector2(Ls[0], Ls[1]) }, uWd: { value: new THREE.Vector2(Wd[0], Wd[1]) },
      uLH: { value: lampHeads } };

    const vs = `${head}
      attribute vec2 aUV; attribute vec2 aK; uniform vec2 uCen;
      varying vec3 vW; varying vec3 vN; varying vec2 vUV; varying vec2 vK;
      void main(){
        float m = revealMask(uCen);
        vec3 p = position; p.y *= smoothstep(0.0, 1.0, m);
        vW = p; vN = normal; vUV = aUV; vK = aK;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`;

    const fs = `${head}
      uniform vec2 uCen, uO, uLs, uWd; uniform vec4 uLH[4];
      varying vec3 vW; varying vec3 vN; varying vec2 vUV; varying vec2 vK;
      const float YGF = ${YGF.toFixed(2)}, SN = ${S_N.toFixed(2)}, SS = ${S_S.toFixed(2)}, WIDB = ${WID.toFixed(2)};
      const vec3 LAMPC = vec3(1.0, 0.66, 0.34);
      float pathLamp(){ return lampBrightness(4.0, 0.37); }
      // difuzní světlo 4 lamp předprostoru (svítí dolů, plochá LED hlava)
      vec3 lampDiffuse(vec3 p, vec3 n){
        float e = 0.0;
        for (int i = 0; i < 4; i++){
          vec3 l = uLH[i].xyz - p; float d2 = dot(l, l) + 6.0; vec3 ld = l * inversesqrt(d2);
          float cut = 0.04 + 0.96 * smoothstep(0.05, 0.45, ld.y);
          e += sat(dot(n, ld) * 0.85 + 0.15) * cut / d2;
        }
        return LAMPC * e * 9.0 * pathLamp();
      }
      vec3 skyCol(vec3 r){ float h = clamp(r.y, -0.2, 1.0);
        vec3 night = mix(vec3(0.012, 0.016, 0.030), vec3(0.026, 0.034, 0.060), sat(h * 2.0 + 0.3));
        vec3 dusk = mix(vec3(0.30, 0.24, 0.22), vec3(0.22, 0.30, 0.46), sat(h * 1.6));
        return mix(night, dusk, sat(uDaylight * 2.2)); }
      // místnost za oknem: teplá, jas a teplota podle id, světlejší strop
      vec3 room(float id, float litP, float fyRel, float deepN){
        float lit = step(hash11(id * 1.37 + 3.1), litP);
        float h2 = hash11(id * 2.11 + 0.7), h3 = hash11(id * 4.7 + 1.9);
        float bri = mix(0.35, 1.2, h2 * h2) * mix(1.0, 0.5, deepN);
        vec3 tint = mix(vec3(1.0, 0.62, 0.34), vec3(1.0, 0.80, 0.60), h3);
        return tint * bri * lit * (0.45 + 0.7 * smoothstep(0.2, 0.9, fyRel));
      }
      void main(){
        float m = revealMask(uCen); if (m < 0.002) discard;
        vec3 n = normalize(vN); float kind = floor(vK.x + 0.5), style = floor(vK.y + 0.5);
        vec3 V = normalize(uCamPos - vW); float ndv = sat(abs(dot(n, V)));
        if (dot(n, V) < 0.0 && abs(n.y) < 0.5) n = -n;
        vec2 rel = vW.xz - uO; float sL = dot(rel, uLs), wL = dot(rel, uWd);
        float hod = mod(uSimHour, 24.0);
        float day = floor(mod(uSimHour, 168.0) / 24.0);
        float office = (day < 4.5 ? 1.0 : 0.3) * smoothstep(7.5, 8.5, hod) * (1.0 - smoothstep(19.0, 21.5, hod));
        float deepN = sat((1.0 - smoothstep(4.5, 6.0, hod)) + smoothstep(23.5, 24.0, hod));
        float litP = clamp(windowLitProb(uSimHour) * 1.1 + office * 0.35, 0.0, 0.8);
        litP = mix(litP, 0.09, deepN);
        float PL = pathLamp();
        // noční okolní světlo: tmavě modré (tvary musí být vidět), ve dne neutrální
        vec3 amb = mix(vec3(0.040, 0.050, 0.085), vec3(0.090, 0.092, 0.100), sat(uDaylight * 2.0));
        amb *= 0.8 + 0.4 * sat(n.y * 0.5 + 0.5);   // obloha shora: střechy o něco světlejší
        // chladné „měsíční“ světlo shora od západu (stejný směr jako u generických budov) – stěny se od sebe oddělí
        amb += vec3(0.030, 0.040, 0.075) * sat(dot(n, normalize(vec3(-0.35, 0.85, -0.40))) * 0.8 + 0.2) * (1.0 - sat(uDaylight * 2.0));
        float sunL = sat(dot(n, normalize(uSunDir + vec3(0.0, 0.15, 0.0)))) * sat(uDaylight * 3.0) * 0.18;
        vec3 LW = lampDiffuse(vW, n); LW = LW / (1.0 + LW * 0.8);
        // od rozsvíceného předprostoru se odráží trochu světla na spodek fasád
        LW += LAMPC * PL * 0.05 * exp(-max(vW.y, 0.0) / 3.0) * sat(-n.x * uWd.x - n.z * uWd.y + 0.2) * (1.0 - abs(n.y));
        vec3 R = reflect(-V, n);
        vec3 refl = skyCol(R) * (0.3 + 0.7 * sat(R.y * 4.0 + 0.1));
        float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
        vec3 light = amb + vec3(sunL) + LW;
        vec3 col;
        vec3 glassBase = vec3(0.004, 0.005, 0.008) + refl * (0.25 + 0.75 * fres);
        if (kind == 0.0) {
          // tmavé cihly; rytmus: okno 1.7 m | cihla | zelený pás 1.15 m | cihla, rozteč 4.2 m; patra 3.63 m
          float H = sL > SS - 1.0 ? 15.0 : ${HN.toFixed(2)};
          float FH = (H - YGF) / 3.0;
          vec3 brick = mix(vec3(0.17, 0.145, 0.125), vec3(0.24, 0.20, 0.165), vnoise(vec2(vUV.x * 3.1, vW.y * 9.0)));
          brick *= 0.9 + 0.1 * step(0.5, fract(vW.y / 0.075));
          col = brick * light;
          if (style == 0.0) {
            float fl = floor((vW.y - YGF) / FH), fy = fract((vW.y - YGF) / FH) * FH;
            float bay = floor(vUV.x / 4.2), fu = fract(vUV.x / 4.2) * 4.2;
            float wx = step(0.45, fu) * step(fu, 2.15), wy = step(0.55, fy) * step(fy, FH - 0.45);
            float gx = step(2.55, fu) * step(fu, 3.7);
            // zelený pás: rostliny na svislé síti, tmavé a odbarvené (v noci jen teplé světlo dává barvu)
            float leaf = vnoise(vec2(vUV.x * 6.0, vW.y * 5.0)) * 0.6 + vnoise(vec2(vUV.x * 17.0, vW.y * 13.0)) * 0.4;
            vec3 gCol = mix(vec3(0.05, 0.058, 0.040), vec3(0.16, 0.15, 0.09), leaf * leaf);
            gCol = mix(gCol, vec3(0.10, 0.14, 0.07) * (0.6 + 0.6 * leaf), sat(uDaylight * 1.5) * 0.6);
            float gEdge = smoothstep(0.0, 0.15, min(fu - 2.55, 3.7 - fu) + (leaf - 0.5) * 0.25);
            col = mix(col, gCol * (amb * 1.3 + vec3(sunL) + LW * 0.8), gx * gEdge * step(vW.y, H - 0.35));
            if (wx * wy > 0.0) {
              float fyR = (fy - 0.55) / (FH - 1.0);
              float id = bay * 13.0 + fl * 3.0 + floor(n.x * 3.0 + 3.5) * 101.0 + floor(n.z * 3.0 + 3.5) * 31.0;
              vec3 rm = room(id, litP, fyR, deepN);
              // část oken se staženou tmavou žaluzií (fotka 04)
              float blind = step(0.7, hash11(id * 0.77)) * step(0.35 + 0.5 * hash11(id * 1.9), fyR);
              rm *= 1.0 - blind * 0.85;
              float frame = 1.0 - step(0.52, fu) * step(fu, 2.08) * step(0.62, fy) * step(fy, FH - 0.52) * (1.0 - step(abs(fu - 1.3), 0.03));
              vec3 gw = glassBase + rm * (1.0 - fres * 0.5);
              col = mix(gw, vec3(0.02, 0.02, 0.022) * (amb * 4.0 + LW * 0.5) + rm * 0.05, frame);
            }
          } else if (style == 9.0) {
            col *= 1.15;   // římsy
          }
        } else if (kind == 1.0) {
          // prosklená patra se světlými (krémovými) pásy stropních desek, patro 3.6 m, příčle 1.5 m
          float FH = 3.6; float fy = fract((vW.y - YGF - 0.4) / FH) * FH, fl = floor((vW.y - YGF - 0.4) / FH);
          float band = step(fy, 0.75) + step(${(12.0 - 0.15).toFixed(2)}, vW.y);
          float fu = fract(vUV.x / 1.5) * 1.5;
          float mull = 1.0 - step(0.05, fu) * step(fu, 1.45);
          float id = floor(vUV.x / 4.5) * 7.0 + fl * 3.0 + 500.0 + floor(n.z * 2.0 + 2.5) * 41.0;
          float fyR = (fy - 0.75) / (FH - 0.75);
          vec3 rm = room(id, litP + 0.06, fyR, deepN) * 0.9;
          vec3 gw = glassBase + rm * (1.0 - fres * 0.5);
          gw = mix(gw, vec3(0.02, 0.02, 0.023) * (amb * 4.0 + LW * 0.6) + rm * 0.04, mull);
          vec3 cream = vec3(0.50, 0.47, 0.42) * light;
          col = mix(gw, cream, sat(band));
        } else if (kind == 2.0) {
          // skleněná věž: mřížka tabulí 1.3 × 1.2 m, uvnitř schodiště s tlumeným nočním světlem
          float fu = fract(vUV.x / 1.3), fv = fract(vW.y / 1.2);
          float grid = 1.0 - step(0.04, fu) * step(fu, 0.96) * step(0.05, fv) * step(fv, 0.95);
          float land = smoothstep(0.82, 0.97, fract(vW.y / 3.63 + 0.1)) * (1.0 - smoothstep(0.97, 1.0, fract(vW.y / 3.63 + 0.1)));
          float stair = 0.010 + 0.05 * office + 0.32 * land;
          vec3 inside = vec3(1.0, 0.66, 0.36) * stair * (0.4 + 0.6 * step(vW.y, ${(HN - 0.3).toFixed(2)}));
          inside *= mix(1.0, 0.7, deepN) * (1.0 - sat(uDaylight * 2.5) * 0.7);
          if (abs(n.y) > 0.5) { col = vec3(0.30, 0.30, 0.30) * light; }
          else {
            col = glassBase * vec3(0.50, 0.56, 0.62) + inside * (0.55 + 0.45 * vnoise(vec2(vUV.x * 0.6, vW.y * 0.4))) * (1.0 - fres * 0.6);
            col = mix(col, vec3(0.025, 0.025, 0.028) * (amb * 4.0 + LW * 0.5) + inside * 0.04, grid);
          }
        } else if (kind == 3.0) {
          // parter: tmavá cihla + dřevěný obklad + výlohy; vstup (spojovací část, západ) svítí zevnitř
          vec3 brick = mix(vec3(0.13, 0.11, 0.095), vec3(0.18, 0.15, 0.125), vnoise(vec2(vUV.x * 3.1, vW.y * 9.0)));
          col = brick * light;
          if (style == 4.0) {
            col = vec3(0.30, 0.17, 0.08) * light;   // dřevěná lavice
          } else if (abs(n.y) < 0.5 && vW.y < YGF - 0.55 && vW.y > 0.12) {
            float west = step(wL, 0.3);   // západní fasáda (k předprostoru)
            float seg = 0.0;               // 0 cihla, 1 výloha, 2 dřevo, 3 vstup
            if (style == 1.0 && west > 0.5) {
              seg = sL < 15.2 ? 0.0 : (sL < 21.0 ? 3.0 : (sL < 23.0 ? 0.0 : (sL < 26.6 ? 2.0 : (sL < 27.2 ? 1.0 : (sL < 31.0 ? 2.0 : 1.0)))));
            } else {
              float b = floor(vUV.x / 4.2), fu = fract(vUV.x / 4.2) * 4.2;
              float h = hash11(b * 3.7 + floor(n.x * 3.0 + 4.0) * 7.0 + floor(n.z * 3.0 + 4.0) * 13.0);
              seg = (fu > 0.35 && fu < 3.85) ? (h < 0.6 ? 1.0 : (h < 0.8 ? 2.0 : 0.0)) : 0.0;
            }
            float fy = vW.y;
            if (seg > 2.5) {
              // vstupní hala: teplé světlo, příčle 1.4 m; v noci tlumeně, nikdy úplně tma
              float fu = fract(vUV.x / 1.4) * 1.4;
              float mull = 1.0 - step(0.05, fu) * step(fu, 1.35);
              float lobby = (0.55 + 0.6 * office) * (1.0 - sat(uDaylight * 2.0) * 0.5);
              vec3 dI = -V; float tF = dI.y < -0.001 ? (0.02 - vW.y) / dI.y : 1e5;
              float tC = dI.y > 0.001 ? (3.6 - vW.y) / dI.y : 1e5;
              float tB = 6.0 / max(ndv, 0.05); float tt = min(tB, min(tF, tC));
              vec3 hp = vW + dI * tt;
              float dl = smoothstep(0.35, 0.05, length(fract(hp.xz / 2.0) - 0.5));
              vec3 L0 = vec3(1.0, 0.78, 0.52) * lobby;
              vec3 inside = tC < min(tF, tB) ? L0 * (0.25 + 1.4 * dl) : (tF < tB ? L0 * 0.35 : L0 * (0.45 + 0.25 * smoothstep(0.0, 3.0, hp.y)));
              col = glassBase + inside * (1.0 - fres * 0.5);
              col = mix(col, vec3(0.03, 0.03, 0.032) * (amb * 4.0 + LW), sat(mull + step(abs(fy - 2.8), 0.04)));
            } else if (seg > 1.5) {
              // svislý dřevěný obklad (teplý hnědý), lamely 0.18 m
              float lam = 0.85 + 0.15 * step(0.5, fract(vUV.x / 0.18)) + 0.1 * vnoise(vec2(vUV.x * 2.0, vW.y * 0.3));
              col = vec3(0.26, 0.14, 0.07) * lam * (light * 1.1) + refl * fres * 0.15;
            } else if (seg > 0.5) {
              float fu = fract(vUV.x / 1.4) * 1.4;
              float mull = 1.0 - step(0.05, fu) * step(fu, 1.35);
              float id = floor(vUV.x / 4.2) + 900.0 + floor(n.x * 3.0 + 4.0) * 7.0;
              vec3 rm = room(id, litP * 0.8 + office * 0.4, fy / 3.5, deepN) * 0.5;
              // hloubka výlohy: tmavší podlaha, světlejší strop, stín u bočních stěn
              float fu4 = fract(vUV.x / 4.2);
              rm *= (0.22 + 0.9 * smoothstep(0.9, 3.3, fy) + 0.9 * smoothstep(0.12, 0.0, abs(fy - 3.15)) * step(0.5, fract(vUV.x / 1.4 + 0.25))) * (0.6 + 0.4 * sin(fu4 * 3.14159)) * (0.75 + 0.5 * vnoise(vec2(vUV.x * 0.9, fy * 1.3)));
              col = glassBase + rm * (1.0 - fres * 0.5);
              col = mix(col, vec3(0.03, 0.03, 0.032) * (amb * 4.0 + LW) + rm * 0.05, sat(mull + step(abs(fy - 2.8), 0.04)));
            }
          }
        } else if (kind == 4.0) {
          // světlá střecha s jemnou spárořezou plechu
          float g = 0.92 + 0.08 * step(0.06, fract(sL / 1.2));
          col = vec3(0.42, 0.42, 0.43) * g * (amb * 1.1 + vec3(sunL) + LW) + refl * 0.03;
        } else if (kind == 5.0) {
          col = vec3(0.020, 0.020, 0.022) * (light + 0.04) + refl * fres * 0.5;
        } else if (kind == 6.0) {
          // terasa: lososově růžová dlažba
          float g = smoothstep(0.0, 0.05, fract(vW.x / 0.8)) * smoothstep(0.0, 0.05, fract(vW.z / 0.8));
          col = vec3(0.30, 0.19, 0.16) * (0.85 + 0.15 * g) * light;
        } else if (kind == 7.0) {
          // dlažba předprostoru: šedé kostky 0.2 × 0.1 m, červenohnědý pás podél trávy (fotka 04)
          vec2 t = vec2(wL / 0.2, sL / 0.1); vec2 tf = fract(t);
          float g = smoothstep(0.0, 0.12, tf.x) * smoothstep(0.0, 0.18, tf.y);
          float h = hash12(floor(t));
          vec3 base = vec3(0.24, 0.235, 0.225) * (0.85 + 0.15 * h) * (0.8 + 0.2 * g);
          float red = step(abs(wL + 8.0), 0.3) + step(abs(wL + 4.5), 0.25) * step(sL, ${(LEN - 0.5).toFixed(1)});
          base = mix(base, vec3(0.20, 0.10, 0.08), sat(red));
          col = base * light;
          // teplá záře vstupní haly na dlažbě
          float de = length(vec2(sL - 18.0, (wL + 1.0) * 1.3));
          col += base * vec3(1.0, 0.75, 0.48) * 0.35 * exp(-de / 4.0) * (0.55 + 0.6 * office) * (1.0 - sat(uDaylight * 2.0));
          // mokrá dlažba: slabý odlesk lamp
          col += LAMPC * PL * 0.02 * pow(sat(dot(R, normalize(uLH[1].xyz - vW))), 60.0);
        } else if (kind == 8.0) {
          // pohledový beton (truhlíky, atiky, římsy) – světle šedý
          col = vec3(0.36, 0.355, 0.345) * (0.92 + 0.08 * vnoise(vW.xz * 2.0 + vW.y)) * light;
        } else if (kind == 9.0) {
          vec3 base = style > 0.5 ? mix(vec3(0.16, 0.13, 0.08), vec3(0.30, 0.25, 0.16), vUV.y) : mix(vec3(0.020, 0.026, 0.018), vec3(0.05, 0.06, 0.035), vUV.y);
          col = base * (amb * 1.3 + vec3(sunL) + LW * 1.2);
        } else if (kind == 10.0) {
          // skleněné zábradlí: tmavé, s odrazem oblohy a světlou horní hranou
          col = vec3(0.01, 0.012, 0.016) + refl * (0.3 + 0.6 * fres);
        } else if (kind == 11.0) {
          // hlava lampy: šedý hliník, spodek = LED panel (teplá bílá)
          if (style > 0.5) col = vec3(1.0, 0.80, 0.58) * 14.0 * PL + vec3(0.15) * amb;
          else col = vec3(0.30, 0.31, 0.32) * light;
        } else {
          // technika: šedé skříně s lamelami
          float f = 0.85 + 0.15 * step(0.5, fract((vUV.x + vW.y) / 0.25));
          col = vec3(0.17, 0.17, 0.175) * f * (amb * 1.2 + vec3(sunL) + LW);
        }
        col += 0.2 * carLight(vW, n);   // světlomety scénovaného auta (přibližné albedo)
        // jemné zaoblení hran: světlejší horní hrany svislých ploch proti obloze
        col += vec3(0.04, 0.05, 0.07) * pow(1.0 - ndv, 4.0) * (0.3 + uDaylight);
        float fr = revealFront(uCen);
        if (fr > 0.001) col += vec3(${ctx.C.COL.data.join(', ')}) * fr * 0.3;
        col = applyFog(col, vW);
        gl_FragColor = vec4(clamp(col, 0.0, 30.0), 1.0);
      }`;

    const mat = new THREE.ShaderMaterial({ uniforms: { ...G, ...U }, vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; group.add(mesh);

    // ---------- záře lamp + světelný kruh na zemi (aditivně, 1 draw call) ----------
    {
      const gp = [], gc = [], gt = [], gi = [];
      lampHeads.forEach((h) => {
        // kruh na zemi (y 0.12), poloměr 7 m
        const R0 = 7.5, b0 = gp.length / 3;
        for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { gp.push(h.x + a * R0, 0.12, h.z + c * R0); gc.push(a, c); gt.push(0); }
        gi.push(b0, b0 + 2, b0 + 1, b0, b0 + 3, b0 + 2);
        // záře hlavy: billboard (rozvinutý ve vertex shaderu)
        const b1 = gp.length / 3;
        for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { gp.push(h.x, h.y - 0.05, h.z); gc.push(a, c); gt.push(1); }
        gi.push(b1, b1 + 1, b1 + 2, b1, b1 + 2, b1 + 3);
      });
      const g2 = new THREE.BufferGeometry();
      g2.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
      g2.setAttribute('aC', new THREE.Float32BufferAttribute(gc, 2));
      g2.setAttribute('aT', new THREE.Float32BufferAttribute(gt, 1));
      g2.setIndex(gi);
      const m2 = new THREE.ShaderMaterial({
        uniforms: { ...G, uCen: U.uCen },
        vertexShader: `${head}
          attribute vec2 aC; attribute float aT; uniform vec2 uCen; varying vec2 vC; varying float vT; varying vec3 vW;
          void main(){
            vC = aC; vT = aT; vec3 p = position;
            if (aT > 0.5) {
              vec3 f = normalize(uCamPos - p); vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), f)); vec3 u = cross(f, r);
              p += (r * aC.x + u * aC.y) * 0.9;
            }
            vW = p; float m = revealMask(uCen); if (m < 0.01) p = vec3(0.0, -1e4, 0.0);
            gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `${head}
          varying vec2 vC; varying float vT; varying vec3 vW;
          void main(){
            float PL = lampBrightness(4.0, 0.37);
            float r = length(vC);
            vec3 col;
            if (vT > 0.5) col = vec3(1.0, 0.72, 0.42) * (exp(-r * r * 9.0) * 1.6 + exp(-r * 3.5) * 0.25) * PL;
            else {
              float d = r * 7.5;
              col = vec3(1.0, 0.64, 0.32) * 0.30 * PL * exp(-d * d / 14.0) * (1.0 - smoothstep(0.8, 1.0, r));
            }
            col *= fogTransmit(vW);
            gl_FragColor = vec4(col, 1.0);
          }`,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true,
      });
      const glow = new THREE.Mesh(g2, m2); glow.frustumCulled = false; glow.renderOrder = 10; group.add(glow);
    }

    return {
      group,
      update(p) { group.visible = !(p.reveal !== undefined && p.reveal < 0); },
    };
  },
};
