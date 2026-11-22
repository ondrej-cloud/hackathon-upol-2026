/* 10c-95 · jména ulic nad městem ve 3D finále posledního snímku (#s-zaver).
   Když běží klidné noční město, objevují se nad ním postupně jména skutečných ulic: tenký sloupek světla z ulice a u něj jméno,
   počet aut za hodinu a výkon lamp v hodinu, kterou právě ukazují hodiny města. Čísla jsou táž, ze kterých se počítá jas lamp
   na obraze (F.data z js/s10c-1-data.js: provoz ulice za den z data/mapa.js × denní průběh, výkon z Pravidla.rozpisProvoz),
   takže když ulice pohasne, její popisek ve stejnou chvíli přeskočí ze 100 na 75 %.
   Počet aut je odhad pro danou hodinu (denní provoz ulice rozložený typickým průběhem dne), proto „asi“ a zaokrouhlení.
   Vybírá se z pojmenovaných sběrných a hlavních ulic, které podle pravidel aspoň v některou hodinu tlumí; čísla patří
   nejvytíženější části ulice (ne boční větvi se stejným jménem).
   Do motoru ani do režie nezasahuje: čte window.finaleInfo() (hodina města, hodiny kamery) a F.mesto.kamera(cas) (projekce).
   Bez 3D finále (2D záloha, bez WebGL2), při omezeném pohybu a v tisku se neukáže nic.
   Ladění: ?finale_ulice=0 vypne, ?finale_ulice=3 rozestup popisků v sekundách (výchozí 5,5). window.finaleUlice() vrátí stav. */
