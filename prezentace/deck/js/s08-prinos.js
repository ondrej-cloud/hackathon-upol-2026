/* 08 · přínos: jedna listopadová noc na 17. listopadu jako dva pásy světla od setmění do svítání (Pravidla.sviti).
   Nahoře plán města (chladně), dole rozpis podle provozu (teple), obojí z DATA.ulice (profil 550). Tloušťka pásu = výkon lampy
   v tu hodinu, takže ušetřená energie je tma, která v pásu přibude; vlasové čáry drží úroveň 100 %.
   Krok 1: vlna ztlumení jde od večera k ránu · 2: plán zeslábne a jeho tvar se obtáhne v teplém pásu · 3: zůstane jen teplý pás.
   Myš: najetí na pás ukáže čas, auta za hodinu a výkon podle obou rozpisů. Ladění: ?prinos_hodina=19.5. */
(function () {
  'use strict';
  const s = document.getElementById('s-prinos');
  if (!s || !window.DATA || !window.Svetlo || !window.Pravidla) return;
  const S = window.Svetlo, P = window.Pravidla;
  const ul = (window.DATA.ulice || []).find(u => u.profil_id === 550);
  if (!ul) return;
  const c = s.querySelector('.pn-platno'), g = c.getContext('2d'), osa = s.querySelector('.pn-cas');
  const W = 1920, H = 1080;

  /* osa času: od západu do východu slunce; pásy 150–1390 px, středy ve výšce 565 a 785 px (sedí s css/s08-prinos.css) */
  const T0 = P.ZAPAD, T1 = P.VYCHOD + 24, X0 = 150, X1 = 1390, PUL = 64, KROK = 2, PRESAH = 1.7;
  const tx = t => X0 + (t - T0) / (T1 - T0) * (X1 - X0);
  const xt = x => T0 + (x - X0) / (X1 - X0) * (T1 - T0);
  const smichej = (a, b, u) => [0, 1, 2].map(i => Math.round(S.mezi(a[i], b[i], u)));
  const PASY = [
    { rozpis: ul.vykon_plan, barva: S.PLAN, stred: smichej(S.PLAN, [255, 255, 255], 0.3), cy: 565, jas: 1, cil: 1 },
    { rozpis: ul.vykon_podle_provozu, barva: S.TEPLA, stred: S.JADRO, cy: 785, jas: 1, cil: 1 },
  ];
  const [PLAN, PROVOZ] = PASY;
  const PROVOZ_CY = PROVOZ.cy, PROVOZ_K3 = 680;
  PROVOZ.cyCil = PROVOZ_CY;
  /* štítek teplého pásu a osa času jedou s pásem */
  const jedou = [s.querySelector('.pn-stitek-provoz'), s.querySelector('.pn-cas')];
  function posunStitky() { const d = PROVOZ.cy - PROVOZ_CY; jedou.forEach(e => { if (e) e.style.transform = Math.abs(d) < 0.05 ? '' : `translateY(${d.toFixed(2)}px)`; }); }

  /* výkon lampy v čase t (desetinné hodiny, i přes půlnoc): po hodinách, přechod mezi hodinami je měkký (asi 12 minut) */
  const PRECHOD = 0.2;
  function vykon(r, t) {
    const h = Math.floor(t), f = t - h, a = r[((h % 24) + 24) % 24];
    if (f > 1 - PRECHOD / 2) return S.mezi(a, r[(h + 1) % 24], S.hladce((f - 1 + PRECHOD / 2) / PRECHOD));
    if (f < PRECHOD / 2) return S.mezi(r[((h - 1) % 24 + 24) % 24], a, S.hladce((f + PRECHOD / 2) / PRECHOD));
    return a;
  }

  /* svislý profil pásu jako paprsek světla: tenké žhavé jádro, měkké tělo, které k okraji (|v| = 1) slábne, a záře za ním */
  function profil(pas) {
    const k = document.createElement('canvas'); k.width = 1; k.height = 256;
    const q = k.getContext('2d'), d = q.createImageData(1, 256);
    for (let i = 0; i < 256; i++) {
      const v = Math.abs((i + 0.5) / 256 * 2 * PRESAH - PRESAH);
      const telo = Math.exp(-Math.pow(v, 3)), jadro = Math.exp(-Math.pow(v / 0.2, 2));
      const I = 0.5 * telo + 0.42 * jadro + 0.06 * Math.exp(-v * v);
      const b = smichej(pas.stred, pas.barva, Math.min(1, v * 1.4));
      d.data.set([b[0], b[1], b[2], Math.round(255 * Math.min(1, I))], i * 4);
    }
    q.putImageData(d, 0, 0);
    return k;
  }
  PASY.forEach(p => { p.profil = profil(p); });

  /* popisky osy času */
  [[T0, 'kraj'], [19, ''], [22, ''], [25, ''], [28, ''], [T1, 'kraj']].forEach(([t, tr]) => {
    const e = document.createElement('span'); e.className = tr; e.textContent = S.cas(t);
    e.style.left = tx(t) + 'px'; e.style.top = (PROVOZ.cy + PUL + 26) + 'px'; osa.appendChild(e);
  });

  /* stav: ztlumeni 0–1 (vlna rozpisu), zapnuti 0–1 (úvodní rozsvícení od setmění), obrys plánu v teplém pásu */
  let ztlumeni = 0, cilZtlumeni = 0, zapnuti = 1, cilZapnuti = 1, obrys = 0, cilObrys = 0;
  const VLNA = 0.18;
  const vlna = (p, pos) => Math.max(0, Math.min(1, (p * (1 + VLNA) - pos) / VLNA));
  function cile(k, hned) {
    cilZtlumeni = k >= 1 ? 1 : 0;
    PLAN.cil = [1, 1, 0.4, 0][k]; PROVOZ.cil = 1;
    cilObrys = k === 2 ? 1 : 0;
    PROVOZ.cyCil = k === 3 ? PROVOZ_K3 : PROVOZ_CY;                /* krok 3: jediná ulice se posune nahoru, blíž k prosbě */
    if (hned || S.REDUKCE) { ztlumeni = cilZtlumeni; obrys = cilObrys; PASY.forEach(p => { p.jas = p.cil; }); PROVOZ.cy = PROVOZ.cyCil; posunStitky(); }
  }

  /* myš: čas pod kurzorem */
  const mysTxt = s.querySelectorAll('.pn-stitek');
  const ladena = S.ladeni('prinos_hodina');
  let mys = typeof ladena === 'number' ? (ladena < T0 ? ladena + 24 : ladena) : null;
  function poloha(e) { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  c.addEventListener('mousemove', e => {
    const [x, y] = poloha(e);
    mys = x >= X0 && x <= X1 && y > PLAN.cy - PUL - 70 && y < PROVOZ.cy + PUL + 50 ? xt(x) : (ladena !== null ? mys : null);
  });
  c.addEventListener('mouseleave', () => { if (ladena === null) mys = null; });

  function zobrazeny(pas, t) { return S.mezi(100, vykon(pas.rozpis, t), vlna(ztlumeni, (t - T0) / (T1 - T0))); }

  const PISMO = getComputedStyle(document.body).fontFamily;
  function kresli() {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    const xa = tx(T0), xb = tx(T1);
    PASY.forEach(pas => {
      if (pas.jas < 0.005) return;
      /* úroveň 100 %: vlasové čáry a slabounký závoj, aby bylo vidět, kolik světla ubylo (až když se tlumí) */
      g.globalCompositeOperation = 'lighter';
      const duch = pas.jas * zapnuti * Math.min(1, ztlumeni * 3);
      g.fillStyle = S.rgba(pas.barva, 0.022 * duch); g.fillRect(xa, pas.cy - PUL, xb - xa, 2 * PUL);
      g.fillStyle = S.rgba(pas.barva, 0.2 * duch);
      g.fillRect(xa, pas.cy - PUL - 1, xb - xa, 1.5); g.fillRect(xa, pas.cy + PUL - 0.5, xb - xa, 1.5);
      /* pás světla po svislých proužcích; sousední stejné proužky se kreslí jedním tahem (celé hodiny se stálým výkonem) */
      let od = -1, hh0 = 0, a0 = 0;
      const vylij = x => { if (od >= 0) { g.globalAlpha = Math.min(1, a0); g.drawImage(pas.profil, 0, 0, 1, 256, od, pas.cy - hh0, x - od, 2 * hh0); } od = -1; };
      for (let x = X0; x < X1; x += KROK) {
        const t = x + KROK / 2 > X1 ? T1 - 1e-3 : xt(x + KROK / 2);
        const pos = (t - T0) / (T1 - T0), out = zobrazeny(pas, t) / 100;
        const okraj = S.hladce(Math.min(1, (x - X0) / 16, (X1 - x) / 16));
        const a = P.sviti(t % 24) ? pas.jas * vlna(zapnuti, pos) * (0.45 + 0.55 * out) * okraj : 0;
        if (a < 0.004) { vylij(x); continue; }
        const hh = PUL * out * PRESAH;
        if (od >= 0 && Math.abs(hh - hh0) < 0.3 && Math.abs(a - a0) < 0.006) continue;
        vylij(x); od = x; hh0 = hh; a0 = a;
      }
      vylij(X1);
      g.globalAlpha = 1;
    });
    /* krok 2: tvar plánu obtažený v teplém pásu; mezi chladnou čarou a teplým okrajem je tma, kterou přidají data */
    if (obrys > 0.01) {
      g.globalCompositeOperation = 'source-over'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.strokeStyle = S.rgba(S.PLAN, 0.95 * obrys);
      [-1, 1].forEach(sm => {
        g.beginPath();
        for (let x = X0; x <= X1; x += KROK) {
          const t = Math.min(T1 - 1e-3, xt(x)), y = PROVOZ.cy + sm * PUL * vykon(PLAN.rozpis, t) / 100;
          if (x === X0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      });
    }
    /* myš: svislá čára a čas s počtem aut */
    g.globalCompositeOperation = 'source-over';
    s.classList.toggle('mys', mys !== null);
    if (mys !== null) {
      const x = tx(mys);
      const horni = (PLAN.jas > 0.05 ? PLAN.cy : PROVOZ.cy) - PUL - 18;
      g.fillStyle = S.rgba(S.JADRO, 0.5); g.fillRect(x - 0.75, horni, 1.5, PROVOZ.cy + PUL + 18 - horni);
      const aut = ul.aut_za_hodinu[Math.floor(mys) % 24];
      const txt = S.cas(Math.round(mys * 12) / 12) + ' · ' + (window.cisloCz ? window.cisloCz(aut) : aut) + ' aut za hodinu';
      g.font = '600 26px ' + PISMO; g.textBaseline = 'top'; g.textAlign = 'center';
      const w = g.measureText(txt).width, cx = Math.max(X0 + w / 2, Math.min(X1 - w / 2, x));
      g.fillStyle = S.rgba(S.JADRO, 0.95); g.fillText(txt, cx, PROVOZ.cy + PUL + 24);
      /* hodnota rozpisu v té hodině (měkký přechod v obrázku je jen vzhled) */
      const hod = pas => Math.round(S.mezi(100, pas.rozpis[Math.floor(mys) % 24], vlna(ztlumeni, (mys - T0) / (T1 - T0)))) + ' %';
      mysTxt[0].dataset.hodnota = hod(PLAN); mysTxt[1].dataset.hodnota = hod(PROVOZ);
    }
  }

  /* smyčka: vlny běží stálou rychlostí, jas pásů plynule; v klidu se nepřekresluje */
  let kreslit = true, minulaMys = null;
  S.smycka(s, (t, dt) => {
    const krok = (v, cil, trvani) => S.REDUKCE ? cil : cil > v ? Math.min(cil, v + dt / trvani) : Math.max(cil, v - dt / trvani);
    const z = krok(ztlumeni, cilZtlumeni, 2.0), u = krok(zapnuti, cilZapnuti, 1.4), o = S.plynule(obrys, cilObrys, dt, 4);
    let pohyb = z !== ztlumeni || u !== zapnuti || Math.abs(o - obrys) > 1e-4 || mys !== minulaMys;
    ztlumeni = z; zapnuti = u; obrys = o; minulaMys = mys;
    PASY.forEach(p => { const j = S.plynule(p.jas, p.cil, dt, 4); if (Math.abs(j - p.jas) > 1e-4) pohyb = true; p.jas = j; });
    const cy = S.plynule(PROVOZ.cy, PROVOZ.cyCil, dt, 3.5);
    if (Math.abs(cy - PROVOZ.cy) > 0.01) { pohyb = true; PROVOZ.cy = cy; posunStitky(); } else if (PROVOZ.cy !== PROVOZ.cyCil) { PROVOZ.cy = PROVOZ.cyCil; posunStitky(); pohyb = true; }
    if (pohyb || kreslit) { kresli(); kreslit = false; }
  });

  s.addEventListener('krok', e => { cile(e.detail.k, e.detail.hned); kreslit = true; });
  s.addEventListener('vstup', e => { zapnuti = e.detail.dopredu && !S.REDUKCE ? 0 : 1; cilZapnuti = 1; kreslit = true; });
  s.addEventListener('tisk', () => { cile(3, true); zapnuti = 1; kresli(); });
  cile(0, true);
  kresli();
})();
