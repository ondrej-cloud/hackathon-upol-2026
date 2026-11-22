/* Scéna varianty rok:f (sekce s-rok-f, snímek 6 „365 nocí“ jako jedna skutečná ulice ve 3D městě). Vychází ze scény 08-rok-d.js
   (ta se nemění). Texty, rok z tahů světla, hodiny a čísla: slajdy/08b-rok-f.html a js/s08b-rok-f.js. Rozhraní scén: src/mapa.js.
   - Přílet ze snímku 5 (hokej, #5.5): jeden klidný přelet kamery (PRELET s) k třídě 17. listopadu. Během přeletu má sekce třídu
     rf-let (nadpis a hodiny schované), od 88 % přeletu ji scéna sundá a nadpis naskočí. Kreslený přechod „lampy“ se nepoužije.
   - Záběr: kamera stojí přes ulici naproti fakultě, řada skutečných 3D lamp běží přes šířku plátna, za nimi fakulta; nahoře je
     tma pro rok. Póza záběru je JEN v konstantě POHLED níže (posun k Envelopa Hubu = změnit jen ji). Po dosednutí kamera stojí
     (žádné kroužení ani kývání), takže odlet na snímek 7 začne přesně z této pózy (09-prinos-b.js: příchod ze s-rok-f).
   - Jas lamp řídí skript snímku (sekce._rokf.jasLampy(px)): krok 0 všechny podle plánu města, krok 1 lampy vlevo od dělicí čáry
     (x < 960) podle plánu, vpravo podle provozu. Čas a režim města jdou s hodinami snímku (k0 plán, k1 provoz).
   Ladění: ?rokf_pohled=x,y,vzd,azim,sklon,posun (oddělovač i _) přepíše pózu. */
import { usekUBodu } from '../data.js';

const ULICE = '17. listopadu';
const ROZTEC = 34;            /* shader ulic kreslí lampy po 34 m (kaluž tam, kde fract(délka / 34) = 0,5) */
const OKNO = 260;             /* řada lamp ± tolik metrů od místa naproti fakultě (víc, než je v záběru: mimo obraz nic nestojí) */
const VYSKA = 9, RAMENO = 2.4, OD_OSY = 8.5, KALUZ = 15;   /* metry: výška svítidla, rameno nad vozovku, pata od osy ulice, poloměr kaluže
                                                              (kaluž větší než skutečná, ať je výkon lampy čitelný i ze zadních řad) */
const PRELET = 3.5;           /* s: přelet ze snímku města (mapa 5.5, přínos) */
const NADPIS = 0.88;          /* podíl přeletu, od kterého je vidět nadpis snímku */
const KYV_AZ = 0.004, KYV_SK = 0.0012, KYV_W = 0.21;       /* nepatrný pohyb po příletu: amplituda (rad) a úhlová rychlost (rad/s); řada lamp jde o ± 20 px */
const USTAL = 1.5;            /* s: po přistání se kamera plynule dotáhne přesně na POHLED, teprve pak se kývá (záběr je pokaždé stejný) */
const NOC_ZEM = 0.62;         /* jas zemí a budov (pod vrstvou .rd-stin) */
const HODINA_DO = 30.5;       /* čas města jde s kurzorem nejdál do 6:30 */

/* pohled: x, y v metrech (x východ, y sever), azim 0 = kamera na jihu. JEDINÉ místo, kde je póza záběru snímku 6.
   Kamera asi 60 m nad zemí a 300 m od řady lamp přes ulici naproti fakultě, dívá se kolmo na ulici (azimut kolmo na řadu lamp);
   osm lamp přes šířku, dělicí čára x 960 padne mezi dvě lampy, fakulta za nimi, nahoře tma pro rok. */
const POHLED = { x: 1219, y: -517, vzd: 764, azim: -2.196, sklon: 0.0786, posun: 0 };

let m = null;
export default {
  sekce: 's-rok-f',
  vytvor(ctx) { m = postav(ctx); },
  krok(ctx, k, hned) { m.krok(k, hned); },
  vstup(ctx, o) { m.vstup(o); },
  snimek(ctx, dt) { m.snimek(dt); },
  odchod() { m.odchod(); },
  tisk() { m.krok(0, true); m.vstup({ hned: true }); },
};

