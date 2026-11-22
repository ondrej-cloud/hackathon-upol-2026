/* 10 · závěr, první stav, varianta zaver0:b „prezentace jako ulice“ (noc 22. 11. 2026, tým n9).
   Zapíná se ?var=zaver0:b (nebo tabulkou v js/00-varianty.js). Bez ní tenhle soubor nic nedělá a závěr je dnešní (graf).
   Místo plošného grafu řada lamp na noční ulici z boku, jedna za každý hlavní snímek (data-sal a data-kratce / data-nazev
   všech snímků bez data-zaloha až po závěr, stejně jako dnešní graf). Každá lampa svítí tak, jak v tu chvíli svítil sál
   (jas = data-sal / 100). Stejný jazyk jako ulice na snímcích 3 a 4 (Svetlo.lampa, kužel, kaluž světla, mokrý asfalt).
   Při příchodu dopředu se lampy rozsvěcují zleva doprava (řečník: „Celou dobu jsme svítili podle toho, co se dělo.“),
   poslední („teď“) se rozsvítí naplno a její světlo zalije plátno; pak věta o 13 362 lampách. Krok 1 (titulní lampa, živé
   město) je beze změny: ulice zhasne s celou vrstvou .za-graf jako dnes graf.
   Dvě plátna: .zb-zaklad (obloha, chodník, silnice, zhasnuté stožáry; kreslí se jednou) a .zb-svetlo (světlo lamp, znovu
   jen při změně). Světlo jedné lampy je předkreslené ve dvou sprajtech (kužel a kaluž; čočka a záře), za snímek animace
   se jen kopírují s průhledností podle jasu.
   Ladění: ?ulice9=2.4 zastaví příchod v čase 2,4 s od vstupu. */
