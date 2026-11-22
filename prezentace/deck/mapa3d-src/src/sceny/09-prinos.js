/* Scéna snímku 08c (s-prinos, v prezentaci devátý): přínos. Texty a kroky: slajdy/08c-prinos.html, rozhraní scén a ctx: hlavička src/mapa.js.
   k0 · město dýchá: celé město, noc běží dokola (ctx.nastavCas('beh')). Po příchodu ze tmy svítí 1,5 s plán města (studeně, všude stejně),
        pak se od fakulty přelije rozpis podle provozu (teple, každá ulice jinak). Malé studené hodiny vpravo dole.
   k1 · číslo: čas se zastaví, město pod textem potemní (styl úseků a noc zemí), číslo stojí nad tmou bez podložky.
   k2 · jedna ulice: jeden přelet nízko k fakultě; 17. listopadu svítí naplno, zbytek města je ztlumený. Před fakultou stojí řada lamp ve 3D:
        stožáry jsou jedno instancované volání kreslení, světlo (kaluž na zemi, kužel, hlava) druhé, aditivně a bez zápisu do hloubky.
        Lampy stojí přesně tam, kde shader ulic kreslí své lampy (po 34 m), a jejich jas jde podle rozpisu úseku (D.useky[i].prov),
        jak běží noc vlastním tempem: večer naplno, od 19:00 75 %, od 22:00 50 %.
   Ladění: ?pn_pohled=x,y,vzd,azim,sklon,posun (pohled kroku 2), ?pn_pohled0=… (pohled kroků 0 a 1), ?pn_hodina=21.5 (pevný čas v kroku 2). */
import { usekUBodu } from '../data.js';

const ULICE = '17. listopadu';
const ROZTEC = 34;            /* shader ulic kreslí lampy po 34 m (kaluž tam, kde fract(délka / 34) = 0,5) */
const OKNO = 155;             /* řada lamp ± tolik metrů od místa naproti hlavnímu vchodu fakulty */
const VYSKA = 9, RAMENO = 2.4, OD_OSY = 8.5, KALUZ = 14;   /* metry: výška svítidla, rameno nad vozovku, pata od osy ulice, poloměr kaluže */
const PLAN_T = 1.5;           /* k0 po příchodu ze tmy: jak dlouho svítí plán města */
const VLNA_T = 1.9, VLNA_SIRKA = 900;   /* přelití teplého rozpisu: doba a šířka čela (m) */
const T_LAMPY = 2.2, T_LAMPA = 0.09;    /* k2: kdy se při přeletu rozsvítí první lampa a o kolik později každá další (s) */
const T_NOC = 5.0, S_HOD = 0.9, KONEC_NOCI = 2;   /* k2: kdy se rozběhne noc, sekund na hodinu; noc proběhne jednou a zůstane stát ve 2:00 (ztlumeno) */
const ZPOZDENI_LAMPY = 0.05;  /* k2: lampy přepínají jedna po druhé od senzoru, 3 minuty na lampu (krátká vlna, rozpis je pro celou ulici stejný) */
const JAS_MESTO = [1, 0.17, 0.2], JAS_ULICE = [1, 0.17, 1.2], NOC_ZEM = [1, 0.42, 0.55], SENZORY = [14, 0, 0];   /* po krocích */

/* pohledy (x, y v metrech, x východ, y sever; azim 0 = kamera na jihu). k0 celek z jihozápadu, nadpis nad tmou na severozápadě;
   k1 se pod číslem pomalu posune nad fakultu, takže přelet do k2 je jeden sestup bez uhýbání do stran (otočí se o 66°);
   k2 od západu přes 17. listopadu na průčelí fakulty, řada lamp jde zleva (od senzoru) doprava. */
const POHLED0 = { x: 420, y: 900, vzd: 7000, azim: -0.42, sklon: 0.84, posun: -300 };
const POHLED1 = { x: 900, y: -200, vzd: 6600, azim: -0.55, sklon: 0.8, posun: -620 };   /* fakulta vpravo od čísla, ne za ním */
const POHLED2 = { x: 955, y: -218, vzd: 340, azim: -1.62, sklon: 0.3, posun: -40 };
const PRELET = 4.2, POSUN1 = 3.2;

let m = null;
export default {
  sekce: 's-prinos',
  vytvor(ctx) { m = postav(ctx); },
  krok(ctx, k, hned) { m.krok(k, hned); },
  vstup(ctx, o) { m.vstup(o); },
  snimek(ctx, dt) { m.snimek(dt); },
  odchod() { m.odchod(); },
  tisk() { m.krok(2, true); },
};

