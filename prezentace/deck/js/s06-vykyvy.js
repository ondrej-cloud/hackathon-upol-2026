/* 06 · hokej u stadionu: večer 16:00–23:00 na vjezdu parkoviště u stadionů jako graf ze světla.
   Sloupce (studená bílá) = auta za hodinu na senzoru U Letadla, v každé hodině dvojice příjezd | odjezd
   (DATA.stadion.hokej, průměr 11 zápasů, hodiny zarovnané na začátek zápasu v 18:00).
   Krok 0 běžný večer, krok 1 večer zápasu: sloupce dorostou z běžné výšky do výšky ve večer zápasu; běžný večer zůstane
   vidět jako jasnější spodek sloupce a ryska. Teplý pás pod grafem = výkon lamp (jas a tloušťka):
   běžný večer = Pravidla.rozpisProvoz pro Polskou (nejbližší hlavní ulice se senzorem); večer zápasu = náš návrh:
   od dvou hodin před začátkem do tří hodin po začátku naplno, pak zase podle rozpisu. */
(function () {
  'use strict';
  const s = document.getElementById('s-vykyvy');
  if (!s || !window.Svetlo || !window.Pravidla || !window.DATA) return;
  const S = window.Svetlo, P = window.Pravidla, DATA = window.DATA, D = DATA.stadion.hokej;
  const c = s.querySelector('.vy-platno'), g = c.getContext('2d');
  const W = 1920, H = 1080;

  /* ---------- geometrie (svislé polohy sedí s css/s06-vykyvy.css) ---------- */
  const OD = 16, DO = 23, X0 = 400, X1 = 1770;                          /* osa hodin */
  const YB = 730, YVRCH = 330, YL = 808, YZNACKA = 404;                  /* základna sloupců, vrchol nejvyšší špičky, pás lamp, horní konec značky zápasu */
  const SLOT = (X1 - X0) / (DO - OD), CW = 58, MEZ = 12;                /* šířka hodiny, sloupce a mezery ve dvojici */
  const xh = h => X0 + (h - OD) / (DO - OD) * (X1 - X0);
  const xs = (i, sm) => xh(OD + i) + SLOT / 2 + (sm === 0 ? -MEZ / 2 - CW : MEZ / 2);   /* levý okraj sloupce: sm 0 příjezd, 1 odjezd */

  /* ---------- data ---------- */
  const ZACATEK = 18;                                                    /* začátek zápasu */
  const HOD = []; for (let h = OD; h < DO; h++) HOD.push(h);
  const RADY = [[D.vjezd_bezne, D.vyjezd_bezne], [D.vjezd_v_den_zapasu, D.vyjezd_v_den_zapasu]];
  const aut = (h, zapas, sm) => RADY[zapas ? 1 : 0][sm][D.hodina_vuci_zacatku.indexOf(h - ZACATEK)] || 0;
  const MAX = Math.max.apply(null, HOD.map(h => Math.max(aut(h, 0, 0), aut(h, 0, 1), aut(h, 1, 0), aut(h, 1, 1))));
  const PX = (YB - YVRCH) / MAX;                                         /* px na jedno auto za hodinu */
  const spicka = sm => HOD.reduce((m, h, i) => aut(h, 1, sm) > aut(HOD[m], 1, sm) ? i : m, 0);
  const PRIJEZD = spicka(0), ODJEZD = spicka(1);                         /* index hodiny se špičkou příjezdu a odjezdu */

  /* ---------- výkon lamp (stejná logika jako dřív, jen jinak nakreslená) ---------- */
  const ulice = DATA.ulice.find(u => u.profil_id === 443) || DATA.ulice.find(u => u.intenzita === 'vysoká');
  const ROZPIS = P.rozpisProvoz(ulice.aut_za_hodinu, ulice.pruhu);
  const AKCE_OD = ZACATEK - 2, AKCE_DO = ZACATEK + 3;                    /* náš návrh: kolem stadionu se v tu dobu netlumí */
  const vykon = (h, zapas) => !P.sviti(h % 24) ? 0 : (zapas && h >= AKCE_OD && h < AKCE_DO) ? 100 : ROZPIS[Math.min(23, Math.floor(h))];
  /* úseky pásu [od, do, výkon] po pěti minutách; b = 0 běžný večer, 1 večer zápasu, mezi tím plynulý přechod */
  function useky(b) {
    const ven = []; let od = OD, v = null;
    for (let n = 0; n < (DO - OD) * 12; n++) {
      const t = OD + n / 12, vt = S.mezi(vykon(t + 1e-6, false), vykon(t + 1e-6, true), b);
      if (vt !== v) { if (v > 0) ven.push([od, t, v]); od = t; v = vt; }
    }
    if (v > 0) ven.push([od, DO, v]);
    return ven;
  }
  const UROVNE = [100, 75, 50];
  const stredy = b => { const u = useky(b), m = {}; UROVNE.forEach(l => { const q = u.filter(x => x[2] === l); if (q.length) m[l] = (xh(q[0][0]) + xh(q[q.length - 1][1])) / 2; }); return m; };
  const ST = [stredy(0), stredy(1)];

  /* ---------- čas: faze 0 = běžný večer, 1 = večer zápasu; z ní se odvodí, kde je která část přechodu ---------- */
  const T_VPRED = 2.2, T_ZPET = 0.9, ZROD_OD = 0.65;                      /* s; zrod = rozsvícení grafu při příchodu na snímek */
  let cil = 0, faze = 0, zrodT = 99, mys = -1, spinavy = true;
  const tau = () => faze * T_VPRED;
  const rust = i => S.hladce((tau() - 0.1 - 0.11 * i) / 0.9);           /* sloupce rostou zleva doprava, jak jde večer */
  const znacka = () => S.hladce(tau() / 0.35);
  const pasB = () => S.hladce((tau() - 1.15) / 0.75);                    /* pás lamp se přepne, až vyroste odjezd */
  const zrodSl = i => S.hladce((zrodT - ZROD_OD - 0.07 * i) / 0.7);
  const zrodPas = () => S.hladce((zrodT - ZROD_OD - 0.25) / 1.1);

  /* ---------- předkreslené světlo ---------- */
  const sprite = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d')); return k; };
  const HALO_W = CW + 64, ZAR_W = 220, ZAR_H = 70;
  const HALO = sprite(HALO_W, 1, q => {                                  /* měkký svit kolem sloupce (natáhne se na výšku) */
    const gr = q.createLinearGradient(0, 0, HALO_W, 0);
    gr.addColorStop(0, S.rgba(S.PLAN, 0)); gr.addColorStop(0.5, S.rgba(S.PLAN, 0.11)); gr.addColorStop(1, S.rgba(S.PLAN, 0));
    q.fillStyle = gr; q.fillRect(0, 0, HALO_W, 1);
  });
  const ZAR = sprite(ZAR_W, ZAR_H, q => {                                /* záře nad hranou sloupce */
    q.translate(ZAR_W / 2, ZAR_H / 2); q.scale(1, ZAR_H / ZAR_W);
    const gr = q.createRadialGradient(0, 0, 0, 0, 0, ZAR_W / 2);
    gr.addColorStop(0, S.rgba(S.PLAN, 0.5)); gr.addColorStop(0.22, S.rgba(S.PLAN, 0.16)); gr.addColorStop(1, S.rgba(S.PLAN, 0));
    q.fillStyle = gr; q.beginPath(); q.arc(0, 0, ZAR_W / 2, 0, 6.2832); q.fill();
  });

  /* ---------- kreslení ---------- */
  /* sloupec světla: jasná hrana nahoře, světlo dolů slábne. Ve večer zápasu zůstane běžný večer uvnitř sloupce
     jako jasnější spodek s vlastní hranou (rozsvítí se, jak sloupec roste; kde se skoro nic nezměnilo, hrana zmizí). */
  function svetloDolu(x, y, a0, a1) {
    const gr = g.createLinearGradient(0, y, 0, YB);
    gr.addColorStop(0, S.rgba(S.PLAN, a0)); gr.addColorStop(1, S.rgba(S.PLAN, a1));
    g.fillStyle = gr; g.fillRect(x, y, CW, YB - y);
  }
  function sloupec(x, hn, hv, r) {                                       /* hn výška běžného večera, hv výška teď (px), r průběh přechodu */
    if (hn > 0 && r > 0.003) {
      svetloDolu(x, YB - hn, 0.34 * r, 0.08 * r);
      const a = 0.75 * r * Math.max(0, Math.min(1, (Math.abs(hv - hn) - 10) / 14));
      if (a > 0.003) { g.fillStyle = S.rgba(S.PLAN, a); g.fillRect(x, YB - hn - 1, CW, 2); }
    }
    if (hv <= 0) return;
    const y = YB - hv;
    g.drawImage(HALO, x - (HALO_W - CW) / 2, y, HALO_W, hv);
    svetloDolu(x, y, 0.5, 0.08);
    g.fillStyle = S.rgba(S.PLAN, 1); g.fillRect(x, y - 1.5, CW, 3);     /* hrana */
    g.drawImage(ZAR, x + CW / 2 - ZAR_W / 2, y - ZAR_H / 2);
  }
  function pas() {
    const b = pasB(), odhal = S.mezi(X0, X1, zrodPas());
    if (odhal <= X0 + 1) return;
    g.save(); g.beginPath(); g.rect(0, 0, odhal, H); g.clip();
    g.fillStyle = S.rgba(S.TEPLA, 0.09); g.fillRect(X0, YL - 2, X1 - X0, 4);   /* stopa: tady se nesvítí */
    for (const [a, z, v] of useky(b)) {
      const xa = xh(a), xb = xh(z), t = 0.3 * v;                         /* tloušťka i jas podle výkonu */
      g.globalAlpha = v / 100;
      const halo = g.createLinearGradient(0, YL - t / 2 - 24, 0, YL + t / 2 + 24);
      halo.addColorStop(0, S.rgba(S.TEPLA, 0)); halo.addColorStop(0.5, S.rgba(S.TEPLA, 0.22)); halo.addColorStop(1, S.rgba(S.TEPLA, 0));
      g.fillStyle = halo; g.fillRect(xa, YL - t / 2 - 24, xb - xa, t + 48);
      const jadro = g.createLinearGradient(0, YL - t / 2, 0, YL + t / 2);
      jadro.addColorStop(0, S.rgba(S.TEPLA, 0.5)); jadro.addColorStop(0.5, S.rgba(S.JADRO, 1)); jadro.addColorStop(1, S.rgba(S.TEPLA, 0.5));
      g.fillStyle = jadro; g.fillRect(xa, YL - t / 2, xb - xa, t);
    }
    g.restore();
  }
  function kresli() {
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    g.fillStyle = S.rgba(S.PLAN, 0.14); g.fillRect(X0, YB, X1 - X0, 2);  /* základna */
    g.globalCompositeOperation = 'lighter';
    const zn = znacka();
    if (zn > 0.003) { g.fillStyle = S.rgba(S.PLAN, 0.42 * zn); g.fillRect(Math.round(xh(ZACATEK)) - 1, YZNACKA, 2, YB - YZNACKA); }
    HOD.forEach((h, i) => {
      const zr = zrodSl(i), r = rust(i);
      if (zr <= 0) return;
      for (let sm = 0; sm < 2; sm++) {
        const n = aut(h, 0, sm), z = aut(h, 1, sm);
        sloupec(xs(i, sm), n * PX * zr, S.mezi(n, z, r) * PX * zr, r);
      }
    });
    pas();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  /* ---------- písmo u grafu ---------- */
  const tituly = Array.from(s.querySelectorAll('.vy-t'));
  const osa = s.querySelector('.vy-osa'), proc = {};
  for (let h = OD; h <= DO; h++) {
    const e = document.createElement('span'); e.className = 'vy-hod'; e.style.left = xh(h) + 'px'; e.textContent = h + ':00'; osa.appendChild(e);
  }
  UROVNE.forEach(l => { const e = document.createElement('span'); e.className = 'vy-proc'; e.textContent = l + ' %'; osa.appendChild(e); proc[l] = e; });
  const zacatek = s.querySelector('.vy-zacatek'), pet = s.querySelector('.vy-pet'), odjezd = s.querySelector('.vy-odjezd');
  zacatek.style.left = (xh(ZACATEK) + 12) + 'px'; zacatek.style.top = (YZNACKA - 6) + 'px';
  pet.style.right = (W - xs(PRIJEZD, 0) + 22) + 'px'; pet.style.top = (YB - aut(HOD[PRIJEZD], 1, 0) * PX - 8) + 'px';
  odjezd.style.left = (xs(ODJEZD, 1) + CW + 20) + 'px'; odjezd.style.top = (YB - aut(HOD[ODJEZD], 1, 1) * PX - 4) + 'px';
  const nasobek = DATA.fakta && DATA.fakta.akce && DATA.fakta.akce.nasobek;
  if (nasobek) s.querySelectorAll('.vy-nasobek').forEach(e => { e.textContent = nasobek + '×'; });
  const stitky = Array.from(s.querySelectorAll('.vy-mys span'));
  const cache = new Map();
  const nastavStyl = (e, k, v) => { const m = cache.get(e) || {}; if (m[k] !== v) { m[k] = v; cache.set(e, m); e.style[k] = v; } };

  function popisky() {
    const b = pasB(), odhal = S.mezi(X0, X1, zrodPas());
    UROVNE.forEach(l => {
      const x = S.mezi(ST[0][l], ST[1][l], b);
      nastavStyl(proc[l], 'left', x.toFixed(1) + 'px');
      nastavStyl(proc[l], 'opacity', String(Math.round(Math.max(0, Math.min(1, (odhal - x + 30) / 60)) * 100) / 100));
    });
    /* najetí myší: počty aut nad sloupci jedné hodiny, ve večer zápasu vedle rysky i běžný večer */
    const i = mys, ukaz = i >= 0 && zrodSl(i) >= 1;
    for (let sm = 0; sm < 2; sm++) {
      const hod = stitky[sm], bez = stitky[2 + sm];
      if (!ukaz) { hod.classList.remove('je'); bez.classList.remove('je'); continue; }
      const h = HOD[i], n = aut(h, 0, sm), z = aut(h, 1, sm), r = rust(i), v = Math.round(S.mezi(n, z, r)), x = xs(i, sm);
      const vrch = r > 0 ? Math.max(v, n) : v;                           /* nad nižší špičkou může trčet běžný večer */
      hod.textContent = v; hod.style.left = (x + CW / 2) + 'px'; hod.style.top = (YB - vrch * PX - 42) + 'px';
      hod.classList.add('je');
      bez.textContent = n; bez.style.left = (x + CW / 2) + 'px'; bez.style.top = (YB - n * PX - 32) + 'px';   /* uvnitř sloupce nad hranou běžného večera */
      bez.classList.toggle('je', r > 0.5 && (v - n) * PX >= 40);         /* jen kde je nad hranou místo */
    }
  }
  function prekresli() { spinavy = false; kresli(); popisky(); }

  /* ---------- smyčka: kreslí se jen při změně ---------- */
  S.smycka(s, (t, dt) => {
    let zmena = spinavy;
    if (faze !== cil) {
      faze = cil > faze ? Math.min(cil, faze + dt / T_VPRED) : Math.max(cil, faze - dt / T_ZPET);
      zmena = true;
    }
    if (zrodT < 4) { zrodT += dt; zmena = true; }
    if (zmena) prekresli();
  });

  /* ---------- kroky ---------- */
  function nastav(k, hned) {
    cil = k >= 1 ? 1 : 0;
    if (hned || S.REDUKCE) faze = cil;
    tituly.forEach(e => e.classList.toggle('je', +e.dataset.t === cil));
    prekresli();
  }
  s.addEventListener('krok', e => nastav(e.detail.k, e.detail.hned));
  s.addEventListener('vstup', e => { zrodT = e.detail.dopredu && !S.REDUKCE ? 0 : 99; prekresli(); });
  s.addEventListener('tisk', () => { zrodT = 99; nastav(1, true); });

  /* ---------- myš: najetí na hodinu ---------- */
  s.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    const i = x >= X0 && x < X1 && y > YVRCH - 90 && y < YB + 50 ? Math.min(HOD.length - 1, Math.floor((x - X0) / SLOT)) : -1;
    if (i !== mys) { mys = i; spinavy = true; }
  });
  s.addEventListener('pointerleave', () => { if (mys !== -1) { mys = -1; spinavy = true; } });
  const LAD_HOD = S.ladeni('hodina');                                     /* ladění: ?hodina=17 ukáže počty jako při najetí na 17:00 */
  if (typeof LAD_HOD === 'number') mys = Math.max(0, Math.min(HOD.length - 1, Math.floor(LAD_HOD) - OD));

  prekresli();
})();