(function () {
  'use strict';
  const s = document.getElementById('s-zaver');
  if (!s || !window.Svetlo) return;
  const zAdresy = ((new URLSearchParams(location.search).get('var') || '').match(/(?:^|,)zaver0:([a-z])/i) || [])[1];
  const VAR0 = String((window.Varianty && Varianty.get('zaver0')) || zAdresy || 'a').toLowerCase();
  if (window.Varianty && Varianty.nabidni) Varianty.nabidni('zaver0', ['b', 'c']);
  if (VAR0 !== 'b') return;
  s.dataset.zaver0 = 'b';
  /* poznámky řečníka: u b ulice místo grafu (deck.js čte poznámky z DOM až při zobrazení; varianta a se nemění) */
  try {
    const pz = s.querySelector('script.poznamky-data');
    if (pz) {
      const p = JSON.parse(pz.textContent);
      p[2] = 'Ulice se rozsvěcuje sama: jedna lampa za každý snímek, svítí, jak svítil sál. Tma na úvodní průjezd, rozsvícení na titul, tma na mapu. „Celou dobu jsme svítili podle toho, co se dělo. Teď se tu něco děje, tak svítíme naplno.“ Poslední lampa, teď, se rozsvítí naplno, pokyn pro světla: naplno. Pak se na plátně objeví věta „Teď si to představte na 13 362 lampách.“ (ve scénáři KOSTRA.md není, nahlas jen volitelně, když zbývá čas). Tolik svítidel má Olomouc. Je to vize, ne slib: neříkat, že lampy už dnes jdou řídit naživo.';
      p[3] = String(p[3]).replace('Graf zhasne, vrátí se lampa z titulu, nejdřív na půl, pak naplno.', 'Ostatní lampy zhasnou, lampa „teď“ se přiblíží a stane se lampou z titulu, pořád naplno.');
      pz.textContent = JSON.stringify(p);
    }
  } catch (e) { console.warn('zaver0:b poznámky', e); }

  const S = window.Svetlo, { TEPLA, JADRO, rgba } = S;
  const W = 1920, H = 1080;
  const X0 = 150, X1 = 1770;                                   /* stejný rozsah jako dnešní graf: popisky na stejných místech */
  const ZEM = 700, VYSKA = 262, LY = ZEM - VYSKA, SK = VYSKA / 668, PATA = 269 * SK;
  const SILNICE = [ZEM + 14, ZEM + 86], STREDOVA = ZEM + 50;
  const lad = S.ladeni('ulice9');
  const ted = () => performance.now() / 1000;
  const graf = s.querySelector('.za-graf');

  /* časování příchodu (s od vstupu): lampa i se rozsvítí v T0 + i * KROK za NABEH s, poslední („teď“) po PAUZE naplno */
  const T0 = 0.65, KROK = 0.3, NABEH = 0.6, PAUZA = 0.4, TED_NABEH = 0.5, ZALIT = 1.6, VETA = 1.1, VIZE_PO = 2.1;

  let n = 0, urovne = [], LX = [], tVstup = -1e3, minule = '', pripraveno = false;
  let zaklad = null, svetlo = null, g = null, sprSvetlo = null, sprCocka = null, popisky = [];

  const platno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function elipsa(gc, x, y, r, zastavky, sx, sy) {
    gc.save(); gc.translate(x, y); gc.scale(sx, sy);
    const gr = gc.createRadialGradient(0, 0, 0, 0, 0, r);
    zastavky.forEach(([p, b]) => gr.addColorStop(p, b));
    gc.fillStyle = gr; gc.beginPath(); gc.arc(0, 0, r, 0, 6.2832); gc.fill(); gc.restore();
  }

  /* ---------- příprava (jednou, až při prvním vstupu) ---------- */
  function priprav() {
    if (pripraveno) return;
    pripraveno = true;
    const vsechny = Array.from(document.querySelectorAll('.slajd:not([data-zaloha])'));
    let konec = vsechny.indexOf(s); if (konec < 0) konec = vsechny.length - 1;
    const hlavni = vsechny.slice(0, konec + 1);
    urovne = hlavni.map(e => { const v = parseFloat(e.dataset.sal); return (isFinite(v) ? Math.max(0, Math.min(100, v)) : 50) / 100; });
    n = urovne.length;
    const w = (X1 - X0) / n;
    LX = urovne.map((_, i) => X0 + (i + 0.5) * w);

    zaklad = platno(W, H); zaklad.className = 'zb-zaklad';
    svetlo = platno(W, H); svetlo.className = 'zb-svetlo';
    const obal = document.createElement('div'); obal.className = 'zb-ulice'; obal.setAttribute('aria-hidden', 'true');
    obal.append(zaklad, svetlo);
    /* krok 1: lampa „teď“ se přiblíží na místo titulní lampy (js/s10-zaver.js: stožár 1580, zem 930, výška 662 px) */
    const TV = 662, TLX = 1580 - 269 * TV / 668, TLY = 930 - TV;
    obal.style.setProperty('--zb-ox', LX[n - 1].toFixed(1) + 'px'); obal.style.setProperty('--zb-oy', LY.toFixed(1) + 'px');
    obal.style.setProperty('--zb-tx', (TLX - LX[n - 1]).toFixed(1) + 'px'); obal.style.setProperty('--zb-ty', (TLY - LY).toFixed(1) + 'px');
    obal.style.setProperty('--zb-m', (TV / VYSKA).toFixed(4));
    const pop = document.createElement('div'); pop.className = 'zb-popisky'; pop.setAttribute('aria-hidden', 'true');
    popisky = hlavni.map((e, i) => {
      const p = document.createElement('span');
      p.className = 'zb-popisek' + (e === s ? ' ted' : '') + (urovne[i] <= 0 ? ' tma' : '');
      p.textContent = e === s ? 'teď' : (e.dataset.kratce || e.dataset.nazev || '');
      p.style.left = (LX[i] - w / 2) + 'px'; p.style.width = w + 'px';
      pop.appendChild(p);
      return p;
    });
    graf.insertBefore(obal, graf.firstChild);
    graf.insertBefore(pop, obal.nextSibling);
    g = svetlo.getContext('2d');
    kresliZaklad(zaklad.getContext('2d'));
    sprSvetlo = spriteSvetla(); sprCocka = spriteCocky();
  }

  /* obloha, chodník, silnice a zhasnuté lampy (jako ve 2D podobě ulice na snímku 3) */
  function kresliZaklad(gz) {
    const nebe = gz.createLinearGradient(0, 0, 0, ZEM);
    nebe.addColorStop(0, '#040406'); nebe.addColorStop(0.55, '#07070a'); nebe.addColorStop(1, '#0b0b0d');   /* neutrální, ať zalití světlem nedělá přechod z modré do hnědé */
    gz.fillStyle = nebe; gz.fillRect(0, 0, W, ZEM);
    gz.fillStyle = '#080b13'; gz.fillRect(0, ZEM, W, SILNICE[0] - ZEM);
    const asfalt = gz.createLinearGradient(0, SILNICE[0], 0, SILNICE[1]);
    asfalt.addColorStop(0, '#05070d'); asfalt.addColorStop(1, '#04060a');
    gz.fillStyle = asfalt; gz.fillRect(0, SILNICE[0], W, SILNICE[1] - SILNICE[0]);
    gz.fillStyle = '#030509'; gz.fillRect(0, SILNICE[1], W, H - SILNICE[1]);
    gz.fillStyle = 'rgba(42,51,69,0.35)'; for (let x = -30; x < W; x += 120) gz.fillRect(x, STREDOVA, 60, 2);   /* středová čára potmě */
    LX.forEach(x => S.lampa(gz, x + PATA, ZEM, VYSKA, 0, { bezSvetla: true }));
  }

  /* světlo jedné lampy na 100 %: opar, kužel, kaluž na chodníku, hrana obrubníku, odlesk na mokrém asfaltu.
     Sprajt má svítidlo v (SX, SY). */
  const SW = 640, SY = 230, SH = VYSKA + SY + 130, SX = SW / 2;
  function spriteSvetla() {
    const c = platno(SW, SH), q = c.getContext('2d'), zem = SY + VYSKA, s0 = SY + VYSKA + 14, s1 = SY + VYSKA + 86;
    q.globalCompositeOperation = 'lighter';
    elipsa(q, SX, SY + 120, 300, [[0, rgba(TEPLA, 0.075)], [0.45, rgba(TEPLA, 0.028)], [1, rgba(TEPLA, 0)]], 1, 0.75);   /* opar */
    const k = platno(SW, SH), kq = k.getContext('2d');
    S.kuzel(kq, SX, SY, 0.88 * VYSKA, VYSKA, 1, TEPLA);                                       /* týž kužel jako ulice ve 2D (Svetlo.kuzel) */
    if (typeof q.filter === 'string') { q.filter = 'blur(10px)'; q.drawImage(k, 0, 0); q.filter = 'none'; } else q.drawImage(k, 0, 0);
    elipsa(q, SX, zem + 6, 0.9 * VYSKA, [[0, rgba(JADRO, 0.58)], [0.4, rgba(TEPLA, 0.25)], [1, rgba(TEPLA, 0)]], 1, 0.12);   /* kaluž */
    const obr = q.createLinearGradient(SX - 180, 0, SX + 180, 0);
    for (let p = 0; p <= 1.0001; p += 0.1) { const d = (p - 0.5) * 360 / 120; obr.addColorStop(Math.min(1, p), rgba(JADRO, Math.exp(-d * d))); }
    q.fillStyle = obr; q.globalAlpha = 0.26; q.fillRect(0, s0 - 2, SW, 2);                       /* hrana obrubníku pod lampou */
    q.globalAlpha = 0.16; q.fillRect(0, SY + VYSKA + 50, SW, 2);                                /* středová čára pod lampou */
    q.globalAlpha = 1;
    q.save(); q.beginPath(); q.rect(0, s0, SW, s1 - s0); q.clip();                               /* mokrý asfalt: svislý odlesk */
    elipsa(q, SX, s0 - 6, 96, [[0, rgba(JADRO, 0.55)], [0.3, rgba(TEPLA, 0.22)], [1, rgba(TEPLA, 0)]], 0.08, 1);
    elipsa(q, SX, s0, 100, [[0, rgba(TEPLA, 0.16)], [0.5, rgba(TEPLA, 0.05)], [1, rgba(TEPLA, 0)]], 0.45, 1);
    elipsa(q, SX, s0, 220, [[0, rgba(TEPLA, 0.1)], [0.5, rgba(TEPLA, 0.03)], [1, rgba(TEPLA, 0)]], 0.8, 0.36);
    q.restore();
    return c;
  }
  /* čočka, záře kolem svítidla a hrana stožáru přivrácená ke světlu (kreslí se přes stožáry) */
  function spriteCocky() {
    const c = platno(SW, SH), q = c.getContext('2d'), x = SX + PATA, zem = SY + VYSKA;
    q.globalCompositeOperation = 'lighter';
    q.strokeStyle = rgba(TEPLA, 0.3); q.lineWidth = Math.max(1, 3 * SK); q.lineCap = 'round';
    q.beginPath(); q.moveTo(x - 6 * SK, zem - 4 * SK); q.lineTo(x - 6 * SK, zem - 582 * SK);
    q.bezierCurveTo(x - 6 * SK, zem - 654 * SK, x - 58 * SK, zem - 678 * SK, x - 130 * SK, zem - 678 * SK); q.lineTo(x - 218 * SK, zem - 678 * SK); q.stroke();
    q.fillStyle = rgba(JADRO, 0.95); q.beginPath(); q.ellipse(SX, SY, 36 * SK, Math.max(1.5, 6 * SK), 0, 0, 6.2832); q.fill();
    S.zar(q, SX, SY, 0.42 * VYSKA, 0.62);
    return c;
  }
  /* zhasnuté stožáry znovu přes světlo: zakryjí světlo sousedních lamp jako na ulici */
  let stozary = null;
  function vrstvaStozaru() {
    if (stozary) return stozary;
    stozary = platno(W, H);
    const q = stozary.getContext('2d');
    LX.forEach(x => S.lampa(q, x + PATA, ZEM, VYSKA, 0, { bezSvetla: true }));
    return stozary;
  }

  /* ---------- stav v čase t od vstupu ---------- */
  const tTed = () => T0 + (n - 1) * KROK + NABEH + PAUZA;
  function jasy(t) {
    const out = urovne.map((u, i) => {
      if (i === n - 1) return u * S.hladce((t - tTed()) / TED_NABEH);
      const u0 = S.hladce((t - T0 - i * KROK) / NABEH);
      return u * u0 * (1 + 0.12 * Math.sin(Math.PI * u0) * (u0 < 1 ? 1 : 0));                   /* drobný náběh výbojky přes cíl */
    });
    return out;
  }
  function zaliti(t) {                                                                         /* 0–1: jak daleko světlo „teď“ zalilo plátno */
    return S.hladce((t - tTed() - 0.12) / ZALIT);
  }

  /* pr = průběh přechodu do kroku 1 (0–1): ostatní lampy a zalití zhasnou, „teď“ zůstává naplno (oprava celku 22. 11.: dřív
     ubrala na 50 % a titulní lampa se pak vracela na 100 %, divák viděl ztmavnutí právě po „svítíme naplno“) */
  function kresli(t, pr) {
    pr = pr || 0;
    const zh = 1 - S.hladce(pr / 0.55), tf = 1;
    const j = jasy(t).map((a, i) => a * (i === n - 1 ? tf : zh)), z = zaliti(t);
    const otisk = j.map(x => x.toFixed(3)).join(',') + '|' + z.toFixed(3) + '|' + zh.toFixed(3);
    popisky.forEach((p, i) => p.classList.toggle('je', i === n - 1 ? t >= tTed() - 0.05 : t >= T0 + i * KROK + 0.25));
    s.classList.toggle('zb-veta', t >= VETA);
    s.classList.toggle('zb-vize', t >= tTed() + VIZE_PO);
    if (otisk === minule) return;
    minule = otisk;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    if (z > 0 && zh > 0.002) {                                                                 /* světlo „teď“ zalije plátno */
      /* vlna se rozlije kolem lampy „teď“ (do 1 200 px, nejsilnější v polovině), pak se usadí jako záře kolem ní */
      const lx = LX[n - 1], r = 300 + 900 * z, a = zh * (0.85 * Math.min(1, 1.8 * z) - 0.5 * S.hladce((z - 0.4) / 0.6));
      const gr = g.createRadialGradient(lx, LY, 0, lx, LY, r);
      gr.addColorStop(0, rgba(JADRO, 0.6 * a)); gr.addColorStop(0.1, rgba(TEPLA, 0.32 * a)); gr.addColorStop(0.32, rgba(TEPLA, 0.1 * a));
      gr.addColorStop(0.65, rgba(TEPLA, 0.03 * a)); gr.addColorStop(1, rgba(TEPLA, 0));
      g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(lx - r, LY - r, 2 * r, 2 * r);
    }
    /* jas lampy nelineárně (38 % je vidět slaběji než 50 %), „teď“ druhým průchodem zřetelně víc */
    const videt = a => Math.pow(Math.min(1, a), 1.6);
    const lampy = spr => j.forEach((a, i) => {
      if (a <= 0.002) return;
      const b = videt(a); g.globalAlpha = b; g.drawImage(spr, LX[i] - SX, LY - SY);
      if (i === n - 1) { g.globalAlpha = 0.6 * b; g.drawImage(spr, LX[i] - SX, LY - SY); }
    });
    g.globalCompositeOperation = 'lighter';
    lampy(sprSvetlo);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(vrstvaStozaru(), 0, LY - 30, W, VYSKA + 50, 0, LY - 30, W, VYSKA + 50);
    g.globalCompositeOperation = 'lighter';
    lampy(sprCocka);
    if (z > 0) { g.globalAlpha = 1; S.zar(g, LX[n - 1], LY, 120 + 260 * z, 0.5 * z * tf); }   /* jádro „teď“ přezáří */
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  /* přechod do kroku 1: tK1 = začátek (stisk mezerníku), -1e3 = hned konečný stav (skok, návrat, F5) */
  let tK1 = -1e3, kMinule = 0, tisk = false;
  const PRECHOD = 0.9;
  const prubehK1 = () => (tisk || +s.dataset.k < 1) ? 0 : Math.min(1, Math.max(0, (ted() - tK1) / PRECHOD));
  function snimek() {
    priprav();
    kresli(lad !== null ? lad : ted() - tVstup, prubehK1());
  }

  /* předkreslit ulici v klidu po načtení, ať vstup na závěr nezaškobrtne (bez toho +100 ms na prvním snímku) */
  const predem = () => { try { priprav(); } catch (e) { console.warn('zaver0:b předkreslení', e); } };
  addEventListener('load', () => { if (window.requestIdleCallback) requestIdleCallback(predem, { timeout: 5000 }); else setTimeout(predem, 1500); });

  s.addEventListener('vstup', e => {
    const anim = e.detail.dopredu && !S.REDUKCE && +s.dataset.k === 0;
    tVstup = anim ? ted() : -1e3;
    tK1 = -1e3; kMinule = +s.dataset.k || 0; tisk = false;
    minule = ''; snimek();
  });
  s.addEventListener('krok', e => {
    const k = e.detail.k;
    tK1 = (k >= 1 && kMinule < 1 && !e.detail.hned && !S.REDUKCE) ? ted() : -1e3;
    kMinule = k; tisk = false;
    if (pripraveno) snimek();
  });
  s.addEventListener('tisk', () => { tVstup = -1e3; tisk = true; minule = ''; snimek(); });
  /* v kroku 1 se kreslí jen během přechodu (ostatní lampy zhasínají), přiblížení a zhasnutí řídí CSS */
  S.smycka(s, () => { if (+s.dataset.k === 0 || prubehK1() < 1) snimek(); });
})();
