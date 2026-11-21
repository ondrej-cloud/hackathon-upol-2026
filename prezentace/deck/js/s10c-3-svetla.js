/* 10c-3 · finále: vrstva světel. 13 362 světel (jedno světlo = jedna lampa Olomouce) a proudy aut ve 3D městě.
   Zrcadlo titulního snímku: světla nejdřív stojí přesně na písmenech velkého názvu (.za-nazev, body vzorkované z vykresleného písma),
   pak se písmena uvolní, světla se zvednou v pomalém víru a každé doletí po zakřivené dráze na svůj stožár (z = 9 m) přesně v čase
   data.prilet[i] (vlna od fakulty). Po přistání krátký měkký záblesk a dál už jen lampa s jasem stav.amp[i].
   Poloha je čistá funkce (vlastnosti světla, stav.t) ve vertex shaderu: každý snímek jde zmrazit, nic se nehromadí.
   Rozhraní (volá js/s10c-2-mesto.js, které vlastní kontext WebGL2):
     Finale.svetla.vytvor(gl, data) -> bool, Finale.svetla.kresli(gl, kam, stav), Finale.svetla.kresliOdraz(gl, kam, stav),
     Finale.svetla.napis(kam) (nepovinné: připraví body nápisu dřív, jinak se to stane při prvním kresli s t < KONEC).
   Samostatná zkouška: ?finale_test=svetla (vlastní plátno, kamera a tónování; ?finale_t=S zmrazí čas, ?finale_dom=1 nechá název v DOM). */
