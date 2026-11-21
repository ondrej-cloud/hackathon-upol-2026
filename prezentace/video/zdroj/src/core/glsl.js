// Sdílené GLSL bloky pro všechny moduly.
// Použití v ShaderMaterial:  uniforms: { ...ctx.G, uMoje: {value: 1} }
//   vertexShader / fragmentShader:  `${GLSL_GLOBALS}${GLSL_COMMON}${GLSL_MODEL} ... `
// Všechny materiály zapisují LINEÁRNÍ HDR barvu (žádné tonemapping/colorspace chunky).

export const GLSL_GLOBALS = /* glsl */`
#ifndef OLO_GLOBALS
#define OLO_GLOBALS
uniform float uTime;         // čas animace [s]
uniform float uSimHour;      // simulovaný čas: hodina v týdnu, Po 00:00 = 0 (může přetéct přes 168)
uniform float uDaylight;     // 0 = hluboká noc … 1 = den (soumrak ~0.1–0.4)
uniform vec3  uSunDir;       // směr ke slunci (normalizovaný, může být pod obzorem)
uniform float uReveal;       // poloměr skenovací vlny [m]; <0 = nic nezhmotněno, 1e6 = vše
uniform vec2  uRevealOrigin; // střed vlny (world xz)
uniform float uRevealWidth;  // šířka čela vlny [m]
uniform float uDim;          // 0 = statické svícení 100 %, 1 = plně prediktivní stmívání
uniform float uLampsOn;      // 0..1 hlavní vypínač lamp (intro)
uniform float uLampFade;     // šířka přechodu zapnutí/vypnutí lamp [h] (při časosběru širší)
uniform float uTraffic;      // 0..1 globální množství dopravy (intro náběh)
uniform float uTrafficClock; // čas pro pohyb aut [s] (při časosběru běží rychleji)
uniform vec3  uCamPos;       // pozice kamery (world)
uniform vec2  uResolution;   // rozlišení renderu [px]
uniform vec3  uFogColor;     // barva mlhy (lineární HDR)
uniform float uFogDensity;   // hustota mlhy u země [1/m]
uniform float uFogHeight;    // výškový útlum mlhy [m]
uniform float uEvent;        // 0..1 večer s hokejem na zimním stadionu (v okolí 5× víc aut)
uniform float uCut;         // řez vozovkou u senzoru: 0 = vozovka celá, 1 = řez otevřený (otevírá se od jihu k severu)
uniform vec4  uCarA;        // světlomety scénovaného auta: xyz = bod mezi světlomety (svět), w = svit 0..1 (0 = auto není)
uniform vec4  uCarB;        // xyz = jednotkový směr jízdy (svět), w = rezerva
uniform sampler2D uWeekTex;  // skutečný týdenní průběh provozu (168×1); čte se přes weekProfile() z GLSL_MODEL
#endif
`;

