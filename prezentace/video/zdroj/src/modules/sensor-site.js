// SKUTEČNÝ SENZOR V ZEMI (kroky 4 a 5): roh tř. 17. listopadu a U Reálky, profil 550.
//  • ULICE U SENZORU: vlastní povrch ze zaměření (data/site/sever.json) – mokrý tmavý asfalt s odlesky lamp, obrubníky,
//    chodníky, trávníky, přechod, osa, kulaté záplaty studeného asfaltu nad oběma senzory. Leží nad generickou zemí
//    (polygonOffset −6/−12), v otevřené jámě se nekreslí (cutHole). Rozsah u SITE_U0..SITE_U1, severní konec se rozpadá.
//  • ŘEZ (CUT_BOX z glsl.js): stěny a dno jámy hloubky 1,05 m s vrstvami vozovky (obrusná 4 cm, ložná 7 cm,
//    podkladní stmelená 16 cm, nestmelená štěrková 28 cm, zemina), tenká světlá linka horní hrany, měkké neutrální světlo zevnitř.
//    Jáma se otevírá stejným stíráním jako cutHole(): čelo u_f = u0 + (u1 − u0)·min(1.02·cut, 1); čelo je zároveň řezová stěna.
//  • SKLO: odebraný kus vozovky zůstává jako téměř neviditelná skleněná deska (Fresnel, tenká hrana).
//  • SENZORY: nízký válec Ø 0,12 m × 0,055 m, grafit se světlejším horním prstencem, bez nápisů. Západní (CUT_SENSOR) z půlky
//    ve stěně řezu, horní plocha v úrovni vozovky; východní (CUT_SENSOR2) jen záplata a svit na povrchu.
// Parametry (vše čistá funkce p, bez stavu):
//   p.cut 0..1   otevření řezu (globální uCut nastavuje main.js; tady jen čelo a viditelnost)
//   p.pulse 0..1 bílý pulz západního senzoru · p.pulse2 0..1 pulz východního · p.flow 0..1 klidný svit obou při hustém provozu
//   p.siteNear  (jen pro testy s director=0) přepíše near plane kamery, např. 0.25 jako režisér u nízkých záběrů
//               (bez toho má kamera near = 2 m a u kamery 0,36 m nad vozovkou ořízne celou spodní polovinu obrazu)
//   p.siteDebug (jen ladění) obarví stěny/dno/senzor plnými barvami
// 4 draw cally: povrch ulice (průhledný průchod, renderOrder 3.5 – až po vozovkách ground.js), jáma+obrubníky+senzor,
// sklo (12), aditivní záře (13). Pozor: základní zem ground.js (y = 0) cutHole nezná → jáma, dno a senzor dostávají
// hloubku průsečíku paprsku s rovinou otvoru (clipOnOpening) a mimo otvor se zahazují (seenThroughOpening).
export default {
  name: 'sensor-site',
  async create(ctx) {
    const { THREE, G, glsl, util } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const group = new THREE.Group(); group.name = 'sensor-site'; ctx.scene.add(group);

    const A = [750, 340], D = [0.502, -0.865], Rt = [0.865, 0.502];
    const W = (u, v) => [A[0] + u * D[0] + v * Rt[0], A[1] + u * D[1] + v * Rt[1]];
    const UV = (x, z) => { x -= A[0]; z -= A[1]; return [x * D[0] + z * D[1], x * Rt[0] + z * Rt[1]]; };
    const SITE_U0 = 358, SITE_U1 = 575, SV0 = -16, SV1 = 16;   // povrch ulice (u 358 navazuje na faculty-set, který končí v u 362)
    const FADE_U = 553;                                        // od tud dál se povrch rozpadá do generické země
    const CB = [75.5, 80.5, -3.95, -0.45];                       // = CUT_BOX v glsl.js (úprava D: řez je nakreslený před fakultou)
    const SEN = [80.5, -2.2], SEN2 = [80.5, 1.4];              // = CUT_SENSOR, CUT_SENSOR2
    const RY = 0.092;                                          // úroveň vozovky (= faculty-set, druh 1)
    const DEPTH = 1.05, SR = 0.075, SH = 0.07;                 // hloubka jámy, poloměr a výška senzoru

    const sever = await ctx.load('site/sever').catch(() => null);
    const LAMPS = await ctx.load('lamps').catch(() => []);

    // ---------- lampy v okolí → uniform pole ----------
    const lampArr = [];
    for (const l of LAMPS) {
      if (l[7] !== 1 && l[7] !== 2) continue;
      const [u, v] = UV(l[0], l[1]);
      const uUlice = u >= SITE_U0 - 40 && u <= SITE_U1 + 40, uRezu = u >= CB[0] - 90 && u <= CB[1] + 90;   // lampy u povrchu ulice u U Reálky a lampy kolem řezu
      if (!(uUlice || uRezu) || Math.abs(v) > 25) continue;
      const arm = l[7] === 1 ? 2.0 : 0.0, hy = l[7] === 1 ? l[2] - 0.35 : l[2] - 0.1;
      lampArr.push(new THREE.Vector4(l[0] + l[3] * arm, hy, l[1] + l[4] * arm, l[5] * 10 + l[6]));
    }
    const NL = Math.max(1, lampArr.length);
    const lampU = lampArr.length ? lampArr : [new THREE.Vector4(0, -1000, 0, 0)];

    // ================= 1) POVRCH ULICE =================
    const gP = [], gK = [];
    const Y = { 7: 0.074, 6: 0.077, 8: 0.080, 3: 0.083, 5: 0.086, 4: 0.086, 2: 0.089, 1: RY, 10: 0.098 };
    function clipRect(poly, u0 = SITE_U0, u1 = SITE_U1, v0 = SV0, v1 = SV1) {
      let out = poly;
      for (const [ax, val, sg] of [[0, u0, 1], [0, u1, -1], [1, v0, 1], [1, v1, -1]]) {
        const inp = out; out = [];
        for (let i = 0; i < inp.length; i++) {
          const a = inp[i], b = inp[(i + 1) % inp.length];
          const ia = (a[ax] - val) * sg >= 0, ib = (b[ax] - val) * sg >= 0;
          if (ia) out.push(a);
          if (ia !== ib) { const t = (val - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
        }
        if (out.length < 3) return null;
      }
      return out;
    }
    function fillPoly(poly, kind, clip = true) {
      let P = poly.map((p) => [p[0], p[1]]);
      if (P.length > 2 && P[0][0] === P[P.length - 1][0] && P[0][1] === P[P.length - 1][1]) P.pop();
      if (clip) P = clipRect(P); if (!P || P.length < 3) return;
      P = P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01; });
      if (P.length < 3) return;
      const y = Y[kind] ?? 0.085;
      let idx; try { idx = THREE.ShapeUtils.triangulateShape(P.map((p) => new THREE.Vector2(p[0], p[1])), []); } catch (e) { return; }
      const w = P.map((p) => { const q = W(p[0], p[1]); return [q[0], y, q[1]]; });
      for (const t of idx) for (const k of t) { gP.push(...w[k]); gK.push(kind); }
    }
    const rectUV = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    const bbox = (P) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [u, v] of P) { a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v); } return [a, b, c, d]; };
    const overlaps = (bb) => bb[1] > SITE_U0 && bb[0] < SITE_U1 && bb[3] > SV0 && bb[2] < SV1;
    function surfKind(s) {
      const k = (s.kind || '').toLowerCase(), c = (s.colour || '').toLowerCase();
      if (k === 'lawn' || k === 'verge' || k === 'island' || k === 'hedge') return 6;
      if (k === 'flowerbed') return 7;
      if (k === 'cyclepath') return c.includes('red') ? 4 : 5;
      if (k === 'busbay' || k === 'parking' || k === 'asphalt') return 2;
      if (k === 'gravel') return 8;
      if (k === 'sidewalk' || k === 'plaza') return 3;
      if (k === 'path') return c.includes('beige') || c.includes('gravel') ? 8 : 5;
      if (k === 'other') return c.includes('earth') || c.includes('construction') ? 8 : 6;
      return 3;
    }
    let KW = [], KE = [];
    if (sever) {                                               // bez zaměření nic nepřekrývat (zůstane generická země)
      fillPoly(rectUV(SITE_U0, SITE_U1, SV0, SV1), 6);
      for (const s of (sever.surfaces || [])) { if (!s.poly || s.poly.length < 3 || !overlaps(bbox(s.poly))) continue; const k = surfKind(s); if (k) fillPoly(s.poly, k); }
      for (const s of (sever.sideRoads || [])) { if (s.poly && overlaps(bbox(s.poly))) fillPoly(s.poly, 2); }
      const interpK = (K, u) => {
        for (let i = 0; i + 1 < K.length; i++) if (K[i][0] <= u && K[i + 1][0] >= u && K[i + 1][0] > K[i][0]) { const t = (u - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i][1] + (K[i + 1][1] - K[i][1]) * t; }
        return u < K[0][0] ? K[0][1] : K[K.length - 1][1];
      };
      const cutK = (K) => { const out = [[SITE_U0, interpK(K, SITE_U0)]]; for (const p of K) if (p[0] > SITE_U0 && p[0] < SITE_U1) out.push(p); out.push([SITE_U1, interpK(K, SITE_U1)]); return out; };
      const kw = sever.road?.kerbW || [], ke = sever.road?.kerbE || [];
      if (kw.length > 2 && ke.length > 2) { KW = cutK(kw); KE = cutK(ke); fillPoly([...KW, ...KE.slice().reverse()], 1, false); }
      const mark = (u0, u1, v0, v1) => fillPoly(rectUV(u0, u1, v0, v1), 10, false);
      for (let u = 362; u < 462; u += 9) mark(u, Math.min(u + 3, 462), -0.86, -0.74);   // přerušovaná osa
      mark(466, 490, -0.66, -0.54);                                                  // plná osa kolem přechodu (lane centres −2.6 / +1.45)
      for (let u = 500; u < SITE_U1; u += 9) mark(u, Math.min(u + 3, SITE_U1), -1.56, -1.44);
      mark(455, 469, 1.1, 1.22);                                                     // hrana podélných stání (východ)
      for (const u of [455, 460.5, 466]) mark(u, u + 0.12, 1.1, 4.8);
      for (const cr of (sever.crossings || [])) {
        if (!cr.poly || cr.kind !== 'zebra') continue; const bb = bbox(cr.poly); if (!overlaps(bb)) continue;
        const n = Math.max(2, Math.floor((bb[3] - bb[2] + 0.5) / 1.0)), off = (bb[3] - bb[2] - (n * 1.0 - 0.5)) / 2;
        for (let i = 0; i < n; i++) { const v = bb[2] + off + i * 1.0; mark(bb[0], bb[1], v, v + 0.5); }
      }
    }

    // ================= 2) JÁMA, OBRUBNÍKY, SENZOR (souřadnice ulice; čelo jámy se posouvá ve vertex shaderu) =================
    const pS = [], pN = [], pK = [];
    // vrchol: (u, v, y), normála v souřadnicích ulice (nu, nv, ny), druh, pohyblivý (1 = u se nahradí čelem u_f)
    const vx = (u, v, y, n, kind, mv) => { pS.push(u, v, y); pN.push(n[0], n[1], n[2]); pK.push(kind, mv); };
    const quad = (a, b, c, d, n, kind, mvs = [0, 0, 0, 0]) => { const q = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) vx(q[i][0], q[i][1], q[i][2], n, kind, mvs[i]); };
    const yT = RY, yB = RY - DEPTH, [u0, u1, v0, v1] = CB;
    // stěny s normálou dovnitř jámy; vrcholy v u1 jsou pohyblivé (sledují čelo)
    quad([u0, v1, yT], [u1, v1, yT], [u1, v1, yB], [u0, v1, yB], [0, -1, 0], 0, [0, 1, 1, 0]);   // daleká stěna = rovina řezu pruhem
    quad([u0, v0, yT], [u1, v0, yT], [u1, v0, yB], [u0, v0, yB], [0, 1, 0], 0, [0, 1, 1, 0]);    // blízká stěna
    quad([u0, v0, yT], [u0, v1, yT], [u0, v1, yB], [u0, v0, yB], [1, 0, 0], 0);                  // jižní čelo
    quad([u1, v0, yT], [u1, v1, yT], [u1, v1, yB], [u1, v0, yB], [-1, 0, 0], 0, [1, 1, 1, 1]);  // severní čelo = pohyblivé čelo řezu
    quad([u0, v0, yB], [u1, v0, yB], [u1, v1, yB], [u0, v1, yB], [0, 0, 1], 1, [0, 1, 1, 0]);    // dno
    // senzor: válec Ø 0,12 × 0,055 (horní plocha těsně pod úrovní vozovky, aby ji zavřená vozovka zakryla)
    {
      const NS = 40, yt = RY - 0.0006, yb = RY - SH;
      for (let i = 0; i < NS; i++) {
        const a0 = i / NS * Math.PI * 2, a1 = (i + 1) / NS * Math.PI * 2;
        const p0 = [SEN[0] + Math.cos(a0) * SR, SEN[1] + Math.sin(a0) * SR], p1 = [SEN[0] + Math.cos(a1) * SR, SEN[1] + Math.sin(a1) * SR];
        const am = (a0 + a1) / 2, n = [Math.cos(am), Math.sin(am), 0];
        quad([p0[0], p0[1], yt], [p1[0], p1[1], yt], [p1[0], p1[1], yb], [p0[0], p0[1], yb], n, 3);
        for (const [y, ny] of [[yt, 1], [yb, -1]]) { vx(SEN[0], SEN[1], y, [0, 0, ny], 3, 0); vx(p0[0], p0[1], y, [0, 0, ny], 3, 0); vx(p1[0], p1[1], y, [0, 0, ny], 3, 0); }
      }
    }
    // obrubníky (nízký betonový pás podél hran vozovky, jako faculty-set)
    const kerbLine = (K, side) => {
      for (let i = 0; i + 1 < K.length; i++) {
        const a = K[i], b = K[i + 1];
        if (a[1] * side >= 11.9 && b[1] * side >= 11.9) continue;                    // ústí U Reálky
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
        const ou = -(b[1] - a[1]) / L * side, ov = (b[0] - a[0]) / L * side;        // normála ven z vozovky
        const sg = ov * side < 0 ? -1 : 1, du = ou * sg * 0.2, dv = ov * sg * 0.2;
        const y0 = 0.07, y1 = 0.2;
        const P = (q, o, y) => [q[0] + du * o, q[1] + dv * o, y];
        const nIn = [-du / 0.2, -dv / 0.2, 0];
        quad(P(a, 0.15, y1), P(b, 0.15, y1), P(b, 1, y1), P(a, 1, y1), [0, 0, 1], 2);                // horní plocha
        quad(P(a, 0, y0), P(b, 0, y0), P(b, 0.15, y1), P(a, 0.15, y1), [nIn[0] * 0.8, nIn[1] * 0.8, 0.6], 2);   // líc ke vozovce
      }
    };
    if (KW.length) { kerbLine(KW, -1); kerbLine(KE, 1); }

    // ================= MATERIÁLY =================
    const U = {
      ...G, uL: { value: lampU }, uUf: { value: u0 }, uP1: { value: 0 }, uP2: { value: 0 }, uWipe: { value: 0 }, uDbg: { value: 0 },
    };
    const GL_CONST = `
      #define RY ${RY.toFixed(4)}
      #define PIT_DEPTH ${DEPTH.toFixed(3)}
      #define SITE_FADE_U ${FADE_U.toFixed(1)}
      #define SITE_U1 ${SITE_U1.toFixed(1)}
      const vec2 SA = vec2(${A[0].toFixed(1)}, ${A[1].toFixed(1)}); const vec2 SD = vec2(${D[0]}, ${D[1]}); const vec2 SRt = vec2(${Rt[0]}, ${Rt[1]});
      vec3 streetToWorld(vec3 s){ vec2 xz = SA + SD * s.x + SRt * s.y; return vec3(xz.x, s.z, xz.y); }
      uniform vec4 uL[${NL}]; uniform float uUf, uP1, uP2, uWipe, uDbg;
      vec3 lampCol(){ return mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.85, 0.66), 0.35); }
      void lampsAt(vec3 p, vec3 n, out float diff){
        diff = 0.0;
        for (int i = 0; i < ${NL}; i++){
          vec4 L = uL[i]; if (L.y < -100.0) continue;
          float cls = floor(L.w / 10.0 + 0.001), seed = L.w - cls * 10.0;
          float b = lampBrightness(cls, seed); if (b < 0.001) continue;
          vec3 d = L.xyz - p; float r2 = max(dot(d, d), 1e-3); vec3 l = d * inversesqrt(r2);
          float cone = 0.3 + 0.7 * smoothstep(0.2, 0.8, l.y);
          diff += b * cone * 150.0 / (r2 + 10.0) * (0.25 + 0.75 * max(dot(n, l), 0.0));
        }
      }
      float wetGlints(vec3 p, vec3 n, vec3 V){
        float s = 0.0;
        for (int i = 0; i < ${NL}; i++){
          vec4 L = uL[i]; if (L.y < -100.0) continue;
          float cls = floor(L.w / 10.0 + 0.001), seed = L.w - cls * 10.0;
          float b = lampBrightness(cls, seed); if (b < 0.001) continue;
          vec3 d = L.xyz - p; float r2 = max(dot(d, d), 1e-3); vec3 l = d * inversesqrt(r2);
          vec3 h = normalize(l + V); float nh = max(dot(n, h), 0.0);
          s += b * (pow(nh, 1400.0) * 7.0 + pow(nh, 160.0) * 0.5) / (1.0 + r2 * 0.0008);
        }
        return s;
      }
      vec3 ambientAt(vec3 n){
        vec3 night = vec3(0.08, 0.10, 0.17) * (0.55 + 0.45 * n.y);
        vec3 sky = vec3(0.30, 0.34, 0.42) * (0.55 + 0.45 * max(n.y, 0.0));
        vec3 sun = vec3(1.0, 0.93, 0.82) * 1.1 * max(dot(n, normalize(uSunDir)), 0.0) * smoothstep(-0.02, 0.12, uSunDir.y);
        return night * (1.0 - uDaylight) + (sky + sun) * uDaylight;
      }
      // je bod pod vozovkou vidět otvorem? (průsečík paprsku kamery s rovinou y = RY leží v otevřené části jámy)
      bool seenThroughOpening(vec3 w){
        vec3 d = w - uCamPos;
        if (w.y >= RY - 1e-4 || uCamPos.y <= RY || d.y > -1e-5) return true;
        vec3 p = uCamPos + d * ((RY - uCamPos.y) / d.y);
        vec2 q = streetUV(p.xz);
        return q.x >= CUT_BOX.x - 0.003 && q.x <= uUf + 0.003 && q.y >= CUT_BOX.z - 0.003 && q.y <= CUT_BOX.w + 0.003;
      }
    `;

    const GL_VS = `
      // Hloubka „na rovině otvoru“: jáma leží pod plochou základní zemí ground.js (y = 0, neprůhledná, bez cutHole).
      // Body pod úrovní vozovky dostanou hloubku průsečíku paprsku kamery s rovinou y = RY → jsou vidět jen otvorem,
      // nic, co je nad vozovkou (auto, obrubník), je nepřekryje špatně. Hloubka roviny je v obrazovce afinní → přesné.
      vec4 clipOnOpening(vec3 w, float bias){
        vec4 c = projectionMatrix * viewMatrix * vec4(w, 1.0);
        vec3 d = w - cameraPosition;
        if (w.y < RY && d.y < -1e-5 && cameraPosition.y > RY) {
          vec3 p2 = cameraPosition + d * clamp((RY - cameraPosition.y) / d.y, 0.0, 1.0);
          vec4 c2 = projectionMatrix * viewMatrix * vec4(p2, 1.0);
          c.z = (max(c2.z / c2.w, -0.998) - bias) * c.w;     // kamera těsně nad vozovkou: průsečík je blíž než přední ořezová rovina → nenechat geometrii oříznout (jinak na pár snímků zčerná)
        }
        return c;
      }
    `;

    // ---- povrch ulice (kopie vzhledu faculty-set: mokrý asfalt, odlesky lamp) + záplaty a svit senzorů ----
    const geoS = new THREE.BufferGeometry();
    geoS.setAttribute('position', new THREE.Float32BufferAttribute(gP, 3));
    geoS.setAttribute('aKind', new THREE.Float32BufferAttribute(gK, 1));
    const matS = new THREE.ShaderMaterial({
      uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12,   // průhledný průchod: kreslí se PO vozovkách ground.js (ty jsou průhledné, renderOrder ≤ 3)
      vertexShader: `${head}${GL_CONST} attribute float aKind; varying vec3 vW; varying float vK;
        void main(){ vW = position; vK = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `${head}${GL_CONST} varying vec3 vW; varying float vK;
        void main(){
          if (revealMask(vW.xz) < 0.01 || cutHole(vW) > 0.5) discard;
          vec2 uv = streetUV(vW.xz);
          // severní konec: rozpad do generické země (nepravidelný, ne rovná hrana)
          float fade = 1.0 - smoothstep(SITE_FADE_U, SITE_U1 - 1.0, uv.x + 6.0 * (vnoise(vW.xz * 0.35) - 0.5));
          if (fade < 0.004) discard;
          float kind = floor(vK + 0.5);
          vec3 V = normalize(uCamPos - vW);
          float fw = length(fwidth(uv)); float fine = 1.0 - smoothstep(0.03, 0.25, fw);
          float big = fbm(vW.xz * 0.06), n1 = vnoise(vW.xz * 1.3), n2 = vnoise(vW.xz * 7.0);
          vec3 alb; float wet = 0.0;
          // kulaté záplaty studeného asfaltu nad senzory (Ø 0,16 m)
          float r1 = length(uv - CUT_SENSOR), r2 = length(uv - CUT_SENSOR2);
          float fwp = max(fw, 1e-4);
          float pat = max(1.0 - smoothstep(0.08 - fwp, 0.08 + fwp, r1), 1.0 - smoothstep(0.08 - fwp, 0.08 + fwp, r2));
          float sq1 = (r1 - 0.08) / max(0.004, fwp), sq2 = (r2 - 0.08) / max(0.004, fwp);
          float seam = max(exp(-sq1 * sq1), exp(-sq2 * sq2));
          if (kind == 1.0) {
            float fine2 = 1.0 - smoothstep(0.004, 0.04, fw);
            float grain = (hash12(floor(uv * 55.0)) - 0.5) * 0.22 * fine2 + (vnoise(uv * 14.0) - 0.5) * 0.16 * fine;
            float damp = smoothstep(0.58, 0.78, fbm(vW.xz * 0.11 + 3.0)) * (0.6 + 0.4 * vnoise(vW.xz * 0.8));
            alb = mix(vec3(0.030, 0.031, 0.034), vec3(0.060, 0.060, 0.062), uDaylight) * (0.9 + 0.2 * big + grain) * (1.0 - 0.35 * damp);
            alb = mix(alb, mix(vec3(0.022, 0.022, 0.024), vec3(0.042, 0.042, 0.044), uDaylight) * (0.95 + 0.1 * n2), pat);   // čerstvější, tmavší a hladší
            alb *= 1.0 - 0.25 * seam;
            wet = mix(0.8 + 0.2 * damp, 0.25 + 0.5 * damp, uDaylight) * (1.0 - 0.25 * pat);
          } else if (kind == 2.0) { alb = vec3(0.045, 0.046, 0.048) * (0.85 + 0.25 * big); wet = 0.4 + 0.3 * n1;
          } else if (kind == 3.0) {
            alb = vec3(0.092, 0.091, 0.088) * (0.88 + 0.18 * big + 0.08 * n2);
            vec2 t = abs(fract(uv / vec2(0.6, 0.4)) - 0.5);
            alb *= 1.0 - 0.07 * smoothstep(0.43, 0.49, max(t.x, t.y)) * (1.0 - smoothstep(0.01, 0.06, fw)); wet = 0.3 + 0.25 * n1;
          } else if (kind == 4.0) { alb = vec3(0.12, 0.035, 0.028) * (0.85 + 0.2 * big + 0.08 * n2); wet = 0.3 + 0.2 * n1;
          } else if (kind == 5.0) { alb = vec3(0.075, 0.075, 0.078) * (0.85 + 0.25 * big); wet = 0.35 + 0.2 * n1;
          } else if (kind == 6.0) {
            alb = mix(vec3(0.030, 0.040, 0.022), vec3(0.050, 0.050, 0.030), big) * (0.75 + 0.3 * n2);
            alb = mix(alb, vec3(0.07, 0.045, 0.025), 0.35 * smoothstep(0.55, 0.8, vnoise(vW.xz * 2.2)));
          } else if (kind == 7.0) { alb = mix(vec3(0.025, 0.026, 0.018), vec3(0.045, 0.034, 0.022), n1) * (0.8 + 0.3 * big);
          } else if (kind == 8.0) { alb = vec3(0.14, 0.12, 0.095) * (0.85 + 0.2 * big + 0.08 * n2); wet = 0.15;
          } else { float paint = 0.82 + 0.18 * vnoise(vW.xz * 4.0); alb = vec3(0.30, 0.30, 0.29) * paint; wet = 0.35; }
          alb *= 1.0 - 0.35 * wet;
          bool road = kind == 1.0 || kind == 10.0;
          vec3 nn = vec3(0.0, 1.0, 0.0);
          if (road) {
            vec2 rp = vec2(vnoise(uv * vec2(1.2, 2.6)) - 0.5, vnoise(uv * vec2(1.2, 2.6) + 11.0) - 0.5) * 0.010
                    + vec2(vnoise(uv * 9.0) - 0.5, vnoise(uv * 9.0 + 5.0) - 0.5) * 0.006 * fine;
            nn = normalize(vec3(rp.x, 1.0, rp.y));
          }
          float diff; lampsAt(vW, nn, diff);
          vec3 Lc = lampCol();
          float hi = smoothstep(12.0, 45.0, uCamPos.y);
          float diffK = (kind == 6.0 || kind == 7.0) ? diff * 1.2 + 0.08 * sqrt(max(diff, 0.0)) : kind == 1.0 ? diff * mix(0.15, 1.0, hi) : kind == 3.0 ? diff * 0.6 : diff * 0.8;
          diffK *= 1.0 + 0.9 * hi;
          vec3 col = alb * (ambientAt(vec3(0.0, 1.0, 0.0)) * (1.0 + 0.6 * hi) + Lc * diffK) + alb * carLight(vW, nn);
          float fres = 0.04 + 0.96 * pow(1.0 - clamp(dot(nn, V), 0.0, 1.0), 5.0);
          if (road) col += Lc * wetGlints(vW, nn, V) * wet * (0.25 + 0.75 * fres) * (kind == 1.0 ? 1.0 : 0.5);
          col += wet * fres * (vec3(0.004, 0.006, 0.011) * (1.0 - uDaylight) + vec3(0.07, 0.08, 0.095) * uDaylight) * 0.6;
          col = applyFog(col, vW);
          // bílý svit senzorů prosvítá povrchem (bílá = data)
          float g1 = exp(-r1 * r1 / 0.06) * 0.35 + exp(-r1 * r1 / 0.004) * 0.9;
          float g2 = exp(-r2 * r2 / 0.06) * 0.35 + exp(-r2 * r2 / 0.004) * 0.9;
          col += vec3(0.92, 0.96, 1.0) * (g1 * uP1 + g2 * uP2) * mix(0.25, 0.5, uDaylight) * fogTransmit(vW);
          gl_FragColor = vec4(col, fade);
        }`,
    });
    const meshS = new THREE.Mesh(geoS, matS); meshS.renderOrder = 3.5; meshS.name = 'sensor-site-surface'; group.add(meshS);

    // ---- jáma: řez vrstvami vozovky + senzor + obrubníky ----
    const geoP = new THREE.BufferGeometry();
    geoP.setAttribute('position', new THREE.Float32BufferAttribute(pS, 3));   // (u, v, y) – svět počítá VS
    geoP.setAttribute('aNs', new THREE.Float32BufferAttribute(pN, 3));
    geoP.setAttribute('aK', new THREE.Float32BufferAttribute(pK, 2));
    geoP.boundingSphere = new THREE.Sphere(new THREE.Vector3(...(() => { const c = W(470, 0); return [c[0], 0, c[1]]; })()), 140);
    const matP = new THREE.ShaderMaterial({
      uniforms: U, side: THREE.DoubleSide,
      vertexShader: `${head}${GL_CONST}${GL_VS} attribute vec3 aNs; attribute vec2 aK; varying vec3 vW; varying vec3 vS; varying vec3 vN; varying vec3 vNs; varying float vK;
        void main(){
          vec3 s = position; if (aK.y > 0.5) s.x = uUf;
          vS = s; vK = aK.x; vNs = aNs;
          vW = streetToWorld(s);
          vec2 nxz = SD * aNs.x + SRt * aNs.y; vN = normalize(vec3(nxz.x, aNs.z, nxz.y));
          gl_Position = (aK.x < 1.5 || aK.x > 2.5) ? clipOnOpening(vW, aK.x > 2.5 ? 2e-5 : 0.0) : projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: `${head}${GL_CONST} varying vec3 vW; varying vec3 vS; varying vec3 vN; varying vec3 vNs; varying float vK;
        // kamínky v řezu: buňková mřížka, v každé buňce (s pravděpodobností dens) jeden oblý kámen; vrací krytí, sh = odstín
        float stones(vec2 p, float cell, float rmin, float rmax, float dens, float seed, float fw, out float sh){
          vec2 g = floor(p / cell); float best = 0.0; sh = 0.5;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
            vec2 c = g + vec2(float(i), float(j));
            if (hash12(c + seed * 1.7) > dens) continue;
            vec2 h = hash22(c + seed);
            vec2 q = p - (c + 0.15 + 0.7 * h) * cell;
            float r = mix(rmin, rmax, hash12(c * 1.31 + seed));
            q.x *= mix(0.7, 1.0, h.y); q.y *= mix(1.0, 1.3, h.x);
            float rr = r * (0.82 + 0.36 * vnoise(q / r * 1.4 + h * 17.0));   // nepravidelný obrys (kamenivo, ne bubliny)
            float m = 1.0 - smoothstep(rr - fw, rr + fw, length(q));
            if (m > best){ best = m; sh = hash12(c + seed * 3.1); }
          }
          return best;
        }
        // albedo řezu: s = poloha podél stěny [m], d = hloubka pod povrchem [m]
        vec3 sectionAlb(vec2 sp, float d, float fw){
          float sh;
          vec3 c;
          float e1 = 0.04, e2 = 0.11, e3 = 0.27, e4 = 0.55;
          vec2 p = vec2(sp.x, d);
          if (d < e1) {                // obrusná vrstva: téměř černá, jemné světlé zrno
            c = vec3(0.014, 0.014, 0.016);
            float m = stones(p, 0.010, 0.0014, 0.0028, 0.6, 1.0, fw, sh);
            c = mix(c, vec3(0.028 + 0.022 * sh), m);
          } else if (d < e2) {         // ložná vrstva: tmavě šedá
            c = vec3(0.050, 0.050, 0.052);
            float m = stones(p, 0.016, 0.0028, 0.0055, 0.6, 2.0, fw, sh);
            c = mix(c, vec3(0.060 + 0.02 * sh), m);
          } else if (d < e3) {         // podkladní stmelená: středně šedá s viditelným kamenivem
            c = vec3(0.105, 0.104, 0.102);
            float m = stones(p, 0.03, 0.005, 0.011, 0.6, 3.0, fw, sh);
            c = mix(c, vec3(0.105, 0.104, 0.10) * (0.78 + 0.4 * sh), m);
          } else if (d < e4) {         // nestmelená štěrková: světlejší teplá šeď, hrubší kameny
            c = vec3(0.215, 0.195, 0.165);
            float m = stones(p, 0.065, 0.010, 0.024, 0.5, 4.0, fw, sh);
            float rim = stones(p, 0.065, 0.0115, 0.0255, 0.5, 4.0, fw, sh);
            c = mix(c, vec3(0.17, 0.155, 0.13), (rim - m) * 0.45);
            c = mix(c, vec3(0.215, 0.198, 0.17) * (0.78 + 0.38 * sh), m);
          } else {                     // zemina: tmavě hnědá, slabé vrstvení, pár kamenů
            float strata = 0.5 + 0.5 * sin((d + 0.04 * vnoise(vec2(sp.x * 1.5, d * 3.0))) * 38.0);
            c = vec3(0.062, 0.040, 0.025) * (0.88 + 0.16 * strata + 0.12 * (vnoise(p * 9.0) - 0.5));
            float m = stones(p, 0.16, 0.010, 0.022, 0.22, 5.0, fw, sh);
            c = mix(c, vec3(0.07, 0.062, 0.052) * (0.8 + 0.4 * sh), m);
          }
          // tenká tmavší linka na rozhraní vrstev (technická ilustrace)
          float bd = min(min(abs(d - e1), abs(d - e2)), min(abs(d - e3), abs(d - e4)));
          c *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, fw * 1.2, bd));
          return c;
        }
        void main(){
          if (revealMask(vW.xz) < 0.01) discard;
          float kind = floor(vK + 0.5);
          vec3 n = normalize(vN); vec3 V = normalize(uCamPos - vW);
          vec3 col;
          if (kind < 1.5) {
            if (uCut <= 0.001) discard;
            if (dot(n, uCamPos - vW) < 0.0 || !seenThroughOpening(vW)) discard;   // vnější strany stěn a nic mimo otvor
            float d = max(RY - vS.z, 0.0);
            vec2 sp = abs(vNs.x) > 0.5 ? vec2(vS.y, 0.0) : vec2(vS.x, 0.0);
            float fw = max(length(fwidth(vS)), 1e-4);
            vec3 alb;
            if (kind > 0.5) {           // dno: zemina při pohledu shora
              float sh; vec2 p = vS.xy;
              alb = vec3(0.045, 0.030, 0.019) * (0.85 + 0.3 * vnoise(p * 6.0));   // dno o tón tmavší než stěny → roh jámy je čitelný
              alb *= 0.9 + 0.1 * vnoise(p * 23.0);
            } else {
              alb = sectionAlb(sp, d, fw);
              // vyvrtaný otvor senzoru vyplněný studeným asfaltem (v rovině řezu kolem senzoru)
              if (vNs.y < -0.5) {
                float du = abs(vS.x - CUT_SENSOR.x);
                float hole = (1.0 - smoothstep(0.08 - fw, 0.08 + fw, du)) * (1.0 - smoothstep(0.075 - fw, 0.075 + fw, d));
                alb = mix(alb, vec3(0.024, 0.024, 0.026) * (0.9 + 0.2 * hash12(floor(vS.xz * 300.0))), hole);
              }
            }
            // světlo: měkká neutrální záře zevnitř (od dna nahoru), ambient s útlumem do hloubky, světlomety, pulz senzoru
            float dn = clamp(d / PIT_DEPTH, 0.0, 1.0);
            vec3 inner = vec3(0.92, 0.95, 1.0) * mix(0.6, 1.0, dn * dn) * mix(0.9, 0.5, uDaylight);
            vec3 amb = ambientAt(n) * (0.15 + 0.85 * exp(-d * 4.0)) * mix(1.0, 0.42, uDaylight);   // jáma: do hloubky stín, ve dne nesmí vybělet
            vec3 Ps = streetToWorld(vec3(CUT_SENSOR.x, CUT_SENSOR.y - 0.07, RY - 0.03));
            vec3 ls = Ps - vW; float rs2 = dot(ls, ls);
            float sI = max(uP1, 0.0);
            vec3 sens = vec3(0.92, 0.96, 1.0) * sI * 0.16 / (rs2 + 0.02) * (0.35 + 0.65 * max(dot(n, ls * inversesqrt(max(rs2, 1e-6))), 0.0));
            col = alb * (inner + amb + carLight(vW, n) * 0.6 + sens);
            // tenká světlá linka horní hrany otvoru
            if (kind < 0.5) {
              float edge = 1.0 - smoothstep(0.0022, 0.0022 + fw * 1.2, d);
              col = mix(col, vec3(0.16, 0.165, 0.17) * mix(1.0, 1.6, uDaylight), edge * 0.85);
            }
          } else if (kind < 2.5) {     // obrubník
            float diff; lampsAt(vW, n, diff);
            vec3 alb = vec3(0.10, 0.10, 0.098) * (0.85 + 0.2 * vnoise(vW.xz * 3.0));
            col = alb * (ambientAt(n) + lampCol() * diff + carLight(vW, n));
          } else {                     // senzor: grafitové pouzdro, světlejší horní prstenec, bílé jádro při pulzu
            if (uCut <= 0.001 || cutHole(vec3(vW.x, RY, vW.z)) < 0.5 && vS.y < CUT_SENSOR.y) discard;
            if (vS.y > CUT_SENSOR.y + 0.0005 || dot(n, uCamPos - vW) < 0.0 || !seenThroughOpening(vW)) discard;   // půlka ve stěně a odvrácené plochy (hloubka je na rovině otvoru)
            vec2 q = vS.xy - CUT_SENSOR; float r = length(q);
            float fw = max(length(fwidth(vS.xy)), 1e-4);
            vec3 alb = vec3(0.046, 0.047, 0.05);
            float top = step(0.5, vNs.z);
            // z boku: světlejší hrana horního prstence (tenký proužek pod povrchem) → váleček je čitelný i bez pulzu
            float fwy = max(fwidth(vS.z), 1e-4);
            float bevel = (1.0 - top) * (1.0 - smoothstep(0.005 - fwy, 0.005 + fwy, RY - vS.z));
            alb = mix(alb, vec3(0.15, 0.155, 0.16), bevel);
            float ring = top * smoothstep(0.044 - fw, 0.044 + fw, r) * (1.0 - smoothstep(0.057 - fw, 0.057 + fw, r));
            alb = mix(alb, vec3(0.16, 0.165, 0.17), ring);
            float sI = max(uP1, 0.0);
            vec3 Ps = streetToWorld(vec3(CUT_SENSOR.x, CUT_SENSOR.y - 0.15, RY + 0.05));
            vec3 l = normalize(Ps - vW);
            col = alb * (vec3(0.9, 0.93, 1.0) * mix(1.4, 0.4, uDaylight) * (0.5 + 0.5 * max(dot(n, l), 0.0)) + ambientAt(n) * 0.6 + carLight(vW, n));
            col += vec3(0.05) * pow(max(dot(reflect(-V, n), l), 0.0), 24.0) * (1.0 - uDaylight);   // jemný lesk pouzdra
            // pulz: jádro (vnitřní kruh horní plochy) zbělá, pouzdro jemně prosvítí
            float core = top * (1.0 - smoothstep(0.040 - fw, 0.040 + fw, r));
            col += vec3(0.94, 0.97, 1.0) * sI * (core * 9.0 + ring * 2.0 + (1.0 - top) * 0.9);
          }
          col = applyFog(col, vW);
          if (uDbg > 0.5) col = kind > 2.5 ? vec3(1.0, 0.0, 1.0) : kind > 0.5 ? vec3(0.0, 0.3, 0.0) : abs(vNs.x) > 0.5 ? vec3(0.3, 0.0, 0.0) : vNs.y < 0.0 ? vec3(0.0, 0.0, 0.4) : vec3(0.3, 0.3, 0.0);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const meshP = new THREE.Mesh(geoP, matP); meshP.name = 'sensor-site-pit'; meshP.frustumCulled = false; group.add(meshP);

    // ---- skleněná deska nad otevřenou částí ----
    const geoG = new THREE.BufferGeometry();
    {
      const P = [], K = [];
      const g = (u, v, mv) => { P.push(u, v, RY + 0.0012); K.push(mv); };
      for (const [u, v, mv] of [[u0, v0, 0], [u1, v0, 1], [u1, v1, 1], [u0, v0, 0], [u1, v1, 1], [u0, v1, 0]]) g(u, v, mv);
      geoG.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      geoG.setAttribute('aMv', new THREE.Float32BufferAttribute(K, 1));
    }
    const matG = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, side: THREE.DoubleSide,
      vertexShader: `${head}${GL_CONST} attribute float aMv; varying vec3 vW; varying vec3 vS;
        void main(){ vec3 s = position; if (aMv > 0.5) s.x = uUf; vS = s; vW = streetToWorld(s); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: `${head}${GL_CONST} varying vec3 vW; varying vec3 vS;
        void main(){
          if (uCut <= 0.001) discard;
          vec3 V = normalize(uCamPos - vW); vec3 n = vec3(0.0, 1.0, 0.0);
          float c = clamp(V.y, 0.0, 1.0);
          float F = 0.02 + 0.98 * pow(1.0 - c, 5.0);
          F = min(F, 0.3) * 0.32;                                    // nesmí zakrýt řez
          vec3 sky = uFogColor * mix(2.2, 0.25, uDaylight) + vec3(0.03, 0.035, 0.04) * uDaylight;
          vec3 refl = sky * F + lampCol() * wetGlints(vW, n, V) * 0.035 * (0.3 + F);
          float fw = max(length(fwidth(vS.xy)), 1e-4);
          float e = min(min(vS.x - CUT_BOX.x, uUf - vS.x), min(vS.y - CUT_BOX.z, CUT_BOX.w - vS.y));
          float line = 1.0 - smoothstep(0.003, 0.003 + fw * 1.5, e);
          vec3 lc = vec3(0.10, 0.105, 0.11) * mix(1.0, 1.8, uDaylight);
          vec3 em = (refl + lc * line * 0.35) * fogTransmit(vW);
          gl_FragColor = vec4(em, clamp(0.03 + F * 0.6 + line * 0.25, 0.0, 1.0));
        }`,
    });
    const meshG = new THREE.Mesh(geoG, matG); meshG.renderOrder = 12; meshG.frustumCulled = false; meshG.name = 'sensor-site-glass'; group.add(meshG);

    // ---- aditivní záře: halo obou senzorů (billboard) + světelná linka na čele stírání ----
    const geoH = new THREE.BufferGeometry();
    {
      const P = [], K = [];
      const q = (kind) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(x, y, 0); K.push(kind); } };
      q(0); q(1); q(2);
      geoH.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      geoH.setAttribute('aH', new THREE.Float32BufferAttribute(K, 1));
    }
    const matH = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: `${head}${GL_CONST}${GL_VS} attribute float aH; varying vec2 vQ; varying float vH; varying vec3 vW;
        void main(){
          vQ = position.xy; vH = aH;
          vec3 w;
          if (aH < 1.5) {               // halo senzoru: billboard přitažený ke kameře, aby ho neuřízla stěna
            vec3 c = aH < 0.5 ? streetToWorld(vec3(CUT_SENSOR.x, CUT_SENSOR.y - 0.06, RY - 0.02)) : streetToWorld(vec3(CUT_SENSOR2.x, CUT_SENSOR2.y, RY + 0.03));
            vec3 toC = uCamPos - c; float dc = length(toC); toC /= max(dc, 1e-3);
            c += toC * min(0.35, dc * 0.3);
            vec3 rgt = normalize(cross(vec3(0.0, 1.0, 0.0), toC) + vec3(1e-4, 0.0, 0.0)); vec3 up = normalize(cross(toC, rgt));
            float R = aH < 0.5 ? 0.55 : 0.45;
            w = c + (rgt * position.x + up * position.y) * R;
          } else {                      // čelo stírání: svislý pásek v rovině u = u_f přes celou šířku jámy
            float v = mix(CUT_BOX.z - 0.04, CUT_BOX.w + 0.04, position.x * 0.5 + 0.5);
            float y = RY + position.y * 0.07;
            w = streetToWorld(vec3(uUf + 0.002, v, y));
          }
          vW = w;
          gl_Position = clipOnOpening(w, 3e-5); }`,
      fragmentShader: `${head}${GL_CONST} varying vec2 vQ; varying float vH; varying vec3 vW;
        void main(){
          float a;
          if (vH < 1.5) {
            float I = vH < 0.5 ? uP1 : uP2;
            float r2 = dot(vQ, vQ);
            a = I * (exp(-r2 * 7.0) * 0.30 + exp(-r2 * 60.0) * 0.6) * (1.0 - smoothstep(0.8, 1.0, sqrt(r2)));
          } else {
            float y = vQ.y; float ends = 1.0 - smoothstep(0.85, 1.0, abs(vQ.x));
            a = uWipe * ends * (exp(-y * y * 900.0) * 1.6 + exp(-y * y * 30.0) * 0.12);
          }
          if (a < 0.002) discard;
          gl_FragColor = vec4(vec3(0.93, 0.96, 1.0) * a * fogTransmit(vW), 1.0);
        }`,
    });
    const meshH = new THREE.Mesh(geoH, matH); meshH.renderOrder = 13; meshH.frustumCulled = false; meshH.name = 'sensor-site-glow'; group.add(meshH);

    const tris = gP.length / 9 + pS.length / 9;
    return {
      group, stats: { tris, draws: 4, lamps: lampArr.length },
      update(p) {
        const cut = util.clamp(p.cut ?? 0), flow = util.clamp(p.flow ?? 0);
        const cy = p.cam && p.cam.pos ? p.cam.pos[1] : 0;
        group.visible = (p.reveal === undefined || p.reveal >= 0) && cy < 1500;
        U.uUf.value = u0 + (u1 - u0) * Math.min(1, cut * 1.02);
        U.uP1.value = Math.max(util.clamp(p.pulse ?? 0), flow * 0.6);
        U.uP2.value = Math.max(util.clamp(p.pulse2 ?? 0), flow * 0.6);
        U.uDbg.value = p.siteDebug ? 1 : 0;
        U.uWipe.value = util.smooth(cut / 0.04) * (1 - util.smooth((cut - 0.9) / 0.08));
        const open = cut > 0.001;
        meshP.visible = true;                     // obrubníky jsou v téže síti; stěny a senzor se při zavřeném řezu zahodí ve shaderu
        meshG.visible = open;
        meshH.visible = false;                    // S1: žádné zářící halo (svit senzoru kreslí faculty-set.js přímo ve vozovce)
        if (p.siteNear && ctx.camera) { ctx.camera.near = p.siteNear; ctx.camera.updateProjectionMatrix(); }   // jen pro testy s director=0
      },
    };
  },
};