function postav(ctx) {
  const { THREE, U, D, Sv, rig, kamera, MISTA } = ctx;
  const REDUKCE = Sv.REDUKCE, s = ctx.sekce;
  const FAK = MISTA.fakulta, SEN = MISTA.senzor;
  const adresa = new URLSearchParams(location.search);
  const cisla = n => { const v = adresa.get(n); const a = v ? v.split(/[,_]/).map(Number) : null; return a && a.every(Number.isFinite) ? a : null; };
  const lp = cisla('rokf_pohled');
  const V = lp && lp.length === 6 ? { x: lp[0], y: lp[1], vzd: lp[2], azim: lp[3], sklon: lp[4], posun: lp[5] } : POHLED;
  const KLID = true;                               /* kamera po dosednutí stojí */
  if (adresa.get('rokf_ladit')) window.__rokfLadit = { rig, V, st: () => st, lampy: () => lampy.map((_, i) => naPlatno(i)), svet: () => lampy.map(l => [Math.round(l.x), Math.round(l.y)]), fak: FAK, jas: () => [stozary.visible, stozary.parent && stozary.parent.name, +jas[0].toFixed(3), +aJas.array[1].toFixed(3)] };
  const C = ctx.cil;

  const usek0 = usekUBodu(D.useky, ULICE, FAK[0], FAK[1]);
  const jm = usek0 ? usek0.jm : 0;

  /* ---------- řada lamp na 17. listopadu ---------- */
  const lampy = rozmisti();
  const NL = lampy.length;
  const gStoz = geometrieStozaru(THREE), gSvet = geometrieSvetla(THREE);
  const iGeo = (g) => { const ig = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]); if (g.index) ig.setIndex(g.index); ig.instanceCount = NL; return ig; };
  const igStoz = iGeo(gStoz), igSvet = iGeo(gSvet);
  const aLampa = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, NL) * 4), 4);
  const aJas = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, NL) * 2), 2);
  aJas.setUsage(THREE.DynamicDrawUsage);
  lampy.forEach((l, i) => { aLampa.array.set([l.x, -l.y, Math.atan2(-l.ay, l.ax), 0], i * 4); });
  igStoz.setAttribute('aLampa', aLampa); igStoz.setAttribute('aJas', aJas);
  igSvet.setAttribute('aLampa', aLampa); igSvet.setAttribute('aJas', aJas);
  const c3 = a => new THREE.Vector3(a[0] / 255, a[1] / 255, a[2] / 255);
  const uni = {
    uMpp: U.uMpp, uTepla: { value: c3(Sv.TEPLA) }, uJadro: { value: c3(Sv.JADRO) },
    uTma: { value: c3(Sv.PLAN).multiplyScalar(0.075) },
  };
  const DEF = `const float VYSKA = ${VYSKA.toFixed(2)}; const float RAMENO = ${RAMENO.toFixed(2)}; const float KALUZ = ${KALUZ.toFixed(2)};\n`;
  const stozary = new THREE.Mesh(igStoz, new THREE.ShaderMaterial({ uniforms: uni, vertexShader: DEF + STOZAR_V, fragmentShader: DEF + STOZAR_F }));
  const svetlo = new THREE.Mesh(igSvet, new THREE.ShaderMaterial({
    uniforms: uni, vertexShader: DEF + SVETLO_V, fragmentShader: SVETLO_F,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }));
  stozary.frustumCulled = svetlo.frustumCulled = false;
  svetlo.renderOrder = 4;
  /* shadery přeložit hned, ať se přelet nezasekne, když se lampy poprvé ukážou */
  try { const zk = new THREE.Scene(); zk.add(stozary, svetlo); ctx.renderer.compile(zk, kamera); } catch (e) { /* přeloží se při prvním kreslení */ }
  stozary.visible = svetlo.visible = false;
  ctx.pridej(stozary); ctx.pridej(svetlo);
  const jas = new Float32Array(Math.max(1, NL));   /* zobrazený jas lampy (0–1,3), dojíždí k cíli ze skriptu snímku */
  const v3 = new THREE.Vector3();
  s._rokf3d = NL > 0;
  s._rokfLeti = () => rig.leti() && rig.postup() < NADPIS;     /* noc kroku 0 začne s nadpisem (88 % přeletu) */

  /* ---------- stav ---------- */
  const st = { k: 0, kyv: -1, h: -1, az0: 0, sk0: 0 };

  function krok(k, hned) {
    st.k = k;
    ctx.rezim(k >= 1 ? 'provoz' : 'plan');
    st.h = -1;
    C.noc = NOC_ZEM; C.velikost = 0; C.senzorLM = 0; C.ud = 0;
    if (hned || REDUKCE) { U.uNoc.value = C.noc; U.uVelikost.value = 0; U.uSenzorLM.value = 0; U.uPlan.value = C.plan; U.uProvoz.value = C.provoz; }
  }

  /* odchod na snímek 7: lampy nezmizí naráz, ale za ODLET_ZHAS s zhasnou, zatímco kamera už stoupá (jádro skupinu scény
     při odchodu schová, proto se lampy na tu chvíli přesunou do kořene scény a pak se vrátí) */
  const ODLET_ZHAS = 1.1;
  let zhas = 0;
  function vratLampy() {
    if (zhas) { cancelAnimationFrame(zhas); zhas = 0; }
    if (stozary.parent !== skupina) { skupina.add(stozary); skupina.add(svetlo); }
  }
  const skupina = stozary.parent;
  function zhasniLampy() {
    const koren = skupina && skupina.parent;
    if (!koren || !NL || REDUKCE || !stozary.visible) { stozary.visible = svetlo.visible = false; return; }
    koren.add(stozary); koren.add(svetlo);
    const j0 = Array.from(jas), t0 = performance.now();
    const tik = () => {
      const u = Math.min(1, (performance.now() - t0) / 1000 / ODLET_ZHAS), e = 1 - u * u * (3 - 2 * u);
      for (let i = 0; i < NL; i++) jas[i] = j0[i] * e;
      pisJas();
      if (u < 1) { zhas = requestAnimationFrame(tik); return; }
      zhas = 0; stozary.visible = svetlo.visible = false; skupina.add(stozary); skupina.add(svetlo);
    };
    zhas = requestAnimationFrame(tik);
  }

  function vstup({ hned }) {
    vratLampy();
    ctx.letDo(V, hned ? 0 : PRELET);
    rig.nastavUnos(0);
    s.classList.toggle('rf-let', !hned && !REDUKCE);   /* nadpis a hodiny až od NADPIS přeletu */
    st.kyv = -1;
    stozary.visible = svetlo.visible = NL > 0;
    const r = s._rokf;
    for (let i = 0; i < NL; i++) jas[i] = 0;
    if (r && hned) { for (let i = 0; i < NL; i++) jas[i] = r.jasLampy(naPlatno(i).x); }
    st.h = -1;
    if (r) synchronizujCas(r);
    pisJas();
  }

  function odchod() {
    s.classList.remove('rf-let');
    vratLampy(); zhasniLampy();
    st.kyv = -1;
  }

  function naPlatno(i) {
    const l = lampy[i];
    v3.set(l.x, VYSKA, -l.y).project(kamera);
    return { x: (v3.x + 1) * 960, y: (1 - v3.y) * 540 };
  }

  function synchronizujCas(r) {
    const h0 = Math.min(HODINA_DO, Math.max(17, r.hodina));
    const h = Math.round(h0 * 60) / 60;              /* po minutách: nastavCas jen při změně */
    if (h === st.h) return;
    st.h = h;
    ctx.nastavCas(h >= 24 ? h - 24 : h, true);
  }

  function pisJas() {
    const a = aJas.array;
    for (let i = 0; i < NL; i++) {
      const v = Math.max(0, jas[i]);
      /* v je jas jako v poli (100 % → 1, 75 % → 0,67, 50 % → 0,38); kaluž a kužel s dolní mezí, ať je 50 % ze sálu ještě
         světlo, ne tečka (zhasnutá lampa zůstává tmavá) */
      const zap = Math.min(1, v / 0.08);
      a[i * 2] = v > 0.004 ? Math.min(1.25, 0.3 + 0.7 * v * v) * zap : 0;                      /* hlava: 1 / 0,61 / 0,40 */
      a[i * 2 + 1] = v > 0.004 ? Math.min(1.3, 0.08 + 0.92 * Math.pow(v, 1.5)) * zap : 0;     /* kaluž a kužel: 1 / 0,58 / 0,30 (100 a 75 % čitelně jinak) */
    }
    aJas.needsUpdate = true;
  }

  /* ---------- smyčka ---------- */
  function snimek(dt) {
    dt = Math.max(0, dt);
    const r = s._rokf;
    if (r) synchronizujCas(r);
    if (s.classList.contains('rf-let') && (!rig.leti() || rig.postup() >= NADPIS)) s.classList.remove('rf-let');

    /* kamera: po příletu se za USTAL s plynule dotáhne přesně na pohled V (ať je záběr při prvním i opakovaném vstupu
       a po dvojstisku stejný), pak jen nepatrné kývání kolem V (začíná z nuly, žádné trhnutí) */
    if (!rig.leti()) {
      if (st.kyv < 0) {
        const c = rig.cil, n = Math.round((c.azim - V.azim) / (2 * Math.PI));   /* azimut jádro drží spojitě: V.azim + 2πn */
        st.kyv = 0; st.az0 = V.azim + 2 * Math.PI * n; st.sk0 = V.sklon;
        st.od = { x: c.x, y: c.y, azim: c.azim, sklon: c.sklon, posun: c.posun };
      }
      st.kyv += dt;
      const u = Math.min(1, st.kyv / USTAL), e = REDUKCE ? 1 : u * u * (3 - 2 * u), o = st.od, c = rig.cil;
      const tk = Math.max(0, st.kyv - USTAL), ro = KLID ? 0 : Math.min(1, tk / 6), rr = ro * ro * (3 - 2 * ro);   /* rozjezd kývání za 6 s */
      c.x = o.x + (V.x - o.x) * e; c.y = o.y + (V.y - o.y) * e; c.posun = o.posun + (V.posun - o.posun) * e;
      c.azim = o.azim + (st.az0 - o.azim) * e + KYV_AZ * rr * Math.sin(KYV_W * tk);
      c.sklon = o.sklon + (st.sk0 - o.sklon) * e + KYV_SK * rr * Math.sin(KYV_W * 0.83 * tk + 0.6);
      c.vzd = V.vzd;   /* jádro po přeletu kameru ještě přibližuje (dojezd); řada lamp by sjela do zdroje dole */
    }

    /* lampy podle kurzoru (cíl ze skriptu snímku, dojíždí jako LED za zlomek vteřiny) */
    if (stozary.visible) {
      const f = REDUKCE ? 1 : 1 - Math.exp(-11 * dt);
      for (let i = 0; i < NL; i++) {
        const cil = r ? r.jasLampy(naPlatno(i).x) : 1;
        jas[i] += (cil - jas[i]) * f;
      }
      pisJas();
    }
  }

  /* ---------- rozmístění lamp: na úsecích ulice, kde shader kreslí lampy, na straně fakulty ---------- */
  function rozmisti() {
    if (!usek0) return [];
    let near = null, nd = Infinity;
    const b0 = usek0.body;
    for (let k = 2; k < b0.length; k += 2) {
      const x0 = b0[k - 2], y0 = b0[k - 1], dx = b0[k] - x0, dy = b0[k + 1] - y0, l2 = dx * dx + dy * dy;
      const f = l2 > 0 ? Math.max(0, Math.min(1, ((FAK[0] - x0) * dx + (FAK[1] - y0) * dy) / l2)) : 0;
      const x = x0 + f * dx, y = y0 + f * dy, d = Math.hypot(FAK[0] - x, FAK[1] - y);
      if (d < nd) { nd = d; near = [x, y]; }
    }
    if (!near) return [];
    const ks = Math.hypot(SEN[0] - near[0], SEN[1] - near[1]) || 1, sx = (SEN[0] - near[0]) / ks, sy = (SEN[1] - near[1]) / ks;
    const L = [];
    D.useky.forEach(u => {
      if (u.jm !== jm) return;
      const b = u.body;
      let ujeto = 0;
      for (let k = 2; k < b.length; k += 2) {
        const x0 = b[k - 2], y0 = b[k - 1], dx = b[k] - x0, dy = b[k + 1] - y0, l = Math.hypot(dx, dy);
        if (l <= 1e-3) continue;
        for (let d = Math.ceil((ujeto - ROZTEC / 2) / ROZTEC) * ROZTEC + ROZTEC / 2; d < ujeto + l; d += ROZTEC) {
          const x = x0 + dx * (d - ujeto) / l, y = y0 + dy * (d - ujeto) / l;
          if (Math.hypot(x - near[0], y - near[1]) > OKNO) continue;
          let nx = -dy / l, ny = dx / l;
          if ((FAK[0] - x) * nx + (FAK[1] - y) * ny < 0) { nx = -nx; ny = -ny; }
          L.push({ x: x + nx * OD_OSY, y: y + ny * OD_OSY, ax: -nx, ay: -ny, podel: (x - near[0]) * sx + (y - near[1]) * sy });
        }
        ujeto += l;
      }
    });
    return L.sort((a, b) => b.podel - a.podel);
  }

  return { krok, vstup, odchod, snimek };
}

