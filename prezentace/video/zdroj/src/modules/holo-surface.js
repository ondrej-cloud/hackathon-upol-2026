// HOLO-SURFACE – krok 2 příběhu: „Matematický model předpoví provoz v každé ulici.“
// Holografická 3D plocha predikce nad městem: X = hodina dne 0–24, Z = dny (naměřený týden PO..NE + 3 týdny předpovědi),
// Y = intenzita provozu ze SKUTEČNÉHO týdenního průběhu (ctx.project.weekProfile).
// Části (10 draw calls): podkladová mřížka s tmavým podkladem · průsvitná plocha (+ 2 slupky intervalu spolehlivosti, instancováno)
// · záclony/svislice pod hřebeny + světelná rovina projekce · hřebenové čáry (screen-space pásky; také osa Y a prstence jádra)
// · body měření senzorů · popisky (jeden atlas, billboard ve vertex shaderu) · jádro modelu (koule + částice) · paprsky do města · zásahy lamp.
// Parametry: p.holo, p.holoHarm, p.holoForecast, p.holoProject, p.beams (jádro), p.t (jemný pohyb – deterministicky).

export default {
  name: 'holo-surface',
  async create(ctx) {
    const { THREE, G, C, glsl, util } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const group = new THREE.Group(); group.name = 'holo-surface'; ctx.scene.add(group);

    // ---------- rozvržení ----------
    const [CX, CY, CZ] = C.HOLO_CENTER, [SX, SY, SZ] = C.HOLO_SIZE;
    const X0 = CX - SX / 2, X1 = CX + SX / 2, BASEY = CY - SY / 2, ZN = CZ + SZ / 2, NROW = 28, DZ = SZ / (NROW - 1);
    const ZF = ZN - SZ;
    const NS = 24 * 6 + 1;                       // vzorky po 10 minutách
    const holoY = (h) => BASEY + 4 + h * SY * 0.95;
    const col = (k, s = 1) => new THREE.Vector3(C.COL[k][0] * s, C.COL[k][1] * s, C.COL[k][2] * s);

    // ---------- data: 4 úrovně vyhlazení (model se „učí“) ----------
    const wp = (hw) => ctx.model.weekProfile(hw);
    const blur = (hw, s) => { let a = 0, n = 0; for (let o = -3 * s; o <= 3 * s; o += 0.25) { const g = Math.exp(-0.5 * (o / s) ** 2); a += wp(hw + o) * g; n += g; } return a / n; };
    let wmean = 0; for (let i = 0; i < 168; i++) wmean += wp(i + 0.5); wmean /= 168;
    // per den týdne (dow) a vzorek: [L0 rozmazaný blob, L1 typ dne, L2 jemně vyhlazeno, L3 skutečnost]
    const DOW = [];
    const b5 = [], b25 = [], b1 = [];
    for (let d = 0; d < 7; d++) { b5.push([]); b25.push([]); b1.push([]); for (let i = 0; i < NS; i++) { const hw = d * 24 + i / 6; b5[d].push(blur(hw, 5)); b25[d].push(blur(hw, 2.2)); b1[d].push(blur(hw, 0.9)); } }
    for (let d = 0; d < 7; d++) {
      const rows = [];
      for (let i = 0; i < NS; i++) {
        let avg5 = 0; for (let e = 0; e < 7; e++) avg5 += b5[e][i]; avg5 /= 7;
        const we = d >= 5; let t25 = 0; const set = we ? [5, 6] : [0, 1, 2, 3, 4]; for (const e of set) t25 += b25[e][i]; t25 /= set.length;
        const L0 = 0.55 * wmean + 0.45 * avg5, L1 = t25, L2 = b1[d][i], L3 = wp(d * 24 + i / 6);
        rows.push([L0, L1, L2, L3]);
      }
      DOW.push(rows);
    }
    // 28 řádků: týden 0 = naměřený, 1..3 = předpověď s drobnou deterministickou odchylkou
    const LV = [];
    for (let r = 0; r < NROW; r++) {
      const d = r % 7, rows = [];
      for (let i = 0; i < NS; i++) {
        const v = DOW[d][i].slice();
        if (r >= 7) { const f = 1 + 0.035 * Math.sin(r * 2.31 + i * 0.071) + 0.022 * Math.sin(r * 0.93 - i * 0.19) + 0.02 * (util.hash1(r) - 0.5);
          for (let k = 1; k < 4; k++) v[k] = util.clamp(v[k] * (k === 1 ? 1 + (f - 1) * 0.4 : f), 0, 1); }
        rows.push(v);
      }
      LV.push(rows);
    }
    const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
    const lvAt = (rf, i) => { const r = Math.min(Math.floor(rf), NROW - 2), t = rf - r, R = (k) => LV[Math.max(0, Math.min(NROW - 1, k))][i];
      const a = R(r - 1), b = R(r), c = R(r + 1), e = R(r + 2); return [0, 1, 2, 3].map(k => util.clamp(cr(a[k], b[k], c[k], e[k], t), 0, 1)); };

    // ---------- sdílené uniformy a GLSL ----------
    const U = {
      uX0: { value: X0 }, uSX: { value: SX }, uBaseY: { value: BASEY }, uSY: { value: SY }, uZN: { value: ZN }, uDZ: { value: DZ },
      uB: { value: 0 }, uH: { value: 1 }, uF: { value: 0 }, uP: { value: 0 }, uSheetZ: { value: ZN }, uSheetA: { value: 0 }, uSweep: { value: -1 },
      uCoreV: { value: 0 }, uBeams: { value: 0 }, uT: { value: 0 }, uCore: { value: new THREE.Vector3(...C.CORE) },
      cData: { value: col('data') }, cDeep: { value: col('dataDeep') }, cModel: { value: col('model') }, cLight: { value: col('light') }, cHot: { value: col('lightHot') },
    };
    const HOLO = /* glsl */`
uniform float uX0, uSX, uBaseY, uSY, uZN, uDZ, uB, uH, uF, uP, uSheetZ, uSheetA, uSweep, uCoreV, uBeams, uT;
uniform vec3 uCore, cData, cDeep, cModel, cLight, cHot;
float sq(float x){ return x * x; }
float holoY(float h){ return uBaseY + 4.0 + h * uSY * 0.95; }
float stag(float p, float i, float n, float ov){ float w = 1.0 / (1.0 + (n - 1.0) * (1.0 - ov)); return clamp((p - i * w * (1.0 - ov)) / w, 0.0, 1.0); }
float buildObs(){ return clamp((uB - 0.24) / 0.58, 0.0, 1.0); }
float foreA(){ return smoothstep(0.35, 0.8, uB); }
// postup "kreslení" řádku r (0..27) zleva doprava: 0 = nic, 1 = celý řádek
float growAt(float r){ if (r <= 6.0) return stag(buildObs(), clamp(r, 0.0, 6.0), 7.0, 0.55); return clamp(6.0 + uF * 22.0 - r, 0.0, 1.0); }
// úrovně detailu modelu: L0 blob → L3 skutečný průběh
float hBlend(vec4 L){ float x = clamp(uH, 0.0, 1.0) * 3.0; float a = smoothstep(0.0, 1.0, x), b = smoothstep(1.0, 2.0, x), c = smoothstep(2.0, 3.0, x);
  return mix(mix(mix(L.x, L.y, a), L.z, b), L.w, c); }
// barvy z ctx.C: naměřený týden = chladně bílá (data), předpověď = teplá (model)
vec3 rowCol(float r){ float f = clamp((r - 6.5) / 20.0, 0.0, 1.0); vec3 obs = cData; vec3 fc = mix(cData, cModel, 0.8 + 0.2 * f);
  return mix(obs, fc, smoothstep(6.2, 7.0, r)); }
// výška → barva: nízko tmavá ocel, střed data/model, špičky (dopravní špička) jantar lamp
vec3 heightCol(float h, float isF){ vec3 c = mix(cDeep, mix(cData, cModel, isF), smoothstep(0.04, 0.5, h)); return mix(c, cLight, smoothstep(0.7, 0.95, h) * 0.9); }
// "kde senzor není, odhadne to model": plocha prorůstá mezi měřenými body (deterministický šum v souřadnicích hodina × řádek)
float fillGrow(float u, float r){ float n = 0.65 * vnoise(vec2(u * 20.0, r * 1.3)) + 0.35 * vnoise(vec2(u * 53.0 + 7.0, r * 3.1)); return smoothstep(n - 0.1, n + 0.02, clamp(uH, 0.0, 1.0) * 1.2 - 0.05); }
// projekce: světelná rovina putuje přes plochu; za ní je předpověď "předaná" městu (jantarový nádech)
float sheetBand(float z){ float d = (z - uSheetZ) / 16.0; return exp(-d * d) * uSheetA; }
float passed(float z){ return smoothstep(uSheetZ - 20.0, uSheetZ + 30.0, z) * step(0.0, uSweep); }
`;
    const HOLO_STAGE = { v: /* glsl */`
float pxSize(vec3 p){ return 2.0 * distance(p, uCamPos) / (projectionMatrix[1][1] * uResolution.y) * (uResolution.y / 1080.0); }
`, f: /* glsl */`
float aaLine(float x, float wpx){ float d = abs(fract(x + 0.5) - 0.5); float fw = max(fwidth(x), 1e-5); return (1.0 - smoothstep(0.5 * wpx * fw, 0.5 * wpx * fw + fw, d)) * (1.0 - smoothstep(0.18, 0.4, fw)); }
` };
    const mk = (o) => new THREE.ShaderMaterial({ uniforms: { ...G, ...U, ...(o.uniforms || {}) }, transparent: true, depthWrite: false, depthTest: true,
      blending: o.blending ?? THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: head + HOLO + HOLO_STAGE.v + o.vs, fragmentShader: head + HOLO + HOLO_STAGE.f + o.fs, ...(o.extra || {}) });
    const addMesh = (m, order) => { m.frustumCulled = false; m.renderOrder = order; group.add(m); return m; };

    // =====================================================================================
    // 1) Podkladová mřížka + tmavý průsvitný podklad (premultiplied: ztmaví město pod hologramem a přičte čáry)
    // =====================================================================================
    const gridGeo = new THREE.PlaneGeometry(SX + 260, SZ + 200, 1, 1).rotateX(-Math.PI / 2).translate(CX - 40, BASEY, CZ + 30);
    const gridMat = mk({
      blending: THREE.CustomBlending,
      extra: { blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation },
      vs: `varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fs: `varying vec3 vW;
      void main(){
        float u = (vW.x - uX0) / uSX, r = (uZN - vW.z) / uDZ;
        float gb = clamp(uB / 0.32, 0.0, 1.0);
        // kreslení mřížky: diagonální čelo od blízkého levého rohu
        float sweep = u * 0.7 + r / 27.0 * 0.3;
        float on = 1.0 - smoothstep(gb * 1.15 - 0.06, gb * 1.15, sweep);
        float front = exp(-sq((sweep - gb * 1.15 + 0.03) / 0.008)) * step(gb, 0.999);
        float inU = step(0.0, u) * step(u, 1.0), inR = step(-0.5, r) * step(r, 27.5);
        float rIn = inR * smoothstep(-0.5, 0.0, r) ;
        float fA = foreA() * smoothstep(-0.5, 0.5, 6.5 + uF * 22.0 - r); // řádky předpovědi se ukazují s předpovědí
        float rowVis = r < 6.5 ? 1.0 : fA;
        float hr = u * 24.0;
        float lHour = aaLine(hr, 1.0) * 0.16, lMaj = aaLine(hr / 6.0, 1.3) * 0.45;
        float lRow = aaLine(r, 1.0) * 0.16 * rowVis;
        float lWeek = aaLine((r + 0.5) / 7.0, 1.4) * 0.5 * step(0.0, r) * step(r, 27.0);
        float lines = (lHour + lMaj) * inR * rowVis + lRow * inU + lWeek * inU * mix(1.0, fA, step(7.0, r));
        // rám a ticky na blízké hraně
        float frame = (aaLine(u, 1.6) + aaLine(u - 1.0, 1.6) * 0.6) * step(-0.5, r) * step(r, 27.5) * rowVis * 0.5;
        float nearEdge = aaLine((r + 0.5), 2.0) * step(-0.01, u) * step(u, 1.01);
        float tickZ = step(-1.25, r) * step(r, -0.5), tickZM = step(-1.8, r) * step(r, -0.5);
        float ticks = aaLine(hr, 1.4) * tickZ * 0.9 + aaLine(hr / 6.0, 2.2) * tickZM * 1.2;
        // jemné mikro-tečky v buňkách (detail)
        vec2 cell = vec2(hr * 4.0, r * 2.0);
        float dots = 0.0;
        { vec2 f = abs(fract(cell) - 0.5); float fw = max(fwidth(cell.x), fwidth(cell.y)); dots = (1.0 - smoothstep(0.0, 1.6 * fw, max(f.x, f.y) > 0.0 ? length(f) : 1.0)) * (1.0 - smoothstep(0.08, 0.2, fw)) * inU * inR * rowVis * 0.12; }
        float I = (lines * 1.0 + frame * 1.1 + nearEdge * 1.0 + ticks + dots) * on;
        vec3 c = cData * I * 0.16 + cData * front * 0.15 * inU * inR;
        // projekční rovina se otiskne do mřížky
        c += cData * sheetBand(vW.z) * inU * inR * 0.3;
        c = mix(c, c * 0.6 + cLight * (lines + frame) * 0.3, passed(vW.z) * inU * inR * 0.6);
        // tmavý podklad (jen uvnitř rámu, měkký okraj)
        float bx = smoothstep(-0.06, 0.02, u) * smoothstep(1.06, 0.98, u), bz = smoothstep(-2.4, -0.6, r) * smoothstep(29.0, 27.5, r);
        float back = bx * bz * 0.62 * smoothstep(0.0, 0.35, uB) * mix(1.0, 0.75, step(6.5, r) * (1.0 - fA));
        float ft = fogTransmit(vW);
        c *= smoothstep(0.0, 0.08, uB) * ft;
        gl_FragColor = vec4(c, back * ft);
      }`,
    });
    const gridMesh = addMesh(new THREE.Mesh(gridGeo, gridMat), 16);

    // =====================================================================================
    // 2) Plocha predikce (instancovaná 3×: střed + horní/dolní slupka intervalu spolehlivosti)
    // =====================================================================================
    const SUBR = 6, NR = (NROW - 1) * SUBR + 1;
    const sPos = new Float32Array(NS * NR * 3), sLv = new Float32Array(NS * NR * 4);
    for (let j = 0; j < NR; j++) { const rf = j / SUBR; for (let i = 0; i < NS; i++) { const k = j * NS + i, lv = lvAt(rf, i);
      sPos[k * 3] = i / (NS - 1); sPos[k * 3 + 1] = rf; sPos[k * 3 + 2] = 0; sLv.set(lv, k * 4); } }
    const sIdx = new Uint32Array((NS - 1) * (NR - 1) * 6); { let q = 0; for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NS - 1; i++) { const a = j * NS + i, b = a + 1, c2 = a + NS, d = c2 + 1; sIdx.set([a, c2, b, b, c2, d], q); q += 6; } }
    const surfGeo = new THREE.InstancedBufferGeometry();
    surfGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); surfGeo.setAttribute('aLv', new THREE.BufferAttribute(sLv, 4)); surfGeo.setIndex(new THREE.BufferAttribute(sIdx, 1));
    surfGeo.setAttribute('aShell', new THREE.InstancedBufferAttribute(new Float32Array([0, 1, -1]), 1)); surfGeo.instanceCount = 3;
    const surfMat = mk({
      vs: `attribute vec4 aLv; attribute float aShell; varying vec3 vW; varying float vH, vU, vR, vShell, vConf;
      void main(){
        float u = position.x, r = position.y;
        float h = hBlend(aLv);
        float conf = smoothstep(6.0, 7.2, r) * (0.025 + 0.055 * clamp((r - 7.0) / 20.0, 0.0, 1.0)) * (0.35 + 0.65 * clamp(uH, 0.0, 1.0));
        vec3 p = vec3(uX0 + u * uSX, holoY(h + aShell * conf * (0.6 + 0.4 * h)), uZN - r * uDZ);
        vW = p; vH = h; vU = u; vR = r; vShell = aShell; vConf = conf;
        // slupky existují jen nad předpovědí
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
      fs: `varying vec3 vW; varying float vH, vU, vR, vShell, vConf;
      void main(){
        float g = growAt(vR);
        float m = 1.0 - smoothstep(g - 0.012, g, vU);
        if (g <= 0.0 || m <= 0.0 || (vShell != 0.0 && vR < 6.2)) discard;
        float isF = smoothstep(6.0, 7.0, vR);
        float fa = mix(1.0, foreA(), isF);
        // povrch se zviditelní po nakreslení hřebenů
        float fill = smoothstep(0.42, 0.95, uB);
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
        vec3 v = normalize(uCamPos - vW);
        float ndv = abs(dot(n, v));
        float fres = sq(1.0 - ndv);
        // při pohledu z boku se vrstvy sčítají → tlumit (graze 0 = z boku, 1 = kolmo)
        float graze = smoothstep(0.04, 0.4, ndv);
        // plocha prorůstá mezi měřenými body (krok 2), naměřený týden i předpověď
        fill *= fillGrow(vU, vR);
        vec3 ramp = heightCol(vH, isF);
        vec3 c;
        if (vShell == 0.0) {
          float cl = aaLine(vH * 2.4, 1.4) * 0.5 + aaLine(vH * 12.0, 1.0) * 0.18;      // vrstevnice (hlavní + jemné)
          float hl = aaLine(vU * 24.0, 1.0) * 0.1 + aaLine(vU * 4.0, 1.4) * 0.25;         // hodinové čáry; 6/12/18 h výrazněji
          float body = (0.008 + 0.03 * vH * vH + 0.006 * fres) * mix(0.55, 1.0, graze);
          c = ramp * (body + (cl * (0.06 + 0.16 * vH) + hl * 0.12) * graze) * fill;
          // čelo předpovědi
          float lead = exp(-sq((vR - (6.0 + uF * 22.0)) / 0.45)) * step(uF, 0.999) * isF * step(0.001, uF);
          c += cModel * lead * 0.35;
        } else {
          // interval spolehlivosti: jemný teplý závoj
          c = cModel * (0.002 + 0.006 * fres) * fill * smoothstep(6.0, 8.0, vR) + cModel * aaLine(vH * 12.0, 1.0) * 0.008 * fill * graze;
        }
        // hrana kreslení
        c += rowCol(vR) * exp(-sq((vU - g) / 0.008)) * step(g, 0.999) * 0.3;
        // projekce
        float sb = sheetBand(vW.z);
        c += cData * sb * 0.2 * (0.4 + vH);
        c = mix(c, c * 0.5 + cLight * (0.007 + 0.045 * vH * vH) * (vShell == 0.0 ? 1.0 : 0.15) * fill, passed(vW.z) * 0.75);
        c *= fa * m * fogTransmit(vW);
        gl_FragColor = vec4(c, 1.0);
      }`,
    });
    const surfMesh = addMesh(new THREE.Mesh(surfGeo, surfMat), 17);

    // =====================================================================================
    // 3) Záclony (svislá záře + svislice pod hřebeny) a světelná rovina projekce
    // =====================================================================================
    {
      var cuInfo = [], cuLv = [], cuIdx = [];
      let v = 0;
      for (let r = 0; r < NROW; r++) {
        for (let i = 0; i < NS; i++) { const lv = LV[r][i]; for (const top of [0, 1]) { cuInfo.push(i / (NS - 1), r, top, 0); cuLv.push(...lv); } }
        for (let i = 0; i < NS - 1; i++) { const a = v + i * 2; cuIdx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
        v += NS * 2;
      }
      // světelná rovina (mode 1): čtyřúhelník, z = uSheetZ
      for (const [uu, tt] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { cuInfo.push(uu, 0, tt, 1); cuLv.push(0, 0, 0, 0); }
      cuIdx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3);
    }
    const cuGeo = new THREE.BufferGeometry();
    cuGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cuInfo.length / 4 * 3), 3));
    cuGeo.setAttribute('aInfo', new THREE.BufferAttribute(new Float32Array(cuInfo), 4)); cuGeo.setAttribute('aLv', new THREE.BufferAttribute(new Float32Array(cuLv), 4));
    cuGeo.setIndex(cuIdx);
    const cuMat = mk({
      vs: `attribute vec4 aInfo; attribute vec4 aLv; varying vec3 vW; varying float vH, vU, vR, vTop, vMode;
      void main(){
        float u = aInfo.x, r = aInfo.y, top = aInfo.z; vMode = aInfo.w;
        float h = hBlend(aLv);
        vec3 p;
        if (vMode > 0.5) p = vec3(uX0 - 30.0 + u * (uSX + 60.0), uBaseY + top * (uSY + 30.0), uSheetZ);
        else p = vec3(uX0 + u * uSX, mix(uBaseY, holoY(h), top), uZN - r * uDZ);
        vW = p; vH = h; vU = u; vR = r; vTop = top;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
      fs: `varying vec3 vW; varying float vH, vU, vR, vTop, vMode;
      void main(){
        vec3 c;
        if (vMode > 0.5) {
          // vertikální světelná rovina: měkký gradient + jasná horní/dolní hrana + jemné svislé "laserové" linky
          float edge = exp(-sq(vTop / 0.012)) * 0.18 + exp(-sq((1.0 - vTop) / 0.01)) * 0.1;
          float fil = 0.003 * (1.0 - vTop * 0.7) + aaLine(vU * 96.0, 0.8) * 0.004;
          c = cData * (edge + fil) * uSheetA * smoothstep(0.0, 0.05, vU) * smoothstep(1.0, 0.95, vU);
        } else {
          float g = growAt(vR);
          float m = (1.0 - smoothstep(g - 0.012, g, vU)) * mix(1.0, foreA(), step(6.5, vR));
          if (m <= 0.0) discard;
          float fill = smoothstep(0.3, 0.9, uB) * fillGrow(vU, vR);
          float glow = pow(vTop, 4.0) * (0.002 + 0.008 * vH * vH);
          float drop = aaLine(vU * 24.0, 1.0) * pow(vTop, 1.5) * (0.01 + 0.07 * vH * vH) * (vR < 6.5 ? 1.0 : 0.3);
          c = heightCol(vH, step(6.5, vR)) * (glow + drop) * m * fill;
          c += cData * sheetBand(vW.z) * vTop * 0.04;
          c = mix(c, cLight * (glow + drop) * m * fill * 0.8, passed(vW.z) * 0.6);
        }
        gl_FragColor = vec4(c * fogTransmit(vW), 1.0);
      }`,
    });
    const cuMesh = addMesh(new THREE.Mesh(cuGeo, cuMat), 16);

    // =====================================================================================
    // 4) Hřebenové čáry (screen-space pásky) + osa Y + prstence jádra modelu
    // =====================================================================================
    const rInfo = [], rLv = [], rLvN = [], rIdx = [];
    let rv = 0;
    const pushStrip = (n, fn) => { for (let i = 0; i < n; i++) { const [info, a, b] = fn(i); for (const s of [-1, 1]) { rInfo.push(info[0], info[1], info[2], s); rLv.push(...a); rLvN.push(...b); } }
      for (let i = 0; i < n - 1; i++) { const q = rv + i * 2; rIdx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } rv += n * 2; };
    for (let r = 0; r < NROW; r++) pushStrip(NS, (i) => { const j = i < NS - 1 ? i + 1 : i - 1; const nb = LV[r][j].slice(); nb[0] = LV[r][j][0]; return [[0, i / (NS - 1), r], LV[r][i], i < NS - 1 ? LV[r][j] : LV[r][j].map((x, k) => 2 * LV[r][i][k] - x)]; });
    // osa Y (mode 1): svislá čára + ticky (h = 0, 0.25, 0.5, 0.75, 1)
    const AX = [X0, BASEY, ZN + 0.5 * DZ];
    pushStrip(2, (i) => [[1, 0, 0], i ? [AX[0], holoY(1.05), AX[2], 0] : [AX[0], BASEY, AX[2], 0], i ? [AX[0], holoY(1.05) + 10, AX[2], 0] : [AX[0], holoY(1.05), AX[2], 0]]);
    for (const h of [0.25, 0.5, 0.75, 1.0]) pushStrip(2, (i) => [[1, 1, h], [AX[0] - (i ? 0 : 22), holoY(h), AX[2], 0], [AX[0] - (i ? -10 : 12), holoY(h), AX[2], 0]]);
    // vynášecí čárky popisků dnů (vodorovná od popisku k řádku)
    const DAYX = X0 - 30;
    for (let d = 0; d < 7; d++) {
      const z = ZN - d * DZ;
      pushStrip(2, (i) => [[1, 3, 0], [i ? X0 : DAYX, BASEY + 1, z, 0], [i ? X0 + 10 : DAYX + 10, BASEY + 1, z, 0]]);
    }
    // prstence jádra (mode 2): info = [2, ringIdx, angle]
    const RSEG = 160;
    for (let k = 0; k < 3; k++) pushStrip(RSEG + 1, (i) => [[2, k, i / RSEG * Math.PI * 2], [0, 0, 0, 0], [0, 0, 0, 0]]);
    const ridgeGeo = new THREE.InstancedBufferGeometry();
    ridgeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rInfo.length / 4 * 3), 3));
    ridgeGeo.setAttribute('aInfo', new THREE.BufferAttribute(new Float32Array(rInfo), 4));
    ridgeGeo.setAttribute('aLv', new THREE.BufferAttribute(new Float32Array(rLv), 4)); ridgeGeo.setAttribute('aLvN', new THREE.BufferAttribute(new Float32Array(rLvN), 4));
    ridgeGeo.setIndex(rIdx);
    ridgeGeo.setAttribute('aShell', new THREE.InstancedBufferAttribute(new Float32Array([0, 1, -1]), 1)); ridgeGeo.instanceCount = 3;
    const ridgeMat = mk({
      vs: `attribute vec4 aInfo; attribute vec4 aLv; attribute vec4 aLvN; attribute float aShell;
      varying vec3 vW; varying float vS, vU, vR, vMode, vH, vK;
      vec3 ringPos(float k, float a){
        float R = 15.0 + k * 6.0;
        vec3 p = vec3(cos(a) * R, 0.0, sin(a) * R);
        float t = uT;
        float ax = (k == 0.0 ? 1.1 : k == 1.0 ? -0.55 : 0.25) + t * (k == 0.0 ? 0.31 : k == 1.0 ? -0.23 : 0.17);
        float az = (k == 0.0 ? 0.3 : k == 1.0 ? 1.2 : -0.7) + t * (k == 0.0 ? -0.19 : k == 1.0 ? 0.27 : 0.41);
        p = vec3(p.x, p.y * cos(ax) - p.z * sin(ax), p.y * sin(ax) + p.z * cos(ax));
        p = vec3(p.x * cos(az) - p.y * sin(az), p.x * sin(az) + p.y * cos(az), p.z);
        float s = 0.6 + 0.4 * smoothstep(0.0, 1.0, uCoreV);
        return uCore + p * s;
      }
      void main(){
        float mode = aInfo.x; vMode = mode; vS = aInfo.w; vK = aShell;
        vec3 P, Pn; float wpx; float hh = 0.0;
        if (mode < 0.5) {
          float u = aInfo.y, r = aInfo.z; vU = u; vR = r;
          float h = hBlend(aLv), hn = hBlend(aLvN);
          float conf = smoothstep(6.0, 7.2, r) * (0.025 + 0.055 * clamp((r - 7.0) / 20.0, 0.0, 1.0)) * (0.35 + 0.65 * clamp(uH, 0.0, 1.0));
          h += aShell * conf * (0.6 + 0.4 * h); hn += aShell * conf * (0.6 + 0.4 * hn); hh = h;
          float du = 1.0 / ${(NS - 1).toFixed(1)};
          P = vec3(uX0 + u * uSX, holoY(h), uZN - r * uDZ); Pn = vec3(uX0 + (u + du) * uSX, holoY(hn), uZN - r * uDZ);
          wpx = r < 6.5 ? 3.6 : 2.6; if (aShell != 0.0) wpx = 1.8;
          if (aShell != 0.0 && r < 6.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        } else if (mode < 1.5) {
          vU = 0.0; vR = aInfo.y; P = aLv.xyz; Pn = aLvN.xyz; wpx = 3.0;
          if (aShell != 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        } else {
          vU = aInfo.z; vR = aInfo.y; P = ringPos(aInfo.y, aInfo.z); Pn = ringPos(aInfo.y, aInfo.z + 0.04); wpx = 2.0;
          if (aShell != 0.0 || uCoreV <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        }
        vH = hh;
        vec3 T = normalize(Pn - P); vec3 V = normalize(uCamPos - P);
        vec3 N = cross(T, V); float ln = length(N); N = ln > 1e-4 ? N / ln : vec3(0.0, 1.0, 0.0);
        P += N * aInfo.w * wpx * 0.5 * pxSize(P);
        vW = P;
        gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
      }`,
      fs: `varying vec3 vW; varying float vS, vU, vR, vMode, vH, vK;
      void main(){
        float s = vS;
        float prof = exp(-s * s * 7.0) + 0.18 * exp(-s * s * 1.8);
        vec3 c;
        if (vMode < 0.5) {
          float g = growAt(vR);
          float m = 1.0 - smoothstep(g - 0.004, g, vU);
          if (g <= 0.0 || m <= 0.0) discard;
          float isF = step(6.5, vR);
          float fa = mix(1.0, foreA(), isF);
          // hřeben: data/model, v dopravních špičkách jantar lamp
          vec3 base = mix(rowCol(vR), cLight, smoothstep(0.7, 0.95, vH) * 0.85);
          float I = vR < 6.5 ? 0.32 : 0.17;
          if (vK != 0.0) I = 0.06;
          // před dokreslením plochy (krok 2) jsou hřebeny předpovědi jen tenké náznaky
          I *= mix(1.0, 0.45 + 0.55 * fillGrow(vU, vR), isF);
          // hlava kreslící se čáry
          float headG = exp(-sq((vU - g) / 0.01)) * step(g, 0.999);
          c = base * I * (0.7 + 0.6 * smoothstep(0.3, 1.0, vH)) + base * headG * 1.2;
          // jemný pulz dat po hřebenu (naměřený týden)
          c *= 1.0 + 0.25 * (1.0 - isF) * pow(0.5 + 0.5 * sin((vU * 24.0 - uT * 3.0 + vR * 1.7)), 8.0);
          c += cData * sheetBand(vW.z) * 0.5;
          c = mix(c, cLight * 0.35 * (vK != 0.0 ? 0.25 : 1.0), passed(vW.z) * 0.55 * isF);
          c *= m * fa;
        } else if (vMode < 1.5) {
          c = cData * (vR > 2.5 ? 0.45 : 1.0) * smoothstep(0.1, 0.5, uB);
        } else {
          c = mix(cData, cModel, 0.5) * (0.8 + 0.25 * sin(vU * 3.0 + uT * 2.0 + vR)) * smoothstep(0.0, 0.6, uCoreV);
          // drobné "komety" obíhající po prstenci
          float ph = fract(vU / 6.2831853 - uT * (0.15 + 0.05 * vR) + vR * 0.37);
          c += cModel * pow(ph, 24.0) * 2.2 * smoothstep(0.0, 0.6, uCoreV);
        }
        gl_FragColor = vec4(c * prof * fogTransmit(vW), 1.0);
      }`,
    });
    const ridgeMesh = addMesh(new THREE.Mesh(ridgeGeo, ridgeMat), 18);

    // =====================================================================================
    // 5) Body měření senzorů kolem naměřeného týdne
    // =====================================================================================
    const NP = 7 * 96 * 3;
    const pPos = new Float32Array(NP * 3), pInf = new Float32Array(NP * 4);
    { const R = util.rng(4242); let k = 0;
      for (let d = 0; d < 7; d++) for (let q = 0; q < 96; q++) for (let s = 0; s < 3; s++) {
        const hour = (q + R()) / 4, rr = d + (R() - 0.5) * 0.55;
        const truth = wp(d * 24 + hour);
        const noise = (R() + R() + R() - 1.5) * 0.06 * (0.4 + truth);
        const h = util.clamp(truth + noise, 0, 1.05);
        pPos[k * 3] = X0 + hour / 24 * SX; pPos[k * 3 + 1] = holoY(h); pPos[k * 3 + 2] = ZN - rr * DZ;
        pInf[k * 4] = hour / 24; pInf[k * 4 + 1] = d; pInf[k * 4 + 2] = R(); pInf[k * 4 + 3] = h; k++;
      } }
    const ptGeo = new THREE.BufferGeometry(); ptGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); ptGeo.setAttribute('aInf', new THREE.BufferAttribute(pInf, 4));
    const ptMat = mk({
      vs: `attribute vec4 aInf; varying float vA; varying vec3 vW;
      void main(){
        float g = growAt(aInf.y);
        float k = clamp((g - aInf.x) * 30.0 - aInf.z * 0.6, 0.0, 1.0);
        float pop = k < 1.0 ? k * (1.0 + 1.6 * sin(k * 3.14159)) : 1.0;
        float tw = 0.75 + 0.25 * sin(uT * (2.0 + aInf.z * 3.0) + aInf.z * 40.0);
        // řídká měření (senzory nejsou všude): ~40 % bodů jasně, zbytek jen slabě; plocha pak prorůstá mezi ně
        float sparse = aInf.z < 0.4 ? 1.0 : 0.18;
        vA = k * tw * sparse * smoothstep(0.2, 0.5, uB) * (1.0 - 0.45 * passed(position.z));
        vW = position;
        vec4 mv = viewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (2.6 + 1.6 * aInf.z) * pop * (uResolution.y / 1080.0) * 1.6;
        if (vA <= 0.0) gl_PointSize = 0.0;
      }`,
      fs: `varying float vA; varying vec3 vW;
      void main(){ vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d); float a = exp(-r2 * 16.0) + 0.4 * exp(-r2 * 60.0);
        gl_FragColor = vec4(cData * 0.9 * a * vA * fogTransmit(vW), 1.0); }`,
    });
    const ptMesh = addMesh(new THREE.Points(ptGeo, ptMat), 18);

    // =====================================================================================
    // 6) Popisky: jeden atlas + instancované billboardy
    // =====================================================================================
    const DN = ctx.model.DAY_NAMES;
    const LBL = [];   // {text, pos, hgt (m), anchor, col (css), k (HDR), grp, idx}
    const hudStory = (ctx.story && ctx.story.hud) || {};
    // barvy popisků z palety ctx.C (CSS): data = chladně bílá, model = teplá
    const CSS = C.CSS || {}, cssData = CSS.data || '#dbe7ff', cssModel = CSS.model || '#ffdca0', cssWhite = CSS.white || '#f3f6ff', cssDim = CSS.dim || '#8f9db3';
    for (const h of [0, 6, 12, 18, 24]) LBL.push({ text: `${h}:00`, pos: [X0 + h / 24 * SX, BASEY, ZN + 2.4 * DZ], hgt: 30, anchor: [0.5, 1], css: cssData, k: 1.1, grp: 'hour' });
    // dny: liché řádky se ve vertex shaderu odsunou kolmo na směr, kterým jdou řádky po obrazovce → sousední popisky se nepřekrývají z žádné kamery
    DN.forEach((d, i) => LBL.push({ text: d, pos: [DAYX - 4, BASEY + 2, ZN - i * DZ], hgt: 16, anchor: [1, 0.5], css: cssWhite, min: 11, k: 1.2, grp: 'day', idx: i, stag: i % 2 }));
    for (let w = 1; w <= 3; w++) LBL.push({ text: `TÝDEN +${w}`, pos: [X0 - 34, BASEY + 2, ZN - (7 * w + 3) * DZ], hgt: 30, anchor: [1, 0.5], css: cssModel, k: 1.3, grp: 'week', idx: w });
    LBL.push({ text: hudStory.legendTraffic || 'provoz', pos: [AX[0] - 16, holoY(1.05) + 8, AX[2]], hgt: 28, anchor: [1, 0], css: cssData, k: 1.1, grp: 'axis' });
    // drobná legenda u plochy
    // legenda vlevo u řádků: „měření senzorů“ pod PO (naměřený týden), „předpověď modelu“ pod TÝDEN +1
    LBL.push({ text: '· měření senzorů', pos: [DAYX - 4, BASEY + 2, ZN], hgt: 18, anchor: [1, 2.3], css: cssData, min: 11, k: 1.0, grp: 'meas' });
    LBL.push({ text: '— předpověď modelu', pos: [X0 - 34, BASEY + 2, ZN - 10 * DZ], hgt: 20, anchor: [1, 2.1], css: cssModel, min: 11, k: 1.1, grp: 'fore' });
    LBL.push({ text: 'hodina dne', pos: [X0 + SX * 0.875, BASEY, ZN + 2.4 * DZ], hgt: 22, anchor: [0.5, 2.4], css: cssDim, k: 0.9, grp: 'hour' });
    // atlas
    const cvs = LBL.map(l => ctx.text.textCanvas(l.text, { font: 'JetBrains Mono', weight: 500, size: 44, color: '#ffffff', letterSpacing: 0.08, padding: 6, scale: 2 }));
    const AW = Math.max(...cvs.map(c => c.canvas.width)); let AH = 0; cvs.forEach(c => AH += c.canvas.height + 4);
    const atlas = document.createElement('canvas'); atlas.width = AW; atlas.height = AH; const ag = atlas.getContext('2d');
    let ay = 0; const uvs = [];
    cvs.forEach(c => { ag.drawImage(c.canvas, 0, ay); uvs.push([0, 1 - (ay + c.canvas.height) / AH, c.canvas.width / AW, 1 - ay / AH]); ay += c.canvas.height + 4; });
    const atex = new THREE.CanvasTexture(atlas); atex.generateMipmaps = true; atex.minFilter = THREE.LinearMipmapLinearFilter; atex.magFilter = THREE.LinearFilter; atex.anisotropy = 8; atex.needsUpdate = true;
    const NL = LBL.length;
    const lPos = new Float32Array(NL * 3), lSz = new Float32Array(NL * 4), lUV = new Float32Array(NL * 4), lCol = new Float32Array(NL * 3), lA = new Float32Array(NL);
    LBL.forEach((l, i) => { const c = cvs[i], hgt = l.hgt * c.canvas.height / (44 * 2 * 1.25 + 12 * 2) ; const w = hgt * c.canvas.width / c.canvas.height;
      lPos.set(l.pos, i * 3); lSz.set([w, hgt, l.anchor[0], l.anchor[1]], i * 4); lUV.set(uvs[i], i * 4);
      const cc = new THREE.Color(l.css); lCol.set([cc.r * l.k, cc.g * l.k, cc.b * l.k], i * 3); });
    const lblGeo = new THREE.InstancedBufferGeometry();
    lblGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0]), 3)); lblGeo.setIndex([0, 1, 2, 2, 1, 3]);
    lblGeo.setAttribute('aP', new THREE.InstancedBufferAttribute(lPos, 3)); lblGeo.setAttribute('aMin', new THREE.InstancedBufferAttribute(new Float32Array(LBL.map(l => l.min || 15)), 1)); lblGeo.setAttribute('aSz', new THREE.InstancedBufferAttribute(lSz, 4));
    lblGeo.setAttribute('aUV', new THREE.InstancedBufferAttribute(lUV, 4)); lblGeo.setAttribute('aCol', new THREE.InstancedBufferAttribute(lCol, 3));
    lblGeo.setAttribute('aStag', new THREE.InstancedBufferAttribute(new Float32Array(LBL.map(l => l.stag || 0)), 1));
    const lAattr = new THREE.InstancedBufferAttribute(lA, 1); lAattr.setUsage(THREE.DynamicDrawUsage); lblGeo.setAttribute('aA', lAattr); lblGeo.instanceCount = NL;
    const lblMat = mk({
      uniforms: { uAtlas: { value: atex } },
      vs: `attribute vec3 aP; attribute float aMin; attribute vec4 aSz; attribute vec4 aUV; attribute vec3 aCol; attribute float aA; attribute float aStag; varying vec2 vUv; varying vec3 vC; varying vec3 vW; varying float vA;
      void main(){
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        // velikost: světová, ale s dolní mezí v px (čitelnost z dálky)
        float s = max(1.0, aMin * pxSize(aP) / aSz.y);
        vec2 o = (position.xy - aSz.zw) * aSz.xy * s;
        o.y += (1.0 - aA) * -6.0 * s;
        vec3 p = aP + right * o.x + up * o.y;
        if (aStag > 0.5) {
          // směr, kterým na obrazovce postupují řádky dnů; lichý popisek se posune kolmo (nahoru, nebo doleva)
          vec4 c0 = projectionMatrix * viewMatrix * vec4(aP, 1.0), c1 = projectionMatrix * viewMatrix * vec4(aP - vec3(0.0, 0.0, uDZ), 1.0);
          vec2 d = (c1.xy / c1.w - c0.xy / c0.w) * uResolution; d = length(d) > 1e-4 ? normalize(d) : vec2(-1.0, 0.0);
          vec2 n = vec2(-d.y, d.x); if (dot(n, vec2(-1.0, 1.0)) < 0.0) n = -n;
          p += right * n.x * aSz.x * s * 1.15 + up * n.y * aSz.y * s * 0.8;
        }
        vUv = vec2(mix(aUV.x, aUV.z, position.x), mix(aUV.y, aUV.w, position.y)); vC = aCol; vW = p; vA = aA;
        gl_Position = aA <= 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
      fs: `uniform sampler2D uAtlas; varying vec2 vUv; varying vec3 vC; varying vec3 vW; varying float vA;
      void main(){ float a = texture2D(uAtlas, vUv).a; gl_FragColor = vec4(vC * a * vA * fogTransmit(vW), 1.0); }`,
    });
    lblMat.depthTest = false;
    const lblMesh = addMesh(new THREE.Mesh(lblGeo, lblMat), 18);

    // =====================================================================================
    // 7) Jádro modelu: zářící koule + obíhající částice + přilétající data
    // =====================================================================================
    const coreGeo = new THREE.IcosahedronGeometry(7, 4);
    const coreMat = mk({
      blending: THREE.AdditiveBlending,
      vs: `varying vec3 vN; varying vec3 vW; void main(){ float s = smoothstep(0.0, 0.7, uCoreV) * (1.0 + 0.06 * sin(uT * 5.0)); vec3 p = uCore + position * s; vW = p; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fs: `varying vec3 vN; varying vec3 vW; void main(){ vec3 v = normalize(uCamPos - vW); float f = abs(dot(normalize(vN), v));
        float n = vnoise3(vW * 0.35 + vec3(0.0, uT * 1.5, 0.0));
        // malý ostrý "drahokam": chladný okraj (data), teplý střed (model), max ~3 HDR
        vec3 c = mix(cData * 0.7, cHot * 2.4, pow(f, 2.5)) * (0.8 + 0.3 * n);
        gl_FragColor = vec4(c * smoothstep(0.0, 0.5, uCoreV) * fogTransmit(vW), 1.0); }`,
    });
    coreMat.side = THREE.FrontSide;
    const coreMesh = addMesh(new THREE.Mesh(coreGeo, coreMat), 18);
    // částice: kind 0 = halo (1 velký bod), 1 = oběžnice, 2 = přilétající proud
    const NO = 900, NI = 700, NC = 1 + NO + NI;
    const cA = new Float32Array(NC * 4), cB = new Float32Array(NC * 4);
    { const R = util.rng(777); cA.set([0, 0, 0, 0], 0);
      for (let i = 1; i <= NO; i++) cA.set([1, 18 + 50 * Math.pow(R(), 1.6), R() * 6.283, (0.3 + R() * 0.9) * (R() < 0.5 ? -1 : 1)], i * 4), cB.set([R() * 3.14, R() * 6.283, R(), R()], i * 4);
      for (let i = NO + 1; i < NC; i++) { const th = R() * 6.283, ph = Math.acos(1 - 2 * R()) * 0.8 + 0.4; cA.set([2, 0, R(), 0.25 + R() * 0.35], i * 4); cB.set([th, ph, R(), R()], i * 4); } }
    const cpGeo = new THREE.BufferGeometry();
    cpGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NC * 3), 3)); cpGeo.setAttribute('aA', new THREE.BufferAttribute(cA, 4)); cpGeo.setAttribute('aB', new THREE.BufferAttribute(cB, 4));
    const cpMat = mk({
      vs: `attribute vec4 aA; attribute vec4 aB; varying float vI; varying float vKind; varying vec3 vW;
      void main(){
        float kind = aA.x; vKind = kind; vec3 p; float size; float I;
        float cv = smoothstep(0.0, 0.6, uCoreV);
        if (kind < 0.5) { p = uCore; size = 60.0; I = 0.07 * cv; }
        else if (kind < 1.5) {
          float a = aA.z + uT * aA.w * 0.9; float R = aA.y * (0.6 + 0.4 * cv);
          vec3 q = vec3(cos(a) * R, sin(a * 2.0 + aB.y) * R * 0.08, sin(a) * R);
          float tx = aB.x, tz = aB.y;
          q = vec3(q.x, q.y * cos(tx) - q.z * sin(tx), q.y * sin(tx) + q.z * cos(tx));
          q = vec3(q.x * cos(tz) - q.y * sin(tz), q.x * sin(tz) + q.y * cos(tz), q.z);
          p = uCore + q * 0.7; size = 1.4 + 1.6 * aB.z; I = (0.3 + 0.6 * aB.w) * cv;
        } else {
          // datový proud ze senzorů (zdola, ze všech směrů) spirálovitě do jádra
          float ph = fract(aA.z + uT * aA.w * 0.5);
          float R = mix(520.0, 14.0, pow(ph, 0.7));
          float th = aB.x + ph * 2.5;
          vec3 dir = vec3(sin(aB.y) * cos(th), -cos(aB.y), sin(aB.y) * sin(th));
          p = uCore + dir * R; size = 1.3 + 1.6 * aB.z; I = (0.4 + 1.0 * ph * ph) * smoothstep(0.0, 0.08, ph) * smoothstep(1.0, 0.92, ph) * max(uBeams, uB * 0.4) * cv;
        }
        vI = I; vW = p;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        gl_PointSize = I <= 0.0 ? 0.0 : size * (uResolution.y / 1080.0) * (kind < 0.5 ? 2.0 * 1200.0 / max(distance(p, uCamPos), 200.0) : 1.0);
      }`,
      fs: `varying float vI; varying float vKind; varying vec3 vW;
      void main(){ vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d);
        float a = vKind < 0.5 ? exp(-r2 * 22.0) * 0.6 + exp(-r2 * 7.0) * 0.25 : exp(-r2 * 14.0);
        vec3 c = vKind < 0.5 ? mix(cData, cModel, 0.5) : cData;
        gl_FragColor = vec4(c * a * vI * fogTransmit(vW), 1.0); }`,
    });
    const cpMesh = addMesh(new THREE.Points(cpGeo, cpMat), 17);

    // =====================================================================================
    // 8) Projekce do města: paprsky z plochy k lampám hlavních a sběrných ulic + zásahy
    // =====================================================================================
    const lamps = await ctx.load('lamps');
    const cand = lamps.filter(l => l[5] <= 3 && Math.hypot(l[0] - CX, l[1] - CZ) < 1800);
    const NRAY = Math.min(500, cand.length);
    const pick = []; { const R = util.rng(9001); const step = cand.length / NRAY; for (let i = 0; i < NRAY; i++) pick.push(cand[Math.min(cand.length - 1, Math.floor((i + R()) * step))]); }
    const surfH = (u, rf) => { const i = Math.max(0, Math.min(NS - 1, Math.round(u * (NS - 1)))); return lvAt(Math.max(0, Math.min(NROW - 1.001, rf)), i)[3]; };
    const ryA = [], ryB = [], ryC = [], ryI = [], hP = [], hI = [];
    pick.forEach((l, i) => {
      const sx = CX + (l[0] - CX) * 0.36, sz = CZ + (l[1] - CZ) * 0.36;
      const u = util.clamp((sx - X0) / SX, 0.02, 0.98), rf = util.clamp((ZN - sz) / DZ, 0.2, 26.8);
      const S = [X0 + u * SX, holoY(surfH(u, rf)) - 2, ZN - rf * DZ], E = [l[0], l[2] + 0.5, l[1]];
      const sStart = util.clamp((ZN + 30 - S[2]) / (SZ + 60), 0, 1), seed = util.hash1(i * 3.7 + 1);
      for (const [e, s] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { ryA.push(...S); ryB.push(...E); ryC.push(e, s, seed, sStart); }
      const q = i * 4; ryI.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
      hP.push(...E); hI.push(seed, sStart, l[5], l[6]);
    });
    const ryGeo = new THREE.BufferGeometry();
    ryGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ryA.length), 3));
    ryGeo.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(ryA), 3)); ryGeo.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(ryB), 3));
    ryGeo.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(ryC), 4)); ryGeo.setIndex(ryI);
    const RAYGROW = 0.22;
    const ryMat = mk({
      vs: `attribute vec3 aS; attribute vec3 aE; attribute vec4 aC; varying float vT, vS, vG, vSeed; varying vec3 vW;
      void main(){
        float g = clamp((uSweep - aC.w) / ${RAYGROW.toFixed(2)}, 0.0, 1.0); g = 1.0 - sq(1.0 - g);
        vG = g; vSeed = aC.z; vS = aC.y;
        float t = aC.x * g; vT = t;
        vec3 P = mix(aS, aE, t);
        vec3 T = normalize(aE - aS); vec3 V = normalize(uCamPos - P); vec3 N = normalize(cross(T, V));
        P += N * aC.y * 0.5 * (0.8 + 0.4 * (1.0 - t)) * pxSize(P);
        vW = P;
        gl_Position = g <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(P, 1.0);
      }`,
      fs: `varying float vT, vS, vG, vSeed; varying vec3 vW;
      void main(){
        float prof = exp(-vS * vS * 5.0);
        float L = vG > 0.0 ? vT / vG : 0.0;                     // 0 u plochy … 1 u čela paprsku
        float pul = pow(fract(vT * 4.0 - uT * 0.9 + vSeed * 7.0), 14.0) * 0.55;  // pulzy dolů (rozpis putuje k lampám)
        float headG = exp(-sq((vT - vG) / 0.02)) * step(vG, 0.999) * 0.7;
        float base = 0.028 * (1.0 - 0.5 * L);
        vec3 c = mix(cModel, cLight, smoothstep(0.15, 0.9, vT));
        float env = smoothstep(0.0, 0.08, uP) * smoothstep(0.45, 0.9, uB);
        gl_FragColor = vec4(c * (base + pul + headG) * prof * env * smoothstep(0.0, 0.03, vT) * fogTransmit(vW), 1.0);
      }`,
    });
    const ryMesh = addMesh(new THREE.Mesh(ryGeo, ryMat), 16);
    const hitGeo = new THREE.BufferGeometry(); hitGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(hP), 3)); hitGeo.setAttribute('aH', new THREE.BufferAttribute(new Float32Array(hI), 4));
    const hitMat = mk({
      vs: `attribute vec4 aH; varying float vI; varying vec3 vW;
      void main(){
        float g = clamp((uSweep - aH.y) / ${RAYGROW.toFixed(2)}, 0.0, 1.0);
        float arr = smoothstep(0.92, 1.0, g);
        float k = clamp((uSweep - aH.y - ${RAYGROW.toFixed(2)}) * 8.0, 0.0, 1.0);
        float flash = arr * (0.6 + 1.4 * exp(-k * 4.0));
        vI = flash * smoothstep(0.0, 0.08, uP) * smoothstep(0.45, 0.9, uB) * revealMask(position.xz);
        vW = position;
        vec4 mv = viewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = vI <= 0.0 ? 0.0 : (4.0 + 7.0 * exp(-k * 3.0)) * (uResolution.y / 1080.0) * clamp(1400.0 / -mv.z, 0.6, 2.5);
      }`,
      fs: `varying float vI; varying vec3 vW;
      void main(){ vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d); float a = exp(-r2 * 20.0) + 0.5 * exp(-sq(sqrt(r2) - 0.33) * 300.0);
        gl_FragColor = vec4(mix(cLight, cHot, 0.4) * 1.1 * a * vI * fogTransmit(vW), 1.0); }`,
    });
    const hitMesh = addMesh(new THREE.Points(hitGeo, hitMat), 16);

    // ---------- update ----------
    const L = { hour: [], day: [], week: [], axis: [], meas: [], fore: [] };
    LBL.forEach((l, i) => L[l.grp].push(i));
    const DBG = new URLSearchParams(location.search).get('hsdbg') || '';  // ladění: skryje části (písmena)
    const surfaceParts = [gridMesh, surfMesh, cuMesh, ridgeMesh, ptMesh, lblMesh];
    return {
      group,
      update(p) {
        const B = util.clamp(p.holo ?? 0), Hh = util.clamp(p.holoHarm ?? 1), F = util.clamp(p.holoForecast ?? 0), P = util.clamp(p.holoProject ?? 0);
        const coreV = Math.max(util.clamp(p.beams ?? 0), B);
        group.visible = B > 0.001 || coreV > 0.001;
        if (!group.visible) return;
        U.uB.value = B; U.uH.value = Hh; U.uF.value = F; U.uP.value = P; U.uT.value = p.t || 0;
        U.uCoreV.value = coreV; U.uBeams.value = util.clamp(p.beams ?? 0);
        // projekční rovina: přejede plochu za první ~65 % p.holoProject
        const s = P <= 0 ? -1 : util.clamp(P / 0.65);
        U.uSweep.value = P <= 0 ? -1 : P / 0.65;
        U.uSheetZ.value = util.lerp(ZN + 40, ZF - 40, util.ease.inOutSine(util.clamp(s)));
        U.uSheetA.value = P <= 0 ? 0 : util.smooth(P / 0.06) * (1 - util.sseg(P, 0.6, 0.72)) * util.smooth(B / 0.5);
        for (const m of surfaceParts) m.visible = B > 0.001;
        coreMesh.visible = cpMesh.visible = coreV > 0.001;
        ryMesh.visible = hitMesh.visible = P > 0.001 && B > 0.001;
        // průhlednost popisků
        const gb = util.clamp(B / 0.32), ob = util.clamp((B - 0.24) / 0.58);
        // hodinové popisky leží v jedné řadě: při pohledu z roviny mřížky (z boku) by splynuly → schovat
        const cp = p.cam && p.cam.pos; let edgeOn = 1;
        if (cp) { const dd = Math.hypot(cp[0] - CX, cp[1] - BASEY, cp[2] - CZ) || 1; edgeOn = util.sseg(Math.abs(cp[1] - BASEY) / dd, 0.07, 0.17); }
        for (const i of L.hour) lA[i] = util.sseg(gb, 0.4, 1) * edgeOn;
        for (const i of L.day) lA[i] = util.smooth(util.stagger(ob, LBL[i].idx, 7, 0.55) * 4);
        for (const i of L.week) lA[i] = util.sseg(F * 22 + 6, 7 * LBL[i].idx - 0.5, 7 * LBL[i].idx + 1.5) * util.sseg(B, 0.35, 0.8);
        for (const i of L.axis) lA[i] = util.sseg(B, 0.3, 0.6);
        for (const i of L.meas) lA[i] = util.sseg(B, 0.6, 0.85) * (1 - 0.5 * util.sseg(P, 0.0, 0.3)) * edgeOn;
        for (const i of L.fore) lA[i] = util.sseg(F, 0.15, 0.5) * util.sseg(B, 0.35, 0.8);
        lAattr.needsUpdate = true;
        if (DBG) DBG.split('').forEach(ch => { const m = { g: gridMesh, s: surfMesh, c: cuMesh, r: ridgeMesh, p: ptMesh, l: lblMesh, o: coreMesh, q: cpMesh, y: ryMesh, h: hitMesh }[ch]; if (m) m.visible = false; });
      },
    };
  },
};
