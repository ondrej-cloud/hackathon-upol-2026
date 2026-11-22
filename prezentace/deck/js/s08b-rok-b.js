/* 08b · 365 nocí na jedné ulici, varianta b (rok:b): stejné pole nocí jako js/s08b-rok.js, doladěné.
   Proti dnešní podobě: tlumenější jas (plocha naplno 0,72 místo 0,95) a měkká záře jen vně okraje (vnitřek má přesně JAS);
   úrovně napsané přímo v pásech místo legendy; „západ slunce“ a „východ slunce“ u hran; dnešní sloupec o 30 % jasnější;
   pole o 50 px výš.
   Krok 1: vlna přejde zleva doprava, co proti plánu ztmavlo, krátce teple zazáří a pohasne na novou úroveň; studená linka
   plánu (hrany jeho stupňů, hlavně 22:00) zůstane přes celé pole a popisek 22:00 studeně vedle teplého 19:00.
   Zapnutí: ?var=rok:b (přepínač js/00-varianty.js; dokud v decku není, vybírá tenhle skript sám, viz níže).
   Ladění: ?rok=0.5 (stav přechodu 0–1 i se zábleskem), ?noc=325 (čtení jedné noci jako při najetí myší). */
(function () {
  'use strict';
  /* bez přepínače variant: ?var=rok:b odstraní originál, jinak se odstraní tahle varianta (dnešní prezentace beze změny) */
  if (!window.Varianty) {
    const vyber = (new URLSearchParams(location.search).get('var') || '').split(',').map(x => x.trim().split(':')).find(x => x[0] === 'rok');
    const ja = document.getElementById('s-rok-b');
    if (vyber && vyber[1] === 'b') { const o = document.getElementById('s-rok'); if (o) o.remove(); }
    else if (ja) ja.remove();
  }
  const s = document.getElementById('s-rok-b'); if (!s) return;
  if (!window.DATA || !window.Pravidla || !window.Svetlo) return;
  const R = DATA.rok, U = DATA.ulice.find(u => u.profil_id === 550);
  if (!R || !U) return;

  const platno = s.querySelector('.rb-platno'), g = platno.getContext('2d');
  const elPole = s.querySelector('.rb-pole'), elHodnota = s.querySelector('.rb-hodnota'), elCteni = s.querySelector('.rb-cteni');

  /* geometrie pole (stejná jako .rb-pole v css): sloupec 4 px, hodina 32 px, osa od 15:00 do 9:00 */
  const N = R.zap.length, SL = 4, X0 = 270, Y0 = 302, PXH = 32, OD = 15, HODIN = 18;
  const W = N * SL, H = HODIN * PXH, X1 = X0 + W, Y1 = Y0 + H;
  const yVecer = t => (t - OD) * PXH, yRano = t => (t + 24 - OD) * PXH;
  const JAS = { 100: 0.72, 75: 0.45, 50: 0.24 };                      /* tlumeně: ve zhasnutém sále nesmí být pole světelný panel */
  /* přechod ve dvou fázích: (1) vlna zleva doprava přebarví rok ze studené na teplou, jas zatím drží plán;
     (2) všechno, co proti plánu ztmavne, naráz krátce teple zazáří a pohasne na novou úroveň, číslo přitom doběhne na −39 */
  const VLNA = 1.2, NABEH = 0.7, F2 = VLNA + NABEH;                 /* fáze 1: 1,9 s */
  const ZAZAR = 0.3, ZHAS = 1.0, ZAR_PLUS = 0.15;                   /* fáze 2: náběh záře 0,3 s, pohasnutí 1,0 s; záře = stejné teplé světlo o 0,15 jasu nad plán */
  const TRVANI = F2 + ZAZAR + ZHAS;

  /* ---------- rozpisy a noci ---------- */
  const plan = Pravidla.rozpisPlan(U.aut_za_hodinu, U.pruhu, R.trida);
  const provoz = [Pravidla.rozpisProvoz(U.aut_za_hodinu, U.pruhu, R.trida), Pravidla.rozpisProvoz(U.aut_za_hodinu_vikend, U.pruhu, R.trida)];
  const PRVNI = new Date(R.prvni_den + 'T12:00:00');
  const TLUMI = DATA.fakta && DATA.fakta.uspora && DATA.fakta.uspora.tlumit_od;      /* odkdy se večer ubírá: plán 22:00, provoz 19:00 */
  const noci = [], soucet = { celkem: 0, plan: { 100: 0, 75: 0, 50: 0 }, provoz: { 100: 0, 75: 0, 50: 0 } };
  for (let i = 0; i < N; i++) {
    const tVecer = R.typ[i], tRano = i + 1 < N ? R.typ[i + 1] : R.typ[i];          /* po půlnoci platí typ dalšího dne */
    const useky = [], hod = { plan: { 100: 0, 75: 0, 50: 0 }, provoz: { 100: 0, 75: 0, 50: 0 } };
    const pridej = (y0, y1, p, q, delka) => {
      if (delka <= 0) return;
      hod.plan[p] += delka; hod.provoz[q] += delka;
      const minuly = useky[useky.length - 1];
      if (minuly && minuly.p === p && minuly.q === q && Math.abs(minuly.y1 - y0) < 0.01) minuly.y1 = y1; else useky.push({ y0, y1, p, q });
    };
    for (let h = Math.floor(R.zap[i]); h < 24; h++) { const a = Math.max(h, R.zap[i]); pridej(yVecer(a), yVecer(h + 1), plan[h], provoz[tVecer][h], h + 1 - a); }
    for (let h = 0; h < R.vyp[i]; h++) { const b = Math.min(h + 1, R.vyp[i]); pridej(yRano(h), yRano(b), plan[h], provoz[tRano][h], b - h); }
    /* hrany stupňů plánu (kde se mění výkon podle plánu): studená linka, která po přepnutí zůstane */
    const hrany = [];                                               /* silná je hrana 22:00 (plán začne ubírat), ostatní slabě */
    for (let k = 1; k < useky.length; k++) if (useky[k].p !== useky[k - 1].p) hrany.push({ y: useky[k].y0, silna: Math.abs(useky[k].y0 - yVecer(TLUMI ? TLUMI.plan : 22)) < 0.5 });
    noci.push({ useky, hrany, hod, zap: R.zap[i], vyp: R.vyp[i], svatek: tVecer === 1, typ: tVecer });
    ['plan', 'provoz'].forEach(k => [100, 75, 50].forEach(v => { soucet[k][v] += hod[k][v]; }));
    soucet.celkem += (24 - R.zap[i]) + R.vyp[i];
  }
  /* kontrola proti součtům z Pythonu (DATA.rok.souhrn); na snímku se ukazují čísla ze souhrnu */
  const uspora = k => 100 * (1 - (soucet[k][100] + 0.75 * soucet[k][75] + 0.5 * soucet[k][50]) / soucet.celkem);
  const A = R.souhrn.plan.uspora_pct, B = R.souhrn.provoz.uspora_pct;
  if (Math.abs(soucet.celkem - R.souhrn.hodin_sviceni) > 2 || Math.abs(uspora('plan') - A) > 0.15 || Math.abs(uspora('provoz') - B) > 0.15)
    console.warn('08b-rok-b: součty nesedí na DATA.rok.souhrn', Math.round(soucet.celkem), uspora('plan').toFixed(2), uspora('provoz').toFixed(2));

  /* ---------- barvy ---------- */
  const css = getComputedStyle(s), barvaCss = n => css.getPropertyValue(n).trim();
  const PISMO = barvaCss('--pismo') || 'sans-serif', POPISEK = barvaCss('--text3'), TEXT = barvaCss('--text'), STRANKA = barvaCss('--stranka') || '#030509';
  const T = Svetlo.TEPLA, J = Svetlo.JADRO, P = Svetlo.PLAN;
  const studena = b => [P[0] * b, P[1] * b, P[2] * b];
  /* teplé světlo: ztlumené stupně zůstávají světlem lampy (směs teplé barvy a jádra), ne hnědou; plný výkon je skoro jádro */
  const tepla = b => { const k = 0.15 + 0.85 * Math.max(0, Math.min(1, (b - 0.5) * 2)); return [(T[0] + (J[0] - T[0]) * k) * b, (T[1] + (J[1] - T[1]) * k) * b, (T[2] + (J[2] - T[2]) * k) * b]; };
  const S = {}, TP = {}, TZ = {};                                     /* studeně, teple, teplá záře nad úrovní plánu */
  [100, 75, 50].forEach(v => { S[v] = studena(JAS[v]); TP[v] = tepla(JAS[v]); TZ[v] = tepla(Math.min(1, JAS[v] + ZAR_PLUS)); });
  const rgb = c => 'rgb(' + Math.min(255, Math.round(c[0])) + ',' + Math.min(255, Math.round(c[1])) + ',' + Math.min(255, Math.round(c[2])) + ')';
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

  /* ---------- pole do pomocného plátna a měkká záře kolem něj ---------- */
  const pole = document.createElement('canvas'); pole.width = W; pole.height = H;
  const pg = pole.getContext('2d');
  const ZM = 8, OKR = 8, maly = document.createElement('canvas');
  maly.width = Math.ceil(W / ZM) + 2 * OKR; maly.height = Math.ceil(H / ZM) + 2 * OKR;
  const mg = maly.getContext('2d');
  const ZM2 = 24, OKR2 = 6, velky = document.createElement('canvas');          /* širší a slabší záře: měkký okraj, ne ostrá hrana */
  velky.width = Math.ceil(W / ZM2) + 2 * OKR2; velky.height = Math.ceil(H / ZM2) + 2 * OKR2;
  const vg = velky.getContext('2d');
  /* fáze přechodu z postupu 0–1: z = záře (0–1, jen cestou plán → provoz; sZari = obálka 0–1), d = pohasnutí na novou úroveň (0–1) */
  const faze = (postup, sZari) => {
    const t = postup * TRVANI, t2 = t - F2;
    const nabeh = t2 <= 0 ? 0 : Svetlo.hladce(t2 / ZAZAR), d = Svetlo.hladce((t2 - ZAZAR) / ZHAS);
    return { t, z: nabeh * (+sZari || 0), d };
  };

  function kresliPole(postup, sZari) {
    pg.clearRect(0, 0, W, H);
    const { t, z, d } = faze(postup, sZari);
    for (let i = 0; i < N; i++) {
      const u = Svetlo.hladce((t - VLNA * i / (N - 1)) / NABEH), n = noci[i];
      for (let k = 0; k < n.useky.length; k++) {
        const e = n.useky[k];
        let c;
        if (e.q < e.p) {                                              /* ztmavne proti plánu: teple na úrovni plánu, záře, pak nová úroveň */
          c = mix(S[e.p], TP[e.p], u);
          if (z > 0) c = mix(c, TZ[e.p], z);
          c = mix(c, TP[e.q], d);
        } else c = mix(S[e.p], TP[e.q], u);
        pg.fillStyle = rgb(c);
        pg.fillRect(i * SL, e.y0, SL, e.y1 - e.y0);
      }
    }
    mg.clearRect(0, 0, maly.width, maly.height);
    mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = 'high';
    mg.drawImage(pole, OKR, OKR, W / ZM, H / ZM);
    vg.clearRect(0, 0, velky.width, velky.height);
    vg.imageSmoothingEnabled = true; vg.imageSmoothingQuality = 'high';
    vg.drawImage(pole, OKR2, OKR2, W / ZM2, H / ZM2);
  }

  /* ---------- osy, úrovně v pásech, slunce, dnešek ---------- */
  const MESICE = [[0, 'leden'], [3, 'duben'], [6, 'červenec'], [9, 'říjen']];
  const denVRoce = (m, d) => Math.round((new Date(PRVNI.getFullYear(), m, d, 12) - PRVNI) / 864e5);
  const dnes = (() => { const d = new Date(); return d.getFullYear() === PRVNI.getFullYear() ? denVRoce(d.getMonth(), d.getDate()) : -1; })();

  /* kde napsat úrovně: nejdelší úsek každé úrovně ve vzorové noci (pracovní den v lednu), zvlášť pro plán a pro provoz */
  const VZOR = (() => { for (let i = 14; i < 60; i++) if (R.typ[i] === 0 && R.typ[i + 1] === 0 && R.typ[i - 1] === 0) return i; return 20; })();
  const uroven = klic => {
    const behy = [];
    noci[VZOR].useky.forEach(e => { const v = e[klic], m = behy[behy.length - 1]; if (m && m.v === v && Math.abs(m.y1 - e.y0) < 0.01) m.y1 = e.y1; else behy.push({ v, y0: e.y0, y1: e.y1 }); });
    const nej = {};
    behy.forEach(b => { if (!nej[b.v] || b.y1 - b.y0 > nej[b.v].y1 - nej[b.v].y0) nej[b.v] = b; });
    return [100, 75, 50].filter(v => nej[v] && nej[v].y1 - nej[v].y0 >= 30).map(v => ({ v, y: (nej[v].y0 + nej[v].y1) / 2 }));
  };
  const UROVNE = { p: uroven('p'), q: uroven('q') };
  const X_UROVNE = X0 + (VZOR - 6) * SL;

  /* hrana pole: nejvyšší západ / nejnižší východ v rozsahu sloupců (aby text neležel přes světlo) */
  const hranaZapad = (i0, i1) => { let m = 1e9; for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) m = Math.min(m, yVecer(noci[i].zap)); return m; };
  const hranaVychod = (i0, i1) => { let m = -1e9; for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) m = Math.max(m, yRano(noci[i].vyp)); return m; };
  const I_LETO = denVRoce(5, 21);                                   /* slunovrat: nejtmavší kapsa nad i pod polem */

  function kresliPopisky(postup) {
    const { t, d } = faze(postup, false), uo = d;
    g.font = '500 24px ' + PISMO; g.fillStyle = POPISEK; g.strokeStyle = POPISEK; g.lineWidth = 1; g.textBaseline = 'middle';
    /* čas vlevo: čárka co tři hodiny, popisek u půlnoci a v šest ráno */
    g.textAlign = 'right';
    for (let h = 18; h <= 30; h += 3) {
      const y = Y0 + (h - OD) * PXH;
      g.globalAlpha = 0.55; g.beginPath(); g.moveTo(X0 - 14, y + 0.5); g.lineTo(X0 - 6, y + 0.5); g.stroke(); g.globalAlpha = 1;
      if (h >= 24 && h % 6 === 0) g.fillText(Svetlo.cas(h), X0 - 24, y + 1);
    }
    /* odkdy se večer ubírá: 22:00 plánu studeně pořád (i v kroku 1), 19:00 podle provozu teple přibude */
    if (TLUMI) {
      g.font = '700 24px ' + PISMO;
      [[TLUMI.plan, P, 1 - 0.25 * uo], [TLUMI.provoz, T, uo]].forEach(([hod, barva, sila]) => {
        if (sila < 0.01) return;
        const y = Y0 + (hod - OD) * PXH;
        g.fillStyle = Svetlo.rgba(barva, sila); g.fillText(Svetlo.cas(hod), X0 - 24, y + 1); g.fillRect(X0 - 16, y - 1, 12, 2);
      });
      g.font = '500 24px ' + PISMO; g.fillStyle = POPISEK;
    }
    /* měsíce dole: čárka u každého, název u čtyř */
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    for (let m = 0; m < 12; m++) {
      const x = X0 + denVRoce(m, 1) * SL;
      g.globalAlpha = 0.55; g.beginPath(); g.moveTo(x + 0.5, Y1 + 8); g.lineTo(x + 0.5, Y1 + 16); g.stroke(); g.globalAlpha = 1;
    }
    const xMesice = MESICE.map(([m, nazev]) => { const x = X0 + denVRoce(m, 1) * SL; g.fillText(nazev, x, Y1 + 46); return x; });
    if (dnes >= 0 && dnes < N) {
      const x = X0 + dnes * SL + SL / 2, sirka = g.measureText('dnes').width;
      if (xMesice.every(xm => x - sirka / 2 > xm + 130 || x + sirka / 2 < xm - 20)) {
        g.fillStyle = TEXT; g.textAlign = 'center'; g.fillText('dnes', x, Y1 + 46);
        g.strokeStyle = TEXT; g.beginPath(); g.moveTo(x, Y1 + 6); g.lineTo(x, Y1 + 18); g.stroke();
      }
    }
    /* západ a východ slunce: v tmavé kapse letních nocí, těsně u hrany pole */
    g.font = '500 24px ' + PISMO; g.fillStyle = POPISEK; g.textAlign = 'center';
    {
      const sirka = g.measureText('západ slunce').width, pul = Math.ceil(sirka / 2 / SL) + 2;
      const y = Y0 + hranaZapad(I_LETO - pul, I_LETO + pul) - 16;
      g.textBaseline = 'alphabetic'; g.fillText('západ slunce', X0 + I_LETO * SL, y);
    }
    {
      const sirka = g.measureText('východ slunce').width, pul = Math.ceil(sirka / 2 / SL) + 2;
      const y = Y0 + hranaVychod(I_LETO - pul, I_LETO + pul) + 14;
      g.textBaseline = 'top'; g.fillText('východ slunce', X0 + I_LETO * SL, y);
    }
    /* úrovně přímo v pásech: plán odejde, pak přijde provoz (nikdy přes sebe) */
    g.font = '600 24px ' + PISMO; g.textAlign = 'left'; g.textBaseline = 'middle';
    [['p', 1 - Svetlo.hladce(t / 0.5)], ['q', Svetlo.hladce(d * 1.4 - 0.4)]].forEach(([klic, sila]) => {
      if (sila < 0.01) return;
      UROVNE[klic].forEach(({ v, y }) => {
        g.fillStyle = JAS[v] >= 0.6 ? STRANKA : TEXT; g.globalAlpha = sila * (JAS[v] >= 0.6 ? 0.82 : 0.86);
        g.fillText(v + ' %', X_UROVNE, Y0 + y + 1);
      });
      g.globalAlpha = 1;
    });
  }

  /* studená linka plánu: hrany jeho stupňů přes celé pole, přibude s vlnou a v kroku 1 zůstane */
  function kresliPlan(postup) {
    const t = postup * TRVANI, silna = Svetlo.rgba(P, 0.75), slaba = Svetlo.rgba(P, 0.32);
    for (let i = 0; i < N; i++) {
      const u = Svetlo.hladce((t - VLNA * i / (N - 1)) / NABEH);
      if (u < 0.02) continue;
      g.globalAlpha = u;
      noci[i].hrany.forEach(h => { g.fillStyle = h.silna ? silna : slaba; g.fillRect(X0 + i * SL, Y0 + h.y - 1, SL, h.silna ? 2 : 1.5); });
    }
    g.globalAlpha = 1;
  }

  /* ---------- čtení jedné noci ---------- */
  const DNY = ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
  const hodin = v => v.toFixed(1).replace('.', ',') + ' h';
  function cteni(i, rezim) {
    if (i < 0) { elCteni.classList.remove('je'); return; }
    const n = noci[i], d = new Date(PRVNI.getFullYear(), 0, 1 + i, 12), h = n.hod[rezim ? 'provoz' : 'plan'];
    elCteni.textContent = DNY[d.getDay()] + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '.' + (n.svatek && d.getDay() % 6 ? ' (svátek)' : '') +
      ' · svítí ' + Svetlo.cas(n.zap) + '–' + Svetlo.cas(n.vyp) +
      ' · 100 % ' + hodin(h[100]) + ' · 75 % ' + hodin(h[75]) + ' · 50 % ' + hodin(h[50]);
    elCteni.classList.add('je');
  }

  /* ---------- stav a kreslení ---------- */
  const zmrazeno = Svetlo.ladeni('rok'), nocLadeni = Svetlo.ladeni('noc');
  let cil = 0, postup = 0, noc = typeof nocLadeni === 'number' ? Math.max(0, Math.min(N - 1, Math.round(nocLadeni))) : -1, spina = true, minuly = '';
  let dopredu = true, zar = 1;                                        /* záblesk jen při cestě plán → provoz; zar = obálka, při obratu dozní za 0,3 s */

  function kresli() {
    const p = typeof zmrazeno === 'number' ? Math.max(0, Math.min(1, zmrazeno)) : postup;
    const sZ = typeof zmrazeno === 'number' ? 1 : Svetlo.REDUKCE ? 0 : zar;
    const klic = p + '|' + sZ;
    if (klic !== minuly) { kresliPole(p, sZ); minuly = klic; }
    g.clearRect(0, 0, 1920, 1080);
    /* nejdřív měkká záře, pak pole přes ni: záře zůstane jen vně okraje, vnitřek má přesně JAS (žádný bílý panel) */
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.globalAlpha = 0.30; g.drawImage(maly, X0 - OKR * ZM, Y0 - OKR * ZM, maly.width * ZM, maly.height * ZM);
    g.globalAlpha = 0.22; g.drawImage(velky, X0 - OKR2 * ZM2, Y0 - OKR2 * ZM2, velky.width * ZM2, velky.height * ZM2);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    g.drawImage(pole, X0, Y0);
    if (dnes >= 0 && dnes < N) {                                      /* dnešní noc o 30 % jasnější */
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3;
      g.drawImage(pole, dnes * SL, 0, SL, H, X0 + dnes * SL, Y0, SL, H);
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    kresliPlan(p);
    kresliPopisky(p);
    if (noc >= 0) {                                                   /* vybraná noc: tenké svislé čáry po stranách sloupce */
      const x = X0 + noc * SL, ya = Y0 + yVecer(noci[noc].zap) - 8, yb = Y0 + yRano(noci[noc].vyp) + 8;
      g.fillStyle = TEXT; g.globalAlpha = 0.85; g.fillRect(x - 1, ya, 1, yb - ya); g.fillRect(x + SL, ya, 1, yb - ya); g.globalAlpha = 1;
    }
    /* číslo doběhne, zatímco to, co ztmavlo, pohasíná: ušetřená energie */
    elHodnota.textContent = '−' + Math.round(A + (B - A) * faze(p, false).d);
    cteni(noc, p >= 0.5 ? 1 : 0);
  }

  function nastav(k, hned) {
    const novy = k >= 1 ? 1 : 0;
    dopredu = novy > cil || (novy === cil && dopredu);
    cil = novy;
    s.classList.toggle('rb-teple', cil === 1);
    if (hned || Svetlo.REDUKCE) { postup = cil; zar = dopredu ? 1 : 0; }
    spina = true;
  }
  s.addEventListener('krok', e => nastav(e.detail.k, e.detail.hned));
  s.addEventListener('vstup', () => { spina = true; });
  s.addEventListener('tisk', () => { postup = cil; kresli(); });
  Svetlo.smycka(s, (t, dt) => {
    if (postup !== cil) { const d = dt / TRVANI; postup = cil > postup ? Math.min(cil, postup + d) : Math.max(cil, postup - d); spina = true; }
    const zCil = dopredu ? 1 : 0;                                     /* obálka záře: při obratu záře dozní za 0,3 s, ne skokem */
    if (zar !== zCil) { zar = zCil > zar ? Math.min(1, zar + dt / 0.3) : Math.max(0, zar - dt / 0.3); spina = true; }
    if (spina) { spina = false; kresli(); }
  });

  /* myš: najetí čte noc, kliknutí přepne plán a provoz (jako mezerník) */
  elPole.addEventListener('mousemove', e => {
    const r = elPole.getBoundingClientRect(), i = Math.max(0, Math.min(N - 1, Math.floor((e.clientX - r.left) / r.width * N)));
    if (i !== noc) { noc = i; spina = true; }
  });
  elPole.addEventListener('mouseleave', () => { if (noc !== -1) { noc = -1; spina = true; } });
  elPole.addEventListener('click', () => {
    if (window.deck && window.deck.nastavKrok) window.deck.nastavKrok(cil ? 0 : 1); else nastav(cil ? 0 : 1, false);
  });

  if (typeof zmrazeno === 'number') s.classList.toggle('rb-teple', zmrazeno >= 0.5);
  kresli();
})();
