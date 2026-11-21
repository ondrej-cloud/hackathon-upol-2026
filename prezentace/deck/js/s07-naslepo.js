/* 07 · zkouška naslepo: 84 ulic z DATA.test (bez křižovatek) jako pole světel 14 × 6, seřazené od nejrušnější po nejklidnější.
   Svítí ulice, kterou model zařadil správně (změřeno i odhad na stejné straně hranice 3 000 aut za den); tmavý kroužek = spletl se.
   Velikost a jas světla = změřený provoz (logaritmicky). Po vstupu se světla rozsvítí vlnou (asi 2 s) a číslo doběhne.
   Najetí myší: jméno ulice, změřeno a odhad. Ladění: ?naslepo=0.5 (průběh rozsvícení 0–1). */
(function () {
  'use strict';
  const s = document.getElementById('s-naslepo');
  if (!s || !window.DATA || !window.Svetlo) return;
  const { JADRO, rgba, zar, hladce, REDUKCE } = Svetlo;
  const W = 1920, H = 1080, X0 = 960, Y0 = 372, ROZTEC = 62, SLOUPCU = 14, HRANICE = 3000;
  const NABEH = 1.1, VLNA = 1.6, JEDNO = 0.4;                       /* s: pauza po vstupu (snímek se nejdřív prolne), délka vlny, rozsvícení jednoho světla */
  const cz = n => Math.round(n).toLocaleString('cs-CZ').replace(/ |\s/g, ' ');
  const jmeno = n => n.split(',')[0].replace(/^\d+\./, '').replace(/\.(IN|OUT)$/, '')
    .replace(/([^\s.]+)\.(?=\S)/g, (m, w) => (/^\d+$/.test(w) || w.length <= 3) ? w + '. ' : w + ' ')
    .replace(/(\p{L})\d+(?=\s|$)/gu, '$1').trim();

  const ulice = DATA.test.filter(p => p.druh !== 'křižovatka').sort((a, b) => b.zmereno - a.zmereno).map((p, i, vse) => ({
    jmeno: jmeno(p.nazev), druh: p.druh, zmereno: p.zmereno, odhad: p.odhad,
    trefa: (p.zmereno >= HRANICE) === (p.odhad >= HRANICE),
    x: X0 + (i % SLOUPCU) * ROZTEC, y: Y0 + Math.floor(i / SLOUPCU) * ROZTEC,
    v: Math.max(0.12, Math.min(1, (Math.log10(Math.max(100, p.zmereno)) - 2) / (Math.log10(18000) - 2))),
    start: NABEH + VLNA * i / Math.max(1, vse.length - 1),
  }));
  const tref = ulice.filter(u => u.trefa).length;

  const c = s.querySelector('.ns-platno'), g = c.getContext('2d');
  const hodnota = s.querySelector('.ns-hodnota'), zBlok = s.querySelector('.ns-cislo small');
  const pole = s.querySelector('.ns-pole'), cteni = s.querySelector('.ns-cteni');
  if (zBlok) zBlok.innerHTML = 'z&nbsp;' + ulice.length;
  const pevne = Svetlo.ladeni('naslepo');
  let cas = 0, hotovo = false, najeta = -1, minPocet = -1;

  function kresli() {
    const T = typeof pevne === 'number' ? NABEH + pevne * (VLNA + JEDNO) : cas;
    g.clearRect(0, 0, W, H);
    let pocet = 0;
    /* zhasnutá světla: tenký kroužek, vidět od začátku */
    g.globalCompositeOperation = 'source-over';
    g.lineWidth = 2;
    ulice.forEach((u, i) => {
      const a = u.trefa ? hladce((T - u.start) / JEDNO) : 0;
      u.a = a; if (u.trefa && a > 0.5) pocet++;
      g.strokeStyle = `rgba(142,146,156,${(0.5 * (1 - a) + (i === najeta ? 0.5 : 0)).toFixed(3)})`;
      g.beginPath(); g.arc(u.x, u.y, 10, 0, 6.2832); g.stroke();
    });
    /* rozsvícená: měkké světlo a jasné jádro, větší u rušnějších ulic */
    g.globalCompositeOperation = 'lighter';
    ulice.forEach(u => {
      if (u.a <= 0.002) return;
      zar(g, u.x, u.y, 20 + 30 * u.v, (0.5 + 0.5 * u.v) * u.a);
      g.fillStyle = rgba(JADRO, u.a); g.beginPath(); g.arc(u.x, u.y, 4.5 + 7 * u.v, 0, 6.2832); g.fill();
    });
    g.globalCompositeOperation = 'source-over';
    if (najeta >= 0) {                                               /* najetá ulice: tenký prstenec kolem */
      const u = ulice[najeta];
      g.strokeStyle = rgba(JADRO, 0.9); g.lineWidth = 2; g.beginPath(); g.arc(u.x, u.y, 25, 0, 6.2832); g.stroke();
    }
    if (pocet !== minPocet) { hodnota.textContent = pocet; minPocet = pocet; }
    hotovo = T >= NABEH + VLNA + JEDNO + 0.05;
  }
  function snimek(_, dt) {
    if (hotovo && najeta === snimek.minNajeta) return;
    cas += dt || 0; snimek.minNajeta = najeta; kresli();
  }

  s.addEventListener('vstup', e => {
    const hned = REDUKCE || (e.detail && e.detail.hned);
    cas = hned ? 99 : 0; hotovo = false; minPocet = -1; kresli();
  });
  s.addEventListener('tisk', () => { cas = 99; hotovo = false; kresli(); });

  /* čtení jedné ulice najetím myší */
  const naPlatno = e => { const r = s.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  pole.addEventListener('pointermove', e => {
    const [x, y] = naPlatno(e);
    const sl = Math.round((x - X0) / ROZTEC), r = Math.round((y - Y0) / ROZTEC), i = r * SLOUPCU + sl;
    const nova = sl >= 0 && sl < SLOUPCU && r >= 0 && i < ulice.length ? i : -1;
    if (nova === najeta) return;
    najeta = nova;
    if (nova >= 0) {
      const u = ulice[nova];
      cteni.innerHTML = `<b>${u.jmeno}</b> <span class="slabe">· ${u.druh}</span><br>změřeno ${cz(u.zmereno)} · odhad ${cz(u.odhad)} aut za den <span class="slabe">· ${u.trefa ? 'trefil' : 'spletl se'}</span>`;
    }
    cteni.classList.toggle('je', nova >= 0);
    if (hotovo) kresli();
  });
  pole.addEventListener('pointerleave', () => { najeta = -1; cteni.classList.remove('je'); if (hotovo) kresli(); });

  hodnota.textContent = REDUKCE ? tref : 0;
  Svetlo.smycka(s, snimek);
  cas = REDUKCE ? 99 : 0; kresli();
})();
