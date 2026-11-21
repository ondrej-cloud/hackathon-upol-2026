// fx-scan: viditelná skenovací vlna, která zhmotňuje město.
// Řízeno jen uReveal (poloměr [m]), uRevealOrigin, uRevealWidth a uTime. Vše aditivní, depthWrite false, renderOrder 14.
//  1) zem: ostrá HDR linka čela + měkká záře + doznívající soustředné vlnky + "blueprint" konstrukční čáry za čelem
//  2) energetická opona: průsvitný válec ~180 m (hex mřížka, datové proudy vzhůru, skenovací pásy, okrajové zesílení)
//  3) jiskry: instancované body jedoucí na čele vlny (hash rozložení po obvodu, životnost z fract())
//  4) záblesk / kopule ve středu během prvních ~150 m
// Náklady: 4 draw cally, ~1 k trojúhelníků + 48 k bodů.
export default {
  name: 'fx-scan',
  async create(ctx) {
    const { THREE, G, C, glsl } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}`;
    const group = new THREE.Group(); group.name = 'fx-scan'; ctx.scene.add(group);
    const D = C.COL.data;
    const U = {
      uAmp: { value: 0 },          // globální obálka (náběh + doznění na konci)
      uR: { value: 0 },            // aktuální poloměr (kopie uReveal, ořezaná)
      uCurtH: { value: 180 },
      uFlash: { value: 0 },
      uData: { value: new THREE.Vector3(D[0], D[1], D[2]) },
    };
    // společné GLSL pomůcky modulu
    const fxHead = /* glsl */`
      uniform float uAmp, uR, uCurtH, uFlash; uniform vec3 uData;
      // barva: azurová s bílým horkým jádrem (hot 0..1)
      vec3 scanCol(float hot){ return mix(uData, vec3(1.0, 1.0, 1.0), clamp(hot, 0.0, 1.0)); }
      // antialiasovaná čára: vzdálenost d [m], pološířka w [m], velikost pixelu px [m]; zachovává energii, když je čára pod pixel
      float aaLine(float d, float w, float px){ float ww = max(w, px * 0.75); return max(w / ww, 0.3) * (1.0 - smoothstep(ww * 0.5, ww * 1.5, abs(d))); }
    `;

    // ---------------- 1) ZEM (jeden čtverec kolem čela) ----------------
    const groundMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: `${head}${fxHead} varying vec3 vW;
        void main(){ vec3 p = position; float s = max(uR + 420.0, 900.0); p.xz = uRevealOrigin + p.xz * s; p.y = 0.15; vW = p;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `${head}${fxHead} varying vec3 vW;
        void main(){
          vec2 rel = vW.xz - uRevealOrigin; float d = length(rel); float x = d - uR;     // x < 0 = za čelem (uvnitř)
          float px = max(fwidth(d), 1e-3);                                               // velikost pixelu na zemi [m]
          float t = uTime;
          // ostrá linka čela (bílé jádro) + tenká azurová obruba
          float core = aaLine(x, 0.5 + uR * 0.0005, px);
          float rim = aaLine(x + 1.6, 1.6, px) * 0.45 + aaLine(x - 1.2, 1.0, px) * 0.25;
          // živost čela: pomalé kolísání jasu po obvodu (světový šum → bez švu)
          float live = 0.7 + 0.6 * vnoise(vW.xz / 55.0 + vec2(t * 0.7, -t * 0.4));
          core *= live; rim *= 0.6 + 0.4 * live;
          // měřicí stupnice těsně před čelem (krátké radiální rysky, každá 8. delší)
          float tick = 0.0;
          if (x > -0.5 && x < 14.0) {
            float a0 = atan(rel.y, rel.x) / TAU;
            float Lt = log2(max(TAU * uR / 6.0, 64.0)); float Nt = exp2(floor(Lt));
            // stupnice při Nt ryskách; jemnější úroveň (2·Nt) se plynule prolíná → žádné skoky
            for (int k = 0; k < 2; k++){
              float Nk = Nt * (k == 0 ? 1.0 : 2.0); float wk = k == 0 ? 1.0 - smoothstep(0.0, 1.0, fract(Lt)) : smoothstep(0.0, 1.0, fract(Lt));
              float ti = a0 * Nk; float tid = floor(ti + 0.5);
              float big = 1.0 - step(0.5, mod(tid, 8.0));
              float len = mix(3.5, 10.0, big);
              float tdist = abs(ti - tid) * TAU * d / Nk;
              tick += wk * aaLine(tdist, 0.12 + 0.12 * big, px) * smoothstep(0.8, 1.6, x) * (1.0 - smoothstep(len - 1.0, len, x)) * (0.5 + 0.5 * big);
            }
            tick *= 1.0 - smoothstep(1.0, 3.0, px);
          }
          // měkká záře – asymetrická: před čelem krátká, za čelem dlouhá
          float glow = x > 0.0 ? exp(-x / 9.0) : exp(x / 30.0) * 0.6 + exp(x / 120.0) * 0.12;
          // doznívající vlnky za čelem (rostoucí rozestup, klesající amplituda, jemně "dýchají")
          float rip = 0.0;
          for (int i = 1; i <= 4; i++){ float fi = float(i);
            float off = 22.0 * pow(fi, 1.35) + 3.0 * sin(t * 2.1 + fi * 1.7);
            float w = 0.6 + 0.55 * fi;
            rip += aaLine(x + off, w, px) * pow(0.55, fi) * (0.85 + 0.15 * sin(t * 6.0 + fi * 2.3)); }
          // blueprint: soustředné + radiální konstrukční čáry a jemná mřížka města, mizí do ~250 m za čelem
          float bpM = (x < 0.0) ? exp(x / 85.0) * smoothstep(0.0, -6.0, x) : 0.0;
          float bp = 0.0;
          if (bpM > 0.002) {
            float ring = abs(fract(d / 12.0 + 0.5) - 0.5) * 12.0;                         // každých 12 m
            float ring5 = abs(fract(d / 60.0 + 0.5) - 0.5) * 60.0;                        // zvýrazněné každých 60 m
            float a = atan(rel.y, rel.x) / TAU;                                           // -0.5..0.5
            float N = exp2(floor(log2(max(TAU * max(d, 1.0) / 14.0, 8.0))));             // počet paprsků (mocnina 2 → bez švu)
            float rad = abs(fract(a * N + 0.5) - 0.5) * TAU * d / N;                       // metrická vzdálenost k paprsku
            vec2 gq = abs(fract(vW.xz / 25.0 + 0.5) - 0.5) * 25.0; float grid = min(gq.x, gq.y);
            float fadeFine = 1.0 - smoothstep(0.9, 2.4, px);                               // proti moaré z dálky
            bp = aaLine(ring, 0.18, px) * 0.35 * fadeFine + aaLine(ring5, 0.35, px) * 0.6 * (1.0 - smoothstep(2.0, 5.0, px))
               + aaLine(rad, 0.16, px) * 0.4 * fadeFine * smoothstep(40.0, 90.0, d)
               + aaLine(grid, 0.2, px) * 0.22 * fadeFine;
            // datové "tečky" běžící po soustředných kružnicích
            float ang = a * TAU * d; float dash = step(0.82, fract(ang / 9.0 - t * 3.0 * (0.5 + hash11(floor(d / 12.0)))));
            bp += aaLine(ring, 0.35, px) * dash * 0.8 * fadeFine;
            bp *= bpM;
          }
          // záblesk ve středu na začátku
          float flash = uFlash * uFlash * (exp(-d / 18.0) * 1.6 + exp(-d / 70.0) * 0.25);
          float edgeF = 1.0 - smoothstep(0.8, 0.98, d / max(uR + 420.0, 900.0));   // čtverec nikdy neukáže hranu
          // tečný pohled z ulice (žádný bílý pás na horizontu) + silnější mlha čela za ~3 km
          vec3 Vg = uCamPos - vW; float distG = length(Vg);
          float graze = mix(0.18, 1.0, smoothstep(0.02, 0.2, Vg.y / max(distG, 1.0)));
          float farF = 1.0 - 0.85 * smoothstep(2500.0, 5500.0, distG);
          float frontK = graze * farF;
          core *= frontK; rim *= frontK; tick *= frontK; glow *= mix(1.0, frontK, 0.7);
          vec3 col = scanCol(1.0) * core * 5.0
                   + scanCol(0.35) * rim * 1.4
                   + uData * glow * 0.22
                   + scanCol(0.15) * rip * 1.6
                   + uData * bp * 0.9
                   + scanCol(0.4) * tick * 1.3
                   + scanCol(0.3) * flash;
          col *= uAmp * edgeF * fogTransmit(vW);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), groundMat);
    ground.frustumCulled = false; ground.renderOrder = 14; group.add(ground);

    // ---------------- 2) ENERGETICKÁ OPONA (otevřený válec, jednotkový: r=1, y 0..1) ----------------
    const SEG = 720;
    const cyl = new THREE.CylinderGeometry(1, 1, 1, SEG, 1, true).translate(0, 0.5, 0);
    const curtMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `${head}${fxHead} varying vec3 vW; varying vec2 vUv;
        void main(){ vec3 p = position; p.xz = uRevealOrigin + p.xz * uR; p.y *= uCurtH; vW = p; vUv = uv;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `${head}${fxHead} varying vec3 vW; varying vec2 vUv;
        // hexagonální mřížka: vrací vzdálenost k hraně buňky (0 na hraně) a id buňky
        vec3 hexGrid(vec2 p){ const vec2 s = vec2(1.0, 1.7320508); vec2 h = s * 0.5;
          vec2 a = mod(p, s) - h, b = mod(p - h, s) - h; vec2 g = dot(a, a) < dot(b, b) ? a : b;
          vec2 q = abs(g); float e = 0.5 - max(dot(q, normalize(vec2(1.0, 1.7320508))), q.x);
          return vec3(e, p - g); }
        // vzor na válci při N buňkách po obvodu (N je mocnina 2 → bez švu)
        float pattern(float N, float y, float px){
          float cw = TAU * uR / N;                                      // šířka buňky [m]
          vec2 q = vec2(vUv.x * N, y / cw);                             // souřadnice v buňkách
          vec3 hx = hexGrid(q * vec2(1.0, 1.0));
          float pxC = px / cw;                                          // pixel v buňkách
          float ew = max(0.09 / cw, pxC * 0.9);                       // hrana ~9 cm, nejméně ~1 px
          float edge = (1.0 - smoothstep(0.0, ew, hx.x)) * min(1.0, 0.09 / cw / ew + 0.35);
          float fade = 1.0 - smoothstep(0.08, 0.3, pxC);               // když je buňka malá, vzor zmizí (žádné moaré)
          float cellH = hash12(floor(hx.yz * 2.0 + 0.5) + N);           // náhodně prosvícené buňky
          float pulse = step(0.93, cellH) * (0.5 + 0.5 * sin(uTime * 5.0 + cellH * 60.0));
          return (edge * 0.6 + pulse * 0.35) * fade;
        }
        // datové proudy vzhůru při Ns sloupcích: hash na sloupec, jasná hlava, dlouhý ocas; sloupce se střídají v "epochách" s měkkým náběhem
        float streakLayer(float Ns, float v, float px, float t){
          float cu = vUv.x * Ns; float cid = floor(cu); float hs = hash11(cid * 1.37 + 3.1);
          float ep = t * 0.5 + hs * 4.0; float epoch = floor(ep); float eF = fract(ep);
          float hs2 = hash11(cid * 2.9 + epoch * 7.1 + Ns);
          float actv = step(0.74, hs2) * (0.5 + 0.5 * step(0.93, hs) + 0.5 * hash11(cid * 9.3)) * smoothstep(0.0, 0.2, eF) * smoothstep(1.0, 0.8, eF);
          float spd = 0.35 + 0.9 * hash11(cid + 11.7);
          float ph = fract(v * (0.8 + hs) - t * spd + hs * 17.0);
          float streak = pow(ph, 10.0) * 1.6 + pow(ph, 2.5) * 0.25;
          float cw = TAU * uR / Ns; float colPx = px / cw;
          float lw = 0.015 + 0.04 * pow(hash11(cid * 3.7 + 1.3), 2.0);
          float lineX = 1.0 - smoothstep(lw, lw + max(colPx, 0.02) * 1.5, abs(fract(cu) - 0.5 + (hash11(cid * 5.1) - 0.5) * 0.6));
          float stF = 1.0 - smoothstep(0.25, 0.7, colPx);
          return actv * streak * lineX * stF * pow(1.0 - clamp(v, 0.0, 1.0), 1.5);
        }
        void main(){
          float y = vW.y, v = y / uCurtH;
          vec3 V = normalize(uCamPos - vW); vec2 nrm = normalize(vW.xz - uRevealOrigin);
          float ndv = abs(dot(vec3(nrm.x, 0.0, nrm.y), V));
          float thick = 1.0 / sqrt(ndv * ndv + 0.04);                // průsvitná slupka: tečný pohled = víc "materiálu" = okrajové zesílení
          float px = length(fwidth(vW));
          float t = uTime;
          // vertikální útlum: silná pata, pozvolné mizení vzhůru
          float vert = pow(clamp(1.0 - v, 0.0, 1.0), 2.2) * 0.55 + exp(-y / 7.0) * 0.9;
          vert *= smoothstep(1.0, 0.92, v);
          // hex mřížka (dvě úrovně mocnin 2 s plynulým prolnutím → žádné skoky při růstu poloměru)
          float L = log2(max(TAU * uR / 7.0, 16.0)); float N0 = exp2(floor(L)); float fL = fract(L);
          float hexv = mix(pattern(N0, y, px), pattern(N0 * 2.0, y, px), smoothstep(0.0, 1.0, fL));
          hexv *= smoothstep(0.0, 0.15, v) * (1.0 - smoothstep(0.35, 0.9, v)) + 0.15;
          // datové proudy vzhůru: sloupce s hashem, jasná hlava, dlouhý ocas
          float Ls = log2(max(TAU * uR / 5.0, 32.0)); float Ns0 = exp2(floor(Ls));
          float streaks = mix(streakLayer(Ns0, v, px, t), streakLayer(Ns0 * 2.0, v, px, t), smoothstep(0.0, 1.0, fract(Ls)));
          // horizontální skenovací pásy stoupající vzhůru
          float bands = 0.0;
          for (int i = 0; i < 3; i++){ float fi = float(i);
            float bp = fract(t * (0.22 + 0.07 * fi) + fi * 0.37);
            float bz = (v - bp) * uCurtH / (1.2 + fi); bands += exp(-bz * bz) * (1.0 - bp) * (0.8 - 0.2 * fi); }
          float fine = 0.5 + 0.5 * sin(y * 2.2 - t * 9.0); fine = fine * fine * 0.05 * (1.0 - smoothstep(0.4, 1.2, px));   // jemné řádkování (mizí z dálky)
          // šum, aby stěna nebyla mrtvě rovná (pomalé "závoje" světla)
          float nz = 0.45 + 1.1 * vnoise(vec2(vUv.x * 700.0, y * 0.025 - t * 0.5)) * vnoise(vec2(vUv.x * 190.0 + 7.0, y * 0.01 - t * 0.2));
          float th = min(thick, 4.0);
          vec3 col = uData * (vert * 0.12 * nz + hexv * 0.16 * (0.3 + vert) + fine * vert) * th
                   + scanCol(0.5) * streaks * 1.2 * min(thick, 2.0)
                   + scanCol(0.7) * bands * 0.22 * th
                   + scanCol(1.0) * exp(-y / 1.0) * 0.5 * min(thick, 2.0);                 // bílá pata na zemi
          col *= smoothstep(1.0, 0.7, v);                                                   // měkký horní okraj
          // kamera nízko uvnitř prstence: jakmile čelo uteče >~150 m za kameru, opona ztlumí na ~12 %
          float camD = length(uCamPos.xz - uRevealOrigin);
          float lowIn = (1.0 - smoothstep(45.0, 70.0, uCamPos.y)) * smoothstep(50.0, 140.0, uR - camD);
          col *= mix(1.0, 0.12, lowIn);
          col *= 1.0 - 0.85 * smoothstep(2500.0, 5500.0, length(uCamPos - vW));          // silnější mlha za ~3 km
          col *= uAmp * fogTransmit(vW);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const curtain = new THREE.Mesh(cyl, curtMat); curtain.frustumCulled = false; curtain.renderOrder = 14; group.add(curtain);

    // ---------------- 3) JISKRY (body) ----------------
    const NP = 48000;
    const r = ctx.util.rng(9137);
    const sd = new Float32Array(NP * 4);
    for (let i = 0; i < NP; i++) { sd[i * 4] = r(); sd[i * 4 + 1] = r(); sd[i * 4 + 2] = r(); sd[i * 4 + 3] = i / NP; }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
    pg.setAttribute('aSeed', new THREE.BufferAttribute(sd, 4));
    const sparkMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: `${head}${fxHead} attribute vec4 aSeed; varying float vI; varying float vHot; varying vec3 vW;
        void main(){
          // aktivní podíl podle obvodu (~1 jiskra / 0.35 m obvodu, max NP)
          float want = TAU * uR / 0.35 / ${NP}.0;
          float on = step(aSeed.w, want);
          float life = 0.7 + 1.6 * aSeed.y;
          float ph = fract(uTime / life + aSeed.z);                   // fáze života 0..1
          float age = ph * life;
          float ang = (aSeed.x + floor(uTime / life + aSeed.z) * 0.618034) * TAU;   // každá generace jinde na obvodu
          float h2 = hash11(aSeed.x * 91.7 + floor(uTime / life + aSeed.z));
          float vy = 6.0 + 55.0 * pow(h2, 3.0);                       // většina nízko, pár vysoko
          float vr = 4.0 + 10.0 * hash11(aSeed.y * 53.1 + aSeed.x);
          float rr = uR + vr * age - 26.0 * age;                       // lehce ven, ale čelo je předbíhá
          vec3 p = vec3(uRevealOrigin.x + cos(ang) * rr, vy * age * (1.0 - 0.28 * age), uRevealOrigin.y + sin(ang) * rr);
          p.xz += (vec2(hash11(aSeed.z * 33.3), hash11(aSeed.x * 77.7)) - 0.5) * 3.0 * age;
          vW = p;
          vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
          float sizeM = (0.8 + 1.8 * pow(aSeed.y, 2.0)) * (1.0 - 0.6 * ph);
          float pxs = sizeM * projectionMatrix[1][1] * uResolution.y * 0.5 / max(-mv.z, 1.0);
          float ps = max(pxs, 1.6);
          gl_PointSize = ps;
          float flick = 0.6 + 0.4 * sin(uTime * 40.0 * (0.5 + aSeed.y) + aSeed.x * 300.0);
          vI = on * pow(1.0 - ph, 1.6) * smoothstep(0.0, 0.04, ph) * flick * (pxs * pxs) / (ps * ps);   // energie zachována u sub-pixelových bodů
          vHot = 1.0 - ph;
        }`,
      fragmentShader: `${head}${fxHead} varying float vI; varying float vHot; varying vec3 vW;
        void main(){ vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d); if (r2 > 0.25) discard;
          float a = exp(-r2 * 22.0);
          vec3 col = scanCol(vHot * 0.9) * a * vI * 14.0 * uAmp * fogTransmit(vW);
          gl_FragColor = vec4(col, 1.0); }`,
    });
    const sparks = new THREE.Points(pg, sparkMat); sparks.frustumCulled = false; sparks.renderOrder = 14; group.add(sparks);

    // ---------------- 4) ZÁBLESK / KOPULE ve středu ----------------
    const domeMat = new THREE.ShaderMaterial({
      uniforms: { ...G, ...U }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `${head}${fxHead} varying vec3 vW; varying vec3 vN;
        void main(){ float rad = max(uR, 1.0) * 0.92; vec3 p = position * rad; p.y *= 0.75; p.xz += uRevealOrigin; vW = p; vN = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `${head}${fxHead} varying vec3 vW; varying vec3 vN;
        void main(){ vec3 V = normalize(uCamPos - vW); float f = 1.0 - abs(dot(normalize(vN), V)); f = pow(f, 2.5);
          float lat = vN.y; float rings = 0.5 + 0.5 * sin(lat * 60.0 - uTime * 8.0);
          float hexL = pow(0.5 + 0.5 * sin(lat * 90.0 - uTime * 10.0), 8.0);              // jemné rovnoběžky běžící vzhůru
          float top = smoothstep(0.75, 1.0, lat) * 0.4;                                    // jasnější vrchol
          vec3 col = (uData * (f * 0.7 + 0.02 + hexL * 0.25 * (0.3 + f) + top * 0.6) + vec3(0.5) * pow(f, 8.0) * 0.6)
                   * uFlash * uFlash * smoothstep(0.0, 0.08, lat);
          gl_FragColor = vec4(col * uAmp * fogTransmit(vW), 1.0); }`,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 32, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    dome.frustumCulled = false; dome.renderOrder = 14; group.add(dome);

    const { smooth, clamp } = ctx.util;
    return {
      group,
      update(p) {
        const R = p.reveal;
        const vis = R >= 0 && R <= 7000;
        group.visible = vis;
        if (!vis) return;
        // náběh v prvních metrech, plynulé doznění v posledních ~1500 m
        const amp = smooth(clamp(R / 12)) * (1 - smooth(clamp((R - 5500) / 1500)));
        U.uAmp.value = amp; U.uR.value = Math.max(R, 0.5);
        U.uCurtH.value = 180 * (0.08 + 0.92 * smooth(clamp(R / 300)));
        const fl = 1 - smooth(clamp(R / 150));
        U.uFlash.value = fl;
        dome.visible = fl > 0.001;
      },
    };
  },
};
