/* 07 · důkaz: 121 míst jako body světla. Vodorovně změřený provoz, svisle odhad modelu, který místo neviděl (aut za pracovní den,
   obě osy logaritmicky). Úhlopříčka = přesný odhad. Ostrost a jas bodu podle vzdálenosti od úhlopříčky: přesnost je vidět jako světlo.
   Krok 0: vše slabě · 1: hlavní silnice · 2: místní ulice · 3: hranice 3 000 aut, správně zařazené ulice se zaostří.
   Myš: najetí ukáže místo, klepnutí ho přišpendlí. Ladění: ?dukaz_misto=Wolkerova (popisek místa bez myši). */
(function () {
  'use strict';
  const s = document.getElementById('s-dukaz');
  if (!s || !window.DATA || !window.Svetlo) return;
  const S = window.Svetlo, D = window.DATA;
  const c = s.querySelector('.dk-platno'), g = c.getContext('2d');
  const osy = s.querySelector('.dk-osy'), popis = s.querySelector('.dk-popis');
  const W = 1920, H = 1080;

  /* graf: čtverec v ploše, stejná logaritmická stupnice na obou osách, takže úhlopříčka jde z rohu do rohu */
  const X0 = 980, X1 = 1770, Y0 = 140, Y1 = 930, L0 = Math.log10(80), L1 = 5, HRANICE = 3000;
  const px = v => X0 + (Math.log10(v) - L0) / (L1 - L0) * (X1 - X0);
  const py = v => Y1 - (Math.log10(v) - L0) / (L1 - L0) * (Y1 - Y0);
  const cz = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');     /* 10 000 (deck.js se načítá až po snímcích) */

  /* čitelné jméno místa: ulice podle DATA.ulice, jinak očištěný název senzoru nebo křižovatky */
  const OPRAVY = { C107: 'Kosmonautů × Halkova', C109: 'Erenburgova × Na Trati', C112: 'Brněnská × Hraniční', C113: 'Hraniční × Čajkovského',
    C115: 'Hraniční × I. P. Pavlova', K212: 'Masarykova × Dukelská', '03551.17.listopadu.Jih': '17. listopadu, jih', 'Kafkova.levá': 'Kafkova, levá strana',
    'Kafkova.pravá': 'Kafkova, pravá strana' };
  const ulice = new Map((D.ulice || []).map(u => [u.nazev, u.ulice]));
  function jmeno(n) {
    for (const k in OPRAVY) if (n.startsWith(k)) return OPRAVY[k];
    const u = ulice.get(n);
    if (u) return u.replace(/^17 listopadu$/, '17. listopadu').replace(/^Tř Míru$/, 'tř. Míru');
    return n.split(/,\s*/)[0].replace(/^\d+\s+/, '').replace(/\s*\([^)]*$/, '').replace(/\s+x\s+/g, ' × ').replace(/\s+-\s+/g, ', ').trim();
  }

  /* body: chyba = o kolik řádů se odhad liší od měření; u = rozmazání 0 (přesně) až 1 (třikrát a víc vedle) */
  const body = D.test.map(p => {
    const chyba = Math.abs(Math.log10(p.odhad / p.zmereno));
    return {
      p, x: px(p.zmereno), y: py(p.odhad), druh: p.druh, ulice: p.druh !== 'křižovatka', jmeno: jmeno(p.nazev),
      u: Math.min(1, chyba / 0.5), trefa: (p.zmereno >= HRANICE) === (p.odhad >= HRANICE),
      jas: 0, roz: 0, cilJas: 0, cilRoz: 0, staryJas: 0, staryRoz: 0, od: 0, zap: 1, poradi: 0,
    };
  });
  body.slice().sort((a, b) => a.x - b.x).forEach((b, i) => { b.poradi = i / (body.length - 1); });

  /* předkreslené skvrny světla: ostrý bod (jádro + záře) až rozmazaný kotouč (bokeh) se stejným světlem rozlitým do plochy */
  const R = 64, UROVNI = 24;
  const smichej = (a, b, u) => [0, 1, 2].map(i => Math.round(S.mezi(a[i], b[i], u)));
  function skvrna(u) {
    const k = document.createElement('canvas'); k.width = k.height = 2 * R;
    const q = k.getContext('2d'); q.globalCompositeOperation = 'lighter';
    let gr = q.createRadialGradient(R, R, 0, R, R, R);                                  /* široká záře jen kolem ostrých bodů */
    gr.addColorStop(0, S.rgba(S.TEPLA, 0.2 * (1 - u))); gr.addColorStop(0.3, S.rgba(S.TEPLA, 0.06 * (1 - u))); gr.addColorStop(1, S.rgba(S.TEPLA, 0));
    q.fillStyle = gr; q.fillRect(0, 0, 2 * R, 2 * R);
    const r = S.mezi(5, 30, u), vrchol = S.mezi(1, 0.3, u), stred = smichej(S.JADRO, S.TEPLA, 0.25 + 0.5 * u);
    gr = q.createRadialGradient(R, R, 0, R, R, r);
    gr.addColorStop(0, S.rgba(S.JADRO, vrchol));
    gr.addColorStop(S.mezi(0.22, 0.62, u), S.rgba(stred, vrchol * S.mezi(0.7, 0.92, u)));
    gr.addColorStop(S.mezi(0.5, 0.82, u), S.rgba(S.TEPLA, vrchol * S.mezi(0.22, 0.5, u)));
    gr.addColorStop(1, S.rgba(S.TEPLA, 0));
    q.fillStyle = gr; q.beginPath(); q.arc(R, R, r, 0, 6.2832); q.fill();
    return k;
  }
  const skvrny = Array.from({ length: UROVNI + 1 }, (_, i) => skvrna(i / UROVNI));

  /* popisky os (DOM kvůli ostrému písmu) */
  function popisky() {
    const pridej = (txt, x, y, tr) => { const e = document.createElement('span'); e.className = tr; e.textContent = txt; e.style.left = x + 'px'; e.style.top = y + 'px'; osy.appendChild(e); };
    [300, 1000, 3000, 10000].forEach(v => {
      const hr = v === HRANICE ? ' hranice' : '';
      pridej(cz(v), px(v), Y1 + 22, 'x' + hr);
      pridej(cz(v), X0 - 20, py(v), 'y' + hr);
    });
    pridej('odhad', X0 - 20, Y0 + 6, 'y nazev-osy');
    const e = document.createElement('span'); e.className = 'nazev-osy'; e.textContent = 'změřeno, aut za den';
    e.style.right = (W - X1) + 'px'; e.style.top = (Y1 + 62) + 'px'; osy.appendChild(e);
    LEGENDA.forEach(([x, y, , txt]) => pridej(txt, x + 34, y, 'leg'));
  }
  /* legenda v prázdném rohu grafu: ostrý bod = odhad sedí, rozmazaný = vedle o trojnásobek (tehdy je rozmazání největší) */
  const LEGENDA = [[1612, 792, 0, 'sedí'], [1612, 860, 1, '3× vedle']];
  popisky();

  /* cíle pro kroky */
  let k = 0, diag = 0.55, cilDiag = 0.55, hran = 0, cilHran = 0, leg = 1, cilLeg = 1;
  function cile(krok, hned) {
    const ted = performance.now() / 1000;
    body.forEach(b => {
      let jas, roz = b.u;
      if (krok === 0) jas = 0.34;
      else if (krok === 1) jas = b.druh === 'hlavní silnice' ? 1 : 0.08;
      else if (krok === 2) jas = b.druh === 'místní ulice' ? 1 : b.druh === 'hlavní silnice' ? 0.2 : 0.07;
      else if (!b.ulice) jas = 0.035;
      else if (b.trefa) { jas = 0.95; roz = 0; }                     /* pod/nad 3 000 trefeno: bod se zaostří */
      else { jas = 0.32; roz = Math.max(b.u, 0.75); }
      b.staryJas = b.cilJas; b.staryRoz = b.cilRoz; b.cilJas = jas; b.cilRoz = roz;
      b.od = hned ? 0 : ted + 0.45 * b.poradi;                         /* světla se mění zleva doprava jako lampy podél ulice */
      if (hned) { b.jas = jas; b.roz = roz; }
    });
    cilDiag = [0.55, 0.9, 0.9, 0.22][krok]; cilHran = krok === 3 ? 1 : 0; cilLeg = krok === 3 ? 0 : 1;
    if (hned) { diag = cilDiag; hran = cilHran; leg = cilLeg; }
  }

  /* myš: nejbližší viditelný bod do 30 px */
  let najeto = null, pripnuto = null;
  const ladeny = S.ladeni('dukaz_misto');
  if (ladeny !== null) pripnuto = body.find(b => (b.jmeno + ' ' + b.p.nazev).toLowerCase().includes(String(ladeny).toLowerCase())) || null;
  function poloha(e) { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  c.addEventListener('mousemove', e => {
    const [x, y] = poloha(e);
    let nej = null, d2 = 30 * 30;
    body.forEach(b => { const d = (b.x - x) ** 2 + (b.y - y) ** 2; if (b.jas * b.zap > 0.12 && d < d2) { d2 = d; nej = b; } });
    najeto = nej;
    c.style.cursor = nej ? 'pointer' : '';
    if (nej) c.setAttribute('data-interaktivni', ''); else c.removeAttribute('data-interaktivni');   /* klepnutí na bod neposune snímek */
  });
  c.addEventListener('mouseleave', () => { najeto = null; c.style.cursor = ''; c.removeAttribute('data-interaktivni'); });
  c.addEventListener('click', () => { if (najeto) pripnuto = pripnuto === najeto ? null : najeto; });

  let ukazany = null;
  function ukazPopis(b) {
    if (b === ukazany) return;
    ukazany = b;
    popis.classList.toggle('je-videt', !!b);
    if (!b) return;
    popis.querySelector('b').textContent = b.jmeno;
    popis.querySelector('span').textContent = 'změřeno ' + cz(b.p.zmereno) + ' · odhad ' + cz(b.p.odhad) + ' aut za den';
    const vlevo = b.x > 1420;
    popis.classList.toggle('vlevo', vlevo);
    const top = Math.max(110, Math.min(880, b.y - 40));
    popis.style.transform = vlevo ? `translate(${b.x - 30}px, ${top}px) translateX(-100%)` : `translate(${b.x + 30}px, ${top}px)`;
  }

  /* kreslení */
  const PISMO = getComputedStyle(document.body).fontFamily;
  const tema = getComputedStyle(document.documentElement), LINKA = tema.getPropertyValue('--linka').trim() || '#1b2230', LINKA2 = tema.getPropertyValue('--linka2').trim() || '#2a3345';
  function cara(x1, y1, x2, y2, sirka, barva) { g.lineWidth = sirka; g.strokeStyle = barva; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  function kresli() {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    g.lineCap = 'round';
    /* osy: vlasová čára a krátké značky */
    cara(X0, Y1 + 0.5, X1, Y1 + 0.5, 1.5, LINKA); cara(X0 - 0.5, Y0, X0 - 0.5, Y1, 1.5, LINKA);
    [300, 1000, 3000, 10000].forEach(v => { cara(px(v), Y1, px(v), Y1 + 9, 1.5, LINKA2); cara(X0 - 9, py(v), X0, py(v), 1.5, LINKA2); });

    g.globalCompositeOperation = 'lighter';
    /* úhlopříčka = přesný odhad: tenký paprsek světla */
    if (diag > 0.01) {
      cara(X0, Y1, X1, Y0, 30, S.rgba(S.TEPLA, 0.03 * diag));
      cara(X0, Y1, X1, Y0, 9, S.rgba(S.TEPLA, 0.05 * diag));
      cara(X0, Y1, X1, Y0, 1.5, S.rgba(S.JADRO, 0.42 * diag));
    }
    /* hranice 3 000 aut za den na obou osách */
    if (hran > 0.01) {
      const hx = px(HRANICE), hy = py(HRANICE);
      cara(hx, Y0, hx, Y1, 12, S.rgba(S.TEPLA, 0.035 * hran)); cara(X0, hy, X1, hy, 12, S.rgba(S.TEPLA, 0.035 * hran));
      cara(hx, Y0, hx, Y1, 1.5, S.rgba(S.TEPLA, 0.4 * hran)); cara(X0, hy, X1, hy, 1.5, S.rgba(S.TEPLA, 0.4 * hran));
    }
    /* body */
    body.forEach(b => {
      const a = b.jas * b.zap;
      if (a < 0.004) return;
      g.globalAlpha = Math.min(1, a);
      g.drawImage(skvrny[Math.round(Math.max(0, Math.min(1, b.roz)) * UROVNI)], b.x - R, b.y - R);
    });
    if (leg > 0.01) LEGENDA.forEach(([x, y, u]) => { g.globalAlpha = 0.9 * leg; g.drawImage(skvrny[u * UROVNI], x - R, y - R); });
    g.globalAlpha = 1;
    /* vybrané místo: kroužek a svislá čára k úhlopříčce (délka čáry = chyba odhadu) */
    const vyb = najeto || pripnuto;
    if (vyb) {
      const yd = py(vyb.p.zmereno);
      g.setLineDash([3, 7]); cara(vyb.x, vyb.y, vyb.x, yd, 1.5, S.rgba(S.JADRO, 0.55)); g.setLineDash([]);
      g.lineWidth = 2; g.strokeStyle = S.rgba(S.JADRO, 0.85); g.beginPath(); g.arc(vyb.x, vyb.y, 17, 0, 6.2832); g.stroke();
      g.fillStyle = S.rgba(S.JADRO, 0.8); g.beginPath(); g.arc(vyb.x, yd, 3, 0, 6.2832); g.fill();
    }
    /* popisek úhlopříčky */
    g.globalCompositeOperation = 'source-over';
    if (diag > 0.01) {
      const u = 0.9, x = S.mezi(X0, X1, u), y = S.mezi(Y1, Y0, u);
      g.save(); g.translate(x, y); g.rotate(-Math.PI / 4);
      g.font = '500 24px ' + PISMO; g.textAlign = 'center'; g.textBaseline = 'bottom';
      g.fillStyle = S.rgba(S.TEPLA, 0.85 * Math.min(1, diag + 0.1)); g.fillText('přesný odhad', 0, -14);
      g.restore();
    }
    ukazPopis(vyb);
  }

  /* smyčka: hodnoty plynule dojíždějí k cílům; když je klid, nepřekresluje se */
  let uvod = -1e9, minulyVyb = undefined, kreslit = true;
  S.smycka(s, (t, dt) => {
    const ted = performance.now() / 1000;
    let pohyb = false;
    body.forEach(b => {
      const cj = ted >= b.od ? b.cilJas : b.staryJas, cr = ted >= b.od ? b.cilRoz : b.staryRoz;
      const j = S.plynule(b.jas, cj, dt, 5), r = S.plynule(b.roz, cr, dt, 4);
      const z = S.REDUKCE ? 1 : S.hladce((ted - uvod - 0.15 - 0.9 * b.poradi) / 0.35);   /* úvod: místa se rozsvěcují zleva doprava */
      if (Math.abs(j - b.jas) > 1e-4 || Math.abs(r - b.roz) > 1e-4 || Math.abs(z - b.zap) > 1e-4 || ted < b.od) pohyb = true;
      b.jas = j; b.roz = r; b.zap = z;
    });
    const d = S.plynule(diag, cilDiag, dt, 4), h = S.plynule(hran, cilHran, dt, 4), l = S.plynule(leg, cilLeg, dt, 4);
    if (Math.abs(d - diag) > 1e-4 || Math.abs(h - hran) > 1e-4 || Math.abs(l - leg) > 1e-4) pohyb = true;
    diag = d; hran = h; leg = l;
    const vyb = najeto || pripnuto;
    if (vyb !== minulyVyb) { pohyb = true; minulyVyb = vyb; }
    if (pohyb || kreslit) { kresli(); kreslit = false; }
  });

  s.addEventListener('krok', e => { k = e.detail.k; if (ladeny === null) pripnuto = null; najeto = null; cile(k, e.detail.hned); kreslit = true; });
  s.addEventListener('vstup', e => { uvod = e.detail.dopredu && !S.REDUKCE ? performance.now() / 1000 : -1e9; kreslit = true; });
  s.addEventListener('tisk', () => { cile(3, true); body.forEach(b => { b.zap = 1; }); kresli(); });
  cile(0, true);
  kresli();
})();