(function () {
  'use strict';
  const F = window.Finale = window.Finale || {};
  const s = document.getElementById('s-zaver'), S = window.Svetlo;
  if (!s || !S || !S.smycka || S.REDUKCE) return;
  const ladU = S.ladeni('finale_ulice');
  if (ladU === 0 || S.ladeni('finale_test') !== null || S.ladeni('finale_2d') !== null) return;

  const ROZESTUP = typeof ladU === 'number' && ladU > 0 ? ladU : 5.5;   /* s mezi dvěma novými popisky */
  const DOBA = 11, NABEH = 0.8, DOJEZD = 1.0, NAJEDNOU = 2;             /* život popisku (s), nejvýš popisků najednou */
  const SLOUPEK = 118;                                                   /* výška sloupku na plátně (px) */
  const BEZP = { x0: 560, x1: 1740, y0: 600, y1: 1000 };                 /* kde smí stát pata sloupku (plocha 1920 × 1080) */
  const ZNOVU = 80;                                                      /* stejná ulice nejdřív za tolik sekund */
  const NBSP = ' ';
  const hl = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const cz = x => (window.cisloCz ? window.cisloCz(x) : String(Math.round(x)));
  let semeno = 20261122;
  const los = () => { semeno = (semeno * 1664525 + 1013904223) >>> 0; return semeno / 4294967296; };

  let kand = null, vrstva = null, zive = [], hodiny = 0, odPosledni = ROZESTUP - 2.2, prvni = true;

  /* plocha, kterou popisek zabere: text s měkkým oválem (t) a sloupek (s); podle nich se popisky navzájem nepřekrývají */
  const ROH_QR = [120, 660, 790, 1080];                                  /* QR kód, výzva a adresa vlevo dole */
  /* Zóny bez popisků: klidný roh s QR kódem, výzvou „Najděte si svou ulici.“ a adresou (jeden obdélník přes všechny tři,
     doprava o 300 px, aby jméno ulice nepokračovalo za výzvou jako jeden řádek „Najděte si svou ulici. Foerstrova“) a pás
     pod hodinami a čísly vpravo nahoře (o 120 px níž než poslední řádek; s BEZP.y0 = 600 tam dnes popisek nedosáhne,
     je to pojistka pro jinou sazbu panelu). Měří se z prvků snímku jednou za sekundu (sazba
     se může změnit); bez prvků platí pevné obdélníky. Popisek, který do zóny vjede s kamerou, začne hned mizet. */
  const ZONY_PEVNE = [ROH_QR, [90, 640, 1020, 1080], [1150, 0, 1920, 400]];
  let zony = ZONY_PEVNE, zonyOd = -1e9;
  function zmerZony() {
    const r0 = s.getBoundingClientRect();
    if (!r0.width) return;
    const k = 1920 / r0.width;
    const box = sel => {
      const e = s.querySelector(sel);
      if (!e) return null;
      let b;
      if (e.tagName === 'IMG') b = e.getBoundingClientRect();
      else { const r = document.createRange(); r.selectNodeContents(e); b = r.getBoundingClientRect(); }   /* jen skutečný text, ne celý řádek bloku */
      return b.width && b.height ? [(b.left - r0.left) * k, (b.top - r0.top) * k, (b.right - r0.left) * k, (b.bottom - r0.top) * k] : null;
    };
    const spoj = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
    const roh = ['.za-qr', '.za-zkuste', '.za-adresa'].map(box).reduce(spoj, null);
    const hod = box('.fi-k-vpravo');
    zony = [ROH_QR, roh ? [roh[0] - 60, roh[1] - 60, roh[2] + 300, 1080] : ZONY_PEVNE[1], hod ? [hod[0] - 60, 0, 1920, hod[3] + 120] : ZONY_PEVNE[2]];
  }
  const vZone = pl => zony.some(z => kryje(pl.t, z) || kryje(pl.s, z));
  const sirkaTextu = k => Math.max(k.jmeno.length * 20, 470);            /* odhad: jméno 34 px, řádek s čísly 25 px */
  function plochy(p, vlevo, w) {
    const nahore = p[1] - SLOUPEK - 62, dole = nahore + 150;
    return {
      t: vlevo ? [p[0] - 18 - w - 70, nahore, p[0] + 30, dole] : [p[0] - 30, nahore, p[0] + 18 + w + 70, dole],
      s: [p[0] - 14, nahore, p[0] + 14, p[1] + 12],
    };
  }
  const kryje = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

  /* ---------- ulice, které se dají pojmenovat: sběrné a hlavní se jménem, s dost lampami na obraze ---------- */
  function priprav() {
    const d = F.data, M = window.MAPA;
    if (!d || !M || !M.useky || !M.jmena) return false;
    const podle = new Map();
    for (let u = 0; u < d.nU; u++) {
      const n = d.od[u + 1] - d.od[u];
      if (n <= 0) continue;
      const U = M.useky[u], jm = U[3], jmeno = M.jmena[jm];
      if (!jm || !jmeno || /^[a-z]{0,2}\d+[a-z]?$/i.test(jmeno)) continue;      /* bez jména nebo jen číslo silnice (635, d46) */
      let g = podle.get(jm);
      if (!g) { g = { jmeno, lamp: 0, trida: 0, sx: 0, sy: 0, useky: [] }; podle.set(jm, g); }
      g.lamp += n; g.trida = Math.max(g.trida, U[0]); g.useky.push(u);
      for (let i = d.od[u]; i < d.od[u + 1]; i++) { g.sx += d.lx[i]; g.sy += d.ly[i]; }
    }
    kand = [];
    podle.forEach(g => {
      if (g.lamp < 14 || (g.trida < 3 && g.jmeno !== '17. listopadu')) return;
      /* Čísla popisku mají patřit hlavní části ulice, ne boční větvi se stejným jménem (ta mívá v datech zlomek provozu):
         sloupek stojí jen na úsecích, které mají aspoň polovinu největšího denního provozu té ulice. */
      const nejvic = Math.max.apply(null, g.useky.map(u => M.useky[u][4]));
      const hlavni = g.useky.filter(u => M.useky[u][4] >= nejvic / 2);
      let n = 0, sx = 0, sy = 0;
      hlavni.forEach(u => { for (let i = d.od[u]; i < d.od[u + 1]; i++) { sx += d.lx[i]; sy += d.ly[i]; n++; } });
      if (n < 6) return;
      /* pata sloupku = lampa hlavní části ulice nejblíž těžišti jejích lamp; čísla se berou z úseku, na kterém ta lampa stojí */
      const cx = sx / n, cy = sy / n;
      let nej = -1, nd = 1e18;
      hlavni.forEach(u => {
        for (let i = d.od[u]; i < d.od[u + 1]; i++) { const q = (d.lx[i] - cx) * (d.lx[i] - cx) + (d.ly[i] - cy) * (d.ly[i] - cy); if (q < nd) { nd = q; nej = i; } }
      });
      if (nej < 0) return;
      /* Popisky ukazují ulice, které podle pravidel aspoň v některou hodinu tlumí. Ulice s nízkou intenzitou se podle provozu
         netlumí vůbec (Pravidla.rozpisProvoz), jejich popisek by celou noc říkal totéž; na obraze svítí dál, jen se nejmenují. */
      const u = d.lu[nej];
      let tlumi = false;
      for (let h = 0; h < 24; h++) if (d.provoz[u * 24 + h] < 100) { tlumi = true; break; }
      if (!tlumi && g.jmeno !== '17. listopadu') return;
      kand.push({ jmeno: g.jmeno, x: d.lx[nej], y: d.ly[nej], u, lamp: g.lamp, naposled: -1e9 });
    });
    return kand.length > 0;
  }

  /* provoz a výkon ulice v hodinu města T; hodina se láme ve stejnou chvíli, kdy ulice na obraze mění jas (viz jasUlic v režii) */
  function cisla(k, T) {
    const d = F.data, h = ((Math.floor(T - d.posun[k.u] + 0.1) % 24) + 24) % 24;
    return { h, aut: d.aut[k.u * 24 + h], vykon: d.provoz[k.u * 24 + h] };
  }
  function zaokrouhli(n) {
    if (n >= 1000) return Math.round(n / 100) * 100;
    if (n >= 100) return Math.round(n / 10) * 10;
    if (n >= 10) return Math.round(n / 5) * 5;
    return Math.max(1, Math.round(n));
  }
  const slovo = n => (n === 1 ? 'auto' : n >= 2 && n <= 4 ? 'auta' : 'aut');

  /* ---------- projekce bodu města (x východ, y sever, z nahoru; metry) do plochy 1920 × 1080 ---------- */
  function promitni(vp, x, y) {
    const w = vp[3] * x + vp[7] * y + vp[15];
    if (w < 1) return null;
    return [((vp[0] * x + vp[4] * y + vp[12]) / w * 0.5 + 0.5) * 1920, (1 - ((vp[1] * x + vp[5] * y + vp[13]) / w * 0.5 + 0.5)) * 1080];
  }

  /* ---------- DOM ---------- */
  const el = (tag, trida, rodic, text) => { const e = document.createElement(tag); if (trida) e.className = trida; if (text !== undefined) e.textContent = text; if (rodic) rodic.appendChild(e); return e; };
  function postavVrstvu() {
    vrstva = el('div', 'fi-ulice bez-vstupu', null); vrstva.setAttribute('aria-hidden', 'true');
    const titul = s.querySelector('.za-titul');
    s.insertBefore(vrstva, titul ? titul.nextSibling : s.firstChild);          /* nad městem, pod texty v rozích a QR kódem */
  }
  function pridej(k, p, T) {
    const e = el('div', 'fi-ul' + (p[0] > 1380 ? ' vlevo' : ''), vrstva);
    const sloupek = el('i', 'fi-ul-sloupek', e); sloupek.style.height = SLOUPEK + 'px';
    const pata = el('i', 'fi-ul-pata', e); pata.style.top = SLOUPEK + 'px';
    const text = el('div', 'fi-ul-text', e);
    el('b', '', text, k.jmeno);
    const radek = el('span', '', text);
    radek.appendChild(document.createTextNode('asi' + NBSP));
    const aut = el('u', '', radek), autS = document.createTextNode('');
    radek.appendChild(autS);
    radek.appendChild(document.createTextNode(' · lampy' + NBSP));
    const vykon = el('em', '', radek);
    const vlevo = p[0] > 1380;
    const L = { k, e, aut, autS, vykon, pata, vlevo, w: sirkaTextu(k), pl: null, vek: 0, px: p[0], py: p[1], h: -1, a: -1, v: -1 };
    L.pl = plochy(p, vlevo, L.w);
    zive.push(L); k.naposled = hodiny;
    prepis(L, T);
    return L;
  }
  function prepis(L, T) {
    const c = cisla(L.k, T), a = zaokrouhli(c.aut);
    if (a !== L.a) { L.a = a; L.aut.textContent = cz(a); L.autS.textContent = NBSP + slovo(a) + ' za hodinu'; }
    if (c.vykon !== L.v) {
      /* ulice právě ubrala nebo přidala: od paty sloupku se jednou rozběhne měkký kruh */
      if (L.v !== -1) { L.pata.classList.remove('zmena'); void L.pata.offsetWidth; L.pata.classList.add('zmena'); }
      L.v = c.vykon; L.vykon.textContent = c.vykon + NBSP + '%';
      L.vykon.className = c.vykon >= 100 ? '' : c.vykon >= 75 ? 'u75' : 'u50';
    }
  }

  /* ---------- výběr další ulice: je na obraze v bezpečné ploše, nepřekrývá živý popisek, dlouho tu nebyla ---------- */
  function vyber(vp) {
    let nej = null, nejS = -1, nejP = null;
    for (const k of kand) {
      if (hodiny - k.naposled < ZNOVU) continue;
      const p = promitni(vp, k.x, k.y);
      if (!p || p[0] < BEZP.x0 || p[0] > BEZP.x1 || p[1] < BEZP.y0 || p[1] > BEZP.y1) continue;
      const pl = plochy(p, p[0] > 1380, sirkaTextu(k));
      if (pl.t[0] < 40 || pl.t[2] > 1890) continue;
      if (vZone(pl)) continue;                                                     /* roh s QR kódem, výzvou a adresou; pod hodinami */
      if (zive.some(L => kryje(pl.t, L.pl.t) || kryje(pl.t, L.pl.s) || kryje(pl.s, L.pl.t))) continue;
      let sk = Math.min(1, k.lamp / 60) * 0.45 + (p[1] - BEZP.y0) / (BEZP.y1 - BEZP.y0) * 0.25 + los() * 0.6;
      if (prvni && k.jmeno === '17. listopadu') sk += 5;                         /* první popisek: ulice, na které sedíme */
      if (sk > nejS) { nejS = sk; nej = k; nejP = p; }
    }
    return nej ? [nej, nejP] : null;
  }

  function uklid() { zive.forEach(L => L.e.remove()); zive = []; }

  /* ---------- každý snímek ---------- */
  function snimek(dt) {
    const info = typeof window.finaleInfo === 'function' ? window.finaleInfo() : null;
    const jde = info && info.rezim === '3d' && info.nacteno === 'hotovo' && info.bezi && s.classList.contains('fi-klid') && F.mesto && F.mesto.kamera && F.data;
    if (!jde) { if (zive.length) uklid(); odPosledni = ROZESTUP - 2.2; return; }
    if (!kand && !priprav()) return;
    if (!vrstva) postavVrstvu();
    hodiny += dt;
    if (hodiny - zonyOd >= 1) { zonyOd = hodiny; zmerZony(); }
    const smi = info.faze === 'noc' && info.T >= 17.2 && info.T <= 30.2;        /* jen dokud lampy svítí (svítání začíná v 6:30) */
    let vp;
    try { vp = F.mesto.kamera(info.cas).vp; } catch (e) { return; }
    for (let i = zive.length - 1; i >= 0; i--) {
      const L = zive[i];
      L.vek += dt;
      const p = promitni(vp, L.k.x, L.k.y);
      const mimo = !p || p[0] < BEZP.x0 - 60 || p[0] > BEZP.x1 + 60 || p[1] < BEZP.y0 - 40 || p[1] > BEZP.y1 + 40;
      if ((mimo || !smi) && L.vek < DOBA - DOJEZD) L.vek = DOBA - DOJEZD;       /* ujíždí z plochy nebo svítá: začni mizet hned */
      if (L.vek >= DOBA) { L.e.remove(); zive.splice(i, 1); continue; }
      if (p) { L.px = p[0]; L.py = p[1]; L.pl = plochy(p, L.vlevo, L.w); L.e.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + (p[1] - SLOUPEK).toFixed(1) + 'px)'; }
      if (vZone(L.pl) && L.vek < DOBA - DOJEZD) L.vek = Math.max(L.vek, DOBA - DOJEZD);   /* kamera ho posunula k QR nebo pod hodiny: mizí */
      L.e.style.opacity = (hl(L.vek / NABEH) * (1 - hl((L.vek - (DOBA - DOJEZD)) / DOJEZD))).toFixed(3);
      prepis(L, info.T);
    }
    odPosledni += dt;
    /* nový popisek jen tehdy, když stihne dožít do svítání (11 s života je k ránu asi hodina a půl města) */
    if (smi && info.T <= 28.7 && zive.length < NAJEDNOU && odPosledni >= ROZESTUP) {
      const v = vyber(vp);
      if (v) { pridej(v[0], v[1], info.T); odPosledni = 0; prvni = false; } else odPosledni = ROZESTUP - 0.6;
    }
  }

  s.addEventListener('odchod', uklid);
  s.addEventListener('tisk', uklid);
  S.smycka(s, (_, dt) => { try { snimek(dt); } catch (e) { uklid(); } });
  window.finaleUlice = () => ({ ulic: kand ? kand.length : 0, zive: zive.map(L => ({ jmeno: L.k.jmeno, aut: L.a, vykon: L.v, x: Math.round(L.px), y: Math.round(L.py), vek: Math.round(L.vek * 10) / 10 })) });
})();
