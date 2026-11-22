/* Scéna snímku 06 (s-vykyvy): hokej u stadionů. Mezi Zimním a Androvým stadionem stojí řada sloupů světla (studená bílá = data):
   pro každou hodinu 16:00–22:00 dvojice příjezd | odjezd na vjezdu parkoviště (senzor U Letadla, DATA.stadion.hokej, průměr zápasů,
   hodiny zarovnané na začátek zápasu v 18:00). Výška = aut za hodinu, měřítko v obou krocích stejné.
   Krok 0 běžný večer: sloupy nízké a vyrovnané, lampy města ve 20:30 podle provozu, okolí stadionů ztlumené jako celé město.
   Krok 1 večer hokeje: sloupy zleva doprava dorostou, příjezd a odjezd vystřelí; běžný večer zůstane ve sloupu jako jasnější
   spodek s prstencem. Okolí stadionů se rozsvítí naplno (ctx.cil.ud), zbytek města zůstane ztlumený.
   Sloupy: jedna instancovaná síť (svislé pruhy natočené ke kameře, objem válce počítá shader), záře u paty a stopa času na zemi druhá.
   Aditivně, bez zápisu hloubky. Řada stojí kolmo na směr pohledu, takže všechny sloupy mají stejné měřítko; výška v metrech
   je dopočítaná tak, aby výška na plátně byla úměrná počtu aut (perspektiva shora by vysoké sloupy jinak protáhla).
   Navíc světla aut na hlavních ulicích v okolí (třetí volání kreslení): počet a směr podle hodiny 20:00 v datech, ve večer zápasu
   většina odjíždí. Kamera se po příletu jen zvolna pohupuje kolem pohledu. Ve smyčce se nic nealokuje.
   HTML popisky jsou ve slajdy/06-vykyvy.html (.vy-stitky), sem se jen přilepí k místu. Rozhraní scén a ctx: hlavička src/mapa.js.
   Ladění: ?najeti=17 ukáže počty aut jako při najetí myší na 17:00. */

const OD = 16, HODIN = 7, ZACATEK = 18;               /* hodiny 16:00–22:00, začátek zápasu */
const PRIJEZD = 0, ODJEZD = 1;
/* pohled: kamera jižně od řady, šikmo shora; cíl kamery leží kus za řadou, aby řada stála v dolní polovině plátna */
const AZIM = 0.2, SKLON = 0.5, VZD = 1080, ZA_RADOU = 200, POSUN = -140;
const DELKA = 360;                                     /* délka řady v metrech (střed řady leží v půli cesty mezi stadiony, ty jsou 407 m od sebe) */
const ROZTEC = DELKA / HODIN, R = ROZTEC * 0.175, MEZERA = ROZTEC * 0.06;   /* hodina, poloměr sloupu, mezera ve dvojici */
const SPICKA_PX = 470;                                 /* výška nejvyššího sloupu na plátně (px) ve výchozím pohledu */
const T_RUST = 1.7, T_ZPET = 0.8;                      /* s: dorůstání na večer zápasu, návrat */
const T_ZROD = 1.3;                                    /* s od příletu: kdy začnou sloupy vyrůstat ze země */
const UD_ZPOZDENI = 0.9;                               /* s: okolí stadionů se rozsvítí, až sloupy rostou */

const SLOUP_V = /* glsl */`
attribute vec2 aPoz;                 /* pata sloupu (x, z) */
attribute vec4 aV;                   /* výška teď (m), výška běžného večera (m), viditelnost běžného večera 0–1, jas 0–1 */
uniform float uR, uSirka, uNad;
varying vec2 vQ;                     /* napříč v poloměrech, výška v m */
varying vec4 vV;
varying vec2 vKam;                   /* výška kamery, vodorovná vzdálenost */
void main() {
  vec2 k = cameraPosition.xz - aPoz;
  float vod = max(length(k), 1.0);
  vec2 n = k / vod;
  vec3 vpravo = vec3(n.y, 0.0, -n.x);
  float e = uR * clamp(cameraPosition.y / vod, 0.05, 3.0);
  float h = max(aV.x, aV.y);
  float y = mix(-e - uR * 1.2, h + e + uR * uNad, position.y);
  vec3 p = vec3(aPoz.x, y, aPoz.y) + vpravo * position.x * uR * uSirka;
  vQ = vec2(position.x * uSirka, y);
  vV = aV; vKam = vec2(cameraPosition.y, vod);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const SLOUP_F = /* glsl */`
