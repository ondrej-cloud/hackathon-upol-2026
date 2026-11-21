/* 10c-2 · motor 3D noční Olomouce pro finále posledního snímku (WebGL2, bez knihoven, běží z file://).
   window.Finale.mesto = { vytvor(canvas, data, reka), kresli(stav), smaz(), zije(), info() }.
   1. Výškové pole: 17 525 budov se jednou vykreslí do textury 4096² (MAX = výška, 2,75 m na texel).
   2. MAPA SVĚTLA SE SKUTEČNÝM VRHÁNÍM PAPRSKŮ: každá lampa je čtverec o poloměru 36 m; pro každý texel země se spočte osvit
      svítidla ve výšce 9 m (h³/(h²+d²)^1,5) a stínový paprsek od země ke svítidlu projde ve 20 krocích výškovým polem
      (zablokuje ho dům vyšší než paprsek; měkký polostín z nejmenší vůle). Mapa se mění průběžně: každý snímek se znovu
      vrhnou jen lampy, jejichž cílový jas se od nakresleného liší o víc než 0,01 (se znaménkem, sčítáním), nejvýš asi 1 200.
      Tím jediným mechanismem vzniká vlna rozsvícení, stmívání každé ulice i svítání.
   3. Scéna do HDR (RGBA16F): země = mapa světla × teplá barva, budovy (jeden instancovaný příkaz), stěny chytají světlo země
      4 m před sebou × exp(-z/9 m), řeka = tmavé zrcadlo.
   4. Světla lamp a auta kreslí vrstva F.svetla (s10c-3-svetla.js); když chybí, kreslí se tu jednoduché body.
   5. Dodělávka: opar počítaný pochodem paprsku (10 kroků vrstvou 0–140 m, rozptyl z rozmazané mapy světla), vzdálenostní mlha,
      záře (5 úrovní), filmové mapování tónů, statický dither. Výstup s předem vynásobenou průhledností: a = max(zjev, max(rgb)).
   Ladění: ?finale_test=mesto spustí samostatnou zkoušku (?finale_kam=S čas kamery, ?pohled=shora pohled shora na mapu světla,
   ?shora_m=1600 šířka pohledu shora v metrech, ?shora_x, ?shora_y střed, ?mesto_vlna=1 vlna rozsvícení podle data.prilet,
   ?mesto_hodina=H jas ulic podle rozpisu v hodinu H, ?mesto_amp=A jeden jas všem, ?mesto_bez_svetel=1 bez vrstvy F.svetla,
   ?mesto_voda=1 obarví řeku, window.finaleMestoBench(n) změří n snímků za sebou), ?finale_kvalita=0|1|2 vynutí stupeň kvality.
   Vzhled jde doladit bez úprav kódu: ?mesto_zisk, ?mesto_opar, ?mesto_exp, ?mesto_zar, ?mesto_nebe, ?mesto_dist, ?mesto_vys. */
