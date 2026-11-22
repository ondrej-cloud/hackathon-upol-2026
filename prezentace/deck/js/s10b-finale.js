/* 10b · finále posledního snímku. Připojuje se ke snímku 10 a jeho soubory nemění: do .za-titul si vloží dvě plátna (světla, auta).
   Když lampa dojde na 100 % (sekce dostane třídu .naplno), rozběhne se od fakulty po městě vlna: 13 362 teplých světel podél
   skutečných ulic Olomouce, viděno šikmo shora od západu. Pak běží noc od 17:00 do rána pořád dokola: každá ulice svítí
   podle svého rozpisu (Pravidla.rozpisProvoz), po hlavních ulicích občas projede auto, k ránu město pohasne a za soumraku se rozsvítí.
   Výkon: světla mají vlastní vrstvu; v noci se nejvýš desetkrát za vteřinu překreslí jen ulice, které právě mění výkon, záře nejvýš
   jednou za vteřinu; ve vlně se každý snímek kreslí jen lampy, které právě nabíhají. Auta mají vlastní plátno (třicetkrát za vteřinu).
   Plátna zabírají jen pás, kde město leží. Polohy světel jsou ilustrační: rovnoměrně podél ulic, u kterých stojí domy, ne na dálnicích.
   Ladění: ?finale=1 spustí rozsvícení hned, ?finale_t=3 zastaví rozsvícení ve třetí vteřině, ?finale_hodina=22.5 zastaví noc v danou hodinu,
   ?finale_od=30 pustí první noc až od dané hodiny (zkouška svítání a soumraku). */