/* ---------- geometrie ---------- */
/* stožár, rameno a hlava svítidla v místních souřadnicích lampy: pata v počátku, rameno míří po +x.
   aOsa = bod na ose válce (shader podle vzdálenosti rozšíří stožár, ať je vidět i z dálky), aTyp 0 stožár, 1 rameno, 2 hlava */
function geometrieStozaru(THREE) {
  const casti = [
    [new THREE.CylinderGeometry(1, 1, VYSKA, 8, 1, true).translate(0, VYSKA / 2, 0), 0],
    [new THREE.CylinderGeometry(1, 1, RAMENO, 6, 1, true).rotateZ(-Math.PI / 2).translate(RAMENO / 2, VYSKA, 0), 1],
    [new THREE.BoxGeometry(1.1, 0.24, 0.46).translate(RAMENO - 0.3, VYSKA - 0.06, 0), 2],
  ].map(([g, t]) => [g.toNonIndexed(), t]);
  let n = 0; casti.forEach(([g]) => { n += g.attributes.position.count; });
  const poz = new Float32Array(n * 3), nor = new Float32Array(n * 3), osa = new Float32Array(n * 3), typ = new Float32Array(n);
  let v = 0;
  casti.forEach(([g, t]) => {
    const p = g.attributes.position.array, q = g.attributes.normal.array, c = g.attributes.position.count;
    for (let i = 0; i < c; i++, v++) {
      for (let j = 0; j < 3; j++) { poz[v * 3 + j] = p[i * 3 + j]; nor[v * 3 + j] = q[i * 3 + j]; osa[v * 3 + j] = t < 2 ? p[i * 3 + j] - q[i * 3 + j] : p[i * 3 + j]; }
      typ[v] = t;
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(poz, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('aOsa', new THREE.BufferAttribute(osa, 3));
  g.setAttribute('aTyp', new THREE.BufferAttribute(typ, 1));
  return g;
}

/* světlo jedné lampy: kaluž na zemi (čtverec), kužel od hlavy k zemi (24 trojúhelníků), záře hlavy (čtverec ke kameře).
   aCast 0 kaluž, 1 kužel, 2 hlava; aUv u čtverců −1…1, u kužele (obvod, 1 u hlavy … 0 u země) */
function geometrieSvetla(THREE) {
  const poz = [], nor = [], uv = [], cast = [], idx = [];
  const ctverec = c => { const z = poz.length / 3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { poz.push(0, 0, 0); nor.push(0, 1, 0); uv.push(a, b); cast.push(c); }); idx.push(z, z + 1, z + 2, z, z + 2, z + 3); };
  ctverec(0);
  const SEG = 24, H = VYSKA - 0.22, R = 9, POSUN = 1.2;   /* kužel širší než skutečný, ať je čitelný ze sálu */
  for (let k = 0; k < SEG; k++) {
    const a0 = k / SEG * Math.PI * 2, a1 = (k + 1) / SEG * Math.PI * 2, am = (a0 + a1) / 2, z = poz.length / 3;
    const n = (a) => { const x = Math.cos(a), y = R / H, w = Math.sin(a), l = Math.hypot(x, y, w); return [x / l, y / l, w / l]; };
    poz.push(0, 0, 0); nor.push(...n(am)); uv.push(am / Math.PI / 2, 1); cast.push(1);
    poz.push(POSUN + R * Math.cos(a0), -H, R * Math.sin(a0)); nor.push(...n(a0)); uv.push(a0 / Math.PI / 2, 0); cast.push(1);
    poz.push(POSUN + R * Math.cos(a1), -H, R * Math.sin(a1)); nor.push(...n(a1)); uv.push(a1 / Math.PI / 2, 0); cast.push(1);
    idx.push(z, z + 1, z + 2);
  }
  ctverec(2);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(poz), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('aCast', new THREE.BufferAttribute(new Float32Array(cast), 1));
  g.setIndex(idx);
  return g;
}

/* ---------- shadery ---------- */
const OTOC = /* glsl */`
attribute vec4 aLampa;                 /* pata x, z ve světě, úhel ramene, — */
attribute vec2 aJas;                   /* jas hlavy, jas kužele a kaluže (0–1, už podle výkonu) */
mat2 otoc() { float c = cos(aLampa.z), s = sin(aLampa.z); return mat2(c, s, -s, c); }
`;
const STOZAR_V = OTOC + /* glsl */`
attribute vec3 aOsa;
attribute float aTyp;
uniform float uMpp;
varying vec3 vN;
varying float vY, vTyp, vJ;
void main() {
  mat2 R = otoc();
  vec3 p = position, o = aOsa, n = normal;
  p.xz = R * p.xz; o.xz = R * o.xz; n.xz = R * n.xz;
  vec3 pata = vec3(aLampa.x, 0.0, aLampa.y), w;
  if (aTyp < 1.5) {
    vec3 osa = pata + o;
    float r = max(aTyp < 0.5 ? 0.16 : 0.09, (aTyp < 0.5 ? 0.7 : 0.45) * uMpp * distance(cameraPosition, osa));
    w = osa + n * r;
  } else w = pata + p;
  vN = n; vY = w.y; vTyp = aTyp; vJ = aJas.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const STOZAR_F = /* glsl */`
uniform vec3 uTepla, uJadro, uTma;
varying vec3 vN;
varying float vY, vTyp, vJ;
void main() {
  vec3 n = normalize(vN);
  vec3 c = uTma * (0.85 + 0.4 * max(0.0, n.y));
  float svetlo = exp(-max(0.0, VYSKA - vY) / 1.3) * 0.5 + exp(-vY / 1.2) * 0.4;   /* pod hlavou a u kaluže */
  c += uTepla * vJ * svetlo;
  if (vTyp > 1.5 && n.y < -0.5) c = mix(c, uJadro, 0.2 + 0.8 * vJ);              /* čočka svítidla */
  gl_FragColor = vec4(c, 1.0);
}`;
const SVETLO_V = OTOC + /* glsl */`
attribute vec2 aUv;
attribute float aCast;
uniform float uMpp;
varying vec2 vUv;
varying float vCast, vI;
void main() {
  mat2 R = otoc();
  vec2 hxz = aLampa.xy + R * vec2(RAMENO - 0.3, 0.0);
  vec3 hlava = vec3(hxz.x, VYSKA - 0.22, hxz.y);
  vUv = aUv; vCast = aCast;
  vec4 pv;
  if (aCast < 0.5) {                                   /* kaluž: na zemi pod hlavou, protažená podél ulice */
    vec2 k = aLampa.xy + R * vec2(RAMENO + 0.9 + aUv.x * KALUZ, aUv.y * KALUZ * 1.35);
    pv = viewMatrix * vec4(k.x, 0.25, k.y, 1.0);
    vI = aJas.y;
  } else if (aCast < 1.5) {                            /* kužel: světlo v ovzduší, nejsilnější tam, kde se díváme skrz */
    vec3 p = position, n = normal;
    p.xz = R * p.xz; n.xz = R * n.xz;
    vec3 w = hlava + p;
    float pohled = abs(dot(normalize(n), normalize(cameraPosition - w)));
    vI = aJas.y * pow(pohled, 1.3) * (0.15 + 0.85 * aUv.y);
    pv = viewMatrix * vec4(w, 1.0);
  } else {                                             /* hlava: čtverec ke kameře, kousek před svítidlem, nejméně 24 px */
    pv = viewMatrix * vec4(hlava, 1.0);
    pv.xy += aUv * max(6.4, 24.0 * uMpp * -pv.z);
    pv.z += 1.5;
    vI = aJas.x;
  }
  gl_Position = projectionMatrix * pv;
}`;
const SVETLO_F = /* glsl */`
uniform vec3 uTepla, uJadro;
varying vec2 vUv;
varying float vCast, vI;
void main() {
  vec3 c;
  if (vCast < 0.5) {
    float r2 = dot(vUv, vUv);
    float I = (exp(-r2 * 4.5) * 0.85 + exp(-r2 * 1.4) * 0.22) * (1.0 - smoothstep(0.8, 1.0, sqrt(r2)));
    c = mix(uTepla, uJadro, exp(-r2 * 10.0) * 0.6) * I;
  } else if (vCast < 1.5) {
    c = uTepla * 1.0;
  } else {
    float r = length(vUv);
    float I = (exp(-r * r * 110.0) * 2.2 + exp(-r * r * 16.0) * 0.5 + exp(-r * 4.0) * 0.2) * (1.0 - smoothstep(0.7, 1.0, r));
    c = mix(uTepla, uJadro, clamp(exp(-r * r * 30.0) * 1.4, 0.0, 1.0)) * I;
  }
  gl_FragColor = vec4(c * vI, 1.0);
}`;