(function () {
  'use strict';
  const F = window.Finale = window.Finale || {};
  const S = window.Svetlo;
  const lad = n => (S && S.ladeni ? S.ladeni(n) : null);

  /* ---------- konstanty ---------- */
  const VYSKA_SV = 9, POLOMER = 36, KROKU_STIN = 20;              /* svítidlo nad zemí (m), dosah kaluže (m), kroky stínového paprsku */
  const NAJEDNOU = 1200, PRAH = 0.01;                             /* nejvýš lamp za snímek, nejmenší změna jasu, která se znovu vrhá */
  const FOV = 32 * Math.PI / 180, BLIZKO = 30, DALEKO = 25000;
  const HORIZONT = 360 / 1080;                                    /* kde na plátně leží obzor (podíl výšky od horního okraje) */
  const OPAR_VYSKA = 140;
  const ladC = (n, d) => { const v = lad(n); return typeof v === 'number' ? v : d; };   /* ladění vzhledu (čte se jednou): ?mesto_zisk= ?mesto_opar= ?mesto_exp= ?mesto_zar= ?mesto_nebe= ?mesto_dist= ?mesto_vys= */
  const KAM_D = ladC('mesto_dist', 2750), KAM_V = ladC('mesto_vys', 0.11);
  const lin = c => [Math.pow(c[0] / 255, 2.2), Math.pow(c[1] / 255, 2.2), Math.pow(c[2] / 255, 2.2)];
  const TEPLA = lin((S && S.TEPLA) || [255, 194, 122]), JADRO = lin((S && S.JADRO) || [255, 241, 214]), PLAN = lin((S && S.PLAN) || [198, 205, 217]);
  const STRANKA = lin([3, 5, 9]), NOC2 = lin([10, 16, 28]);

  /* ---------- shadery ---------- */
  const HLAVA = '#version 300 es\nprecision highp float;\nprecision highp sampler2D;\n';
  const MAPA_UV = 'uniform vec4 uMapa; vec2 mapaUV(vec2 p){ return (p - uMapa.xy) * uMapa.z + 0.5; }\n';

  const VS_VYSKY = HLAVA + MAPA_UV + `
layout(location=0) in vec2 aQ; layout(location=1) in vec4 aB0; layout(location=2) in vec2 aB1;
out float vH;
void main(){
  float c = cos(aB1.y), s = sin(aB1.y);
  vec2 l = aQ * (aB0.zw + 0.6);
  vec2 p = aB0.xy + vec2(c * l.x - s * l.y, s * l.x + c * l.y);
  vH = aB1.x;
  gl_Position = vec4((mapaUV(p) - 0.5) * 2.0, 0.0, 1.0);
}`;
  const FS_VYSKY = HLAVA + `in float vH; out vec4 o; void main(){ o = vec4(vH, 0.0, 0.0, 1.0); }`;

  /* vrhání světla jedné lampy se stínovým paprskem */
  const VS_LAMPA = HLAVA + MAPA_UV + `
layout(location=0) in vec2 aQ; layout(location=1) in vec3 aL;
uniform float uR;
out vec2 vP; flat out vec3 vL;
void main(){
  vec2 p = aL.xy + aQ * uR;
  vP = p; vL = aL;
  gl_Position = vec4((mapaUV(p) - 0.5) * 2.0, 0.0, 1.0);
}`;
  const FS_LAMPA = HLAVA + MAPA_UV + `
in vec2 vP; flat in vec3 vL;
uniform sampler2D uH; uniform float uR; uniform float uHs;
out vec4 o;
void main(){
  vec2 dv = vP - vL.xy; float d = length(dv);
  if (d > uR) discard;
  float hr = texture(uH, mapaUV(vP)).r;
  if (hr > 0.5) discard;                                   /* texel uvnitř domu nedostane nic */
  float h2 = uHs * uHs;
  float f = h2 * uHs / pow(h2 + d * d, 1.5);
  f *= 1.0 - smoothstep(0.4 * uR, uR, d);
  float vis = 1.0;
  if (d > 3.0) {
    float tMax = 1.0 - 2.5 / d;                            /* posledních 2,5 m u svítidla se nezkoumá (lampa stojí u fasády) */
    for (int i = 0; i < ${KROKU_STIN}; i++) {
      float t = (float(i) + 0.5) / float(${KROKU_STIN}) * tMax;
      vec2 q = mix(vP, vL.xy, t);
      float rz = mix(0.25, uHs, t);
      float hb = texture(uH, mapaUV(q)).r;
      float w = 0.25 + 2.4 * t;                            /* polostín: čím blíž svítidlu překážka je, tím měkčí stín */
      vis = min(vis, clamp((rz - hb) / w + 0.5, 0.0, 1.0));
    }
  }
  o = vec4(vL.z * f * vis, 0.0, 0.0, 1.0);
}`;

  const VS_VODA = HLAVA + MAPA_UV + `layout(location=0) in vec2 aP; void main(){ gl_Position = vec4((mapaUV(aP) - 0.5) * 2.0, 0.0, 1.0); }`;
  const FS_VODA = HLAVA + `out vec4 o; void main(){ o = vec4(1.0); }`;

  const SPOLECNE_SC = MAPA_UV + `
uniform sampler2D uLM; uniform float uZjev; uniform float uZisk; uniform vec3 uTepla; uniform vec3 uJadro;
vec3 tepla(float l){ return mix(uTepla, uJadro, smoothstep(0.9, 3.2, l)) * l * uZisk; }
float lm(vec2 p){ vec2 uv = mapaUV(p); float m = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0); return max(texture(uLM, uv).r, 0.0) * m; }
float lmL(vec2 p, float lod){ vec2 uv = mapaUV(p); float m = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0); return max(textureLod(uLM, uv, lod).r, 0.0) * m; }
`;
  const VS_ZEME = HLAVA + `layout(location=0) in vec2 aP; uniform mat4 uVP; out vec2 vW; void main(){ vW = aP; gl_Position = uVP * vec4(aP, 0.0, 1.0); }`;
  const FS_ZEME = HLAVA + SPOLECNE_SC + `
in vec2 vW; uniform sampler2D uVoda; uniform float uMaVodu; uniform vec3 uOko; uniform float uCas; uniform sampler2D uOdraz; uniform vec2 uScr;
out vec4 o;
void main(){
  float l = lm(vW);
  vec3 c = vec3(0.0011, 0.0014, 0.0022) + tepla(l);
  if (uMaVodu > 0.5) {
    vec2 uv = mapaUV(vW);
    float w = texture(uVoda, uv).r;
    if (w > 0.0) {
      /* tmavé zrcadlo: odraz osvětlených břehů podél odraženého paprsku, mírně zvlněný, se svislým protažením */
      vec2 dir = normalize(vW - uOko.xy);
      float vln = sin(dot(vW, vec2(0.031, 0.047)) + uCas * 0.11) * 0.5 + sin(dot(vW, vec2(-0.053, 0.021)) - uCas * 0.07) * 0.5;
      float r = 0.0;
      for (int i = 1; i <= 6; i++) { float s = float(i) * 9.0; r += lmL(vW + dir * (s + vln * 3.0), 2.5) * (1.0 - float(i) / 7.0); }
      r *= 0.08;
      /* zrcadlo: světla lamp vykreslená zrcadlově kolem z = 0, svisle protažená a pomalu zvlněná */
      vec2 su = gl_FragCoord.xy / uScr; vec3 od = vec3(0.0); float sw = 0.0;
      for (int k = -4; k <= 4; k++) { float wk = 1.0 - abs(float(k)) / 5.0; od += texture(uOdraz, su + vec2(vln * 0.0016, float(k) * 0.0042)).rgb * wk; sw += wk; }
      od /= sw;
      vec3 voda = vec3(0.0030, 0.0050, 0.0110) * 1.3 + tepla(lmL(vW, 7.0)) * 0.22 + tepla(r) + tepla(l) * 0.05 + od * 0.6;   /* odraz nebe nad obzorem (barva --noc2) a záře nad městem */
      c = mix(c, voda, w);
      if (uMaVodu > 1.5) c = mix(c, vec3(0.05, 0.08, 0.14), w);
    }
  }
  o = vec4(c * uZjev, 1.0);
}`;

  const VS_DUM = HLAVA + `
layout(location=0) in vec3 aV; layout(location=1) in vec3 aN; layout(location=2) in vec4 aB0; layout(location=3) in vec2 aB1;
uniform mat4 uVP; out vec3 vW; out vec3 vN;
void main(){
  float c = cos(aB1.y), s = sin(aB1.y);
  vec2 l = aV.xy * aB0.zw;
  vec3 p = vec3(aB0.xy + vec2(c * l.x - s * l.y, s * l.x + c * l.y), aV.z * aB1.x);
  vW = p; vN = vec3(c * aN.x - s * aN.y, s * aN.x + c * aN.y, aN.z);
  gl_Position = uVP * vec4(p, 1.0);
}`;
  const FS_DUM = HLAVA + SPOLECNE_SC + `
in vec3 vW; in vec3 vN; out vec4 o;
void main(){
  vec3 c;
  if (vN.z > 0.5) {
    c = vec3(0.0009, 0.0012, 0.0019) + tepla(lmL(vW.xy, 4.0)) * 0.035;
  } else {
    float l = lm(vW.xy + vN.xy * 4.0);
    float z = max(vW.z, 0.0);
    c = vec3(0.0010, 0.0013, 0.0020) + tepla(l) * (0.62 * exp(-z / 9.0) + 0.03);
  }
  o = vec4(c * uZjev, 1.0);
}`;

  /* náhradní body světel, když vrstva F.svetla chybí */
  const VS_BODY = HLAVA + `
layout(location=0) in vec2 aXY; layout(location=1) in float aA;
uniform mat4 uVP; uniform float uMer; out float vA;
void main(){
  vec4 p = uVP * vec4(aXY, ${VYSKA_SV}.0, 1.0);
  gl_Position = p; vA = aA;
  gl_PointSize = aA > 0.001 ? clamp(5200.0 / max(p.w, 1.0), 1.6, 7.0) * uMer : 0.0;
}`;
  const FS_BODY = HLAVA + `in float vA; uniform vec3 uJadro; out vec4 o;
void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; o = vec4(uJadro * 4.0 * vA * (1.0 - r) * (1.0 - r), 1.0); }`;

  const VS_PLNY = HLAVA + `out vec2 vUv; void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

  /* opar: pochod paprsku vrstvou 0–140 m, rozptýlené světlo z rozmazané mapy světla */
  const FS_OPAR = HLAVA + MAPA_UV + `
in vec2 vUv; uniform sampler2D uHloubka; uniform sampler2D uLM; uniform mat4 uInv; uniform vec3 uOko; uniform int uKroku; uniform float uSila;
out vec4 o;
void main(){
  float d = texture(uHloubka, vUv).r;
  vec4 w = uInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vec3 pw = w.xyz / w.w;
  vec3 rd = pw - uOko; float tS = length(rd); rd /= tS;
  if (d >= 1.0) tS = 30000.0;
  vec3 acc = vec3(0.0);
  if (rd.z < -1e-4 && uOko.z > 0.0) {
    float t0 = max(0.0, (uOko.z - ${OPAR_VYSKA}.0) / -rd.z), t1 = min(tS, uOko.z / -rd.z);
    if (t1 > t0) {
      float j = 0.5, dt = (t1 - t0) / float(uKroku), s = 0.0;
      for (int i = 0; i < 12; i++) {
        if (i >= uKroku) break;
        vec3 p = uOko + rd * (t0 + (float(i) + j) * dt);
        vec2 uv = mapaUV(p.xy);
        float m = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
        float l = (textureLod(uLM, uv, 6.0).r * 0.6 + textureLod(uLM, uv, 7.5).r * 0.4) * m;
        float h = clamp(p.z / ${OPAR_VYSKA}.0, 0.0, 1.0);
        s += max(l, 0.0) * exp(-p.z / 38.0) * (1.0 - h);
      }
      acc = vec3(s * dt * uSila);
    }
  }
  o = vec4(acc, 1.0);
}`;

  const FS_PRAH = HLAVA + `in vec2 vUv; uniform sampler2D uT; uniform vec2 uPx; out vec4 o;
void main(){
  vec3 c = (texture(uT, vUv + uPx * vec2(-0.5, -0.5)).rgb + texture(uT, vUv + uPx * vec2(0.5, -0.5)).rgb + texture(uT, vUv + uPx * vec2(-0.5, 0.5)).rgb + texture(uT, vUv + uPx * vec2(0.5, 0.5)).rgb) * 0.25;
  float b = max(c.r, max(c.g, c.b));
  float k = clamp(b - 0.7, 0.0, 0.6); k = k * k / 2.4;           /* měkké koleno kolem prahu 1 */
  float w = max(k, b - 1.0) / max(b, 1e-4);
  o = vec4(min(c * w, vec3(40.0)), 1.0);
}`;
  const FS_DOLU = HLAVA + `in vec2 vUv; uniform sampler2D uT; uniform vec2 uPx; out vec4 o;
void main(){
  vec3 a = texture(uT, vUv).rgb * 0.5;
  a += (texture(uT, vUv + uPx * vec2(-1.0, -1.0)).rgb + texture(uT, vUv + uPx * vec2(1.0, -1.0)).rgb + texture(uT, vUv + uPx * vec2(-1.0, 1.0)).rgb + texture(uT, vUv + uPx * vec2(1.0, 1.0)).rgb) * 0.125;
  o = vec4(a, 1.0);
}`;
  const FS_NAHORU = HLAVA + `in vec2 vUv; uniform sampler2D uT; uniform vec2 uPx; uniform float uK; out vec4 o;
void main(){
  vec3 a = texture(uT, vUv).rgb * 4.0;
  a += (texture(uT, vUv + uPx * vec2(-1.0, 0.0)).rgb + texture(uT, vUv + uPx * vec2(1.0, 0.0)).rgb + texture(uT, vUv + uPx * vec2(0.0, 1.0)).rgb + texture(uT, vUv + uPx * vec2(0.0, -1.0)).rgb) * 2.0;
  a += texture(uT, vUv + uPx * vec2(-1.0, -1.0)).rgb + texture(uT, vUv + uPx * vec2(1.0, -1.0)).rgb + texture(uT, vUv + uPx * vec2(-1.0, 1.0)).rgb + texture(uT, vUv + uPx * vec2(1.0, 1.0)).rgb;
  o = vec4(a / 16.0 * uK, 1.0);
}`;

  const FS_SLOZ = HLAVA + `
in vec2 vUv; uniform sampler2D uHDR; uniform sampler2D uHloubka; uniform sampler2D uOpar; uniform sampler2D uZare;
uniform mat4 uInv; uniform vec3 uOko; uniform float uZjev; uniform float uExp; uniform float uZar; uniform float uMlha; uniform float uOparK;
uniform vec3 uNebeH; uniform vec3 uNebeN; uniform vec3 uOparB; uniform vec3 uRano; uniform float uRanoK; uniform float uNebe;
uniform sampler2D uLM; uniform vec4 uMapa; uniform float uZaraNebe;
vec2 mapaUV(vec2 p){ return (p - uMapa.xy) * uMapa.z + 0.5; }
/* záře nad městem: paprsek nad obzorem se ve 6 krocích dívá, kolik světla je pod ním (velmi rozmazaná mapa světla) */
float zaraNebe(vec3 rd){
  vec2 h = normalize(rd.xy + 1e-6); float s = 0.0;
  for (int i = 0; i < 6; i++) { float D = 900.0 + float(i) * 1500.0; vec2 uv = mapaUV(uOko.xy + h * D);
    float m = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    s += max(textureLod(uLM, uv, 8.5).r, 0.0) * m; }
  return s / 6.0 * exp(-max(rd.z, 0.0) * 85.0);
}
out vec4 o;
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float bayer(vec2 p){ ivec2 q = ivec2(mod(p, 4.0)); int i = q.x + q.y * 4;
  int b[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); return (float(b[i]) + 0.5) / 16.0; }
void main(){
  vec3 c = texture(uHDR, vUv).rgb;
  float d = texture(uHloubka, vUv).r;
  vec4 w = uInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vec3 pw = w.xyz / w.w;
  vec3 rd = normalize(pw - uOko);
  float e = rd.z;
  vec3 nebe = mix(uNebeH, uNebeN, smoothstep(0.0, 0.16, e)) + uRano * uRanoK * exp(-max(e, 0.0) * 22.0);
  if (uNebe > 0.5) nebe += uOparB * zaraNebe(rd) * uZaraNebe;
  if (d >= 1.0 && uNebe > 0.5) c += nebe * uZjev;
  else if (uMlha > 0.0) {
    float dist = length(pw - uOko);
    float f = (1.0 - exp(-max(dist - 2500.0, 0.0) / uMlha)) * 0.92;
    c = mix(c, nebe * uZjev, f);
  }
  c += texture(uOpar, vUv).rgb * uOparB * uOparK * uZjev;
  c += texture(uZare, vUv).rgb * uZar;
  vec3 t = aces(c * uExp);
  t = pow(t, vec3(1.0 / 2.2));
  t += (bayer(gl_FragCoord.xy) - 0.5) / 255.0;
  t = clamp(t, 0.0, 1.0);
  float a = max(uZjev, max(t.r, max(t.g, t.b)));
  o = vec4(min(t, vec3(a)), a);
}`;

  /* ---------- stav motoru ---------- */
  let gl = null, cv = null, D = null, zivy = false, N = 0, nB = 0;
  let P = {}, LOK = {}, VAO = {}, BUF = {};
  let texH = null, fbH = null, texLM = null, fbLM = null, LMN = 4096, LMtyp = 0, texVoda = null, maVodu = false;
  let W = 0, H = 0, texHDR = null, texHl = null, fbS = null, texOpar = null, fbOpar = null, zare = [], texOdraz = null, fbOdraz = null;
  let kvalita = 2, vynucena = null, meritko = 1, kroky = 10;
  let kresleno = null, kand = null, vyber = null, inst = null, amps = null, nenulovych = 0, lmSpinava = false, odMip = 1, potrebaMip = false;
  let zahrati = 0, svetlaOk = false, svetlaZkouseno = false, msOdhad = 16.7, oknoSum = 0, oknoN = 0, minule = 0;
  const VP = new Float32Array(16), INV = new Float32Array(16), VPO = new Float32Array(16), V = new Float32Array(16), PR = new Float32Array(16);
  const OKO = [0, 0, 0], CIL = [0, 0, 0];
  const KAM = { vp: VP, oko: OKO, sirka: 0, vyska: 0, ohnisko: 3400, meritko: 1, vpOdraz: VPO };
  const KAMO = { vp: VPO, oko: [0, 0, 0], sirka: 0, vyska: 0, ohnisko: 3400, meritko: 1, odraz: true };
  let shora = null;                                                /* ladění: pohled shora */

  /* ---------- pomůcky GL ---------- */
  function shader(typ, zdroj) {
    const s = gl.createShader(typ); gl.shaderSource(s, zdroj); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { const e = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error('shader: ' + e); }
    return s;
  }
  function program(jmeno, vs, fs, uniformy) {
    const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('program ' + jmeno + ': ' + gl.getProgramInfoLog(p));
    P[jmeno] = p; const l = LOK[jmeno] = {};
    uniformy.forEach(u => { l[u] = gl.getUniformLocation(p, u); });
  }
  function textura(w, h, vnitrni, format, typ, filtr, mip) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (mip) gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, vnitrni, w, h);
    else gl.texImage2D(gl.TEXTURE_2D, 0, vnitrni, w, h, 0, format, typ, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : filtr);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtr);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function fb(tex, hloubka) {
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (hloubka) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, hloubka, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return ok ? f : null;
  }
  function pole(data, cil) { const b = gl.createBuffer(); gl.bindBuffer(cil || gl.ARRAY_BUFFER, b); gl.bufferData(cil || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; }
  function atribut(loc, buf, n, krok, posun, delitel) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, n, gl.FLOAT, false, krok * 4, posun * 4); gl.vertexAttribDivisor(loc, delitel || 0);
  }

  /* ---------- cíle podle stupně kvality ---------- */
  function zrus(t) { if (t) gl.deleteTexture(t); }
  function alokuj() {
    zrus(texHDR); zrus(texHl); zrus(texOpar); zrus(texOdraz); if (fbOdraz) gl.deleteFramebuffer(fbOdraz); zare.forEach(z => { zrus(z.t); gl.deleteFramebuffer(z.f); });
    if (fbS) gl.deleteFramebuffer(fbS); if (fbOpar) gl.deleteFramebuffer(fbOpar);
    meritko = kvalita === 2 ? 1 : kvalita === 1 ? 0.75 : 0.6; kroky = kvalita === 2 ? 10 : kvalita === 1 ? 8 : 6;
    W = Math.round(cv.width * meritko); H = Math.round(cv.height * meritko);
    texHDR = textura(W, H, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR);
    texHl = textura(W, H, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
    fbS = fb(texHDR, texHl);
    const w2 = Math.max(1, W >> 1), h2 = Math.max(1, H >> 1);
    texOpar = textura(w2, h2, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR); fbOpar = fb(texOpar);
    texOdraz = textura(w2, h2, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR); fbOdraz = fb(texOdraz);   /* odrazy světel ve vodě */
    zare = [];
    for (let i = 0, w = w2, h = h2; i < 6; i++, w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) { const t = textura(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR); zare.push({ t, f: fb(t), w, h }); }
    if (!fbS || !fbOpar || zare.some(z => !z.f)) throw new Error('nejde vytvořit HDR cíle');
  }

  /* ---------- vytvoření ---------- */
  function vytvor(canvas, data, reka) {
    try {
      zivy = false;
      if (!canvas || !data || !data.lx) return false;
      cv = canvas; D = data; N = data.N || data.lx.length; nB = data.budovy ? data.budovy.length / 6 : 0;
      gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (!gl) return false;
      const cbf = gl.getExtension('EXT_color_buffer_float'), cbh = cbf ? null : gl.getExtension('EXT_color_buffer_half_float');
      if (!cbf && !cbh) return false;
      const fBlend = gl.getExtension('EXT_float_blend'), fLin = gl.getExtension('OES_texture_float_linear');
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); zivy = false; }, false);

      const vk = lad('finale_kvalita');
      if (vk === 0 || vk === 1 || vk === 2) { vynucena = vk; kvalita = vk; } else kvalita = 2;
      LMN = kvalita === 0 ? 2048 : 4096;
      LMtyp = cbf && fBlend && fLin ? 32 : 16;                     /* sčítaná mapa světla: 32 bitů, když to grafika umí (bez driftu) */

      program('vysky', VS_VYSKY, FS_VYSKY, ['uMapa']);
      program('lampa', VS_LAMPA, FS_LAMPA, ['uMapa', 'uH', 'uR', 'uHs']);
      program('voda', VS_VODA, FS_VODA, ['uMapa']);
      const SC = ['uMapa', 'uLM', 'uZjev', 'uZisk', 'uTepla', 'uJadro', 'uVP'];
      program('zeme', VS_ZEME, FS_ZEME, SC.concat(['uVoda', 'uMaVodu', 'uOko', 'uCas', 'uOdraz', 'uScr']));
      program('dum', VS_DUM, FS_DUM, SC);
      program('body', VS_BODY, FS_BODY, ['uVP', 'uMer', 'uJadro']);
      program('opar', VS_PLNY, FS_OPAR, ['uMapa', 'uHloubka', 'uLM', 'uInv', 'uOko', 'uKroku', 'uSila']);
      program('prah', VS_PLNY, FS_PRAH, ['uT', 'uPx']);
      program('dolu', VS_PLNY, FS_DOLU, ['uT', 'uPx']);
      program('nahoru', VS_PLNY, FS_NAHORU, ['uT', 'uPx', 'uK']);
      program('sloz', VS_PLNY, FS_SLOZ, ['uHDR', 'uHloubka', 'uOpar', 'uZare', 'uInv', 'uOko', 'uZjev', 'uExp', 'uZar', 'uMlha', 'uOparK', 'uNebeH', 'uNebeN', 'uOparB', 'uRano', 'uRanoK', 'uNebe', 'uLM', 'uMapa', 'uZaraNebe']);

      /* geometrie */
      const stred = data.stred || [700, -500], rozsah = data.rozsah || 11264;
      MAPA4[0] = stred[0]; MAPA4[1] = stred[1]; MAPA4[2] = 1 / rozsah; MAPA4[3] = 0;
      BUF.ctverec = pole(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
      BUF.budovy = pole(data.budovy || new Float32Array(6));
      const Z = 22000;
      BUF.zeme = pole(new Float32Array([stred[0] - Z, stred[1] - Z, stred[0] + Z, stred[1] - Z, stred[0] - Z, stred[1] + Z, stred[0] + Z, stred[1] + Z]));
      /* kvádr bez dna: 5 stěn po 4 vrcholech (poloha xyz, normála xyz) */
      const k = [], ix = [];
      const stena = (a, b, c, d, n) => { const o = k.length / 6; [a, b, c, d].forEach(v => k.push(v[0], v[1], v[2], n[0], n[1], n[2])); ix.push(o, o + 1, o + 2, o, o + 2, o + 3); };
      stena([-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [0, 0, 1]);
      stena([-1, -1, 0], [1, -1, 0], [1, -1, 1], [-1, -1, 1], [0, -1, 0]);
      stena([1, -1, 0], [1, 1, 0], [1, 1, 1], [1, -1, 1], [1, 0, 0]);
      stena([1, 1, 0], [-1, 1, 0], [-1, 1, 1], [1, 1, 1], [0, 1, 0]);
      stena([-1, 1, 0], [-1, -1, 0], [-1, -1, 1], [-1, 1, 1], [-1, 0, 0]);
      BUF.kvadr = pole(new Float32Array(k)); BUF.kvadrIx = pole(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER); BUF.kvadrN = ix.length;
      const xy = new Float32Array(N * 2); for (let i = 0; i < N; i++) { xy[2 * i] = data.lx[i]; xy[2 * i + 1] = data.ly[i]; }
      BUF.bodyXY = pole(xy);
      amps = new Float32Array(N); BUF.bodyA = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.bodyA); gl.bufferData(gl.ARRAY_BUFFER, amps, gl.DYNAMIC_DRAW);
      inst = new Float32Array(N * 3); BUF.inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, BUF.inst); gl.bufferData(gl.ARRAY_BUFFER, inst, gl.DYNAMIC_DRAW);
      kresleno = new Float32Array(N); kand = new Int32Array(N); vyber = new Int32Array(N);

      VAO.vysky = gl.createVertexArray(); gl.bindVertexArray(VAO.vysky);
      atribut(0, BUF.ctverec, 2, 2, 0); atribut(1, BUF.budovy, 4, 6, 0, 1); atribut(2, BUF.budovy, 2, 6, 4, 1);
      VAO.lampa = gl.createVertexArray(); gl.bindVertexArray(VAO.lampa);
      atribut(0, BUF.ctverec, 2, 2, 0); atribut(1, BUF.inst, 3, 3, 0, 1);
      VAO.zeme = gl.createVertexArray(); gl.bindVertexArray(VAO.zeme); atribut(0, BUF.zeme, 2, 2, 0);
      VAO.dum = gl.createVertexArray(); gl.bindVertexArray(VAO.dum);
      atribut(0, BUF.kvadr, 3, 6, 0); atribut(1, BUF.kvadr, 3, 6, 3); atribut(2, BUF.budovy, 4, 6, 0, 1); atribut(3, BUF.budovy, 2, 6, 4, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, BUF.kvadrIx);
      VAO.body = gl.createVertexArray(); gl.bindVertexArray(VAO.body); atribut(0, BUF.bodyXY, 2, 2, 0); atribut(1, BUF.bodyA, 1, 1, 0);
      VAO.plny = gl.createVertexArray();
      gl.bindVertexArray(null);

      /* výškové pole a mapa světla */
      texH = textura(4096, 4096, gl.R16F, gl.RED, gl.HALF_FLOAT, gl.LINEAR); fbH = fb(texH);
      if (LMtyp === 32) texLM = textura(LMN, LMN, gl.R32F, gl.RED, gl.FLOAT, gl.LINEAR, true);
      else texLM = textura(LMN, LMN, gl.R16F, gl.RED, gl.HALF_FLOAT, gl.LINEAR, true);
      fbLM = fb(texLM);
      const an = gl.getExtension('EXT_texture_filter_anisotropic');
      if (!fbLM && LMtyp === 32) { gl.deleteTexture(texLM); LMtyp = 16; texLM = textura(LMN, LMN, gl.R16F, gl.RED, gl.HALF_FLOAT, gl.LINEAR, true); fbLM = fb(texLM); }
      if (!fbH || !fbLM) return false;
      if (an) { gl.bindTexture(gl.TEXTURE_2D, texLM); gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
      vykresliVysky();
      smazLM();

      /* řeka: maska v osách mapy */
      maVodu = false;
      if (reka && reka.body && reka.troj && reka.troj.length >= 3) {
        texVoda = textura(2048, 2048, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.LINEAR); const fv = fb(texVoda);
        if (fv) {
          const b = pole(new Float32Array(reka.body)), ib = pole(new Uint32Array(reka.troj), gl.ELEMENT_ARRAY_BUFFER);
          const va = gl.createVertexArray(); gl.bindVertexArray(va); atribut(0, b, 2, 2, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fv); gl.viewport(0, 0, 2048, 2048); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.useProgram(P.voda); gl.uniform4fv(LOK.voda.uMapa, MAPA4); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
          gl.drawElements(gl.TRIANGLES, reka.troj.length, gl.UNSIGNED_INT, 0);
          gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fv); gl.deleteVertexArray(va); gl.deleteBuffer(b); gl.deleteBuffer(ib);
          gl.bindTexture(gl.TEXTURE_2D, texVoda); gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          maVodu = true;
        }
      }
      if (!texVoda) texVoda = textura(1, 1, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.NEAREST);

      alokuj();
      if (gl.getError() === gl.CONTEXT_LOST_WEBGL) return false;
      zivy = true; svetlaZkouseno = false; svetlaOk = false; zahrati = 0; minule = 0; oknoSum = 0; oknoN = 0;
      return true;
    } catch (e) {
      if (window.console) console.warn('Finale.mesto: 3D nejde, zůstává 2D finále (' + (e && e.message) + ')');
      zivy = false; return false;
    }
  }
  const MAPA4 = new Float32Array(4), LADVODA = lad('mesto_voda') !== null, BEZ_SVETEL = lad('mesto_bez_svetel') !== null;

  function vykresliVysky() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbH); gl.viewport(0, 0, 4096, 4096);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P.vysky); gl.uniform4fv(LOK.vysky.uMapa, MAPA4);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(VAO.vysky); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nB);
    gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function smazLM() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbLM); gl.viewport(0, 0, LMN, LMN); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, texLM); gl.generateMipmap(gl.TEXTURE_2D);
    if (kresleno) kresleno.fill(0); nenulovych = 0; lmSpinava = false; potrebaMip = false;
  }

  /* ---------- průběžná mapa světla ---------- */
  const KOSE = 32, kose = new Int32Array(KOSE + 1);
  function aktualizujLM(amp, hned, dt) {
    let n = 0;
    for (let i = 0; i < N; i++) { const d = amp[i] - kresleno[i]; if (d > PRAH || d < -PRAH) kand[n++] = i; }
    if (!n) {
      if (nenulovych === 0 && lmSpinava) smazLM();                 /* vše zhaslo: mapa se vynuluje přesně (žádné nasčítané zbytky) */
      return 0;
    }
    let m = n, src = kand;
    if (!hned && n > NAJEDNOU) {                                   /* největší rozdíly napřed: přihrádky podle velikosti rozdílu */
      kose.fill(0);
      for (let j = 0; j < n; j++) { const i = kand[j]; kose[Math.min(KOSE - 1, Math.floor(Math.abs(amp[i] - kresleno[i]) * KOSE / 1.2))]++; }
      let prah = KOSE - 1, s = 0;
      while (prah > 0 && s + kose[prah] < NAJEDNOU) { s += kose[prah]; prah--; }
      m = 0;
      for (let j = 0; j < n && m < NAJEDNOU; j++) { const i = kand[j]; if (Math.min(KOSE - 1, Math.floor(Math.abs(amp[i] - kresleno[i]) * KOSE / 1.2)) >= prah) vyber[m++] = i; }
      src = vyber;
    }
    for (let j = 0; j < m; j++) {
      const i = src[j], a = amp[i], d = a - kresleno[i];
      inst[3 * j] = D.lx[i]; inst[3 * j + 1] = D.ly[i]; inst[3 * j + 2] = d;
      if (kresleno[i] === 0 && a !== 0) nenulovych++; else if (kresleno[i] !== 0 && a === 0) nenulovych--;
      kresleno[i] = a;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, BUF.inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst, 0, m * 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbLM); gl.viewport(0, 0, LMN, LMN);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(P.lampa); const L = LOK.lampa;
    gl.uniform4fv(L.uMapa, MAPA4); gl.uniform1f(L.uR, POLOMER); gl.uniform1f(L.uHs, VYSKA_SV);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texH); gl.uniform1i(L.uH, 0);
    gl.bindVertexArray(VAO.lampa); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m);
    gl.bindVertexArray(null); gl.disable(gl.BLEND);
    lmSpinava = true; potrebaMip = true;
    return m;
  }

  /* ---------- kamera ---------- */
  function kamera(cas) {
    const st = Math.PI / 180;
    /* odkud se kamera dívá (azimut od severu po směru hodin): pomalé kyvadlo kolem západu (-90° ± 40°, na začátku stejných 0,3 °/s
       jako dřív). Plný oblet po deseti minutách dovedl kameru nad tmavý okraj města na severovýchodě a půl obrazu bylo prázdné. */
    const az = (-90 + 34 * Math.sin(cas / 170) + 6 * Math.sin(cas / 61)) * st;
    const dist = KAM_D + 650 * Math.sin(cas / 83 + 1) + 220 * Math.sin(cas / 37);
    const vys = dist * (KAM_V + 0.022 * Math.sin(cas / 127 + 2));
    const fa = (D && D.fakulta) || [876, -257];
    const u = 0.5 + 0.32 * Math.sin(cas * 2 * Math.PI / 149) + 0.18 * Math.sin(cas * 2 * Math.PI / 211 + 1.3);
    CIL[0] = fa[0] * u; CIL[1] = fa[1] * u; CIL[2] = 0;
    OKO[0] = CIL[0] + dist * Math.sin(az); OKO[1] = CIL[1] + dist * Math.cos(az); OKO[2] = vys;
    KAM.ohnisko = Math.hypot(dist, vys);
    /* pohled vodorovně (svislice zůstanou svislé), obzor posunutý objektivem na HORIZONT výšky */
    let fx = CIL[0] - OKO[0], fy = CIL[1] - OKO[1]; const fl = Math.hypot(fx, fy); fx /= fl; fy /= fl;
    const rx = fy, ry = -fx;                                       /* vpravo = vpřed × nahoru */
    V[0] = rx; V[4] = ry; V[8] = 0; V[12] = -(rx * OKO[0] + ry * OKO[1]);
    V[1] = 0; V[5] = 0; V[9] = 1; V[13] = -OKO[2];
    V[2] = -fx; V[6] = -fy; V[10] = 0; V[14] = fx * OKO[0] + fy * OKO[1];
    V[3] = 0; V[7] = 0; V[11] = 0; V[15] = 1;
    const ty = Math.tan(FOV / 2), asp = cv.width / cv.height, tx = ty * asp, n = BLIZKO, f = DALEKO;
    const t = 2 * ty * HORIZONT * n, b = -2 * ty * (1 - HORIZONT) * n, r = tx * n, l = -r;
    PR.fill(0);
    PR[0] = 2 * n / (r - l); PR[8] = (r + l) / (r - l); PR[5] = 2 * n / (t - b); PR[9] = (t + b) / (t - b);
    PR[10] = -(f + n) / (f - n); PR[14] = -2 * f * n / (f - n); PR[11] = -1;
    nasob(VP, PR, V);
    /* zrcadlo kolem z = 0 pro odrazy */
    for (let i = 0; i < 16; i++) VPO[i] = VP[i];
    VPO[8] = -VP[8]; VPO[9] = -VP[9]; VPO[10] = -VP[10]; VPO[11] = -VP[11];
    obrat(INV, VP);
  }
  function kameraShora() {
    const sir = shora.m, vys = sir * cv.height / cv.width;
    VP.fill(0);
    VP[0] = 2 / sir; VP[5] = 2 / vys; VP[10] = -1 / 200; VP[12] = -2 * shora.x / sir; VP[13] = -2 * shora.y / vys; VP[15] = 1;   /* z od -200 do 200 m -> hloubka */
    for (let i = 0; i < 16; i++) VPO[i] = VP[i];
    OKO[0] = shora.x; OKO[1] = shora.y; OKO[2] = 5000; KAM.ohnisko = 5000;
    obrat(INV, VP);
  }
  function nasob(o, a, b) {
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  function obrat(o, m) {
    const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
    const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
    const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
    const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) return; det = 1 / det;
    o[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det; o[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
    o[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det; o[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
    o[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det; o[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
    o[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det; o[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
    o[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det; o[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
    o[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det; o[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
    o[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det; o[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
    o[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det; o[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
  }

  /* ---------- jeden snímek ---------- */
  const ZISK = ladC('mesto_zisk', 0.3), EXPOZICE = ladC('mesto_exp', 1.0), ZAR_K = ladC('mesto_zar', 0.55), MLHA = 9000, OPAR_K = ladC('mesto_opar', 0.0009), ZARE_NEBE = ladC('mesto_nebe', 0.14);
  const RANO = new Float32Array(PLAN), TEPLA4 = new Float32Array(TEPLA), JADRO4 = new Float32Array(JADRO);
  const NEBE_H = new Float32Array(NOC2), NEBE_N = new Float32Array(STRANKA), OPAR_B = new Float32Array([TEPLA[0] * 0.8 + JADRO[0] * 0.2, TEPLA[1] * 0.8 + JADRO[1] * 0.2, TEPLA[2] * 0.8 + JADRO[2] * 0.2]);

  function scenaUniformy(L, st) {
    gl.uniform4fv(L.uMapa, MAPA4); gl.uniform1f(L.uZjev, st.zjev); gl.uniform1f(L.uZisk, ZISK);
    gl.uniform3fv(L.uTepla, TEPLA4); gl.uniform3fv(L.uJadro, JADRO4); gl.uniformMatrix4fv(L.uVP, false, VP);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texLM); gl.uniform1i(L.uLM, 0);
  }
  function plny(prog, cil, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, cil); gl.viewport(0, 0, w, h); gl.useProgram(prog); gl.bindVertexArray(VAO.plny); }
  function tex(jednotka, t, loc) { gl.activeTexture(gl.TEXTURE0 + jednotka); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, jednotka); }

  function kresli(st) {
    if (!zivy || !gl || gl.isContextLost()) { zivy = false; return; }
    const ted = performance.now();
    if (minule && !st.hned && ted - minule < 250) {                  /* po pauze (jiný snímek, skrytá karta) se neměří */
      const d = Math.min(50, ted - minule); msOdhad += (d - msOdhad) * 0.05;
      if (++zahrati > 90) { oknoSum += d; oknoN++; }                 /* první vteřiny (překlad shaderů, celá mapa světla) se nepočítají */
      if (oknoSum >= 2000) {                                       /* stupeň kvality dolů, když průměr za 2 s přesáhne 19 ms */
        if (vynucena === null && oknoSum / oknoN > 19 && kvalita > 0 && !st.hned) { kvalita--; alokuj(); }
        oknoSum = 0; oknoN = 0;
      }
    }
    minule = ted;
    if (!svetlaZkouseno && F.svetla && F.svetla.vytvor && !BEZ_SVETEL) { svetlaZkouseno = true; try { svetlaOk = !!F.svetla.vytvor(gl, D); } catch (e) { svetlaOk = false; } }

    /* 1. mapa světla (jen změny) */
    const amp = st.amp || amps;
    aktualizujLM(amp, !!st.hned, st.dt || 0);
    odMip += st.dt || 0.016;
    if (potrebaMip && (st.hned || odMip >= 0.05)) { gl.bindTexture(gl.TEXTURE_2D, texLM); gl.generateMipmap(gl.TEXTURE_2D); potrebaMip = false; odMip = 0; }

    /* 2. kamera */
    if (shora) kameraShora(); else kamera(st.cas || 0);
    KAM.sirka = W; KAM.vyska = H; KAM.meritko = H / 1080;

    /* 2b. odrazy ve vodě: světla zrcadlově kolem z = 0 do polovičního bufferu */
    if (maVodu && !shora) {
      const w2 = zare[0].w, h2 = zare[0].h;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbOdraz); gl.viewport(0, 0, w2, h2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
      KAMO.ohnisko = KAM.ohnisko; KAMO.sirka = w2; KAMO.vyska = h2; KAMO.meritko = h2 / 1080; KAMO.oko[0] = OKO[0]; KAMO.oko[1] = OKO[1]; KAMO.oko[2] = -OKO[2];
      let ok = false;
      if (svetlaOk && F.svetla.kresliOdraz) { try { F.svetla.kresliOdraz(gl, KAMO, st); ok = true; } catch (e) { ok = false; } }
      if (!ok) bodyFallback(VPO, h2, st, false);
      gl.disable(gl.BLEND); gl.depthMask(true);
    }

    /* 3. scéna do HDR */
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbS); gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);
    gl.useProgram(P.dum); scenaUniformy(LOK.dum, st);
    gl.bindVertexArray(VAO.dum); gl.drawElementsInstanced(gl.TRIANGLES, BUF.kvadrN, gl.UNSIGNED_SHORT, 0, nB);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(P.zeme); const LZ = LOK.zeme; scenaUniformy(LZ, st);
    tex(1, texVoda, LZ.uVoda); gl.uniform1f(LZ.uMaVodu, maVodu ? (LADVODA ? 2 : 1) : 0); gl.uniform3f(LZ.uOko, OKO[0], OKO[1], OKO[2]); gl.uniform1f(LZ.uCas, st.cas || 0);
    tex(2, texOdraz, LZ.uOdraz); gl.uniform2f(LZ.uScr, W, H);
    gl.bindVertexArray(VAO.zeme); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);

    /* 4. světla lamp a auta */
    let nakresleno = false;
    if (svetlaOk && F.svetla.kresli) {
      try { F.svetla.kresli(gl, KAM, st); nakresleno = true; } catch (e) { svetlaOk = false; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbS); gl.viewport(0, 0, W, H);
    }
    if (!nakresleno) bodyFallback(VP, H, st, true);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);

    /* 5. opar (poloviční rozlišení) */
    const w2 = zare[0].w, h2 = zare[0].h;
    plny(P.opar, fbOpar, w2, h2); const LO = LOK.opar;
    gl.uniform4fv(LO.uMapa, MAPA4); tex(0, texHl, LO.uHloubka); tex(1, texLM, LO.uLM);
    gl.uniformMatrix4fv(LO.uInv, false, INV); gl.uniform3f(LO.uOko, OKO[0], OKO[1], OKO[2]); gl.uniform1i(LO.uKroku, kroky); gl.uniform1f(LO.uSila, shora ? 0 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    /* 6. záře: práh, cesta dolů, cesta nahoru */
    plny(P.prah, zare[0].f, w2, h2); tex(0, texHDR, LOK.prah.uT); gl.uniform2f(LOK.prah.uPx, 1 / W, 1 / H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    for (let i = 1; i < zare.length; i++) {
      plny(P.dolu, zare[i].f, zare[i].w, zare[i].h); tex(0, zare[i - 1].t, LOK.dolu.uT); gl.uniform2f(LOK.dolu.uPx, 1 / zare[i - 1].w, 1 / zare[i - 1].h); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = zare.length - 1; i > 0; i--) {
      plny(P.nahoru, zare[i - 1].f, zare[i - 1].w, zare[i - 1].h); tex(0, zare[i].t, LOK.nahoru.uT); gl.uniform2f(LOK.nahoru.uPx, 1 / zare[i].w, 1 / zare[i].h); gl.uniform1f(LOK.nahoru.uK, 0.85); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);

    /* 7. složení na plátno */
    plny(P.sloz, null, cv.width, cv.height); const LS = LOK.sloz;
    tex(0, texHDR, LS.uHDR); tex(1, texHl, LS.uHloubka); tex(2, texOpar, LS.uOpar); tex(3, zare[0].t, LS.uZare); tex(4, texLM, LS.uLM); gl.uniform4fv(LS.uMapa, MAPA4); gl.uniform1f(LS.uZaraNebe, shora ? 0 : ZARE_NEBE);
    gl.uniformMatrix4fv(LS.uInv, false, INV); gl.uniform3f(LS.uOko, OKO[0], OKO[1], OKO[2]);
    gl.uniform1f(LS.uZjev, Math.max(0, Math.min(1, st.zjev))); gl.uniform1f(LS.uExp, EXPOZICE); gl.uniform1f(LS.uZar, ZAR_K);
    gl.uniform1f(LS.uMlha, shora ? 0 : MLHA); gl.uniform1f(LS.uOparK, OPAR_K); gl.uniform1f(LS.uNebe, shora ? 0 : 1);
    gl.uniform3fv(LS.uNebeH, NEBE_H); gl.uniform3fv(LS.uNebeN, NEBE_N); gl.uniform3fv(LS.uOparB, OPAR_B); gl.uniform3fv(LS.uRano, RANO);
    /* poslední půlhodina před 7:15: obzor slabě zesvětlí do studené bílé */
    const T = st.T || 0, Tn = T < 12 ? T + 24 : T;
    gl.uniform1f(LS.uRanoK, 0.018 * S_hladce((Tn - 30.75) / 0.5));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }
  /* náhradní body světel (když vrstva F.svetla chybí) */
  function bodyFallback(m, vys, st, hloubka) {
    if (st.amp) amps.set(st.amp);
    gl.bindBuffer(gl.ARRAY_BUFFER, BUF.bodyA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, amps);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    if (hloubka) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); } else gl.disable(gl.DEPTH_TEST);
    gl.useProgram(P.body); gl.uniformMatrix4fv(LOK.body.uVP, false, m); gl.uniform1f(LOK.body.uMer, vys / 1080); gl.uniform3fv(LOK.body.uJadro, JADRO4);
    gl.bindVertexArray(VAO.body); gl.drawArrays(gl.POINTS, 0, N); gl.bindVertexArray(null);
  }
  const S_hladce = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

  F.mesto = {
    vytvor,
    kresli: st => { try { kresli(st); } catch (e) { zivy = false; if (window.console) console.warn('Finale.mesto:', e && e.message); } },
    smaz: () => { if (zivy && gl) smazLM(); },
    zije: () => zivy && !!gl && !gl.isContextLost(),
    info: () => ({ kvalita, ms: Math.round(msOdhad * 10) / 10, msGpu: null,   /* ms = klouzavý průměr doby snímku (rAF), skutečný čas GPU prohlížeč neměří */
                  lm: LMN, lmBitu: LMtyp, rozliseni: [W, H] }),
    kamera: cas => { kamera(cas); return { vp: VP, oko: OKO.slice(), cil: CIL.slice() }; },
  };

  /* ---------- samostatná zkouška: ?finale_test=mesto ---------- */
  if (lad('finale_test') === 'mesto') {
    document.addEventListener('DOMContentLoaded', () => {
      const plocha = document.querySelector('.plocha') || document.body;
      const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; c.className = 'fi-gl-test';
      c.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:50;background:transparent';
      plocha.appendChild(c);
      const nactiReku = () => new Promise(ok => {
        if (window.FINALE_REKA) return ok(window.FINALE_REKA);
        const el = document.createElement('script'); el.src = 'media/finale/reka.js';
        el.onload = () => ok(window.FINALE_REKA || null); el.onerror = () => ok(null); document.head.appendChild(el);
      });
      Promise.all([S.nactiMapu(), nactiReku()]).then(([M, R]) => {
        const data = F.priprav ? F.priprav(M) : null;
        if (!data) { console.warn('Finale.mesto test: chybí F.priprav'); return; }
        const kv = lad('mesto_bez_reky') ? null : R;
        if (lad('pohled') === 'shora') shora = { m: lad('shora_m') || 1600, x: lad('shora_x') !== null ? lad('shora_x') : 300, y: lad('shora_y') !== null ? lad('shora_y') : -120 };
        const t0 = performance.now();
        const ok = vytvor(c, data, kv);
        window.finaleMestoTest = { ok, pripravaMs: Math.round(performance.now() - t0), snimku: 0, dts: [] };
        if (!ok) { console.warn('Finale.mesto test: vytvor vrátil false'); return; }
        const amp = new Float32Array(data.N), uroven = lad('mesto_amp');
        amp.fill(uroven === null ? 1 : uroven);
        const H = lad('mesto_hodina');
        if (H !== null && data.provoz && F.jas) {                  /* jas každé ulice podle jejího rozpisu v danou hodinu */
          const h = ((Math.floor(H) % 24) + 24) % 24;
          for (let i = 0; i < data.N; i++) amp[i] = F.jas(data.provoz[data.lu[i] * 24 + h]);
        }
        const kamFix = lad('finale_kam');
        const stav = { t: 99, cas: kamFix === null ? 0 : kamFix, dt: 0.016, T: H === null ? 21 : H, amp, zjev: 1, auta: 1, hned: true };
        let start = performance.now(), last = start;
        const vlna = lad('mesto_vlna') !== null, P0 = data.prilet;          /* ?mesto_vlna=1: lampy se rozsvěcují podle data.prilet (průběžná mapa) */
        if (vlna) { amp.fill(0); stav.hned = false; }
        /* měření: n snímků za sebou, na konci se čeká na GPU (readPixels) -> ms na snímek */
        window.finaleMestoBench = n => { const g = c.getContext('webgl2'), px = new Uint8Array(4), t0 = performance.now();
          for (let i = 0; i < n; i++) { stav.cas += 1 / 60; F.mesto.kresli(stav); }
          g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return (performance.now() - t0) / n; };
        const tik = now => {
          stav.dt = Math.min(0.1, (now - last) / 1000); last = now;
          if (kamFix === null) stav.cas = (now - start) / 1000;
          if (vlna) { stav.t = 2 + (now - start) / 1000; for (let i = 0; i < data.N; i++) { const u = (stav.t - P0[i]) / 0.45; amp[i] = u <= 0 ? 0 : u >= 1 ? 1 : u; } }
          F.mesto.kresli(stav); if (!vlna) stav.hned = false;
          const T = window.finaleMestoTest; T.snimku++; if (T.dts.length < 2000) T.dts.push(stav.dt * 1000);
          requestAnimationFrame(tik);
        };
        requestAnimationFrame(tik);
      });
    });
  }
})();