uniform vec3 uBarva;
uniform float uR, uSila;
varying vec2 vQ;
varying vec4 vV;
varying vec2 vKam;
float prekryv(float a, float b, float lo, float hi) { return max(0.0, min(b, hi) - max(a, lo)); }
float prstenec(float u, float dy, float e, float w) { float r = length(vec2(u, dy / max(e, 0.3))); return exp(-pow((r - 1.0) / w, 2.0)); }
void main() {
  float u = vQ.x, y = vQ.y, h = vV.x, hn = vV.y, b = vV.z;
  if (h < 0.05 && hn < 0.05) discard;
  float e = uR * clamp((vKam.x - y) / vKam.y, 0.05, 3.0);   /* svislá poloosa elipsy průřezu v této výšce */
  float au = abs(u);
  float s = sqrt(max(0.0, 1.0 - u * u));
  float es = e * s, span = 2.0 * es + 1e-3;
  /* tělo: kolik objemu válce paprsek projde (0–1), jádro jasnější; hustota světla s výškou slábne, dole je sloup nejjasnější */
  float rel = clamp(y / max(h, 1.0), 0.0, 1.0);
  float hust = mix(1.0, 0.42, pow(rel, 0.6));
  float jadro = pow(s, 1.4);
  float I = jadro * prekryv(y - es, y + es, 0.0, h) / span * hust * 0.5;
  /* běžný večer: jasnější spodek, v jeho výšce jen tenká přední hrana (kde se výška opravdu liší) */
  I += b * jadro * prekryv(y - es, y + es, 0.0, hn) / span * 0.24;
  float lisi = b * smoothstep(uR * 0.5, uR * 1.8, abs(h - hn));
  float ryn = (y - hn) / max(e, 0.3);
  I += prstenec(u, y - hn, e, 0.1) * smoothstep(0.3, -0.5, ryn) * 0.3 * lisi;
  /* horní hrana: přední okraj víka svítí naplno, zadní slabě, víko měkce; nad ním záře */
  float maH = smoothstep(0.3, 2.0, h);
  float ry = (y - h) / max(e, 0.3);
  float rv = length(vec2(u, ry));
  I += prstenec(u, y - h, e, 0.13) * mix(0.1, 1.3, smoothstep(0.45, -0.45, ry)) * maH;
  I += (1.0 - smoothstep(0.0, 1.0, rv)) * 0.1 * maH;
  float dv = length(vec2(u * 0.34, ry * e / (uR * 2.2)));
  I += exp(-dv * dv * 1.3) * 0.34 * maH;
  /* měkká záře do stran podél těla */
  float ven = max(0.0, au - 0.7);
  float podel = smoothstep(-e, e * 0.5, y) * (1.0 - smoothstep(h - e * 0.5, h + e * 2.0, y));
  I += exp(-ven * 0.85) * 0.12 * podel * mix(1.0, 0.45, rel);
  gl_FragColor = vec4(uBarva * I * uSila * vV.w, 1.0);
}`;
/* země: záře u paty sloupu podle výšky; poslední instance (aV.w < 0) je slabá stopa času pod řadou */
const ZAR_V = /* glsl */`
attribute vec2 aPoz;
attribute vec4 aV;
uniform float uR, uVyskaMax, uDelka;
uniform vec2 uSmer;                  /* směr řady ve světě (x, z) */
varying vec2 vP;
varying float vS, vCara;
void main() {
  vP = position.xy;
  vec2 p;
  if (aV.w < 0.0) {
    vCara = 1.0; vS = aV.x;
    p = aPoz + uSmer * position.x * (uDelka * 0.5 + uR * 2.5) + vec2(-uSmer.y, uSmer.x) * position.y * uR * 0.8;
  } else {
    float sila = clamp(aV.x / uVyskaMax, 0.0, 1.0);
    vCara = 0.0;
    vS = (0.22 + 0.78 * sila) * aV.w * smoothstep(0.2, 3.0, aV.x);
    p = aPoz + position.xy * uR * (3.6 + 3.4 * sila);
  }
  gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.3, p.y, 1.0);
}`;
const ZAR_F = /* glsl */`
uniform vec3 uBarva;
uniform float uSila;
varying vec2 vP;
varying float vS, vCara;
void main() {
  float I;
  if (vCara > 0.5) I = exp(-vP.y * vP.y * 9.0) * (1.0 - smoothstep(0.82, 1.0, abs(vP.x))) * 0.16;
  else { float d2 = dot(vP, vP); I = (exp(-d2 * 4.5) * 0.42 + exp(-d2 * 26.0) * 0.5) * (1.0 - smoothstep(0.8, 1.0, d2)); }
  gl_FragColor = vec4(uBarva * I * vS * uSila, 1.0);
}`;

let m = null;
export default {
  sekce: 's-vykyvy',
  vytvor(ctx) { m = postav(ctx); },
  krok(ctx, k, hned) { if (m) m.krok(k, hned); },
  vstup(ctx, o) { if (m) m.vstup(o); },
  snimek(ctx, dt) { if (m) m.snimek(dt); },
  odchod() { if (m) m.odchod(); },
  tisk() { if (m) { m.krok(1, true); m.vstup({ hned: true }); } },
};

function postav(ctx) {
  const { THREE, U, Sv, MISTA, rig } = ctx;
  const DATA = ctx.DATA || {}, REDUKCE = Sv.REDUKCE, s = ctx.sekce;
  const H = DATA.stadion && DATA.stadion.hokej;
  if (!H) return null;
  const $ = q => s.querySelector(q);

  /* ---------- data: aut za hodinu, [běžně, zápas][příjezd, odjezd] ---------- */
  const RADY = [[H.vjezd_bezne, H.vyjezd_bezne], [H.vjezd_v_den_zapasu, H.vyjezd_v_den_zapasu]];
  const aut = (i, zapas, sm) => RADY[zapas][sm][H.hodina_vuci_zacatku.indexOf(OD + i - ZACATEK)] || 0;
  let MAX = 1;
  for (let i = 0; i < HODIN; i++) for (let sm = 0; sm < 2; sm++) MAX = Math.max(MAX, aut(i, 0, sm), aut(i, 1, sm));
  const spicka = sm => { let n = 0; for (let i = 1; i < HODIN; i++) if (aut(i, 1, sm) > aut(n, 1, sm)) n = i; return n; };
  const HOD_PRIJEZD = spicka(PRIJEZD), HOD_ODJEZD = spicka(ODJEZD);   /* 17:00 a 20:00 */

  /* ---------- místo a pohled ---------- */
  const ZS = MISTA.zimniStadion, AS = MISTA.andruvStadion;
  const C = [(ZS[0] + AS[0]) / 2, (ZS[1] + AS[1]) / 2];
  const SMER = [Math.cos(AZIM), Math.sin(AZIM)];                    /* řada v datech (x východ, y sever): zleva doprava na plátně */
  const POHLED = { x: C[0] - Math.sin(AZIM) * ZA_RADOU, y: C[1] + Math.cos(AZIM) * ZA_RADOU, vzd: VZD, azim: AZIM, sklon: SKLON, posun: POSUN };
  const nb = (t) => [C[0] + SMER[0] * t, C[1] + SMER[1] * t];
  const CAS_BOD = [AS[0] + 97, AS[1] + 80];                          /* ulice Na Střelnici asi 130 m severovýchodně od Androva stadionu */
  const STRED = [], PATA = [];                                       /* střed dvojice; pata sloupu [hodina][příjezd, odjezd] */
  for (let i = 0; i < HODIN; i++) {
    const t = (i - (HODIN - 1) / 2) * ROZTEC, o = R + MEZERA / 2;
    STRED.push(nb(t)); PATA.push([nb(t - o), nb(t + o)]);
  }

  /* kamera výchozího pohledu (stejný výpočet jako kamera.js), jen pro přípravu */
  const kRef = new THREE.PerspectiveCamera(30, 1920 / 1080, 5, 60000), vRef = new THREE.Vector3();
  kRef.position.set(POHLED.x + VZD * Math.cos(SKLON) * Math.sin(AZIM), VZD * Math.sin(SKLON), -POHLED.y + VZD * Math.cos(SKLON) * Math.cos(AZIM));
  kRef.lookAt(POHLED.x, 0, -POHLED.y); kRef.setViewOffset(1920, 1080, POSUN, 0, 1920, 1080); kRef.updateMatrixWorld();
  const naRef = (x, y, h) => { vRef.set(x, h || 0, -y).project(kRef); return [(vRef.x + 1) * 960, (1 - vRef.y) * 540, vRef.z]; };

  /* výška v metrech pro počet aut: na plátně (ve výchozím pohledu) úměrná počtu aut */
  const vyska = (() => {
    const py = hm => -naRef(C[0], C[1], hm)[1];
    const y0 = py(0), cache = new Map();
    return a => {
      if (cache.has(a)) return cache.get(a);
      const cil = a / MAX * SPICKA_PX;
      let lo = 0, hi = 3000;
      for (let n = 0; n < 40; n++) { const st = (lo + hi) / 2; if (py(st) - y0 < cil) lo = st; else hi = st; }
      cache.set(a, lo);
      return lo;
    };
  })();
  const VN = [], VZ = [];                                            /* výšky [hodina*2+sm]: běžně a ve večer zápasu */
  for (let i = 0; i < HODIN; i++) for (let sm = 0; sm < 2; sm++) { VN.push(vyska(aut(i, 0, sm))); VZ.push(vyska(aut(i, 1, sm))); }
  const VMAX = Math.max.apply(null, VZ.concat(VN));

  /* ---------- sloupy: jedna instancovaná síť, záře na zemi druhá; sdílejí atributy instancí ---------- */
  const N = HODIN * 2;
  const poz = new Float32Array((N + 1) * 2), vv = new Float32Array((N + 1) * 4);
  poz[N * 2] = C[0]; poz[N * 2 + 1] = -C[1]; vv[N * 4 + 3] = -1;
  for (let i = 0; i < HODIN; i++) for (let sm = 0; sm < 2; sm++) { const j = i * 2 + sm, p = PATA[i][sm]; poz[j * 2] = p[0]; poz[j * 2 + 1] = -p[1]; }
  const aPoz = new THREE.InstancedBufferAttribute(poz, 2), aV = new THREE.InstancedBufferAttribute(vv, 4);
  aV.setUsage(THREE.DynamicDrawUsage);
  const barva = new THREE.Vector3(Sv.PLAN[0] / 255, Sv.PLAN[1] / 255, Sv.PLAN[2] / 255);
  const uni = { uBarva: { value: barva }, uR: { value: R }, uSirka: { value: 5.2 }, uNad: { value: 3.2 }, uSila: { value: 1 }, uVyskaMax: { value: VMAX },
    uDelka: { value: DELKA }, uSmer: { value: new THREE.Vector2(SMER[0], -SMER[1]) } };
  const ctverec = (a, b, c, d, n) => {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([a, b, 0, c, b, 0, a, d, 0, c, d, 0]), 3));
    g.setIndex([0, 1, 2, 2, 1, 3]);
    g.setAttribute('aPoz', aPoz); g.setAttribute('aV', aV);
    g.instanceCount = n;
    return g;
  };
  const material = (v, f, hloubka) => new THREE.ShaderMaterial({
    uniforms: uni, vertexShader: v, fragmentShader: f, transparent: true, depthWrite: false, depthTest: hloubka, blending: THREE.AdditiveBlending,
  });
  const sloupy = new THREE.Mesh(ctverec(-1, 0, 1, 1, N), material(SLOUP_V, SLOUP_F, false));
  sloupy.frustumCulled = false; sloupy.renderOrder = 6;
  const zar = new THREE.Mesh(ctverec(-1, -1, 1, 1, N + 1), material(ZAR_V, ZAR_F, true));
  zar.frustumCulled = false; zar.renderOrder = 5;
  ctx.pridej(zar); ctx.pridej(sloupy);

  /* ---------- auta: drobná světla na hlavních ulicích kolem stadionů (studená bílá jako data) ----------
     Lampy ukazují 20:30, tedy hodinu 20:00 v datech: běžně 10 příjezdů a 28 odjezdů, ve večer zápasu 14 a 127.
     Počet světel i podíl odjezdů (od stadionů ven) jdou s krokem. Trasy = hlavní ulice v okolí, navazující úseky za sebou. */
  const HOD_AUTA = 20 - OD;
  const auta = (() => {
    const useky = ctx.D.useky, dC = (x, y) => Math.hypot(x - C[0], y - C[1]);
    const kl = (x, y) => Math.round(x) + ',' + Math.round(y);
    const body = u => { const b = u.body, p = []; for (let k = 0; k < b.length; k += 2) p.push([b[k], b[k + 1]]); return p; };
    const delkaP = p => { let l = 0; for (let k = 1; k < p.length; k++) l += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return l; };
    const hlavni = useky.filter(u => u.t >= 3 && u.body.length >= 4 && dC(u.cx, u.cy) < 1600);
    const konce = new Map();
    hlavni.forEach(u => { const p = body(u); [p[0], p[p.length - 1]].forEach(q => { const k = kl(q[0], q[1]); if (!konce.has(k)) konce.set(k, []); konce.get(k).push(u); }); });
    const odBodu = (u, x, y) => { const p = body(u); if (Math.hypot(p[0][0] - x, p[0][1] - y) > Math.hypot(p[p.length - 1][0] - x, p[p.length - 1][1] - y)) p.reverse(); return p; };
    const trasy = [];
    hlavni.forEach(u0 => {
      let blizko = Infinity; body(u0).forEach(q => { blizko = Math.min(blizko, dC(q[0], q[1])); });
      if (blizko > 480) return;
      let p = odBodu(u0, C[0], C[1]);
      const pouzite = new Set([u0]);
      while (delkaP(p) < 750) {                                      /* navázat úsek, který jde dál od stadionů zhruba stejným směrem */
        const a = p[p.length - 2], b = p[p.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        let nej = null, nejU = null, nejDot = 0.3;
        (konce.get(kl(b[0], b[1])) || []).forEach(u => {
          if (pouzite.has(u)) return;
          const q = odBodu(u, b[0], b[1]), ql = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1;
          const dot = ((q[1][0] - q[0][0]) * (b[0] - a[0]) + (q[1][1] - q[0][1]) * (b[1] - a[1])) / (ql * l);
          if (dot > nejDot && dC(q[q.length - 1][0], q[q.length - 1][1]) > dC(b[0], b[1])) { nej = q; nejU = u; nejDot = dot; }
        });
        if (!nej) break;
        pouzite.add(nejU);
        p = p.concat(nej.slice(1));
      }
      let vid = false, l = 0;
      for (let k = 0; k < p.length && l < 300; k++) {
        if (k) l += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
        const q = naRef(p[k][0], p[k][1], 0);
        if (q[0] > 0 && q[0] < 1920 && q[1] > 0 && q[1] < 1080 && q[2] < 1) vid = true;
      }
      if (vid && delkaP(p) > 160) trasy.push(p);
    });
    if (!trasy.length) return null;
    /* trasy do jednoho pole: body (x, z), kumulovaná délka, začátek a délka každé trasy, váha výběru podle délky */
    let nb = 0; trasy.forEach(p => { nb += p.length; });
    const TB = new Float32Array(nb * 2), TL = new Float32Array(nb), TO = new Int32Array(trasy.length), TN = new Int32Array(trasy.length), TD = new Float32Array(trasy.length), TV = new Float32Array(trasy.length);
    let o = 0, sum = 0;
    trasy.forEach((p, r) => {
      TO[r] = o; TN[r] = p.length; let l = 0;
      p.forEach((q, k) => { if (k) l += Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]); TB[(o + k) * 2] = q[0]; TB[(o + k) * 2 + 1] = -q[1]; TL[o + k] = l; });
      TD[r] = l; sum += l; TV[r] = sum; o += p.length;
    });
    const MAXA = 150;
    /* světlo auta = krátká stopa jako na dlouhé expozici: jasná hlava, za ní slábnoucí pruh (instancovaný čtyřúhelník na zemi) */
    const hl = new Float32Array(MAXA * 4), sm2 = new Float32Array(MAXA * 2);   /* hlava (x, z, jas, –), směr jízdy (x, z) */
    const on = new Uint8Array(MAXA), mizi = new Uint8Array(MAXA), zh = new Float32Array(MAXA), tr = new Int32Array(MAXA), sA = new Float32Array(MAXA), sm = new Float32Array(MAXA), v = new Float32Array(MAXA), kA = new Int32Array(MAXA), jasA = new Float32Array(MAXA);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.1, -1, 0, 1, -1, 0, -0.1, 1, 0, 1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 2, 1, 3]);
    const aH = new THREE.InstancedBufferAttribute(hl, 4), aS = new THREE.InstancedBufferAttribute(sm2, 2);
    aH.setUsage(THREE.DynamicDrawUsage); aS.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aHlava', aH); g.setAttribute('aSmer', aS);
    g.instanceCount = MAXA;
    const stopy = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { uBarva: { value: barva } },
      vertexShader: `
        attribute vec4 aHlava; attribute vec2 aSmer;
        varying vec2 vQ; varying float vA;
        void main() {
          vec2 d = aSmer, n = vec2(-d.y, d.x);
          vec2 p = aHlava.xy - d * position.x * 46.0 + n * (position.y * 3.0 - 6.0);   /* jízdní pruh vpravo od osy ulice */
          vQ = position.xy; vA = aHlava.z;
          gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 2.0, p.y, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 uBarva; varying vec2 vQ; varying float vA;
        void main() {
          if (vA < 0.004) discard;
          float u = max(vQ.x, 0.0);
          float napric = exp(-vQ.y * vQ.y * 3.0);
          float I = (pow(1.0 - u, 2.0) * 0.8 + exp(-vQ.x * vQ.x * 300.0) * 2.0) * napric;
          gl_FragColor = vec4(uBarva * I * vA, 1.0);
        }`,
      transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
    }));
    stopy.frustumCulled = false; stopy.renderOrder = 4;
    ctx.pridej(stopy);

    function vypust(c, podilVen, kdekoli) {
      const x = Math.random() * sum; let r = 0; while (r < TV.length - 1 && TV[r] < x) r++;
      const ven = Math.random() < podilVen;
      if (!on[c]) zh[c] = kdekoli ? 1 : 0;
      on[c] = 1; mizi[c] = 0; tr[c] = r; sm[c] = ven ? 1 : -1; v[c] = 17 + Math.random() * 13; jasA[c] = 0.7 + Math.random() * 0.3;
      sA[c] = kdekoli ? Math.random() * TD[r] : ven ? 0 : TD[r];
      kA[c] = ven ? 0 : TN[r] - 2;
    }
    function rozmisti(f) {                                             /* při příchodu: auta už jedou po celé délce tras */
      const n = cilPocet(f), podil = podilVen(f);
      for (let c = 0; c < MAXA; c++) { on[c] = 0; mizi[c] = 0; hl[c * 4 + 2] = 0; if (c < n) vypust(c, podil, true); }
    }
    const prijezdy = f => aut(HOD_AUTA, 0, PRIJEZD) + (aut(HOD_AUTA, 1, PRIJEZD) - aut(HOD_AUTA, 0, PRIJEZD)) * f;
    const odjezdy = f => aut(HOD_AUTA, 0, ODJEZD) + (aut(HOD_AUTA, 1, ODJEZD) - aut(HOD_AUTA, 0, ODJEZD)) * f;
    const cilPocet = f => Math.min(MAXA, Math.round((prijezdy(f) + odjezdy(f)) * 0.9));
    const podilVen = f => odjezdy(f) / Math.max(1, prijezdy(f) + odjezdy(f));
    function snimek(dt, f, jas) {
      const n = cilPocet(f), podil = podilVen(f);
      let aktivnich = 0;
      for (let c = 0; c < MAXA; c++) if (on[c] && !mizi[c]) aktivnich++;
      for (let c = 0; c < MAXA; c++) {
        if (!on[c]) {
          if (aktivnich < n && Math.random() < dt * 4) { vypust(c, podil, false); aktivnich++; } else { hl[c * 4 + 2] = 0; continue; }
        } else if (!mizi[c] && aktivnich > n && Math.random() < dt * 1.5) { mizi[c] = 1; aktivnich--; }   /* přebytečná auta pohasnou */
        if (mizi[c]) { zh[c] -= dt * 2; if (zh[c] <= 0) { on[c] = 0; mizi[c] = 0; hl[c * 4 + 2] = 0; continue; } }
        else if (zh[c] < 1) zh[c] = Math.min(1, zh[c] + dt * 3);
        sA[c] += sm[c] * v[c] * dt;
        if (sA[c] < 0 || sA[c] > TD[tr[c]]) vypust(c, podil, false);
        const r = tr[c], s1 = sA[c], o1 = TO[r], nn = TN[r];
        let k = Math.max(0, Math.min(nn - 2, kA[c]));
        while (k < nn - 2 && TL[o1 + k + 1] < s1) k++;
        while (k > 0 && TL[o1 + k] > s1) k--;
        kA[c] = k;
        const q = o1 + k, l0 = TL[q], l1 = TL[q + 1], u = l1 > l0 ? (s1 - l0) / (l1 - l0) : 0;
        const dx = TB[q * 2 + 2] - TB[q * 2], dz = TB[q * 2 + 3] - TB[q * 2 + 1], dl = Math.hypot(dx, dz) || 1;
        hl[c * 4] = TB[q * 2] + dx * u;
        hl[c * 4 + 1] = TB[q * 2 + 1] + dz * u;
        hl[c * 4 + 2] = jas * jasA[c] * zh[c] * Math.min(1, s1 / 70) * Math.min(1, (TD[r] - s1) / 120);
        sm2[c * 2] = dx / dl * sm[c]; sm2[c * 2 + 1] = dz / dl * sm[c];
      }
      aH.needsUpdate = true; aS.needsUpdate = true;
    }
    return { snimek, rozmisti };
  })();

  /* ---------- popisky (HTML v sekci) ---------- */
  const el = {
    hod: Array.from(s.querySelectorAll('.vy-hod')).map(e => ({ e, i: +e.dataset.h - OD })),
    prijezd: $('.vy-prijezd'), odjezd: $('.vy-odjezd'), pet: $('.vy-pet'), cas: $('.vy-cas'),
    mys: Array.from(s.querySelectorAll('.vy-mys span')),
  };
  const nasobek = DATA.fakta && DATA.fakta.akce && DATA.fakta.akce.nasobek;
  if (nasobek) s.querySelectorAll('.vy-nasobek').forEach(e => { e.textContent = nasobek + '×'; });
  /* poloha popisku: transform se přepíše jen při posunu o víc než čtvrt pixelu (ve smyčce se nic nealokuje) */
  function umisti(e, x, y, dx, dy) {
    if (e._x !== undefined && Math.abs(e._x - x) < 0.25 && Math.abs(e._y - y) < 0.25) return;
    e._x = x; e._y = y;
    e.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px) translate(' + dx + ', ' + dy + ')';
  }
  /* promítnutí bodu města do plochy 1920 × 1080 (jako ctx.naPlatno, ale do jednoho připraveného objektu) */
  const v3 = new THREE.Vector3(), P = { x: 0, y: 0, videt: false };
  function promitni(x, y, h) {
    v3.set(x, h, -y).project(ctx.kamera);
    P.x = (v3.x + 1) * 960; P.y = (1 - v3.y) * 540;
    P.videt = v3.z < 1 && v3.z > -1 && P.x >= 0 && P.x <= 1920 && P.y >= 0 && P.y <= 1080;
    return P;
  }
  const napis = (e, n) => { if (e._n !== n) { e._n = n; e.textContent = n; } };
  const ukaz = (e, ano) => { if (e && e.classList.contains('je') !== ano) e.classList.toggle('je', ano); };

  /* ---------- stav ---------- */
  const st = { k: 0, cil: 0, faze: 0, zrodT: 99, udZpozdeni: 0, mys: -1, mysXY: null };
  const ladMys = ctx.ladeni('najeti');
  const hladce = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const ven = u => { u = Math.max(0, Math.min(1, u)); return 1 - Math.pow(1 - u, 3); };
  /* dorůstání: zleva doprava, jak jde večer; každá hodina se zpožděním */
  const rust = i => ven((st.faze * T_RUST - 0.16 * i) / (T_RUST - 0.16 * (HODIN - 1)));
  const zrod = i => hladce((st.zrodT - T_ZROD - 0.09 * i) / 1.1);

  function krok(k, hned) {
    hned = hned || REDUKCE;
    st.k = k; st.cil = k >= 1 ? 1 : 0;
    if (hned) st.faze = st.cil;
    ctx.rezim('provoz');
    ctx.nastavCas(20.5, hned);                                        /* oba stavy ve stejnou hodinu */
    if (st.cil) {
      if (hned) { ctx.cil.ud = 1; U.uUdSila.value = 1; st.udZpozdeni = 0; }
      else { st.udZpozdeni = UD_ZPOZDENI; }
    } else {
      ctx.cil.ud = 0; st.udZpozdeni = 0;
      if (hned) U.uUdSila.value = 0;
    }
  }
  function vstup(o) {
    const hned = (o && o.hned) || REDUKCE;
    st.faze = st.cil;                                                 /* při příletu sloupy vyrostou rovnou do stavu kroku */
    st.zrodT = hned ? 99 : 0;
    if (auta) auta.rozmisti(st.faze);
    ctx.letDo(POHLED, hned ? 0 : 3.4);
    ctx.rezim('provoz');
    ctx.nastavCas(20.5, hned);
  }
  function odchod() {
    st.zrodT = 99; st.udZpozdeni = 0; st.mys = -1;
    [el.prijezd, el.odjezd, el.pet, el.cas].concat(el.hod.map(h => h.e), el.mys).forEach(e => ukaz(e, false));
  }

  /* ---------- smyčka ---------- */
  function snimek(dt) {
    if (st.faze !== st.cil) st.faze = st.cil > st.faze ? Math.min(st.cil, st.faze + dt / T_RUST) : Math.max(st.cil, st.faze - dt / T_ZPET);
    if (st.zrodT < 30) st.zrodT += dt;
    /* kamera se jen zvolna pohupuje kolem pohledu (±2°), ať se řada ani při dlouhém stání nestočí bokem */
    if (!rig.leti()) { const da = rig.ted.azim - AZIM; if (da > 0.035) rig.nastavUnos(-0.0035); else if (da < -0.035) rig.nastavUnos(0.0035); }
    if (st.udZpozdeni > 0) { st.udZpozdeni -= dt; if (st.udZpozdeni <= 0 && st.cil) ctx.cil.ud = 1; }

    for (let i = 0; i < HODIN; i++) {
      const r = rust(i), z = zrod(i);
      for (let sm = 0; sm < 2; sm++) {
        const j = i * 2 + sm, hn = VN[j] * z;
        vv[j * 4] = (VN[j] + (VZ[j] - VN[j]) * r) * z;
        vv[j * 4 + 1] = hn;
        vv[j * 4 + 2] = r;
        vv[j * 4 + 3] = Math.min(1, z * 1.6);
      }
    }
    vv[N * 4] = zrod(0);                                            /* stopa času pod řadou */
    if (auta) auta.snimek(dt, st.faze, zrod(0));
    aV.needsUpdate = true;
    popisky();
  }

  /* ---------- popisky u řady ---------- */
  const hotovo = i => st.cil === 1 && rust(i) > 0.85 && zrod(i) > 0.95;
  function popisky() {
    const usazeno = !rig.leti() && st.zrodT > T_ZROD + 0.4;
    for (let n = 0; n < el.hod.length; n++) {
      const e = el.hod[n].e, i = el.hod[n].i, p = promitni(STRED[i][0], STRED[i][1], 0);
      umisti(e, p.x, p.y, '-50%', '26px');
      ukaz(e, p.videt && zrod(i) > 0.5);
    }
    s.classList.toggle('vy-zapas', st.cil === 1 && st.faze > 0.25);
    /* špičky: popisek stojí nad vrcholem a jede s ním */
    const mysNa = st.mys;
    let p = promitni(PATA[HOD_PRIJEZD][PRIJEZD][0], PATA[HOD_PRIJEZD][PRIJEZD][1], vv[(HOD_PRIJEZD * 2 + PRIJEZD) * 4]);
    umisti(el.prijezd, p.x, p.y, '-50%', 'calc(-100% - 20px)');
    ukaz(el.prijezd, hotovo(HOD_PRIJEZD) && mysNa !== HOD_PRIJEZD);
    p = promitni(PATA[HOD_ODJEZD][ODJEZD][0], PATA[HOD_ODJEZD][ODJEZD][1], vv[(HOD_ODJEZD * 2 + ODJEZD) * 4]);
    umisti(el.odjezd, p.x, p.y, '-50%', 'calc(-100% - 20px)');
    ukaz(el.odjezd, hotovo(HOD_ODJEZD) && mysNa !== HOD_ODJEZD);
    /* 5× patří k vysokému sloupu příjezdu: vlevo od něj, horní hrana u vrcholu */
    p = promitni(PATA[HOD_PRIJEZD][PRIJEZD][0] - SMER[0] * R * 3.2, PATA[HOD_PRIJEZD][PRIJEZD][1] - SMER[1] * R * 3.2, vv[(HOD_PRIJEZD * 2 + PRIJEZD) * 4]);
    umisti(el.pet, p.x, p.y, '-100%', '-14px');
    ukaz(el.pet, hotovo(HOD_PRIJEZD));
    /* čas lamp ve městě: u hlavní ulice vpravo od řady, která se ve večer zápasu rozsvítí, stranou od osy hodin */
    p = promitni(CAS_BOD[0], CAS_BOD[1], 0);
    umisti(el.cas, p.x, p.y, '18px', 'calc(-100% - 4px)');
    ukaz(el.cas, usazeno && zrod(0) > 0.5 && p.videt);
    mys(usazeno);
  }

  /* ---------- myš: najetí na hodinu ukáže přesné počty aut ---------- */
  const zde = () => s.classList.contains('aktivni') && !s.classList.contains('mp-bez-3d');
  s.addEventListener('pointermove', e => {
    if (!zde()) return;
    const rc = s.getBoundingClientRect();
    st.mysXY = [(e.clientX - rc.left) * 1920 / rc.width, (e.clientY - rc.top) * 1080 / rc.height];
  });
  s.addEventListener('pointerleave', () => { st.mysXY = null; });
  function mys(usazeno) {
    let i = -1;
    if (typeof ladMys === 'number') i = Math.max(0, Math.min(HODIN - 1, Math.floor(ladMys) - OD));
    else if (st.mysXY && usazeno) {
      const mx = st.mysXY[0], my = st.mysXY[1];
      for (let n = 0; n < HODIN && i < 0; n++) {
        const ax = promitni(STRED[n][0] - SMER[0] * ROZTEC / 2, STRED[n][1] - SMER[1] * ROZTEC / 2, 0).x, ay = P.y;
        const bx = promitni(STRED[n][0] + SMER[0] * ROZTEC / 2, STRED[n][1] + SMER[1] * ROZTEC / 2, 0).x;
        const ty = promitni(STRED[n][0], STRED[n][1], Math.max(vv[n * 8], vv[n * 8 + 4], vv[n * 8 + 1], vv[n * 8 + 5])).y;
        if (mx >= Math.min(ax, bx) && mx < Math.max(ax, bx) && my > ty - 90 && my < ay + 50) i = n;
      }
    }
    st.mys = i;
    for (let sm = 0; sm < 2; sm++) {
      const hod = el.mys[sm], bez = el.mys[2 + sm];
      if (!hod) continue;
      if (i < 0) { ukaz(hod, false); ukaz(bez, false); continue; }
      const j = i * 2 + sm, r = rust(i), pa = PATA[i][sm], n = aut(i, 0, sm);
      const v = Math.round(n + (aut(i, 1, sm) - n) * r);
      const p = promitni(pa[0], pa[1], Math.max(vv[j * 4], r > 0 ? vv[j * 4 + 1] : 0)), topY = p.y;
      napis(hod, v);
      umisti(hod, p.x, p.y, '-50%', 'calc(-100% - 14px)');
      ukaz(hod, true);
      promitni(pa[0], pa[1], vv[j * 4 + 1]);
      napis(bez, n);
      umisti(bez, P.x, P.y, '-50%', '10px');
      ukaz(bez, r > 0.5 && (P.y - topY) >= 64);                       /* běžný večer pod prstencem, jen kde je ve sloupu místo */
    }
  }

  /* shadery přeložit hned při stavbě 3D, ne až při prvním kreslení (jinak se přílet ze snímku 05 na chvíli zasekne) */
  try { ctx.renderer.compile(sloupy.parent, ctx.kamera, ctx.scena); } catch (e) { /* přeloží se při prvním kreslení */ }

  return { krok, vstup, odchod, snimek };
}