(function () {
  'use strict';
  const F = window.Finale = window.Finale || {};
  const CASY0 = { NAPIS: 1.2, VZLET: 2.4, PRILET0: 3.4, VLNA: 4.6, NABEH: 0.45, KONEC: 8.5 };
  if (!F.CASY) F.CASY = CASY0;
  const casy = () => F.CASY || CASY0;
  const S = window.Svetlo || { TEPLA: [255, 194, 122], JADRO: [255, 241, 214], REDUKCE: false, ladeni: () => null };

  /* vzhled (lineární HDR; město nad ~1 rozzáří a tónuje) */
  const JAS_TEXT = 2.6, JAS_LET = 4.2, JAS_LAMPA = 4.0;     /* bod v písmenu, světlo v letu, lampa naplno */
  const VEL_DALKA = 6200, COC = 3.2;                        /* velikost bodu = VEL_DALKA / vzdálenost (px), rozostření (px při dvojnásobku ohniska) */
  const VIR = { omega: 0.3, sestup: 1.8, stazeni: 0.55, vyska: 300, okraj: 700, prechod: 2.2 };   /* vír hejna nad fakultou */
  let rMax = 5000;
  /* auta: slotů, délka ohonu (m), rychlost (m/s), boční posun směrových pásů od osy ulice (m) */
  const AUT = 1100, AUTO_DELKA = 85, AUTO_V = 26, AUTO_BOK = 5;
  /* vzhled auta v pixelech plného rozlišení (násobí se kam.meritko, nezávisí na dálce): poloměr hlavy, polovina šířky ohonu, nejkratší ohon;
     jas hlavy (JADRO, nad prahem záře motoru), jas ohonu (TEPLA -> 0) */
  const AUTO_HLAVA = 1.8, AUTO_OHON = 1.0, AUTO_OHON_MIN = 10, AUTO_JAS_H = 4.2, AUTO_JAS_O = 1.0;

  /* ---------- shadery ---------- */
  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 aL;   /* lx, ly, prilet, nah */
layout(location=1) in vec4 aG;   /* nápis: x, y (px plochy 1920 × 1080), maska písma, čas odletu */
layout(location=2) in vec4 aR;   /* fáze šroubovice, poloměr šroubovice (m), vzdálenost startu od oka (m), x v nápisu 0..1 */
layout(location=3) in float aA;  /* amp */
uniform mat4 uVP; uniform mat4 uIVP; uniform vec3 uOko;
uniform vec4 uT;     /* t, meritko, ohnisko, odraz (1 = jen přistálé lampy) */
uniform vec4 uC;     /* NAPIS, NABEH, velikost bodu v nápisu (px), jas nápisu */
uniform vec4 uJ;     /* jas letu, jas lampy, velikost na dálku, rozostření */
uniform vec3 uVir;   /* osa víru x, y (fakulta) */
uniform vec4 uV;     /* Omega (rad/s), doba sestupu (s), stažení poloměru, největší poloměr (m) */
uniform vec3 uW;     /* výška mísy u osy, přírůstek na okraji (m), nejdelší přechod z nápisu do víru (s) */
out vec2 vBD; out float vJ;
const float PI = 3.14159265;
float sm(float a, float b, float x) { float u = clamp((x - a) / (b - a), 0.0, 1.0); return u * u * (3.0 - 2.0 * u); }
float sm5(float u) { u = clamp(u, 0.0, 1.0); return u * u * u * (u * (u * 6.0 - 15.0) + 10.0); }
vec3 bez(vec3 a, vec3 b, vec3 c, vec3 d, float e) { float f = 1.0 - e; return f * f * f * a + 3.0 * f * f * e * b + 3.0 * f * e * e * c + e * e * e * d; }
void main() {
  float t = uT.x, mer = uT.y, ohn = uT.z;
  vec3 L = vec3(aL.xy, 9.0);
  float ta = aL.z, nah = aL.w, td = aG.w;
  float amp = max(aA, 0.0);
  float sedi = sm(ta - 0.08, ta + 0.08, t);                       /* lampa už stojí na stožáru */
  float lampa = uJ.y * pow(amp, 1.45) * sedi;
  vec4 cl; float b, vel, coc = 0.0, d;
  vJ = 0.0;
  if (uT.w > 0.5 || t >= ta + uC.y + 0.05) {
    /* ustálená lampa (a odraz v řece) */
    cl = uVP * vec4(L, 1.0);
    d = length(L - uOko);
    b = lampa;
    vel = clamp(uJ.z / d, 1.2, 5.0) * mer * sqrt(0.4 + 0.6 * min(amp, 1.0));
    coc = uJ.w * abs(d - ohn) / d * mer;
    gl_Position = cl;
  } else {
    /* nápis v ploše obrazovky */
    float naJde = sm(0.04 + 0.62 * aR.w + 0.12 * nah, 0.5 + 0.62 * aR.w + 0.12 * nah, t);   /* rozsvítí se zleva doprava do ~1,2 s */
    float uvol = sm(uC.x, td + 0.25, t);
    vec2 g = aG.xy + vec2(1.5 * sin(6.2832 * nah + 1.7 * t), -7.0 * uvol);                    /* písmena se uvolní, lehce se nadzvednou */
    vec2 ndcS = vec2(g.x / 960.0 - 1.0, 1.0 - g.y / 540.0);
    float bS = uC.w * aG.z * naJde;
    /* let ve válcových souřadnicích kolem svislé osy nad fakultou. Cíl letu je „zvednuté město“: lampa na své poloze, jen pootočená
       o úhel, který zbývá dotočit (Omega × čas do přistání), přitažená k ose a zvednutá do mísy. Do přistání se úhel, poloměr i výška
       plynule vrátí na skutečnou lampu: město se spirálou usadí na zem, sousední světla zůstávají sousedy (jedno hejno, žádný šum). */
    vec2 A = uVir.xy;
    vec2 dL = L.xy - A; float rL = length(dL); float fL = atan(dL.y, dL.x);
    float zb = max(ta - t, 0.0);
    float s = sm5(zb / uV.y);
    float rV = rL * mix(1.0, uV.z, s);
    float fV = fL + uV.x * zb;
    float zV = 9.0 + s * (uW.x + uW.y * min(rL / uV.w, 1.0) + aR.y * (nah - 0.5));
    vec2 ndc0 = vec2(aG.x / 960.0 - 1.0, 1.0 - aG.y / 540.0);
    vec4 q = uIVP * vec4(ndc0, 0.5, 1.0);
    vec3 smer = normalize(q.xyz / q.w - uOko);
    vec3 Q0 = uOko + smer * aR.z;
    vec2 dQ = Q0.xy - A; float rQ = length(dQ); float fQ = atan(dQ.y, dQ.x);
    float dA = clamp(ta - td - 0.25, 0.7, uW.z);
    float uA = clamp((t - td) / dA, 0.0, 1.0), wA = sm5(uA);
    float f0 = fL + uV.x * max(ta - td, 0.0) - fQ;                 /* úhel v okamžiku odletu: podle něj jedna otáčka, žádný skok */
    float k = floor((f0 + PI) / 6.2832);
    float df = fV - fQ - 6.2832 * k;
    float r = mix(rQ, rV, wA), f = fQ + wA * df;
    float z = mix(Q0.z, zV, wA) + sin(PI * wA) * (120.0 + 160.0 * nah);
    vec3 W = vec3(A + r * vec2(cos(f), sin(f)), z);
    float u = uA;
    vec4 cw = uVP * vec4(W, 1.0);
    float ws = sm(0.0, 0.2, u);
    vec2 ndcW = cw.xy / max(cw.w, 1.0);
    float zW = clamp(cw.z / max(cw.w, 1.0), -1.0, 1.0);
    vec2 ndc = mix(ndcS, ndcW, ws);
    gl_Position = vec4(ndc, mix(-1.0, zW, ws), 1.0);
    d = length(W - uOko);
    float velW = clamp(uJ.z / d * 1.15, 1.8, 4.6) * mer;
    vel = mix(uC.z * mer, velW, ws);
    coc = uJ.w * abs(d - ohn) / d * mer * ws;
    float bF = uJ.x * mix(aG.z, 1.0, sm(0.0, 0.3, u));
    float pristava = sm(ta - 0.02, ta + uC.y, t);
    float zablesk = exp(-pow((t - ta - 0.07) / 0.15, 2.0));          /* krátký měkký záblesk při přistání (< 0,45 s) */
    b = mix(bS, bF, sm(0.0, 0.22, u)) * (1.0 - pristava) + lampa + zablesk * uJ.y * 0.55 * sedi;
    vel *= 1.0 + 0.6 * zablesk * sedi;
    vJ = 0.5 * zablesk * sedi;
  }
  float sz = sqrt(vel * vel + coc * coc);
  float en = (vel * vel) / (sz * sz);
  vBD = vec2(b * mix(en, 1.0, 0.12), clamp(coc / max(sz, 1.0) * 1.35, 0.0, 1.0));
  gl_PointSize = clamp(sz, 1.0, 96.0);
  if (b < 0.003) gl_Position = vec4(9.0, 9.0, 9.0, 1.0);
}`;
  const FS = `#version 300 es
precision mediump float;
in vec2 vBD; in float vJ;
uniform vec3 uTepla; uniform vec3 uJadro;
out vec4 o;
void main() {
  vec2 d = gl_PointCoord * 2.0 - 1.0; float r2 = dot(d, d);
  if (r2 > 1.0) discard;
  float g = (exp(-r2 * 5.0) - 0.0067) * 1.0068;
  float r = sqrt(r2);
  float disk = (1.0 - smoothstep(0.74, 1.0, r)) * (0.82 + 0.22 * r2) * 0.26;
  float def = vBD.y;
  float a = mix(g, disk, def);
  vec3 c = mix(uTepla, uJadro, clamp(g * g * (1.0 - def) * 0.9 + vJ, 0.0, 1.0));
  o = vec4(c * vBD.x * a, 0.0);
}`;
  const VS_AUTO = `#version 300 es
precision highp float;
layout(location=0) in vec4 aS;   /* x, y konce a x, y čela (m) */
layout(location=1) in float aB;
uniform mat4 uVP; uniform vec3 uRes;   /* šířka, výška cíle (px), měřítko (vnitřní rozlišení / 1080) */
uniform vec3 uRoz;                     /* poloměr hlavy, polovina šířky ohonu, nejkratší ohon (px plného rozlišení) */
out vec3 vP; out float vB;             /* vP: px od hlavy směrem k ohonu, px napříč, délka ohonu (px) */
void main() {
  vec4 c0 = uVP * vec4(aS.xy, 1.2, 1.0), c1 = uVP * vec4(aS.zw, 1.2, 1.0);
  int v = gl_VertexID;
  float podel = (v == 1 || v == 2 || v == 4) ? 1.0 : 0.0;   /* 1 = čelo (hlava), 0 = konec ohonu */
  float bok = (v == 2 || v == 4 || v == 5) ? 1.0 : -1.0;
  vec2 h = uRes.xy * 0.5;
  vec2 s0 = c0.xy / max(c0.w, 1.0) * h, s1 = c1.xy / max(c1.w, 1.0) * h;
  vec2 sm = s1 - s0; float l = length(sm); sm = l > 1e-3 ? sm / l : vec2(1.0, 0.0);
  float R = uRoz.x * uRes.z, W = uRoz.y * uRes.z;
  float L = max(l, uRoz.z * uRes.z);                       /* ohon aspoň pár px, i když auto jede přímo od kamery */
  vec2 n = vec2(-sm.y, sm.x);
  float okr = 3.0 * max(R, W);
  vec4 c = podel > 0.5 ? c1 : c0;
  vec2 p = s1 + sm * (podel > 0.5 ? okr : -(L + okr)) + n * bok * okr;
  gl_Position = vec4(p / h * c.w, c.z, c.w);
  /* daleko u obzoru jsou auta na obrazovce nahusto (velikost v px je stálá): jas s dálkou mírně ubývá, ať se nesléváme do skvrn */
  vP = vec3(podel > 0.5 ? -okr : L + okr, bok * okr, L); vB = aB * clamp(2900.0 / c1.w, 0.3, 1.0);
  if (aB < 0.003 || c0.w < 1.0 || c1.w < 1.0) gl_Position = vec4(9.0, 9.0, 9.0, 1.0);
}`;
  const FS_AUTO = `#version 300 es
precision mediump float;
in vec3 vP; in float vB;
uniform vec3 uJadro; uniform vec3 uTepla;
uniform vec4 uAJ;    /* poloměr hlavy (px), polovina šířky ohonu (px), jas hlavy, jas ohonu */
out vec4 o;
void main() {
  float x = vP.x, y = vP.y, L = max(vP.z, 1.0);
  /* hlava: měkký kotouč v barvě JADRO, dost jasný, aby ho chytila záře */
  float hl = exp(-(x * x + y * y) / (uAJ.x * uAJ.x));
  /* ohon: za hlavou plynule dohasíná do nuly (TEPLA), měkký napříč */
  float u = clamp(x / L, 0.0, 1.0);
  float oh = smoothstep(-uAJ.x, uAJ.x * 0.5, x) * (1.0 - u) * (1.0 - u) * exp(-y * y / (uAJ.y * uAJ.y));
  o = vec4((uJadro * hl * uAJ.z + uTepla * oh * uAJ.w) * vB, 0.0);
}`;

  /* ---------- stav modulu ---------- */
  let D = null, N = 0, P = null, PA = null, vao = 0, vaoAut = 0, bAmp = null, bG = null, bAut = null;
  let ok = false, uL = null, uA = null;
  let A_G = null, A_R = null, napisHotov = false, posledniT = -1;
  const VP = new Float32Array(16), IVP = new Float32Array(16);
  let AUTA = null, slotTrasa = null, slotF = null, slotV = null, slotZpet = null, nTras = 0;
  const TEPLA = S.TEPLA.map(v => v / 255), JADRO = S.JADRO.map(v => v / 255);

  function shader(gl, typ, src) {
    const sh = gl.createShader(typ); gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('svetla: ' + gl.getShaderInfoLog(sh));
    return sh;
  }
  function program(gl, vs, fs) {
    const p = gl.createProgram(); gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('svetla: ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const inf = gl.getActiveUniform(p, i); u[inf.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, inf.name); }
    return { p, u };
  }
  const hash = (a, b) => { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x632BE5AB, 0xC2B2AE35); h ^= h >>> 13; h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

  function vytvor(gl, data) {
    try {
      if (!gl || !data || !data.N) return false;
      D = data; N = data.N;
      P = program(gl, VS, FS); PA = program(gl, VS_AUTO, FS_AUTO);
      /* vlastnosti světel */
      const A_L = new Float32Array(N * 4);
      A_G = new Float32Array(N * 4); A_R = new Float32Array(N * 4);
      const C = casy(), fak = data.fakulta || [876, -257];
      for (let i = 0; i < N; i++) {
        const nah = data.nah ? data.nah[i] : hash(i, 1), vl = data.vlna ? data.vlna[i] : 0.5;
        A_L[4 * i] = data.lx[i]; A_L[4 * i + 1] = data.ly[i]; A_L[4 * i + 2] = data.prilet ? data.prilet[i] : C.PRILET0 + vl * C.VLNA; A_L[4 * i + 3] = nah;
        A_G[4 * i] = 960; A_G[4 * i + 1] = 400; A_G[4 * i + 2] = 1;
        A_G[4 * i + 3] = C.NAPIS + 0.08 + 0.92 * (0.62 * vl + 0.38 * hash(i, 2));          /* odlet 1,28..2,28 s: dřív ti, kdo přistanou dřív */
        const blizko = hash(i, 3) < 0.022;                                                    /* pár světel proletí těsně u kamery (velké měkké kruhy) */
        rMax = Math.max(rMax * (i ? 1 : 0), Math.hypot(data.lx[i] - fak[0], data.ly[i] - fak[1]));
        A_R[4 * i] = 6.2832 * hash(i, 4); A_R[4 * i + 1] = 60 + 120 * hash(i, 5);              /* tloušťka vrstvy víru (m) */
        A_R[4 * i + 2] = blizko ? 420 + 380 * hash(i, 6) : 1900 + 600 * hash(i, 7); A_R[4 * i + 3] = 0.5;
      }
      F.svetla._fak = fak;
      vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const buf = (arr, loc, n, usage) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, usage); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); return b; };
      buf(A_L, 0, 4, gl.STATIC_DRAW); bG = buf(A_G, 1, 4, gl.DYNAMIC_DRAW);
      const bR = buf(A_R, 2, 4, gl.DYNAMIC_DRAW); F.svetla._bR = bR;
      bAmp = buf(new Float32Array(N), 3, 1, gl.DYNAMIC_DRAW);
      gl.bindVertexArray(null);
      /* auta: sloty po trasách */
      const trasy = data.trasy || []; nTras = trasy.length;
      AUTA = new Float32Array(AUT * 5); slotTrasa = new Int32Array(AUT); slotF = new Float32Array(AUT); slotV = new Float32Array(AUT); slotZpet = new Uint8Array(AUT);
      /* sloty po trasách úměrně jejich délce: stejná hustota proudu na metr ulice (90 tras, ~200 km) */
      let sumL = 0; for (let j = 0; j < nTras; j++) sumL += trasy[j].celkem || 0;
      for (let k = 0; k < AUT; k++) {
        let j = 0;
        if (nTras && sumL > 0) { let r = hash(k, 11) * sumL; while (j < nTras - 1 && r >= trasy[j].celkem) { r -= trasy[j].celkem; j++; } }
        slotTrasa[k] = j; slotF[k] = hash(k, 12); slotV[k] = AUTO_V * (0.8 + 0.4 * hash(k, 13)); slotZpet[k] = hash(k, 14) < 0.5 ? 1 : 0;
      }
      vaoAut = gl.createVertexArray(); gl.bindVertexArray(vaoAut);
      bAut = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bAut); gl.bufferData(gl.ARRAY_BUFFER, AUTA.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribDivisor(0, 1);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16); gl.vertexAttribDivisor(1, 1);
      gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null);
      napisHotov = false; ok = true;
      pozdeji();
      return true;
    } catch (e) { console.warn(e && e.message ? e.message : e); ok = false; return false; }
  }

  /* ---------- body nápisu z vykresleného názvu ---------- */
  let semeno = 1;
  const nahoda = () => { semeno |= 0; semeno = semeno + 0x6D2B79F5 | 0; let t = Math.imul(semeno ^ semeno >>> 15, 1 | semeno); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* rastr písma nezávisí na kameře: spočítá se předem v nečinném čase po vytvor(); použije se, jen když se prvek .za-nazev
     od té doby nezměnil (poloha, velikost, písmo, text), jinak se počítá znovu jako dřív */
  let predem = null;
  function klicNazvu(el, pr, font) {
    const er = el.getBoundingClientRect();
    return [pr.left, pr.top, pr.width, pr.height, er.left, er.top, er.width, er.height, font, el.textContent, N].join('|');
  }
  function zmerNazev() {
    const el = document.querySelector('#s-zaver .za-nazev'), pl = document.querySelector('.plocha');
    if (!el || !pl) return null;
    const pr = pl.getBoundingClientRect(), m = pr.width / 1920 || 1;
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const klic = klicNazvu(el, pr, font);
    if (predem && predem.klic === klic) { F.svetla._predem = 'ano'; return predem.B; }
    F.svetla._predem = 'ne';
    const B = zmerNazevTed(el, pr, m, fs, font);
    if (B) predem = { klic, B };
    return B;
  }
  function predpocitej() {
    try { if (!predem && N) zmerNazev(); } catch (e) { /* nevadí: spočítá se při prvním kresli */ }
  }
  const pozdeji = () => { if (window.requestIdleCallback) requestIdleCallback(predpocitej, { timeout: 1500 }); else setTimeout(predpocitej, 300); };
  /* předpočet už při vstupu na snímek (krok 0 s grafem trvá řadu sekund); N do vytvor() z faktů projektu */
  (function () {
    const zapoj = () => {
      const sek = document.getElementById('s-zaver'); if (!sek) return;
      sek.addEventListener('vstup', () => {
        if (!N) { const f = window.DATA && DATA.fakta && DATA.fakta.plan; N = f && +f.svitidel || 0; }
        setTimeout(pozdeji, 700);
      });
    };
    if (document.getElementById('s-zaver') || document.readyState !== 'loading') zapoj(); else document.addEventListener('DOMContentLoaded', zapoj);
  })();
  function zmerNazevTed(el, pr, m, fs, font) {
    const c = document.createElement('canvas'); c.width = 1920; c.height = 1080;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = font; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    const asc = g.measureText('Ší').fontBoundingBoxAscent || 0.8 * fs;
    const rng = document.createRange(), znaky = [];
    const er = el.getBoundingClientRect();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      for (let i = 0; i < n.data.length; i++) {
        const ch = n.data[i]; if (!ch.trim()) continue;
        rng.setStart(n, i); rng.setEnd(n, i + 1);
        const r = rng.getClientRects()[0]; if (!r) continue;
        const x = (r.left - pr.left) / m, y = (r.top - pr.top) / m + asc;
        g.fillText(ch, x, y); znaky.push(x);
      }
    }
    if (!znaky.length) return null;
    /* maska písma jako v css/s10-zaver.css: úbytek světla se vzdáleností od svítidla (střed 1169, -32 px od rohu prvku) */
    const mx = (er.left - pr.left) / m + 1169, my = (er.top - pr.top) / m - 32;
    const maska = (x, y) => {
      const r = Math.hypot((x - mx) / 1500, (y - my) / 1100);
      const st = [[0, 1], [0.26, 0.94], [0.52, 0.66], [0.8, 0.4]];
      if (r >= 0.8) return 0.4;
      for (let k = 1; k < st.length; k++) if (r <= st[k][0]) return st[k - 1][1] + (st[k][1] - st[k - 1][1]) * (r - st[k - 1][0]) / (st[k][0] - st[k - 1][0]);
      return 0.4;
    };
    const x0 = Math.max(0, Math.floor((er.left - pr.left) / m - 40)), x1 = Math.min(1920, Math.ceil((er.right - pr.left) / m + 60));
    const y0 = Math.max(0, Math.floor((er.top - pr.top) / m - 30)), y1 = Math.min(1080, Math.ceil((er.bottom - pr.top) / m + 50));
    const iw = x1 - x0, ih = y1 - y0, d = g.getImageData(x0, y0, iw, ih).data;
    const uvnitr = (x, y) => { const xi = x | 0, yi = y | 0; return xi >= 0 && yi >= 0 && xi < iw && yi < ih && d[(yi * iw + xi) * 4 + 3] > 140; };
    let plocha = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 140) plocha++;
    let krok = Math.sqrt(plocha / N), body = [];
    for (let pokus = 0; pokus < 9; pokus++) {
      body = []; semeno = 777;
      for (let y = krok / 2; y < ih; y += krok * 0.866) {
        const rad = Math.round(y / (krok * 0.866)) % 2 ? krok / 2 : 0;
        for (let x = rad; x < iw; x += krok) {
          const jx = x + (nahoda() - 0.5) * krok * 0.45, jy = y + (nahoda() - 0.5) * krok * 0.45;
          if (uvnitr(jx, jy)) body.push(jx + x0, jy + y0);
        }
      }
      if (body.length / 2 >= N && body.length / 2 < N * 1.06) break;
      krok *= Math.sqrt(body.length / 2 / (N * 1.025));
    }
    let n = body.length / 2;
    if (!n) return null;
    semeno = 4242;
    const xs = new Float32Array(N), ys = new Float32Array(N), ms = new Float32Array(N);
    const poradi = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = (nahoda() * (i + 1)) | 0; const t = poradi[i]; poradi[i] = poradi[j]; poradi[j] = t; }
    for (let i = 0; i < N; i++) { const j = poradi[i % n]; xs[i] = body[2 * j]; ys[i] = body[2 * j + 1]; ms[i] = maska(xs[i], ys[i]); }
    return { xs, ys, ms, krok, x0: (er.left - pr.left) / m, x1: (er.right - pr.left) / m };
  }
  /* body nápisu -> světla: obě množiny podle x (na obrazovce), po pruzích podle y; proudy se nekříží */
  function napis(kam) {
    if (!ok || !kam || !kam.vp) return false;
    const B = zmerNazev(); if (!B) return false;
    const v = kam.vp, lamp = new Array(N), cil = new Array(N);
    for (let i = 0; i < N; i++) {
      const x = D.lx[i], y = D.ly[i], w = v[3] * x + v[7] * y + v[11] * 9 + v[15];
      const sx = (v[0] * x + v[4] * y + v[8] * 9 + v[12]) / w, sy = (v[1] * x + v[5] * y + v[9] * 9 + v[13]) / w;
      lamp[i] = [sx, -sy, i]; cil[i] = [B.xs[i], B.ys[i], i];
    }
    lamp.sort((a, b) => a[0] - b[0]); cil.sort((a, b) => a[0] - b[0]);
    const PRUH = 150, Ax = B.x0, Bx = Math.max(B.x1, Ax + 1);
    for (let o = 0; o < N; o += PRUH) {
      const zs = lamp.slice(o, o + PRUH).sort((a, b) => a[1] - b[1]), cs = cil.slice(o, o + PRUH).sort((a, b) => a[1] - b[1]);
      for (let q = 0; q < zs.length; q++) {
        const i = zs[q][2], j = cs[q][2];
        A_G[4 * i] = B.xs[j]; A_G[4 * i + 1] = B.ys[j]; A_G[4 * i + 2] = B.ms[j];
        A_R[4 * i + 3] = Math.max(0, Math.min(1, (B.xs[j] - Ax) / (Bx - Ax)));
      }
    }
    napisHotov = { krok: B.krok };
    F.svetla._napis = napisHotov;
    return true;
  }

  /* ---------- matice ---------- */
  function inverze(m, o) {
    const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
    const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
    const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
    const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) return false; det = 1 / det;
    o[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det; o[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det;
    o[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det; o[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
    o[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det; o[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det;
    o[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det; o[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
    o[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det; o[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det;
    o[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det; o[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
    o[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det; o[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det;
    o[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det; o[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det;
    return true;
  }

  /* ---------- auta ---------- */
  function bodTrasy(tr, s, o, k) {
    const dl = tr.delky, b = tr.body; let lo = 0, hi = dl.length - 1;
    if (s <= 0) { o[k] = b[0]; o[k + 1] = b[1]; return; }
    if (s >= dl[hi]) { o[k] = b[2 * hi]; o[k + 1] = b[2 * hi + 1]; return; }
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (dl[m] <= s) lo = m; else hi = m; }
    const q = (s - dl[lo]) / Math.max(1e-6, dl[hi] - dl[lo]);
    o[k] = b[2 * lo] + (b[2 * hi] - b[2 * lo]) * q; o[k + 1] = b[2 * lo + 1] + (b[2 * hi + 1] - b[2 * lo + 1]) * q;
  }
  function pripravAuta(stav) {
    const C = casy(), t = stav.t;
    const sila = (stav.zjev === undefined ? 1 : stav.zjev) * Svetlo_hladce((t - C.KONEC) / 1.5);
    const hustota = Math.max(0, Math.min(1, stav.auta || 0));
    if (!nTras || sila <= 0.003 || hustota <= 0) return 0;
    let n = 0;
    for (let k = 0; k < AUT; k++) {
      const tr = D.trasy[slotTrasa[k]], L = tr.celkem, mezera = 0.12 * L + 120, kolo = L + mezera;
      const poz = slotF[k] * kolo + slotV[k] * t, lap = Math.floor(poz / kolo);
      let s = poz - lap * kolo;
      const hk = hash(k * 977 + 5, lap);
      if (s > L + AUTO_DELKA || hk >= hustota) continue;
      /* když hustota během jízdy klesne pod los auta, auto nezmizí skokem, ale během poklesu o 0,08 plynule pohasne */
      const mh = Math.min(1, (hustota - hk) / 0.08);
      const okraj = Math.min(1, s / 160, (L - s + AUTO_DELKA) / 160);
      if (okraj <= 0) continue;
      const o = n * 5;
      if (slotZpet[k]) { bodTrasy(tr, L - s + AUTO_DELKA, AUTA, o); bodTrasy(tr, L - s, AUTA, o + 2); }
      else { bodTrasy(tr, s - AUTO_DELKA, AUTA, o); bodTrasy(tr, s, AUTA, o + 2); }
      /* oba směry kousek vpravo od osy ulice (ve směru jízdy), ať se protisměrné proudy nepřekrývají */
      const dx = AUTA[o + 2] - AUTA[o], dy = AUTA[o + 3] - AUTA[o + 1], dl = Math.hypot(dx, dy);
      if (dl > 1e-3) { const bx = dy / dl * AUTO_BOK, by = -dx / dl * AUTO_BOK; AUTA[o] += bx; AUTA[o + 1] += by; AUTA[o + 2] += bx; AUTA[o + 3] += by; }
      AUTA[o + 4] = sila * okraj * mh;
      n++;
    }
    return n;
  }
  const Svetlo_hladce = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

  /* ---------- kreslení ---------- */
  function uniformy(gl, kam, stav, odraz) {
    const C = casy(), u = P.u;
    gl.useProgram(P.p);
    VP.set(kam.vp); if (!inverze(VP, IVP)) IVP.set(VP);
    gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uIVP, false, IVP);
    gl.uniform3f(u.uOko, kam.oko[0], kam.oko[1], kam.oko[2]);
    gl.uniform4f(u.uT, stav.t, kam.meritko || (kam.vyska || 1080) / 1080, kam.ohnisko || 3400, odraz ? 1 : 0);
    const krok = napisHotov ? napisHotov.krok : 3.2;
    gl.uniform4f(u.uC, C.NAPIS, C.NABEH, Math.max(2.2, krok * 1.25), JAS_TEXT * Math.min(1.6, 3.2 / krok));
    gl.uniform4f(u.uJ, JAS_LET, JAS_LAMPA, VEL_DALKA, COC);
    const fak = (D && D.fakulta) || [876, -257];
    gl.uniform3f(u.uVir, fak[0], fak[1], 0);
    gl.uniform4f(u.uV, VIR.omega, VIR.sestup, VIR.stazeni, rMax);
    gl.uniform3f(u.uW, VIR.vyska, VIR.okraj, VIR.prechod);
    gl.uniform3f(u.uTepla, TEPLA[0], TEPLA[1], TEPLA[2]); gl.uniform3f(u.uJadro, JADRO[0], JADRO[1], JADRO[2]);
  }
  function kresli(gl, kam, stav) {
    if (!ok || !kam || !stav) return;
    const C = casy(), t = stav.t;
    if (t < posledniT - 0.5) napisHotov = false;                  /* nový běh finále: body nápisu znovu (kamera mohla jinam) */
    posledniT = t;
    if (!napisHotov && t < C.KONEC) {
      const c0 = performance.now(), hotovo = napis(kam);
      F.svetla._napisMs = Math.round(performance.now() - c0);
      if (hotovo) { gl.bindBuffer(gl.ARRAY_BUFFER, bG); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A_G); gl.bindBuffer(gl.ARRAY_BUFFER, F.svetla._bR); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A_R); }
      else napisHotov = { krok: 3.2, nouze: true };
    }
    if (stav.amp) { gl.bindBuffer(gl.ARRAY_BUFFER, bAmp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, stav.amp, 0, Math.min(N, stav.amp.length)); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    uniformy(gl, kam, stav, false);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.POINTS, 0, N);
    /* auta */
    const n = pripravAuta(stav);
    if (n) {
      gl.useProgram(PA.p);
      gl.uniformMatrix4fv(PA.u.uVP, false, VP);
      const mer = kam.meritko || (kam.vyska || 1080) / 1080;
      gl.uniform3f(PA.u.uRes, kam.sirka || 1920, kam.vyska || 1080, mer);
      gl.uniform3f(PA.u.uRoz, AUTO_HLAVA, AUTO_OHON, AUTO_OHON_MIN);
      gl.uniform4f(PA.u.uAJ, AUTO_HLAVA * mer, AUTO_OHON * mer, AUTO_JAS_H, AUTO_JAS_O);
      gl.uniform3f(PA.u.uJadro, JADRO[0], JADRO[1], JADRO[2]); gl.uniform3f(PA.u.uTepla, TEPLA[0], TEPLA[1], TEPLA[2]);
      gl.bindVertexArray(vaoAut);
      gl.bindBuffer(gl.ARRAY_BUFFER, bAut); gl.bufferSubData(gl.ARRAY_BUFFER, 0, AUTA, 0, n * 5);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
  }
  /* odraz v řece: jen přistálé lampy, stejný program (amp se nahrálo v kresli téhož snímku) */
  function kresliOdraz(gl, kam, stav) {
    if (!ok || !kam || !stav) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    uniformy(gl, kam, stav, true);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.POINTS, 0, N);
    gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
  }

  F.svetla = { vytvor, kresli, kresliOdraz, napis, pripraveno: () => ok, info: () => ({ ok, N, napis: !!napisHotov, krok: napisHotov && napisHotov.krok, napisMs: F.svetla._napisMs, predem: F.svetla._predem }) };

  /* =====================================================================================================
     Samostatná zkouška ?finale_test=svetla: vlastní plátno nad plochou, vlastní HDR cíl, záře a tónování, vlastní kamera.
     ===================================================================================================== */
  if (S.ladeni && S.ladeni('finale_test') === 'svetla') {
    const start = () => {
      const pl = document.querySelector('.plocha'); if (!pl || !window.Svetlo) return;
      const st = document.createElement('style');
      st.textContent = '.fi-svetla,.fi-auta,.fi-hodiny,.fi-radek{display:none!important}';
      document.head.appendChild(st);
      Svetlo.nactiMapu().then(M => {
        let pokusu = 0;
        const cekej = () => {
          const pr = F.priprav || window.__finaleTestPriprav;
          if (!pr && pokusu++ < 50) { setTimeout(cekej, 100); return; }
          if (!pr) { console.error('svetla test: chybí Finale.priprav'); return; }
          const d = pr(M) || F.data;
          zkouska(pl, d);
        };
        cekej();
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }

  function zkouska(pl, data) {
    const W = 1920, H = 1080;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'fi-test';
    cv.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:50;pointer-events:none;';
    pl.appendChild(cv);
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) { console.error('svetla test: WebGL2 / float cíl nejde'); return; }
    gl.getExtension('OES_texture_float_linear');
    if (!vytvor(gl, data)) { console.error('svetla test: vytvor selhalo'); return; }
    const cil = (w, h, hloubka) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR));
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (hloubka) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); }
      return { t, f, w, h };
    };
    const hdr = cil(W, H, true), z = [cil(W / 4, H / 4), cil(W / 4, H / 4), cil(W / 8, H / 8), cil(W / 8, H / 8), cil(W / 16, H / 16), cil(W / 16, H / 16)];
    const QV = `#version 300 es
layout(location=0) in vec2 aP; out vec2 vU; void main() { vU = aP * 0.5 + 0.5; gl_Position = vec4(aP, 0.0, 1.0); }`;
    const BLUR = `#version 300 es
precision mediump float; in vec2 vU; uniform sampler2D uT; uniform vec2 uD; out vec4 o;
void main() { vec4 c = texture(uT, vU) * 0.227027;
  c += (texture(uT, vU + uD * 1.3846) + texture(uT, vU - uD * 1.3846)) * 0.316216;
  c += (texture(uT, vU + uD * 3.2308) + texture(uT, vU - uD * 3.2308)) * 0.070270; o = c; }`;
    const SLOZ = `#version 300 es
precision mediump float; in vec2 vU; uniform sampler2D uA, uB1, uB2, uB3; out vec4 o;
void main() {
  vec3 c = texture(uA, vU).rgb + 0.55 * texture(uB1, vU).rgb + 0.5 * texture(uB2, vU).rgb + 0.45 * texture(uB3, vU).rgb;
  float L = max(max(c.r, c.g), c.b); float Lm = 1.0 - exp(-1.25 * L);
  vec3 m = L > 1e-5 ? c / L * Lm : vec3(0.0);
  m = mix(m, vec3(${JADRO.map(v => v.toFixed(4)).join(',')}) * Lm, 0.7 * smoothstep(1.0, 3.5, L));
  o = vec4(m, max(max(m.r, m.g), m.b)); }`;
    const pB = program(gl, QV, BLUR), pS = program(gl, QV, SLOZ);
    const qv = gl.createVertexArray(); gl.bindVertexArray(qv);
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    const rozmaz = (zdroj, mezi, ven) => {
      gl.useProgram(pB.p); gl.bindVertexArray(qv); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(pB.u.uT, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, mezi.f); gl.viewport(0, 0, mezi.w, mezi.h); gl.bindTexture(gl.TEXTURE_2D, zdroj.t); gl.uniform2f(pB.u.uD, 1 / mezi.w, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, ven.f); gl.bindTexture(gl.TEXTURE_2D, mezi.t); gl.uniform2f(pB.u.uD, 0, 1 / mezi.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    /* kamera: 3 400 m západně od [400, -150], výška 1 150 m, pohled na východ, FOV 32°, obzor v třetině výšky (posun objektivu) */
    const kam = { vp: new Float32Array(16), oko: [0, 0, 0], sirka: W, vyska: H, ohnisko: 3600, meritko: 1 };
    function kamera(cas) {
      const az = -Math.PI / 2 + 0.2 * Math.PI / 180 * cas;          /* -90° = pohled na východ */
      const cx = 400, cy = -150, dist = 3400, vys = 1150;
      const fx = Math.cos(az + Math.PI / 2) , fy = Math.sin(az + Math.PI / 2);   /* směr pohledu (na východ při cas = 0) */
      const ox = cx - fx * dist, oy = cy - fy * dist, oz = vys;
      kam.oko[0] = ox; kam.oko[1] = oy; kam.oko[2] = oz;
      const rx = fy, ry = -fx;                                         /* vpravo = směr × nahoru */
      const f = 1 / Math.tan(16 * Math.PI / 180), asp = W / H, n = 20, fa = 30000, sy = 1 / 3;
      /* pohled: řádky r, u, -f; projekce s posunem objektivu */
      const V = [rx, 0, -fx, 0, ry, 0, -fy, 0, 0, 1, 0, 0, -(rx * ox + ry * oy), -oz, (fx * ox + fy * oy), 1];
      const Pm = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, -sy, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0];
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += Pm[k * 4 + r] * V[c * 4 + k]; kam.vp[c * 4 + r] = s; }
    }
    const N_ = data.N, amp = new Float32Array(N_);
    const stav = { t: 0, cas: 0, dt: 0, T: 21, amp, zjev: 1, auta: 0.7, hned: false };
    const ladT = S.ladeni('finale_t'), dom = S.ladeni('finale_dom') !== null;
    const nazev = document.querySelector('#s-zaver .za-nazev'), lampa = document.querySelectorAll('#s-zaver .za-titul canvas:not(.fi-svetla):not(.fi-auta), #s-zaver .za-vykon');
    const t0 = performance.now(); let minule = t0, n = 0, suma = 0, cpu = 0;
    const info = window.finaleSvetlaTest = { fps: 0, ms: 0, cpu: 0, t: 0, snimku: 0 };
    function snimek(now) {
      const t = typeof ladT === 'number' ? ladT : (now - t0) / 1000;
      const dt = (now - minule) / 1000; minule = now;
      if (n > 0) { suma += dt; } n++;
      const c0 = performance.now();
      stav.t = t; stav.dt = dt; stav.cas = typeof ladT === 'number' ? 0 : t;
      const C = casy();
      for (let i = 0; i < N_; i++) { const u = Math.max(0, Math.min(1, (t - data.prilet[i]) / C.NABEH)); amp[i] = u * u * (3 - 2 * u); }
      if (!dom && nazev) nazev.style.opacity = (1 - Svetlo_hladce((t - 0.15) / 1.0)).toFixed(3);
      const zh = (1 - Svetlo_hladce((t - 1.5) / 2)).toFixed(3); lampa.forEach(e => { e.style.opacity = zh; });
      kamera(stav.cas);
      gl.bindFramebuffer(gl.FRAMEBUFFER, hdr.f); gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      kresli(gl, kam, stav);
      gl.disable(gl.DEPTH_TEST);
      rozmaz(hdr, z[0], z[1]); rozmaz(z[1], z[2], z[3]); rozmaz(z[3], z[4], z[5]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      gl.useProgram(pS.p); gl.bindVertexArray(qv);
      [hdr, z[1], z[3], z[5]].forEach((c, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, c.t); });
      gl.uniform1i(pS.u.uA, 0); gl.uniform1i(pS.u.uB1, 1); gl.uniform1i(pS.u.uB2, 2); gl.uniform1i(pS.u.uB3, 3);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null);
      cpu += performance.now() - c0;
      if (n > 1) { info.ms = suma / (n - 1) * 1000; info.fps = 1000 / info.ms; info.cpu = cpu / n; }
      info.t = t; info.snimku = n;
      requestAnimationFrame(snimek);
    }
    requestAnimationFrame(snimek);
  }
})();