function postav(ctx) {
  const { THREE, U, D, P, Sv, rig, kamera, MISTA } = ctx;
  const REDUKCE = Sv.REDUKCE, s = ctx.sekce;
  const $ = q => s.querySelector(q);
  const FAK = MISTA.fakulta, SEN = MISTA.senzor;
  const adresa = new URLSearchParams(location.search);
  const cisla = n => { const v = adresa.get(n); const a = v ? v.split(',').map(Number) : null; return a && a.every(Number.isFinite) ? a : null; };
  const pohled = (a, z) => (a && a.length === 6 ? { x: a[0], y: a[1], vzd: a[2], azim: a[3], sklon: a[4], posun: a[5] } : z);
  const V0 = pohled(cisla('pn_pohled0'), POHLED0), V1 = POHLED1, V2 = pohled(cisla('pn_pohled'), POHLED2);
  const V0vys = { ...V0, vzd: V0.vzd * 1.3, sklon: V0.sklon + 0.12 };
  const ph = cisla('pn_hodina'), pevna = ph ? ph[0] : null;

  /* ---------- HTML: hodiny (k0 vpravo dole, k2 u ulice) ---------- */
  const casK0 = $('.pn-hodiny .pn-cas'), znacka = $('.pn-znacka'), casK2 = $('.pn-znacka .pn-cas');
  const CASY = []; for (let i = 0; i < 96; i++) CASY.push(Sv.cas(i / 4));   /* po čtvrthodinách, ať se ve smyčce nic nealokuje */
  let minK0 = -1, minK2 = -1;

  /* ---------- styl úseků: jas města a ulice, studená bílá ustupuje vlnou od fakulty ---------- */
  const N = D.N;
  const usek0 = usekUBodu(D.useky, ULICE, FAK[0], FAK[1]);
  const jm = usek0 ? usek0.jm : 0;
  const naUlici = new Uint8Array(N), vzdal = new Float32Array(N);
  let vzdMax = 0;
  D.useky.forEach(u => { naUlici[u.i] = jm > 0 && u.jm === jm ? 1 : 0; vzdal[u.i] = Math.hypot(u.cx - FAK[0], u.cy - FAK[1]); vzdMax = Math.max(vzdMax, vzdal[u.i]); });
  const VLNA_KONEC = vzdMax + VLNA_SIRKA + 10;
  const sty = { A: 1, B: 1, cA: 1, cB: 1, W: VLNA_KONEC, vlna: -1, zmena: true };   /* vlna: čas od začátku přelití, −1 = neběží */
  const o1 = { jas: 1, chlad: 0 };
  const hladce = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  function pisStyl() {
    const A = sty.A, B = sty.B, W = sty.W;
    for (let i = 0; i < N; i++) {
      o1.jas = naUlici[i] ? B : A;
      o1.chlad = hladce((vzdal[i] - (W - VLNA_SIRKA)) / VLNA_SIRKA);
      ctx.styl.nastav(i, o1);
    }
  }

  /* ---------- řada lamp před fakultou ---------- */
  const lampy = rozmisti();
  const NL = lampy.length;
  const gStoz = geometrieStozaru(THREE), gSvet = geometrieSvetla(THREE);
  const iGeo = (g) => { const ig = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]); if (g.index) ig.setIndex(g.index); ig.instanceCount = NL; return ig; };
  const igStoz = iGeo(gStoz), igSvet = iGeo(gSvet);
  const aLampa = new THREE.InstancedBufferAttribute(new Float32Array(NL * 4), 4);
  const aJas = new THREE.InstancedBufferAttribute(new Float32Array(NL * 2), 2);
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
  /* shadery přeložit hned, ať se přelet v kroku 2 nezasekne, když se lampy poprvé ukážou */
  try { const zk = new THREE.Scene(); zk.add(stozary, svetlo); ctx.renderer.compile(zk, kamera); } catch (e) { /* přeloží se při prvním kreslení */ }
  stozary.visible = svetlo.visible = false;
  ctx.pridej(stozary); ctx.pridej(svetlo);
  const vykon = new Float32Array(NL).fill(1);    /* zobrazený výkon lampy 0–1 (dojíždí k rozpisu jako LED) */

  /* kotva popisku ulice: u druhé lampy od senzoru, na protější straně ulice (popisek visí pod ní, ve tmě před ulicí) */
  const kotva = (() => {
    if (NL < 2) return [FAK[0], FAK[1]];
    const a = lampy[1], b = lampy[2] || lampy[1];
    return [(a.x + b.x) / 2 + a.ax * (OD_OSY + 16), (a.y + b.y) / 2 + a.ay * (OD_OSY + 16)];
  })();
  const v3 = new THREE.Vector3();

  /* ---------- stav ---------- */
  const st = { k: -1, tk: 0, intro: -1, lampySila: 0, lampyCil: 0, hned2: false, px: -1, py: -1 };
  const C = ctx.cil;

  function lampyKonec() { stozary.visible = svetlo.visible = false; st.lampySila = 0; st.lampyCil = 0; }

  function krok(k, hned) {
    hned = hned || REDUKCE;
    const byl = st.k;
    st.k = k; st.tk = 0; st.hned2 = hned;
    if (k >= 1) st.intro = -1;
    ctx.rezim('provoz');
    sty.cA = JAS_MESTO[k]; sty.cB = JAS_ULICE[k];
    if (k >= 1 || hned) { sty.W = VLNA_KONEC; sty.vlna = -1; }
    if (hned) { sty.A = sty.cA; sty.B = sty.cB; }
    sty.zmena = true;
    C.noc = NOC_ZEM[k]; C.velikost = SENZORY[k];          /* tečky senzorů: v k0 drobné, pod číslem a u ulice pryč */
    if (hned) { U.uNoc.value = C.noc; U.uVelikost.value = C.velikost; }

    /* čas */
    if (k === 0) ctx.nastavCas('beh');
    else if (k === 1) ctx.nastavCas(hned ? 21 : ctx.hodina(), true);    /* čas se zastaví tam, kde právě je */
    else ctx.nastavCas(pevna !== null ? pevna : 17, hned);

    /* kamera: k0 celek, k1 pomalý posun nad fakultu, k2 sestup k ulici */
    const V = [V0, V1, V2][k];
    if (byl !== k || hned) ctx.letDo(V, hned ? 0 : k === 1 && byl === 0 ? POSUN1 : PRELET);
    rig.nastavUnos(k === 0 ? 0.003 : 0);

    /* lampy */
    st.lampyCil = k === 2 ? 1 : 0;
    if (k === 2) {
      stozary.visible = svetlo.visible = NL > 0;
      if (hned) st.lampySila = 1;
      const h = ctx.hodina();
      for (let i = 0; i < NL; i++) vykon[i] = vykonLampy(i, hned ? (pevna !== null ? pevna : 17) : h);
    } else if (hned) lampyKonec();
    s.classList.toggle('pn-ulice-je', false);
    minK0 = minK2 = -1; st.px = st.py = -1;
  }

  function vstup({ dopredu, hned }) {
    if (dopredu && hned && st.k === 0 && !REDUKCE) {
      /* příchod ze tmy: plán města studeně, kamera pomalu klesá; po 1,5 s se přelije náš rozpis */
      st.intro = 0;
      ctx.rezim('plan');
      sty.W = -VLNA_SIRKA; sty.vlna = -1; sty.zmena = true;
      ctx.nastavCas(17, true); ctx.nastavCas('beh');
      ctx.letDo(V0vys, 0); ctx.letDo(V0, 8);
    }
  }

  function odchod() {
    st.k = -1; st.intro = -1;
    sty.A = sty.B = sty.cA = sty.cB = 1; sty.W = VLNA_KONEC; sty.vlna = -1; sty.zmena = false;   /* jádro styl vrátí samo */
    lampyKonec();
    s.classList.remove('pn-ulice-je');
  }

  function vykonLampy(i, h) {
    const hh = ((h - ZPOZDENI_LAMPY * i) % 24 + 24) % 24;
    return P.sviti(hh) ? lampy[i].prov[Math.floor(hh)] / 100 : 0;
  }

  /* ---------- smyčka ---------- */
  function snimek(dt) {
    dt = Math.max(0, dt);            /* první snímek po startu smyčky může mít dt mírně záporné */
    st.tk += dt;
    const red = REDUKCE;

    /* k0: plán města → náš rozpis */
    if (st.intro >= 0) {
      st.intro += dt;
      if (st.intro >= PLAN_T) { st.intro = -1; ctx.rezim('provoz'); sty.vlna = 0; }
    }
    if (sty.vlna >= 0) {
      sty.vlna += dt;
      const u = Math.min(1, sty.vlna / VLNA_T);
      sty.W = -VLNA_SIRKA + (VLNA_KONEC + VLNA_SIRKA) * Math.pow(u, 1.7);
      sty.zmena = true;
      if (u >= 1) sty.vlna = -1;
    }
    /* jas města a ulice plynule */
    const f = red ? 1 : 1 - Math.exp(-2.4 * dt);
    if (sty.A !== sty.cA || sty.B !== sty.cB) {
      sty.A += (sty.cA - sty.A) * f; sty.B += (sty.cB - sty.B) * f;
      if (Math.abs(sty.A - sty.cA) < 2e-3) sty.A = sty.cA;
      if (Math.abs(sty.B - sty.cB) < 2e-3) sty.B = sty.cB;
      sty.zmena = true;
    }
    if (sty.zmena && st.k >= 0) { pisStyl(); sty.zmena = false; }

    /* k2: noc běží vlastním tempem (pomaleji než 'beh', ať je vidět, jak lampy ubírají), jen jednou: od 17:00 do KONEC_NOCI a tam stojí */
    if (st.k === 2 && pevna === null) {
      const t = st.hned2 ? st.tk : st.tk - T_NOC;
      if (t >= 0) {
        const h = 17 + Math.min(t, (KONEC_NOCI + 24 - 17) * S_HOD) / S_HOD;
        ctx.nastavCas(h >= 24 ? h - 24 : h, true);
      }
    }

    /* lampy */
    if (stozary.visible) {
      st.lampySila = red ? st.lampyCil : st.lampySila + (st.lampyCil - st.lampySila) * (1 - Math.exp(-(st.lampyCil > st.lampySila ? 3 : 4) * dt));
      if (st.lampyCil === 0 && st.lampySila < 0.003) lampyKonec();
      else {
        const h = ctx.hodina(), fv = red ? 1 : 1 - Math.exp(-5 * dt), a = aJas.array;
        for (let i = 0; i < NL; i++) {
          vykon[i] += (vykonLampy(i, h) - vykon[i]) * fv;
          const zap = st.hned2 || st.k !== 2 ? 1 : hladce((st.tk - T_LAMPY - T_LAMPA * i) / 0.5);
          const sila = zap * st.lampySila, v = vykon[i];
          a[i * 2] = sila * (v > 0 ? 0.45 + 0.55 * v * v : 0);    /* hlava: 100 % → 1, 75 % → 0,76, 50 % → 0,59 */
          a[i * 2 + 1] = sila * Math.pow(v, 1.6);                  /* kaluž a kužel: 1, 0,63, 0,33 */
        }
        aJas.needsUpdate = true;
      }
    }

    /* hodiny: k0 vpravo dole po hodinách, k2 u ulice po čtvrthodinách */
    const h = ctx.hodina();
    if (st.k === 0) {
      const i = Math.floor(h) * 4 % 96;
      if (i !== minK0) { minK0 = i; casK0.textContent = CASY[i]; }
    }
    if (st.k === 2) {
      const i = Math.floor(h * 4) % 96;
      if (i !== minK2) { minK2 = i; casK2.textContent = CASY[i]; }
      /* popisek ulice přilepený k ulici, vidět až po doletu */
      v3.set(kotva[0], 0, -kotva[1]).project(kamera);
      const px = (v3.x + 1) * 960, py = (1 - v3.y) * 540;
      const videt = !rig.leti() && v3.z < 1 && px > 60 && px < 1860 && py > 200 && py < 1000;
      if (videt && (Math.abs(px - st.px) > 0.05 || Math.abs(py - st.py) > 0.05)) {   /* kamera stojí: nepřepisovat */
        st.px = px; st.py = py;
        znacka.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
      }
      if (videt !== s.classList.contains('pn-ulice-je')) s.classList.toggle('pn-ulice-je', videt);
    }
  }

  /* ---------- rozmístění lamp: na úsecích ulice, kde shader kreslí lampy, na straně fakulty ---------- */
  function rozmisti() {
    if (!usek0) return [];
    /* místo na ulici naproti fakultě a směr k senzoru (odtud lampy přepínají) */
    let near = null, nd = Infinity;
    const b0 = usek0.body;
    for (let k = 2; k < b0.length; k += 2) {
      const x0 = b0[k - 2], y0 = b0[k - 1], dx = b0[k] - x0, dy = b0[k + 1] - y0, l2 = dx * dx + dy * dy;
      const f = l2 > 0 ? Math.max(0, Math.min(1, ((FAK[0] - x0) * dx + (FAK[1] - y0) * dy) / l2)) : 0;
      const x = x0 + f * dx, y = y0 + f * dy, d = Math.hypot(FAK[0] - x, FAK[1] - y);
      if (d < nd) { nd = d; near = [x, y]; }
    }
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
          L.push({ x: x + nx * OD_OSY, y: y + ny * OD_OSY, ax: -nx, ay: -ny, prov: u.prov, podel: (x - near[0]) * sx + (y - near[1]) * sy });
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
  const SEG = 24, H = VYSKA - 0.22, R = 6.5, POSUN = 1.2;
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
  } else {                                             /* hlava: čtverec ke kameře, kousek před svítidlem, nejméně 12 px */
    pv = viewMatrix * vec4(hlava, 1.0);
    pv.xy += aUv * max(3.2, 12.0 * uMpp * -pv.z);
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
    c = uTepla * 0.5;
  } else {
    float r = length(vUv);
    float I = (exp(-r * r * 110.0) * 2.2 + exp(-r * r * 16.0) * 0.5 + exp(-r * 4.0) * 0.2) * (1.0 - smoothstep(0.7, 1.0, r));
    c = mix(uTepla, uJadro, clamp(exp(-r * r * 30.0) * 1.4, 0.0, 1.0)) * I;
  }
  gl_FragColor = vec4(c * vI, 1.0);
}`;