(function () {
  'use strict';
  const s = document.getElementById('s-zaver');
  if (!s || !window.Svetlo || !window.Pravidla) return;
  const S = window.Svetlo, titul = s.querySelector('.za-titul');
  if (!titul) return;

  const POCET = (window.DATA && DATA.fakta && DATA.fakta.plan && DATA.fakta.plan.svitidel) || 13362;
  const AZIMUT = 90, POMER = 1.9;                           /* směr pohledu (stupně od severu po směru hodin); kolikrát je zadní okraj města dál než přední */
  const XL = 24, XP = 1896, YD = 336, YB = 924;             /* kam se město vejde na plátně: vlevo, vpravo, vzadu, vpředu (hrana, na které stojí lampa) */
  const KRYT = [120, 215, 980, 825], KRYT_JAS = 0.26, KRYT_OKRAJ = 90;   /* pod nápisem se město ztlumí, aby text zůstal čitelný */
  const JAS = { 100: 1, 75: 0.6, 50: 0.34 };                /* jak jasně se kreslí výkon lampy */
  const TV = 5.2, TV2 = 3.6, NABEH = 0.45;                  /* vlna rozsvícení, kratší vlna za soumraku, náběh jedné lampy (s) */
  const ZACATEK = 17, KONEC = 31.25, RYCHLOST = 0.2;        /* noc od 17:00 do 7:15; hodina města za 5 s, celá noc asi za 70 s */
  const SVITANI = 0.75, DEN = 2.2;                          /* pohasínání před koncem noci (hodiny města), pauza přes den (s) */
  const ZAR = 0.6;                                          /* síla měkké záře kolem světel */
  const STUPNU = 20, AUT_NEJVIC = 9, RYCHLOST_AUTA = 110;   /* stupně průhlednosti při kreslení; nejvíc aut najednou; metrů za vteřinu */
  const DOMY = 70;                                          /* světlo stojí jen u ulice, která má do 70 m dům */
  const OKNO_Y = 320, OKNO_V = 624, ZM = 8;                 /* plátna zabírají jen pás, kde město leží (méně práce pro grafiku); zmenšení vrstvy pro záři */
  const ladT = S.ladeni('finale_t'), ladH = S.ladeni('finale_hodina'), ladStart = S.ladeni('finale') !== null, ladOd = S.ladeni('finale_od');

  /* ---------- plátna a texty (vkládají se do snímku 10) ---------- */
  const platno = (trida) => { const c = document.createElement('canvas'); c.className = trida; c.width = 1920; c.height = OKNO_V; c.setAttribute('aria-hidden', 'true'); return c; };
  const svetla = platno('fi-svetla'), auta = platno('fi-auta');
  titul.insertBefore(auta, titul.firstChild); titul.insertBefore(svetla, auta);           /* první prvky v .za-titul: za lampou i za textem */
  const g = svetla.getContext('2d'), ga = auta.getContext('2d');
  const vrstva = document.createElement('canvas'); vrstva.width = 1920; vrstva.height = OKNO_V;    /* město tak, jak právě svítí */
  const vg = vrstva.getContext('2d');
  const maly = document.createElement('canvas'); maly.width = 1920 / ZM; maly.height = OKNO_V / ZM;   /* totéž osmkrát menší: po zvětšení měkká záře */
  const mg = maly.getContext('2d');
  const radek = document.createElement('p'); radek.className = 'fi-radek bez-vstupu';
  radek.textContent = POCET.toLocaleString('cs-CZ') + ' světel podél ulic Olomouce · polohy ilustrační';
  const hodiny = document.createElement('p'); hodiny.className = 'fi-hodiny bez-vstupu'; hodiny.setAttribute('aria-hidden', 'true');
  s.appendChild(radek); s.appendChild(hodiny);
  const BARVA = 'rgb(' + [0, 1, 2].map(k => Math.round((S.TEPLA[k] + S.JADRO[k]) / 2)).join(',') + ')';

  /* ---------- příprava: světla podél ulic, pohled, rozpisy, trasy aut ---------- */
  const nahoda = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  let N = 0, X, Y, VEL, ZAKLAD, ULICE, OD_BODU, CAS, PORADI, KOS, RAZENE, nU = 0, UROVNE, POSUN, jasTed, jasMinule, naPlatno = null, trasy = [], prubeh = null;
  let pripraveno = false, nacita = false;

  function stin(x, y) {
    const dx = Math.max(KRYT[0] - x, 0, x - KRYT[2]), dy = Math.max(KRYT[1] - y, 0, y - KRYT[3]);
    return KRYT_JAS + (1 - KRYT_JAS) * S.hladce(Math.hypot(dx, dy) / KRYT_OKRAJ);
  }

  function priprav(M) {
    const useky = M.useky; nU = useky.length; prubeh = M.prubeh_dne;
    /* světla rovnoměrně podél ulic, přesně POCET: jen tam, kde u ulice stojí domy (do DOMY metrů), a ne na dálnicích */
    const MRIZ = 100, mriz = new Map();
    (M.budovy || []).forEach(d => { const kl = Math.floor(d[0] / MRIZ) + ',' + Math.floor(d[1] / MRIZ), l = mriz.get(kl); if (l) l.push(d[0], d[1]); else mriz.set(kl, [d[0], d[1]]); });
    const uDomu = (x, y) => {
      if (!mriz.size) return true;
      const cx = Math.floor(x / MRIZ), cy = Math.floor(y / MRIZ);
      for (let i = cx - 1; i <= cx + 1; i++) for (let j = cy - 1; j <= cy + 1; j++) {
        const l = mriz.get(i + ',' + j);
        if (l) for (let q = 0; q < l.length; q += 2) if ((l[q] - x) * (l[q] - x) + (l[q + 1] - y) * (l[q + 1] - y) <= DOMY * DOMY) return true;
      }
      return false;
    };
    const kusy = []; let delka = 0;                                  /* kousky ulic po 25 m, které mají u sebe dům: x0, y0, x1, y1, úsek */
    for (let u = 0; u < nU; u++) {
      if (useky[u][0] >= 6) continue;
      const b = useky[u][6];
      for (let i = 2; i < b.length; i += 2) {
        const e = Math.hypot(b[i] - b[i - 2], b[i + 1] - b[i - 1]), n = Math.max(1, Math.ceil(e / 25));
        if (e <= 0) continue;
        for (let q = 0; q < n; q++) {
          const x0 = b[i - 2] + (b[i] - b[i - 2]) * q / n, y0 = b[i - 1] + (b[i + 1] - b[i - 1]) * q / n;
          const x1 = b[i - 2] + (b[i] - b[i - 2]) * (q + 1) / n, y1 = b[i - 1] + (b[i + 1] - b[i - 1]) * (q + 1) / n;
          if (uDomu((x0 + x1) / 2, (y0 + y1) / 2)) { kusy.push(x0, y0, x1, y1, u); delka += e / n; }
        }
      }
    }
    const krok = delka / POCET, wx = new Float32Array(POCET), wy = new Float32Array(POCET);
    N = POCET; ULICE = new Int32Array(N);
    let k = 0, ujeto = 0;
    for (let j = 0; j < kusy.length && k < N; j += 5) {
      const e = Math.hypot(kusy[j + 2] - kusy[j], kusy[j + 3] - kusy[j + 1]);
      while (k < N && (k + 0.5) * krok <= ujeto + e) {
        const q = ((k + 0.5) * krok - ujeto) / e;
        wx[k] = kusy[j] + (kusy[j + 2] - kusy[j]) * q; wy[k] = kusy[j + 1] + (kusy[j + 3] - kusy[j + 1]) * q; ULICE[k] = kusy[j + 4]; k++;
      }
      ujeto += e;
    }
    for (const j = kusy.length - 5; k < N; k++) { wx[k] = kusy[j + 2]; wy[k] = kusy[j + 3]; ULICE[k] = kusy[j + 4]; }   /* zaokrouhlení na konci */

    OD_BODU = new Int32Array(nU + 1);                               /* světla ulice u mají čísla OD_BODU[u] až OD_BODU[u + 1] - 1 (jdou po ulicích za sebou) */
    for (let u = 0, i = 0; u <= nU; u++) { OD_BODU[u] = i; while (i < N && ULICE[i] === u) i++; }
    /* pohled šikmo shora: bod (x, y) v metrech -> plátno; vzadu je město užší a nižší */
    const th = AZIMUT * Math.PI / 180, fx = Math.sin(th), fy = Math.cos(th), rx = Math.cos(th), ry = -Math.sin(th);
    let dmin = 1e9, dmax = -1e9;
    for (let i = 0; i < N; i++) { const d = wx[i] * fx + wy[i] * fy; if (d < dmin) dmin = d; if (d > dmax) dmax = d; }
    const D = dmax - dmin, z0 = D / (POMER - 1);
    let umin = 1e9, umax = -1e9;
    for (let i = 0; i < N; i++) { const u = (wx[i] * rx + wy[i] * ry) / (z0 + wx[i] * fx + wy[i] * fy - dmin); if (u < umin) umin = u; if (u > umax) umax = u; }
    const a = (XP - XL) / (umax - umin), K = (YB - YD) / (1 / z0 - 1 / (z0 + D)), yh = YB - K / z0;
    naPlatno = (x, y) => { const z = z0 + x * fx + y * fy - dmin; return { x: XL + ((x * rx + y * ry) / z - umin) * a, y: yh + K / z, m: a / z, n: z0 / z }; };

    X = new Float32Array(N); Y = new Float32Array(N); VEL = new Float32Array(N); ZAKLAD = new Float32Array(N); CAS = new Float32Array(N); KOS = new Uint8Array(N); RAZENE = new Int32Array(N);
    const fa = (M.mista && M.mista['Přírodovědecká fakulta UP']) || [0, 0];
    let nejdal = 1;
    for (let i = 0; i < N; i++) nejdal = Math.max(nejdal, Math.hypot(wx[i] - fa[0], wy[i] - fa[1]));
    for (let i = 0; i < N; i++) {
      const p = naPlatno(wx[i], wy[i]);
      X[i] = p.x; Y[i] = p.y - OKNO_Y;                                                  /* souřadnice v plátně (pás začíná na OKNO_Y) */
      VEL[i] = Math.max(1.15, Math.min(3, 0.5 * krok * p.m));                          /* velikost bodu: půl rozestupu světel v tom místě */
      ZAKLAD[i] = (0.5 + 0.5 * p.n) * stin(p.x, p.y);                                   /* vzadu slabší; pod nápisem ztlumeno */
      /* vlna od fakulty: poloměr roste čím dál rychleji (nejdřív pár lamp po jedné, pak celé čtvrti) */
      CAS[i] = Math.min(1, Math.pow(Math.hypot(wx[i] - fa[0], wy[i] - fa[1]) / nejdal, 2 / 3) + 0.022 * nahoda(i));
    }
    PORADI = Array.from({ length: N }, (_, i) => i).sort((p, q) => CAS[p] - CAS[q]);
    PORADI = Int32Array.from(PORADI);

    /* rozpis každé ulice: auta za hodinu = aut za den × průběh dne podle druhu ulice; výkon lampy dá Pravidla.rozpisProvoz */
    UROVNE = new Float32Array(nU * 24); POSUN = new Float32Array(nU); jasTed = new Float32Array(nU); jasMinule = new Float32Array(nU).fill(-1);
    const hlavni = [], uzly = new Map(), klic = (x, y) => Math.round(x) + ',' + Math.round(y);
    for (let u = 0; u < nU; u++) {
      const [trida, pruhy, , jmeno, aut, , b] = useky[u], druh = trida <= 2 ? 0 : trida === 3 ? 1 : 2;
      const rozpis = Pravidla.rozpisProvoz(prubeh[druh].map(p => aut * p), pruhy || 2);
      for (let h = 0; h < 24; h++) UROVNE[u * 24 + h] = JAS[rozpis[h]] || 1;
      POSUN[u] = (nahoda(jmeno > 0 ? 7000 + jmeno : u) - 0.5) * 0.6;                   /* ulice nemění výkon všechny v celou: každá o něco dřív nebo později */
      if (trida >= 4 && b.length >= 4) {
        hlavni.push(u);
        [[b[0], b[1], 0], [b[b.length - 2], b[b.length - 1], 1]].forEach(([x, y, konec]) => { const kl = klic(x, y); if (!uzly.has(kl)) uzly.set(kl, []); uzly.get(kl).push([u, konec]); });
      }
    }

    /* trasy aut po hlavních ulicích: navazující úseky, 0,9 až 3 km */
    let semeno = 20261122; const los = () => { semeno = (semeno * 1664525 + 1013904223) >>> 0; return semeno / 4294967296; };
    for (let pokus = 0; pokus < 600 && trasy.length < 90 && hlavni.length; pokus++) {
      let u = hlavni[Math.floor(los() * hlavni.length)], obracene = los() < 0.5;
      const body = [], pouzite = new Set(); let celkem = 0;
      const cil = 1200 + 1800 * los();
      for (let kusu = 0; kusu < 60; kusu++) {
        const b = useky[u][6], m = b.length / 2; pouzite.add(u);
        for (let j = 0; j < m; j++) { const i = obracene ? m - 1 - j : j; if (body.length && j === 0) continue; body.push(b[2 * i], b[2 * i + 1]); }
        const n = body.length; celkem = 0;
        for (let i = 2; i < n; i += 2) celkem += Math.hypot(body[i] - body[i - 2], body[i + 1] - body[i - 1]);
        if (celkem >= cil) break;
        const dalsi = (uzly.get(klic(body[n - 2], body[n - 1])) || []).filter(([v]) => !pouzite.has(v));
        if (!dalsi.length) break;
        const [v, konec] = dalsi.reduce((nej, x) => useky[x[0]][4] > useky[nej[0]][4] ? x : nej);       /* pokračuje po rušnější ulici */
        u = v; obracene = konec === 1;
      }
      if (celkem < 900) continue;
      const delky = new Float32Array(body.length / 2);
      for (let i = 1; i < delky.length; i++) delky[i] = delky[i - 1] + Math.hypot(body[2 * i] - body[2 * i - 2], body[2 * i + 1] - body[2 * i - 1]);
      trasy.push({ body: Float32Array.from(body), delky, celkem });
    }
    pripraveno = true;
  }
  function nacti() {
    if (pripraveno || nacita) return;
    nacita = true;
    /* kolo 5: Finale.klid nastavuje jen zaver0:b (plánovač přípravy v klidu, js/s10-zaver0-b.js); dnešní podoba ho nemá, beze změny */
    S.nactiMapu().then(M => { const udelej = () => priprav(M); ((window.Finale && window.Finale.klid) || window.requestIdleCallback || (f => setTimeout(f, 200)))(udelej); }).catch(() => { nacita = false; });
  }

  /* ---------- jas ulice v danou hodinu města (plynulý přechod na konci hodiny) ---------- */
  function jasUlic(T) {
    for (let u = 0; u < nU; u++) {
      const t = T - POSUN[u], h0 = Math.floor(t), a = UROVNE[u * 24 + ((h0 % 24) + 24) % 24], b = UROVNE[u * 24 + (((h0 + 1) % 24) + 24) % 24];
      jasTed[u] = a === b ? a : a + (b - a) * S.hladce((t - h0 - 0.8) / 0.2);
    }
  }
  const stupen = alfa => Math.max(0, Math.min(STUPNU - 1, Math.floor(alfa * STUPNU)));
  const alfaStupne = q => (q + 0.5) / STUPNU;

  /* světla roztříděná podle průhlednosti se vyplní po stupních naráz: do vrstvy (meritko 1) nebo osmkrát menší do zmenšeniny */
  const pocty = new Int32Array(STUPNU + 1);
  function roztrid() {
    pocty.fill(0);
    for (let i = 0; i < N; i++) { const q = stupen(ZAKLAD[i] * jasTed[ULICE[i]]); KOS[i] = q; pocty[q + 1]++; }
    for (let q = 0; q < STUPNU; q++) pocty[q + 1] += pocty[q];
    const kam = pocty.slice(0, STUPNU);
    for (let i = 0; i < N; i++) RAZENE[kam[KOS[i]]++] = i;
  }
  function vypln(c, m, sirka, vyska) {
    c.globalAlpha = 1; c.clearRect(0, 0, sirka, vyska); c.fillStyle = BARVA;
    for (let q = 0; q < STUPNU; q++) {
      if (pocty[q + 1] === pocty[q]) continue;
      c.beginPath();
      for (let j = pocty[q]; j < pocty[q + 1]; j++) { const i = RAZENE[j], v = VEL[i]; c.rect((X[i] - v / 2) / m, (Y[i] - v / 2) / m, v / m, v / m); }
      c.globalAlpha = alfaStupne(q); c.fill();
    }
    c.globalAlpha = 1;
  }
  function prekresliVrstvu() { roztrid(); vypln(vg, 1, 1920, OKNO_V); vypln(mg, ZM, maly.width, maly.height); jasMinule.set(jasTed); }   /* celé město (stojící obraz) */
  function prekresliZar() { roztrid(); vypln(mg, ZM, maly.width, maly.height); }
  /* v noci se nekreslí celé město, jen ulice, které od minula změnily výkon: jejich světla se smažou a nakreslí znovu */
  function prekresliZmenene() {
    let zmeneno = 0;
    vg.fillStyle = BARVA;
    for (let u = 0; u < nU; u++) {
      if (Math.abs(jasTed[u] - jasMinule[u]) <= 0.012) continue;
      jasMinule[u] = jasTed[u];
      for (let i = OD_BODU[u]; i < OD_BODU[u + 1]; i++) {
        const v = VEL[i], x = X[i] - v / 2, y = Y[i] - v / 2;
        vg.clearRect(x, y, v, v); vg.globalAlpha = alfaStupne(stupen(ZAKLAD[i] * jasTed[u])); vg.fillRect(x, y, v, v); zmeneno++;
      }
    }
    vg.globalAlpha = 1;
    return zmeneno;
  }
  /* vrstva + měkká záře na viditelné plátno */
  function sloz() {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, 1920, OKNO_V); g.drawImage(vrstva, 0, 0);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = ZAR; g.imageSmoothingEnabled = true;
    g.drawImage(maly, 0, 0, 1920, OKNO_V);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  /* ---------- vlna rozsvícení: hotové lampy se jednou otisknou do vrstvy, každý snímek se kreslí jen ty, které právě nabíhají ---------- */
  let hotovych = 0;
  const NABIHA = 10;                                              /* stupně průhlednosti nabíhajících lamp */
  function zacniVlnu() {
    hotovych = 0; jasUlic(ZACATEK);
    vg.clearRect(0, 0, 1920, OKNO_V); mg.clearRect(0, 0, maly.width, maly.height);
  }
  function kresliVlnu(t, trvani) {
    vg.fillStyle = BARVA; mg.fillStyle = BARVA;
    while (hotovych < N && CAS[PORADI[hotovych]] * trvani + NABEH <= t) {
      const i = PORADI[hotovych++], v = VEL[i];
      vg.globalAlpha = mg.globalAlpha = alfaStupne(stupen(ZAKLAD[i] * jasTed[ULICE[i]]));
      vg.fillRect(X[i] - v / 2, Y[i] - v / 2, v, v); mg.fillRect((X[i] - v / 2) / ZM, (Y[i] - v / 2) / ZM, v / ZM, v / ZM);
    }
    vg.globalAlpha = mg.globalAlpha = 1;
    sloz();
    let konec = hotovych;                                          /* lampy, které právě nabíhají: naskočí o něco jasnější a větší a usadí se */
    while (konec < N && CAS[PORADI[konec]] * trvani <= t) {
      const i = PORADI[konec], w = (t - CAS[i] * trvani) / NABEH;
      KOS[i] = Math.max(0, Math.min(NABIHA - 1, Math.floor(Math.min(1, ZAKLAD[i] * jasTed[ULICE[i]] * w * (1 + 0.9 * (1 - w))) * NABIHA)));
      konec++;
    }
    g.fillStyle = BARVA;
    for (let q = 0; q < NABIHA && konec > hotovych; q++) {
      g.beginPath(); let neco = false;
      for (let j = hotovych; j < konec; j++) {
        const i = PORADI[j];
        if (KOS[i] !== q) continue;
        const v = VEL[i] * (1 + 0.7 * (1 - (t - CAS[i] * trvani) / NABEH));
        g.rect(X[i] - v / 2, Y[i] - v / 2, v, v); neco = true;
      }
      if (neco) { g.globalAlpha = (q + 0.5) / NABIHA; g.fill(); }
    }
    g.globalAlpha = 1;
  }

  /* ---------- auta: pár světlometů jako jeden malý jasný bod, který pomalu jede po hlavní ulici ---------- */
  const jede = []; let autaKreslena = false, semenoAut = 7;
  const losAut = () => { semenoAut = (semenoAut * 1664525 + 1013904223) >>> 0; return semenoAut / 4294967296; };
  function hybejAuty(dt, T, sila) {
    const h = ((Math.floor(T) % 24) + 24) % 24, chce = sila > 0.5 ? AUT_NEJVIC * prubeh[2][h] / prubeh[2][17] : 0;
    if (trasy.length && jede.length < Math.min(14, Math.ceil(chce)) && losAut() < chce * dt / 14) jede.push({ t: trasy[Math.floor(losAut() * trasy.length)], s: 0, i: 1 });
    if (!jede.length && !autaKreslena) return;
    ga.clearRect(0, 0, 1920, OKNO_V); autaKreslena = jede.length > 0;
    ga.globalCompositeOperation = 'lighter';
    for (let k = jede.length - 1; k >= 0; k--) {
      const a = jede[k], tr = a.t; a.s += RYCHLOST_AUTA * dt;
      if (a.s >= tr.celkem) { jede[k] = jede[jede.length - 1]; jede.pop(); continue; }
      while (a.i < tr.delky.length - 1 && tr.delky[a.i] < a.s) a.i++;
      const q = (a.s - tr.delky[a.i - 1]) / Math.max(1e-6, tr.delky[a.i] - tr.delky[a.i - 1]);
      const p = naPlatno(tr.body[2 * a.i - 2] + (tr.body[2 * a.i] - tr.body[2 * a.i - 2]) * q, tr.body[2 * a.i - 1] + (tr.body[2 * a.i + 1] - tr.body[2 * a.i - 1]) * q);
      const jas = sila * Math.min(1, a.s / 160, (tr.celkem - a.s) / 160) * stin(p.x, p.y) * (0.6 + 0.4 * p.n), r = 1.1 + 1.3 * p.n;
      if (jas <= 0.01) continue;
      S.zar(ga, p.x, p.y - OKNO_Y, r * 7, 0.55 * jas);
      ga.fillStyle = S.rgba(S.JADRO, 0.95 * jas); ga.beginPath(); ga.arc(p.x, p.y - OKNO_Y, r, 0, 6.2832); ga.fill();
    }
    ga.globalCompositeOperation = 'source-over';
  }
  function smazAuta() { jede.length = 0; if (autaKreslena) { ga.clearRect(0, 0, 1920, OKNO_V); autaKreslena = false; } }

  /* ---------- hodiny v rohu: po deseti minutách, ať neblikají ---------- */
  let hodinyText = '';
  function ukazHodiny(T) {
    const text = T === null ? '' : S.cas(Math.floor(T * 6 + 1e-6) / 6);
    if (text !== hodinyText) { hodinyText = text; if (text) hodiny.textContent = text; hodiny.classList.toggle('je', !!text); }
  }
  let pruhlednost = -1;
  function nastavPruhlednost(a) { a = Math.round(a * 200) / 200; if (a !== pruhlednost) { pruhlednost = a; svetla.style.setProperty('--fi-sila', a); } }   /* průhlednost drží css, viz s10b-finale.css */

  /* ---------- průběh: nic -> vlna -> noc -> den -> vlna -> noc … ---------- */
  let faze = 'nic', tf = 0, T = ZACATEK, trvaniVlny = TV, odKresleni = 1, prvniNoc = true, odAut = 0, odZare = 0, zarSpinava = false, slozit = false;
  function spust() {
    faze = 'vlna'; tf = 0; trvaniVlny = TV; T = ZACATEK; odKresleni = 1; prvniNoc = true;
    g.clearRect(0, 0, 1920, OKNO_V); ga.clearRect(0, 0, 1920, OKNO_V); autaKreslena = false;
    s.classList.add('fi-bezi'); nastavPruhlednost(1); zacniVlnu(); ukazHodiny(null);
  }
  function zastav() {
    if (faze === 'nic') return;
    faze = 'nic'; s.classList.remove('fi-bezi'); jede.length = 0; ukazHodiny(null);      /* plátna pohasnou přes css a smažou se až při dalším spuštění */
  }
  function klidnyObraz(hodina) {                                  /* stojící obraz: omezený pohyb nebo ladění ?finale_hodina */
    faze = 'stoji'; ga.clearRect(0, 0, 1920, OKNO_V); autaKreslena = false; s.classList.add('fi-bezi'); nastavPruhlednost(1);
    jasUlic(hodina); prekresliVrstvu(); sloz(); ukazHodiny(hodina);
  }

  function snimek(dt) {
    /* 3D finále (js/s10c-9-rezie.js) má přednost; tohle 2D finále běží, jen když 3D nejde (nebo s ?finale_2d=1) */
    if (window.Finale && Finale.rezie && Finale.rezie.aktivni()) { zastav(); return; }
    const ma =(s.dataset.k === '1' && s.classList.contains('naplno')) || ladStart;
    if (!ma) { zastav(); return; }
    if (!pripraveno) { nacti(); return; }
    if (faze === 'nic') {
      if (ladH !== null) { klidnyObraz(ladH); return; }
      if (S.REDUKCE) { klidnyObraz(21); return; }
      spust();
      if (ladT !== null) { kresliVlnu(ladT, TV); faze = 'stoji'; return; }
    }
    if (faze === 'stoji') return;

    if (faze === 'vlna') {
      tf += dt;
      kresliVlnu(tf, trvaniVlny);
      if (trvaniVlny === TV2) ukazHodiny(ZACATEK - 0.75 + 0.75 * Math.min(1, tf / trvaniVlny));     /* soumrak: 16:15 až 17:00 */
      if (hotovych >= N) { faze = 'noc'; T = prvniNoc && typeof ladOd === 'number' ? ladOd : ZACATEK; prvniNoc = false; odKresleni = 1; odZare = 0; zarSpinava = false; jasMinule.set(jasTed); ukazHodiny(T); }
      return;
    }
    if (faze === 'noc') {
      T += RYCHLOST * dt; odKresleni += dt;
      const sila = 1 - S.hladce((T - (KONEC - SVITANI)) / SVITANI);                                   /* k ránu město pohasne */
      nastavPruhlednost(sila); ukazHodiny(Math.min(T, KONEC));
      if (odKresleni >= 0.1) {                                                                        /* nejvýš desetkrát za vteřinu a jen ulice, které se změnily */
        odKresleni = 0; jasUlic(T);
        if (prekresliZmenene()) { zarSpinava = true; slozit = true; }
      }
      odZare += dt;
      if (zarSpinava && odZare >= 1) { odZare = 0; zarSpinava = false; prekresliZar(); slozit = true; }   /* záře se přepočítá nejvýš jednou za vteřinu */
      if (slozit) { slozit = false; sloz(); }
      odAut += dt;
      if (odAut >= 1 / 30) { hybejAuty(odAut, T, sila); odAut = 0; }                                 /* auta jedou pomalu, stačí třicetkrát za vteřinu */
      if (T >= KONEC) { faze = 'den'; tf = 0; smazAuta(); ukazHodiny(null); }
      return;
    }
    if (faze === 'den') {
      tf += dt;
      if (tf >= DEN) { faze = 'vlna'; tf = 0; trvaniVlny = TV2; zacniVlnu(); g.clearRect(0, 0, 1920, OKNO_V); nastavPruhlednost(1); }
    }
  }

  s.addEventListener('vstup', nacti);                              /* mapa se načte při příchodu na snímek, ať je do rozsvícení lampy připravená */
  (window.Finale = window.Finale || {}).nacti2d = nacti;            /* kolo 4: zaver0:b (js/s10-zaver0-b.js) to volá předem v klidu; dnešní podoba ne */
  s.addEventListener('odchod', zastav);
  S.smycka(s, (t, dt) => snimek(dt));
})();
