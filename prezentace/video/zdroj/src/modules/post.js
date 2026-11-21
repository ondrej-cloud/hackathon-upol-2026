// Kinematografický post-processing (vlastní fullscreen průchody, bez závislosti na předchozích snímcích).
// Řetězec: scéna (HalfFloat, 4×MSAA, hloubka) → DOF (gather bokeh, poloviční rozlišení) → overlay (HUD)
//          → bloom (mip řetězec, soft knee) + anamorfní šmouhy → čočka (špína, CA, vinětace) → flash/glitch
//          → ACES + grade → sRGB → zrno + dither → letterbox. Výstup do výchozího framebufferu.
export async function createPost(ctx) {
  const { THREE, renderer, W, H } = ctx;
  const HF = THREE.HalfFloatType;
  const mkRT = (w, h, o = {}) => {
    const rt = new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: HF, format: THREE.RGBAFormat, depthBuffer: false, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
    rt.texture.wrapS = rt.texture.wrapT = THREE.ClampToEdgeWrapping; return rt;
  };

  // 1) scéna: MSAA + hloubková textura (r170 ji při resolve zkopíruje)
  const sceneRT = mkRT(W, H, { depthBuffer: true, samples: 4 });
  sceneRT.depthTexture = new THREE.DepthTexture(W, H, THREE.FloatType);
  sceneRT.depthTexture.format = THREE.DepthFormat;
  sceneRT.depthTexture.minFilter = sceneRT.depthTexture.magFilter = THREE.NearestFilter;
  // výsledek DOF (+ overlay); bez depth bufferu → overlay se kreslí bez depth testu
  const compRT = mkRT(W, H, { samples: 4 });
  // samotný overlay (HUD/titulky) přes černou → ve finále se z něj odečte většina CA (čistá typografie)
  const ovRT = mkRT(W, H, { samples: 4 });
  const hw = Math.ceil(W / 2), hh = Math.ceil(H / 2);
  const dofA = mkRT(hw, hh), dofB = mkRT(hw, hh);
  // bloom mip řetězec
  const NB = 7, bloomMips = [];
  for (let i = 0; i < NB; i++) bloomMips.push(mkRT(W / 2 ** (i + 1), H / 2 ** (i + 1)));
  // anamorfní řetězec: výška konstantní (H/4), šířka se půlí
  const NS = 6, sh = Math.ceil(H / 4), streakDown = [], streakUp = [];
  for (let i = 0; i < NS; i++) { streakDown.push(mkRT(W / 2 ** (i + 2), sh)); streakUp.push(mkRT(W / 2 ** (i + 2), sh)); }

  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  tri.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const quad = new THREE.Mesh(tri, null); quad.frustumCulled = false;
  const quadScene = new THREE.Scene(); quadScene.add(quad);

  const VS = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const mat = (fs, uniforms, add = false) => new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false,
    blending: add ? THREE.CustomBlending : THREE.NoBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation,
    transparent: add, toneMapped: false,
  });
  const run = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); };

  const HASH = /* glsl */`
    float ph12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    vec2 ph22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
    float pnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(ph12(i), ph12(i + vec2(1, 0)), f.x), mix(ph12(i + vec2(0, 1)), ph12(i + vec2(1, 1)), f.x), f.y); }
    float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
    // ochrana proti NaN/Inf z rozbitých materiálů – jeden špatný pixel nesmí zničit celý snímek přes bloom.
    // Bez isnan()/bitových testů (HLSL X3577): min/max v D3D vrací ne-NaN operand → NaN → 0, Inf → 64.
    vec3 san(vec3 c){ return min(max(c, vec3(0.0)), vec3(64.0)); }
    // měkký strop pro extrémní HDR (lineární do k, pak asymptoticky k + r)
    vec3 softCap(vec3 c, float k, float r){ float m = max(c.r, max(c.g, c.b)); if (m <= k) return c; float n = k + r * (1.0 - exp(-(m - k) / r)); return c * (n / m); }`;
  const DEPTH = /* glsl */`
    uniform sampler2D tDepth; uniform float uNear, uFar, uFocus, uMaxCoc;
    float viewZ(vec2 uv){ float d = texture2D(tDepth, uv).r; float z = d * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
    // signed CoC v px plného rozlišení: záporné = popředí, kladné = pozadí.
    // Velkorysá zóna ostrosti [0.45·f, 1.6·f] (f = 44 m → ~20…70 m ostře), za ní plynulý náběh.
    // Aditivní záře (halo lamp, mračno bodů) nezapisují hloubku → nad oblohou (neznámá hloubka) jasné pixely rozmazat jen málo.
    float cocZ(float z, float l){
      float nE = uFocus * 0.45, fE = uFocus * 1.6;
      float c = z > fE ? (1.0 - fE / z) : (z < nE ? -0.7 * (nE / z - 1.0) : 0.0);
      if (z > 4000.0) c *= mix(1.0, 0.3, smoothstep(0.25, 2.5, l));
      return clamp(c, -1.0, 1.0) * uMaxCoc;
    }
    float cocAt(vec2 uv, vec3 col){ return cocZ(viewZ(uv), dot(col, vec3(0.2126, 0.7152, 0.0722))); }`;
  const dofU = () => ({ tDepth: { value: sceneRT.depthTexture }, uNear: { value: 2 }, uFar: { value: 60000 }, uFocus: { value: 900 }, uMaxCoc: { value: 0 } });

  // ---- DOF 1: příprava v polovičním rozlišení (barva + CoC v half px do alfy)
  const uPrep = { tColor: { value: sceneRT.texture }, uTexel: { value: new THREE.Vector2(1 / W, 1 / H) }, ...dofU() };
  const mPrep = mat(/* glsl */`${HASH} ${DEPTH} uniform sampler2D tColor; uniform vec2 uTexel; varying vec2 vUv;
    void main(){
      vec2 o = uTexel * 1.0;  // 4×4 stopa → drobná jádra lamp se rozprostřou do více texelů (hladší bokeh disky)
      vec3 c0 = san(texture2D(tColor, vUv + vec2(-o.x, -o.y)).rgb), c1 = san(texture2D(tColor, vUv + vec2(o.x, -o.y)).rgb);
      vec3 c2 = san(texture2D(tColor, vUv + vec2(-o.x, o.y)).rgb), c3 = san(texture2D(tColor, vUv + vec2(o.x, o.y)).rgb);
      float k0 = cocAt(vUv + vec2(-o.x, -o.y), c0), k1 = cocAt(vUv + vec2(o.x, -o.y), c1), k2 = cocAt(vUv + vec2(-o.x, o.y), c2), k3 = cocAt(vUv + vec2(o.x, o.y), c3);
      vec3 c = (c0 + c1 + c2 + c3) * 0.25;
      c = softCap(c, 16.0, 14.0);   // extrémní jádra → měkké disky, ne ostré čtverce
      float k = min(min(k0, k1), min(k2, k3)); float kmax = max(max(k0, k1), max(k2, k3));
      k = (k < 0.0) ? k : 0.25 * (k0 + k1 + k2 + k3);  // popředí se rozlévá, pozadí průměr
      gl_FragColor = vec4(c, k * 0.5);
    }`, uPrep);

  // ---- DOF 2: gather bokeh (zlatý úhel; scatter-as-gather podle Gustafssona) — kulaté disky s ostrou hranou
  const uBlur = { tSrc: { value: dofA.texture }, uTexel: { value: new THREE.Vector2(1 / hw, 1 / hh) }, uMaxR: { value: 1 } };
  const mBlur = mat(/* glsl */`${HASH} uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uMaxR; varying vec2 vUv;
    void main(){
      vec4 c0 = texture2D(tSrc, vUv);
      float cs = abs(c0.a);
      vec3 col = c0.rgb; float tot = 1.0; float acc = cs;
      // Vogelův disk bez náhodné rotace (žádný šum → žádné „kostičky“ po upsamplu); hustota ~2.2 vzorku / texel²
      float N = clamp(ceil(uMaxR * uMaxR * 2.2), 16.0, 112.0);
      for (int i = 0; i < 112; i++) {
        float fi = float(i); if (fi >= N) break;
        float r = uMaxR * sqrt((fi + 0.5) / N); float ang = fi * 2.39996323;
        vec2 tc = vUv + vec2(cos(ang), sin(ang)) * uTexel * r;
        vec4 s = texture2D(tSrc, tc);
        float ss = abs(s.a);
        if (s.a > c0.a) ss = clamp(ss, 0.0, cs * 2.0);   // vzorek za středem nesmí přetéct přes ostré popředí
        float m = smoothstep(r - 0.8, r + 0.8, ss);       // měkká hrana disku
        col += mix(col / tot, s.rgb, m); acc += mix(acc / tot, ss, m); tot += 1.0;
      }
      gl_FragColor = vec4(col / tot, acc / tot);
    }`, uBlur);

  // ---- DOF 2b: tent 3×3 v polovičním rozlišení (vyhladí okraje disků před bilineárním upsamplem)
  const uTent = { tSrc: { value: dofB.texture }, uTexel: { value: new THREE.Vector2(1 / hw, 1 / hh) } };
  const mTent = mat(/* glsl */`uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
    void main(){ vec2 o = uTexel * 0.75;
      vec4 c = texture2D(tSrc, vUv + vec2(-o.x, -o.y)) + texture2D(tSrc, vUv + vec2(o.x, -o.y)) + texture2D(tSrc, vUv + vec2(-o.x, o.y)) + texture2D(tSrc, vUv + vec2(o.x, o.y));
      gl_FragColor = mix(texture2D(tSrc, vUv), c * 0.25, 0.75); }`, uTent);

  // ---- DOF 3: složení ostrého (plné rozlišení) a rozmazaného
  const uDofC = { tSharp: { value: sceneRT.texture }, tBlur: { value: dofA.texture }, ...dofU() };
  const mDofC = mat(/* glsl */`${HASH} ${DEPTH} uniform sampler2D tSharp, tBlur; varying vec2 vUv;
    void main(){
      vec3 s = san(texture2D(tSharp, vUv).rgb); vec4 b = texture2D(tBlur, vUv);
      float k = max(abs(cocAt(vUv, s)), b.a * 2.0);
      gl_FragColor = vec4(mix(s, b.rgb, smoothstep(0.6, 2.2, k)), 1.0);
    }`, uDofC);

  // ---- Bloom: prefiltr (13 tapů, Karis průměr proti světluškám, soft-knee práh)
  const DOWN13 = /* glsl */`
    #define TX(o) san(texture2D(t, uv + px * (o)).rgb)
    vec3 down13(sampler2D t, vec2 uv, vec2 px, bool karis){
      if (karis) {
        vec3 a = TX(vec2(-2, 2)), b = TX(vec2(0, 2)), c = TX(vec2(2, 2)), d = TX(vec2(-2, 0)), e = TX(vec2(0)), f = TX(vec2(2, 0)), g = TX(vec2(-2, -2)), h = TX(vec2(0, -2)), i = TX(vec2(2, -2));
        vec3 j = TX(vec2(-1, 1)), k = TX(vec2(1, 1)), l = TX(vec2(-1, -1)), m = TX(vec2(1, -1));
        vec3 g0 = (a + b + d + e) * 0.25, g1 = (b + c + e + f) * 0.25, g2 = (d + e + g + h) * 0.25, g3 = (e + f + h + i) * 0.25, g4 = (j + k + l + m) * 0.25;
        float w0 = 1.0 / (1.0 + lum(g0)), w1 = 1.0 / (1.0 + lum(g1)), w2 = 1.0 / (1.0 + lum(g2)), w3 = 1.0 / (1.0 + lum(g3)), w4 = 1.0 / (1.0 + lum(g4));
        return (g4 * 0.5 * w4 + (g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3) * 0.125) / (0.5 * w4 + 0.125 * (w0 + w1 + w2 + w3));
      }
      vec3 a = texture2D(t, uv + px * vec2(-2, 2)).rgb, b = texture2D(t, uv + px * vec2(0, 2)).rgb, c = texture2D(t, uv + px * vec2(2, 2)).rgb;
      vec3 d = texture2D(t, uv + px * vec2(-2, 0)).rgb, e = texture2D(t, uv).rgb, f = texture2D(t, uv + px * vec2(2, 0)).rgb;
      vec3 g = texture2D(t, uv + px * vec2(-2, -2)).rgb, h = texture2D(t, uv + px * vec2(0, -2)).rgb, i = texture2D(t, uv + px * vec2(2, -2)).rgb;
      vec3 j = texture2D(t, uv + px * vec2(-1, 1)).rgb, k = texture2D(t, uv + px * vec2(1, 1)).rgb, l = texture2D(t, uv + px * vec2(-1, -1)).rgb, m = texture2D(t, uv + px * vec2(1, -1)).rgb;
      vec3 g0 = (a + b + d + e) * 0.25, g1 = (b + c + e + f) * 0.25, g2 = (d + e + g + h) * 0.25, g3 = (e + f + h + i) * 0.25, g4 = (j + k + l + m) * 0.25;
      return g4 * 0.5 + (g0 + g1 + g2 + g3) * 0.125;
    }`;
  const uPre = { tSrc: { value: compRT.texture }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) }, uThr: { value: 1.0 }, uKnee: { value: 0.6 }, tOvB: { value: ovRT.texture }, uHasOvB: { value: 0 } };
  const mPre = mat(/* glsl */`${HASH} ${DOWN13} uniform sampler2D tSrc, tOvB; uniform vec2 uPx; uniform float uThr, uKnee, uHasOvB; varying vec2 vUv;
    void main(){
      vec3 c = softCap(down13(tSrc, vUv, uPx, true), 20.0, 10.0);   // měkký strop ~30: extrémní HDR nedělá obří koule
      // typografie (titulky, HUD, titul) má zářit jen lehce: 82 % jejího příspěvku se z bloomu odečte (jinak kolem velkého titulu vzniká obdélníkový závoj)
      if (uHasOvB > 0.5) c = max(c - 0.82 * down13(tOvB, vUv, uPx, false), 0.0);
      float br = max(c.r, max(c.g, c.b));
      float soft = clamp(br - uThr + uKnee, 0.0, 2.0 * uKnee); soft = soft * soft / (4.0 * uKnee + 1e-4);
      c *= max(soft, br - uThr) / max(br, 1e-4);
      gl_FragColor = vec4(max(c, 0.0), 1.0);
    }`, uPre);
  const uDown = { tSrc: { value: null }, uPx: { value: new THREE.Vector2() } };
  const mDown = mat(/* glsl */`${HASH} ${DOWN13} uniform sampler2D tSrc; uniform vec2 uPx; varying vec2 vUv;
    void main(){ gl_FragColor = vec4(down13(tSrc, vUv, uPx, false), 1.0); }`, uDown);
  const uUp = { tSrc: { value: null }, uPx: { value: new THREE.Vector2() }, uW: { value: 1 } };
  const mUp = mat(/* glsl */`uniform sampler2D tSrc; uniform vec2 uPx; uniform float uW; varying vec2 vUv;
    void main(){ vec2 p = uPx;
      vec3 c = texture2D(tSrc, vUv).rgb * 4.0;
      c += (texture2D(tSrc, vUv + vec2(p.x, 0)).rgb + texture2D(tSrc, vUv - vec2(p.x, 0)).rgb + texture2D(tSrc, vUv + vec2(0, p.y)).rgb + texture2D(tSrc, vUv - vec2(0, p.y)).rgb) * 2.0;
      c += texture2D(tSrc, vUv + p).rgb + texture2D(tSrc, vUv - p).rgb + texture2D(tSrc, vUv + vec2(p.x, -p.y)).rgb + texture2D(tSrc, vUv + vec2(-p.x, p.y)).rgb;
      gl_FragColor = vec4(c / 16.0 * uW, 1.0); }`, uUp, true);

  // ---- Anamorfní šmouhy (jen horizontální; Kino-Streak styl)
  const uSPre = { tSrc: { value: bloomMips[0].texture }, uPx: { value: new THREE.Vector2(1 / bloomMips[0].width, 1 / bloomMips[0].height) } };
  const mSPre = mat(/* glsl */`${HASH} uniform sampler2D tSrc; uniform vec2 uPx; varying vec2 vUv;
    void main(){ vec3 c = (texture2D(tSrc, vUv + vec2(0, uPx.y * 0.5)).rgb + texture2D(tSrc, vUv - vec2(0, uPx.y * 0.5)).rgb) * 0.5;
      float l = lum(c); c *= smoothstep(0.4, 3.5, l) / (1.0 + l / 6.0);   // komprese: extrémní zdroje nedělají dlouhé šmouhy
      gl_FragColor = vec4(c, 1.0); }`, uSPre);
  const uSDown = { tSrc: { value: null }, uPx: { value: 0 } };
  const mSDown = mat(/* glsl */`uniform sampler2D tSrc; uniform float uPx; varying vec2 vUv;
    void main(){ float d = uPx;
      vec3 c = texture2D(tSrc, vUv + vec2(-d * 2.5, 0)).rgb * 0.08 + texture2D(tSrc, vUv + vec2(-d * 1.0, 0)).rgb * 0.42
             + texture2D(tSrc, vUv + vec2(d * 1.0, 0)).rgb * 0.42 + texture2D(tSrc, vUv + vec2(d * 2.5, 0)).rgb * 0.08;
      gl_FragColor = vec4(c, 1.0); }`, uSDown);
  const uSUp = { tHi: { value: null }, tLo: { value: null }, uPx: { value: 0 }, uStretch: { value: 0.64 } };   // kratší šmouhy
  const mSUp = mat(/* glsl */`uniform sampler2D tHi, tLo; uniform float uPx, uStretch; varying vec2 vUv;
    void main(){ float d = uPx * 1.5;
      vec3 lo = (texture2D(tLo, vUv - vec2(d, 0)).rgb + texture2D(tLo, vUv).rgb * 2.0 + texture2D(tLo, vUv + vec2(d, 0)).rgb) * 0.25;
      vec3 hi = texture2D(tHi, vUv).rgb;
      gl_FragColor = vec4(mix(hi, lo, uStretch) + hi * 0.15, 1.0); }`, uSUp);

  // ---- Finální složení
  const uFin = {
    tSrc: { value: compRT.texture }, tBloom: { value: bloomMips[0].texture }, tStreak: { value: streakUp[0].texture }, tOv: { value: ovRT.texture }, uHasOv: { value: 0 },
    uWarm: { value: new THREE.Vector3(1.0, 0.86, 0.62) }, uStreakTint: { value: new THREE.Vector3(1.0, 0.93, 0.81) },
    uRes: { value: new THREE.Vector2(W, H) }, uTime: { value: 0 }, uFrame: { value: 0 },
    uBloom: { value: 1 }, uStreak: { value: 1 }, uCA: { value: 1 }, uVig: { value: 1 }, uFlash: { value: 0 }, uGlitch: { value: 0 },
    uExposure: { value: 1 }, uGrain: { value: 1 }, uLetter: { value: 0 },
  };
  const mFin = mat(/* glsl */`${HASH}
    uniform sampler2D tSrc, tBloom, tStreak, tOv; uniform float uHasOv; uniform vec3 uWarm, uStreakTint; uniform vec2 uRes; uniform float uTime, uFrame;
    uniform float uBloom, uStreak, uCA, uVig, uFlash, uGlitch, uExposure, uGrain, uLetter;
    varying vec2 vUv;
    vec3 aces(vec3 v){
      const mat3 I = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
      const mat3 O = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
      v = I * v; vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return clamp(O * (a / b), 0.0, 1.0);
    }
    vec3 toSRGB(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    float dirt(vec2 uv){ // procedurální špína na čočce: měkké skvrny + šmouhy
      vec2 a = uv * vec2(uRes.x / uRes.y, 1.0);
      float d = 0.0;
      for (int i = 0; i < 3; i++) { float s = 3.0 + float(i) * 3.7; vec2 q = a * s + float(i) * 17.3; vec2 id = floor(q), f = fract(q);
        float rr = 0.18 + 0.25 * ph12(id + 9.7); vec2 o = vec2(rr) + ph22(id + 3.1 * float(i)) * (1.0 - 2.0 * rr);   /* skvrna se celá vejde do své buňky (jinak ji hrana buňky uřízne do obdélníku) */
        float m = 1.0 - smoothstep(rr * 0.4, rr, length(f - o));
        d += m * step(0.55, ph12(id + 1.3)) * (0.55 - 0.12 * float(i)); }
      d += smoothstep(0.45, 0.9, pnoise(a * vec2(2.2, 5.0) + 4.0)) * 0.5;
      return d;
    }
    void main(){
      vec2 uv = vUv; vec2 fc = gl_FragCoord.xy;
      float sc = uRes.y / 1080.0;
      // --- glitch „převinutí času“: deterministicky z času (24 změn/s). Paleta: neutrální / teplá, žádné barevné plochy.
      float g = uGlitch; vec2 rgbSplit = vec2(0.0); float blockMode = 0.0; float trk = 0.0; float scan = 0.0;
      if (g > 0.001) {
        float fr = floor(uTime * 24.0);
        // trhaný pás „pásky“ ujíždějící vzhůru (převíjení)
        float bandY = fract(uTime * 1.9 + 0.3);
        trk = (1.0 - smoothstep(0.0, 0.045, abs(uv.y - bandY))) * g;
        float line2 = floor(fc.y / (2.0 * sc));
        uv.x += trk * (ph12(vec2(line2, fr)) - 0.5) * 0.035;
        // horizontální posun pruhů (málo, ale výrazně)
        float band = floor(uv.y * (9.0 + 20.0 * ph12(vec2(fr, 3.0))));
        float hb = ph12(vec2(band, fr));
        float on = step(1.0 - g * 0.42, hb);
        uv.x += on * (ph12(vec2(band, fr + 7.7)) - 0.5) * 0.11 * g;
        float fine = floor(fc.y / (3.0 * sc));
        uv.x += step(1.0 - g * 0.2, ph12(vec2(fine, fr + 1.1))) * (ph12(vec2(fine, fr)) - 0.5) * 0.015 * g;
        // výpadky bloků: černá (ztráta signálu) nebo teple bílá (přepal); řídké, v řádcích
        vec2 bs = vec2(96.0, 27.0) * sc; vec2 bid = floor(fc / bs);
        float hk = ph12(bid + fr * 1.37);
        float rowOn = step(1.0 - g * 0.45, ph12(vec2(bid.y, fr + 5.0)));
        if (hk > 1.0 - g * 0.05 * (0.2 + rowOn)) blockMode = ph12(bid + fr + 2.0) < 0.6 ? 1.0 : 2.0;
        scan = g * step(0.5, fract(fc.y / (3.0 * sc)));
        rgbSplit = vec2((0.0006 + 0.0035 * on + 0.004 * trk) * g, 0.0);
        uv = clamp(uv, 0.0, 1.0);
      }
      // --- radiální chromatická aberace (nejsilnější u okrajů)
      vec2 cd = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
      float r2 = dot(cd, cd) / dot(vec2(0.5 * uRes.x / uRes.y, 0.5), vec2(0.5 * uRes.x / uRes.y, 0.5));
      vec2 dir = normalize(cd + 1e-6) / vec2(uRes.x / uRes.y, 1.0);
      vec2 off = dir * (uCA * 2.5 * sc * r2 * sqrt(r2)) / uRes.y + rgbSplit;
      vec3 col;
      // spektrální CA: 5 vzorků podél posunu, váhy po kanálech → plynulé lemování místo rozpadu drobných světel na RGB tečky
      vec3 acc = vec3(0.0), wsum = vec3(0.0);
      vec3 oacc = vec3(0.0);
      for (int k = 0; k < 5; k++) {
        float tk = float(k) / 4.0;
        vec3 w = vec3(smoothstep(0.25, 1.0, tk), 1.0 - abs(tk - 0.5) * 1.5, smoothstep(0.75, 0.0, tk));
        vec2 tu = uv + off * (tk * 2.0 - 1.0);
        acc += san(texture2D(tSrc, tu).rgb) * w; wsum += w;
        if (uHasOv > 0.5) oacc += san(texture2D(tOv, tu).rgb) * w;
      }
      col = acc / wsum;
      // overlay (titulky, HUD): 75 % aberace vrátit zpět → typografie zůstane čistá, 3D obraz má CA celou
      if (uHasOv > 0.5) col = max(col + 0.75 * (san(texture2D(tOv, uv).rgb) - oacc / wsum), 0.0);
      if (blockMode > 0.5) col = blockMode < 1.5 ? col * 0.03 : uWarm * (0.12 + 3.5 * lum(col));   // přepal zachová strukturu obrazu
      col *= 1.0 - 0.10 * scan;
      col = mix(col, vec3(lum(col)), 0.3 * clamp(g, 0.0, 1.0));   // při převíjení lehce vybledne
      // --- bloom + špína + šmouhy
      vec3 bl = texture2D(tBloom, uv).rgb * (1.0 / 7.0);
      float dm = dirt(vUv);
      vec3 bloom = bl * (0.85 + 0.9 * dm) * uBloom * 3.0;
      vec3 st = vec3(lum(texture2D(tStreak, uv).rgb)) * uStreakTint * 0.9 * uStreak;   // neutrálně teplé, krátké
      col += bloom + st;
      col += trk * uWarm * 0.06;
      // --- flash (neutrálně bílý, aditivní v HDR)
      vec2 cn = vUv - 0.5;
      float fl = uFlash * uFlash;
      col += fl * vec3(0.95, 0.95, 0.93) * (0.9 + 0.6 * (1.0 - dot(cn, cn) * 2.0));
      col += uFlash * col * 1.5;  // světla se rozzáří víc než tma
      // --- vinětace (přirozený pokles ~cos^4)
      float vig = 1.0 - smoothstep(0.15, 1.25, r2) * 0.55;
      col *= mix(1.0, vig, clamp(uVig, 0.0, 2.0));
      // --- tone mapping
      col = aces(col * uExposure / 0.6);
      vec3 s = toSRGB(col);
      // --- grade: jemná S-křivka, tyrkysové stíny, teplé světla, čisté černé
      float l = lum(s);
      float shW = smoothstep(0.0, 0.08, l) * pow(1.0 - l, 3.0);
      float hiW = smoothstep(0.35, 1.0, l);
      s += shW * vec3(-0.010, 0.002, 0.016);   // jen nádech chladných stínů (žádná tyrkysová)
      s += hiW * vec3(0.030, 0.008, -0.030);
      s = mix(s, s * s * (3.0 - 2.0 * s), 0.22);
      float l2 = lum(s); s = max(mix(vec3(l2), s, 1.06), 0.0);
      s = mix(s, max(s, vec3(0.93, 0.93, 0.91)), uFlash * uFlash * 0.85);  // vrchol záblesku: neutrálně bílý
      // --- zrno (svítivostně vážené, animované) + trojúhelníkový dither
      vec2 fp = floor(fc);
      float n1 = ph12(fp + uFrame * vec2(37.17, 11.83)), n2 = ph12(fp * 1.31 + uFrame * vec2(5.91, 71.3) + 19.0);
      float n3 = ph12(fp * 0.73 + uFrame * vec2(13.7, 3.3) + 47.0), n4 = ph12(fp * 1.97 + uFrame * vec2(91.1, 23.9) + 7.0);
      float live = clamp(uExposure * 8.0, 0.0, 1.0);  // při zatmívačce do černé nechat černou opravdu černou
      float gw = (0.15 + 0.85 * smoothstep(0.0, 0.05, l)) * (0.5 + 2.0 * l * (1.0 - l));
      s += (n1 + n2 + n3 - 1.5) * (3.0 / 255.0) * uGrain * gw * live;
      s += (n4 + ph12(fp + 0.5) - 1.0) / 255.0 * live;
      // --- letterbox
      float bar = 0.0;
      if (uLetter > 0.0) { float target = max(0.0, 0.5 * (uRes.y - uRes.x / 2.39)); float bh = target * clamp(uLetter, 0.0, 1.0);
        bar = 1.0 - smoothstep(bh - 0.5, bh + 0.5, min(fc.y, uRes.y - fc.y)); }
      s *= 1.0 - bar;
      gl_FragColor = vec4(clamp(s, 0.0, 1.0), 1.0);
    }`, uFin);

  const _cc = new THREE.Color();
  function setDofU(u, p, cam) { u.uNear.value = cam.near; u.uFar.value = cam.far; u.uFocus.value = Math.max(1, p.focusDist ?? 900); u.uMaxCoc.value = Math.max(0, p.aperture || 0) * 30 * (H / 1080); }

  return {
    name: 'cine',
    render(p, ctx) {
      const cam = ctx.camera;
      // uložit stav rendereru
      const prevTarget = renderer.getRenderTarget(), prevAuto = renderer.autoClear, prevAlpha = renderer.getClearAlpha();
      renderer.getClearColor(_cc);
      const prevTM = renderer.toneMapping;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.autoClear = false;
      renderer.setClearColor(0x000000, 1);

      // 1) scéna
      renderer.setRenderTarget(sceneRT); renderer.clear(true, true, false);
      renderer.render(ctx.scene, cam);

      // 2) DOF
      const ap = Math.max(0, p.aperture || 0);
      let src;
      if (ap > 0.001) {
        setDofU(uPrep, p, cam); setDofU(uDofC, p, cam);
        run(mPrep, dofA);
        uBlur.uMaxR.value = Math.max(1.0, uPrep.uMaxCoc.value * 0.5);
        run(mBlur, dofB);
        run(mTent, dofA);
        renderer.setRenderTarget(compRT); renderer.clear(true, false, false);
        run(mDofC, compRT);
        src = compRT;
      } else src = sceneRT;
      // 3) overlay (HUD) navrch bez depth testu
      if (ctx.overlay && ctx.overlay.scene.children.length) {
        renderer.setRenderTarget(src);
        if (src === sceneRT) renderer.clearDepth();
        renderer.render(ctx.overlay.scene, ctx.overlay.camera);
        // totéž zvlášť přes černou (pro odečtení CA z typografie)
        renderer.setRenderTarget(ovRT); renderer.setClearColor(0x000000, 0); renderer.clear(true, false, false);
        renderer.render(ctx.overlay.scene, ctx.overlay.camera);
        renderer.setClearColor(0x000000, 1);
        uFin.uHasOv.value = 1; uPre.uHasOvB.value = 1;
      } else { uFin.uHasOv.value = 0; uPre.uHasOvB.value = 0; }
      // 4) bloom
      uPre.tSrc.value = src.texture; uPre.uPx.value.set(1 / W, 1 / H);
      run(mPre, bloomMips[0]);
      for (let i = 1; i < NB; i++) { const s = bloomMips[i - 1]; uDown.tSrc.value = s.texture; uDown.uPx.value.set(1 / s.width, 1 / s.height); run(mDown, bloomMips[i]); }
      // 5) šmouhy (před upsamplem bloomu – čte prahovaný mip0)
      const anam = Math.max(0, p.anamorphic ?? 1);
      if (anam > 0.001) {
        run(mSPre, streakDown[0]);
        for (let i = 1; i < NS; i++) { const s = streakDown[i - 1]; uSDown.tSrc.value = s.texture; uSDown.uPx.value = 1 / s.width; run(mSDown, streakDown[i]); }
        // nejnižší úroveň: up = down
        let lo = streakDown[NS - 1];
        for (let i = NS - 2; i >= 0; i--) { uSUp.tHi.value = streakDown[i].texture; uSUp.tLo.value = lo.texture; uSUp.uPx.value = 1 / lo.width; run(mSUp, streakUp[i]); lo = streakUp[i]; }
      }
      for (let i = NB - 2; i >= 0; i--) { const s = bloomMips[i + 1]; uUp.tSrc.value = s.texture; uUp.uPx.value.set(1 / s.width, 1 / s.height); uUp.uW.value = 1.0; run(mUp, bloomMips[i]); }

      // 6–10) finální složení do výchozího framebufferu
      const f = uFin;
      const CO = ctx.C && ctx.C.COL;
      if (CO && CO.lightHot) { const w = CO.lightHot; f.uWarm.value.set(w[0], w[1], w[2]); f.uStreakTint.value.set(0.5 + 0.5 * w[0], 0.5 + 0.5 * w[1], 0.5 + 0.5 * w[2]); }
      f.tSrc.value = src.texture; f.uTime.value = p.t || 0; f.uFrame.value = Math.floor((p.t || 0) * 60 + 0.1) % 997;
      f.uBloom.value = p.bloom ?? 1; f.uStreak.value = anam; f.uCA.value = p.ca ?? 1; f.uVig.value = p.vignette ?? 1;
      f.uFlash.value = Math.max(0, p.flash || 0); f.uGlitch.value = Math.max(0, Math.min(1, p.glitch || 0));
      f.uExposure.value = (p.exposure ?? 1) * Math.max(0, p.fade ?? 1); f.uGrain.value = p.grain ?? 1; f.uLetter.value = p.letterbox || 0;
      run(mFin, null);

      // obnovit stav
      renderer.setRenderTarget(prevTarget); renderer.autoClear = prevAuto; renderer.setClearColor(_cc, prevAlpha); renderer.toneMapping = prevTM;
    },
  };
}