export const GLSL_COMMON = /* glsl */`
#ifndef OLO_COMMON
#define OLO_COMMON
#ifndef PI
#define PI 3.141592653589793
#endif
#define TAU 6.283185307179586
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
vec2  hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3  hash33(vec3 p3){ p3 = fract(p3 * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yxx) * p3.zyx); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), f.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), f.x), f.y); }
float vnoise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  float n00 = mix(hash13(i), hash13(i+vec3(1,0,0)), f.x), n10 = mix(hash13(i+vec3(0,1,0)), hash13(i+vec3(1,1,0)), f.x);
  float n01 = mix(hash13(i+vec3(0,0,1)), hash13(i+vec3(1,0,1)), f.x), n11 = mix(hash13(i+vec3(0,1,1)), hash13(i+vec3(1,1,1)), f.x);
  return mix(mix(n00, n10, f.y), mix(n01, n11, f.y), f.z); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++){ s += a*vnoise(p); p = p*2.03 + vec2(17.1,-9.7); a *= .5; } return s; }
float remap(float x, float a, float b, float c, float d){ return c + (d-c)*clamp((x-a)/(b-a), 0., 1.); }
float sat(float x){ return clamp(x, 0., 1.); }

// --- Souřadnice ulice (tř. 17. listopadu): x = u podél ulice na severovýchod [m], y = v kolmo k fakultě [m] ---
vec2 streetUV(vec2 xz){ vec2 d = xz - vec2(750.0, 340.0); return vec2(dot(d, vec2(0.502, -0.865)), dot(d, vec2(0.865, 0.502))); }
// --- Řez vozovkou u senzoru (roh U Reálky): půdorys otevřené jámy v souřadnicích ulice (u0, u1, v0, v1) ---
// Severní stěna u = CUT_BOX.y je ROVINA ŘEZU kolmá na ulici; uprostřed ní (v = CUT_SENSOR.y, osa západního pruhu) sedí senzor.
const vec4 CUT_BOX = vec4(75.5, 80.5, -3.95, -0.45);      // úprava D: před fakultou, 10 m před původní kamerou (část C: 476.0, 481.0, -4.35, -0.85)
const vec2 CUT_SENSOR = vec2(80.5, -2.2);      // senzor v západním pruhu (u, v)
const vec2 CUT_SENSOR2 = vec2(80.5, 1.4);      // senzor ve východním pruhu
// 1 = bod leží v otevřené části jámy (povrch země se tam nekreslí); 0 = jinde nebo když je řez zavřený
float cutHole(vec3 w){
  if (uCut <= 0.001) return 0.0;
  vec2 q = streetUV(w.xz);
  if (q.x < CUT_BOX.x || q.x > CUT_BOX.y || q.y < CUT_BOX.z || q.y > CUT_BOX.w) return 0.0;
  return step((q.x - CUT_BOX.x) / (CUT_BOX.y - CUT_BOX.x), uCut * 1.02);
}
// --- Světlo světlometů scénovaného auta dopadající na povrch (bod w, normála n) ---
// Dvě potkávací světla 0,62 m vlevo/vpravo od uCarA.xyz (výška ~0,64 m), svítí ve směru uCarB.xyz.
// Vyzařování: vodorovně široké (měkce do nuly ~38°), nejsilnější kousek pod obzorem, nahoru měkký ořez s rozptylem
// (svislé plochy 10–20 m před autem svítí do ~3–4 m), 1/r² změkčené u lampy, dosah ~50 m, za autem nula.
// Vrací lineární HDR ozáření (teplá bílá C.COL.headlight); povrch přičte albedo * carLight(w, n).
#define CAR_LIGHT_K 420.0
float carLamp(vec3 p, vec3 w, vec3 n, vec3 F, vec3 S){
  vec3 d = p - w; float r2 = dot(d, d); vec3 L = d * inversesqrt(max(r2, 1e-4));
  vec3 b = -L;                                            // směr paprsku od lampy k bodu
  float f = dot(b, F), lat = dot(b, S);
  float hc = f * inversesqrt(f * f + lat * lat + 1e-6);   // cos vodorovného úhlu od osy
  float hz = smoothstep(0.78, 0.985, hc) * step(0.0, f);  // 0 při ~38,7°, plný svit do ~10° od osy
  float e = b.y;                                          // sin elevace paprsku (záporný = dolů)
  float up = exp(-max(e + 0.025, 0.0) * 9.0);             // měkký horní ořez s rozptylem
  float dn = exp(-max(-e - 0.04, 0.0) * 8.0);             // pod osou pozvolna slábne (blízko před autem ne přepálené)
  float ndl = max((dot(n, L) + 0.3) / 1.3, 0.0);          // malý „wrap“: vozovka pod tečným úhlem dostane světlo
  float range = 1.0 - smoothstep(38.0, 62.0, sqrt(r2));
  return hz * up * dn * ndl * range / (r2 + 4.0 + 30.0 * exp(-r2 / 14.0));   // těsně u světel (pod 4 m) už ozáření neroste do přepalu
}
vec3 carLight(vec3 w, vec3 n){
  if (uCarA.w <= 0.0) return vec3(0.0);
  vec3 F = normalize(vec3(uCarB.x, 0.0, uCarB.z));
  vec3 S = vec3(F.z, 0.0, -F.x);                          // cross(up, F)
  vec3 c = uCarA.xyz;
  float e = carLamp(c - S * 0.62, w, n, F, S) + carLamp(c + S * 0.62, w, n, F, S);
  return vec3(1.00, 0.95, 0.82) * (CAR_LIGHT_K * uCarA.w * e);
}

// --- Skenovací vlna (zhmotnění města) ---
// 0 = ještě nezhmotněno, 1 = plně zhmotněno
// okraj města: data končí obdélníkem → místo rovné hrany měkký nepravidelný kruhový okraj (město se "vytrácí" do tmy)
float cityEdge(vec2 xz){ float r = length(xz - vec2(40.0, -30.0)) + 300.0 * (vnoise(xz * 0.0017) - 0.5) + 120.0 * (vnoise(xz * 0.006 + 7.3) - 0.5); return 1.0 - smoothstep(2780.0, 3230.0, r); }
float revealMask(vec2 xz){ float d = distance(xz, uRevealOrigin); return (1.0 - smoothstep(uReveal - uRevealWidth, uReveal, d)) * cityEdge(xz); }
// 0..1 špička přesně na čele vlny (pro záři hrany / drátěný efekt)
float revealFront(vec2 xz){ float d = distance(xz, uRevealOrigin); float x = (d - (uReveal - uRevealWidth)) / max(uRevealWidth, 1.0);
  float q = clamp((x - 0.5) * 3.2, -8.0, 8.0);   // POZOR: žádné pow(záporné, 2.0) – na D3D/ANGLE dává NaN
  return (uReveal < 0.0 || uReveal > 2.0e4) ? 0.0 : exp(-q * q); }

// --- Výšková exponenciální mlha (analytický integrál) ---
float fogAmount(vec3 wpos){ vec3 v = wpos - uCamPos; float dist = length(v);
  float t = v.y / uFogHeight; float integ = abs(t) > 1e-3 ? (1.0 - exp(-t)) / t : 1.0;
  return clamp(1.0 - exp(-uFogDensity * dist * exp(-max(uCamPos.y, 0.0) / uFogHeight) * integ), 0.0, 1.0); }
// neprůhledné materiály:
vec3 applyFog(vec3 col, vec3 wpos){ return mix(col, uFogColor, fogAmount(wpos)); }
// aditivní (svítící) materiály: col *= fogTransmit(wpos)
float fogTransmit(vec3 wpos){ return 1.0 - fogAmount(wpos); }
#endif
`;
