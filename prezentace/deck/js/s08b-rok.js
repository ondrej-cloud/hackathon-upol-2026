/* 08b · 365 nocí na jedné ulici: každý sloupec je jedna noc roku 2026 na 17. listopadu, shora dolů čas od 15:00 do 9:00.
   Jas je výkon lampy (100, 75, 50 %), den je tma. Krok 0 plán města studenou bílou, krok 1 rozpis podle provozu teplým světlem;
   přechod jde vlnou od ledna do prosince. Data: DATA.rok a ulice s profilem 550, rozpisy počítá Pravidla (js/00-svetlo.js).
   Ladění: ?rok=0.5 (stav přechodu 0–1), ?noc=325 (čtení jedné noci jako při najetí myší). */
(function () {
  'use strict';
  const s = document.getElementById('s-rok');
  if (!s || !window.DATA || !window.Pravidla || !window.Svetlo) return;
  const R = DATA.rok, U = DATA.ulice.find(u => u.profil_id === 550);
  if (!R || !U) return;

  const platno = s.querySelector('.ro-platno'), g = platno.getContext('2d');
  const elPole = s.querySelector('.ro-pole'), elHodnota = s.querySelector('.ro-hodnota'), elCteni = s.querySelector('.ro-cteni');

  /* geometrie pole (stejná jako .ro-pole v css): sloupec 4 px, hodina 32 px, osa od 15:00 do 9:00 */
  const N = R.zap.length, SL = 4, X0 = 270, Y0 = 352, PXH = 32, OD = 15, HODIN = 18;
  const W = N * SL, H = HODIN * PXH, X1 = X0 + W, Y1 = Y0 + H;
  const yVecer = t => (t - OD) * PXH, yRano = t => (t + 24 - OD) * PXH;
  const JAS = { 100: 0.95, 75: 0.58, 50: 0.31 };                      /* jak jasně se kreslí výkon lampy, aby byly stupně vidět i ze zadní řady */
  const VLNA = 1.5, NABEH = 0.9, TRVANI = VLNA + NABEH;            /* vlna přejde rok za 1,5 s, každá noc se mění 0,9 s */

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
    noci.push({ useky, hod, zap: R.zap[i], vyp: R.vyp[i], svatek: tVecer === 1 });
    ['plan', 'provoz'].forEach(k => [100, 75, 50].forEach(v => { soucet[k][v] += hod[k][v]; }));
    soucet.celkem += (24 - R.zap[i]) + R.vyp[i];
  }
  /* kontrola proti součtům z Pythonu (DATA.rok.souhrn); na snímku se ukazují čísla ze souhrnu */
  const uspora = k => 100 * (1 - (soucet[k][100] + 0.75 * soucet[k][75] + 0.5 * soucet[k][50]) / soucet.celkem);
  const A = R.souhrn.plan.uspora_pct, B = R.souhrn.provoz.uspora_pct;
  if (Math.abs(soucet.celkem - R.souhrn.hodin_sviceni) > 2 || Math.abs(uspora('plan') - A) > 0.15 || Math.abs(uspora('provoz') - B) > 0.15)
    console.warn('08b-rok: součty nesedí na DATA.rok.souhrn', Math.round(soucet.celkem), uspora('plan').toFixed(2), uspora('provoz').toFixed(2));

  /* ---------- barvy ---------- */
  const css = getComputedStyle(s), barvaCss = n => css.getPropertyValue(n).trim();
  const PISMO = barvaCss('--pismo') || 'sans-serif', POPISEK = barvaCss('--text3'), TEXT = barvaCss('--text');
  const T = Svetlo.TEPLA, J = Svetlo.JADRO, P = Svetlo.PLAN;
  const studena = b => [P[0] * b, P[1] * b, P[2] * b];
  /* teplé světlo: ztlumené stupně zůstávají světlem lampy (směs teplé barvy a jádra), ne hnědou; plný výkon je skoro jádro */
  const tepla = b => { const k = 0.15 + 0.85 * Math.max(0, Math.min(1, (b - 0.5) * 2)); return [(T[0] + (J[0] - T[0]) * k) * b, (T[1] + (J[1] - T[1]) * k) * b, (T[2] + (J[2] - T[2]) * k) * b]; };
  const S = {}, TP = {};
  [100, 75, 50].forEach(v => { S[v] = studena(JAS[v]); TP[v] = tepla(JAS[v]); });
  const smes = (a, b, u) => 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * u) + ',' + Math.round(a[1] + (b[1] - a[1]) * u) + ',' + Math.round(a[2] + (b[2] - a[2]) * u) + ')';

  /* ---------- pole do pomocného plátna a měkká záře kolem něj ---------- */
  const pole = document.createElement('canvas'); pole.width = W; pole.height = H;
  const pg = pole.getContext('2d');
  const ZM = 8, OKR = 8, maly = document.createElement('canvas');
  maly.width = Math.ceil(W / ZM) + 2 * OKR; maly.height = Math.ceil(H / ZM) + 2 * OKR;
  const mg = maly.getContext('2d');

  function kresliPole(postup) {
    pg.clearRect(0, 0, W, H);
    const t = postup * TRVANI;
    for (let i = 0; i < N; i++) {
      const u = Svetlo.hladce((t - VLNA * i / (N - 1)) / NABEH), n = noci[i];
      for (let k = 0; k < n.useky.length; k++) {
        const e = n.useky[k];
        pg.fillStyle = smes(S[e.p], TP[e.q], u);
        pg.fillRect(i * SL, e.y0, SL, e.y1 - e.y0);
      }
    }
    mg.clearRect(0, 0, maly.width, maly.height);
    mg.imageSmoothingEnabled = true; mg.imageSmoothingQuality = 'high';
    mg.drawImage(pole, OKR, OKR, W / ZM, H / ZM);
  }

  /* ---------- osy, legenda, dnešek ---------- */
  const MESICE = [[0, 'leden'], [3, 'duben'], [6, 'červenec'], [9, 'říjen']];
  const denVRoce = (m, d) => Math.round((new Date(PRVNI.getFullYear(), m, d, 12) - PRVNI) / 864e5);
  const dnes = (() => { const d = new Date(); return d.getFullYear() === PRVNI.getFullYear() ? denVRoce(d.getMonth(), d.getDate()) : -1; })();

  function kresliPopisky(postup) {
    g.font = '500 24px ' + PISMO; g.fillStyle = POPISEK; g.strokeStyle = POPISEK; g.lineWidth = 1; g.textBaseline = 'middle';
    /* čas vlevo: čárka co tři hodiny, popisek u půlnoci a v šest ráno */
    g.textAlign = 'right';
    for (let h = 18; h <= 30; h += 3) {
      const y = Y0 + (h - OD) * PXH;
      g.globalAlpha = 0.55; g.beginPath(); g.moveTo(X0 - 14, y + 0.5); g.lineTo(X0 - 6, y + 0.5); g.stroke(); g.globalAlpha = 1;
      if (h >= 24 && h % 6 === 0) g.fillText(Svetlo.cas(h), X0 - 24, y + 1);
    }
    /* odkdy se večer ubírá: podle plánu studenou bílou, podle provozu teplým světlem; popisek stojí u hrany jasného pásu */
    if (TLUMI) {
      const uo = Svetlo.hladce(postup);
      g.font = '700 24px ' + PISMO;
      [[TLUMI.plan, P, 1 - uo], [TLUMI.provoz, T, uo]].forEach(([hod, barva, sila]) => {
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
    /* legenda v tmavé kapse letních večerů: tři stupně výkonu stejným světlem jako pole */
    const u = Svetlo.hladce(postup), polozky = ['100 %', '75 %', '50 %'], VZ = 46, MEZ = 12, ODSTUP = 64;
    g.font = '500 24px ' + PISMO; g.textAlign = 'left'; g.textBaseline = 'middle';
    const sirky = polozky.map(p => g.measureText(p).width), celkem = sirky.reduce((a, b) => a + b + VZ + MEZ, 0) + ODSTUP * 2;
    let x = X0 + W / 2 - celkem / 2;
    const y = Y0 + 62;
    [100, 75, 50].forEach((v, n) => {
      g.fillStyle = smes(S[v], TP[v], u); g.fillRect(x, y - 11, VZ, 22);
      g.fillStyle = POPISEK; g.fillText(polozky[n], x + VZ + MEZ, y + 1);
      x += VZ + MEZ + sirky[n] + ODSTUP;
    });
  }

  /* ---------- čtení jedné noci ---------- */
  const DNY = ['ne', 'po', 'út', 'st', 'čt', 'pá', 'so'];
  const hodin = v => v.toFixed(1).replace('.', ',') + ' h';
  function cteni(i, rezim) {
    if (i < 0) { elCteni.classList.remove('je'); return; }
    const n = noci[i], d = new Date(PRVNI.getFullYear(), 0, 1 + i, 12), h = n.hod[rezim ? 'provoz' : 'plan'];
    elCteni.textContent = DNY[d.getDay()] + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '.' + (n.svatek && d.getDay() % 6 ? ' (svátek)' : '') +
      ' · svítí ' + Svetlo.cas(n.zap) + '–' + Svetlo.cas(n.vyp) +
      ' · 100 % ' + hodin(h[100]) + ' · 75 % ' + hodin(h[75]) + ' · 50 % ' + hodin(h[50]);
    elCteni.classList.add('je');
  }

  /* ---------- stav a kreslení ---------- */
  const zmrazeno = Svetlo.ladeni('rok'), nocLadeni = Svetlo.ladeni('noc');
  let cil = 0, postup = 0, noc = typeof nocLadeni === 'number' ? Math.max(0, Math.min(N - 1, Math.round(nocLadeni))) : -1, spina = true, minulyPostup = -1;

  function kresli() {
    const p = typeof zmrazeno === 'number' ? Math.max(0, Math.min(1, zmrazeno)) : postup;
    if (p !== minulyPostup) { kresliPole(p); minulyPostup = p; }
    g.clearRect(0, 0, 1920, 1080);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    g.drawImage(pole, X0, Y0);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.24; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(maly, X0 - OKR * ZM, Y0 - OKR * ZM, maly.width * ZM, maly.height * ZM);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    kresliPopisky(p);
    if (noc >= 0) {                                                   /* vybraná noc: tenké svislé čáry po stranách sloupce */
      const x = X0 + noc * SL, ya = Y0 + yVecer(noci[noc].zap) - 8, yb = Y0 + yRano(noci[noc].vyp) + 8;
      g.fillStyle = TEXT; g.globalAlpha = 0.85; g.fillRect(x - 1, ya, 1, yb - ya); g.fillRect(x + SL, ya, 1, yb - ya); g.globalAlpha = 1;
    }
    elHodnota.textContent = '−' + Math.round(A + (B - A) * Svetlo.hladce(p));
    cteni(noc, p >= 0.5 ? 1 : 0);
  }

  function nastav(k, hned) {
    cil = k >= 1 ? 1 : 0;
    s.classList.toggle('ro-teple', cil === 1);
    if (hned || Svetlo.REDUKCE) postup = cil;
    spina = true;
  }
  s.addEventListener('krok', e => nastav(e.detail.k, e.detail.hned));
  s.addEventListener('vstup', () => { spina = true; });
  s.addEventListener('tisk', () => { postup = cil; kresli(); });
  Svetlo.smycka(s, (t, dt) => {
    if (postup !== cil) { const d = dt / TRVANI; postup = cil > postup ? Math.min(cil, postup + d) : Math.max(cil, postup - d); spina = true; }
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

  if (typeof zmrazeno === 'number') s.classList.toggle('ro-teple', zmrazeno >= 0.5);
  kresli();
})();
