/* Karta Večer zápasu: proč okolí stadionu svítí naplno, když zbytek města ubírá, a co z toho je změřené a co je náš návrh.
   Shora: nadpis „Večer hokeje“, vpravo tiché „Ke stadionu“, pod ním místo, kolik km ulic svítí naplno a kdy; velké číslo „5×“
   a jednou větou, co znamená; graf aut za hodinu na vjezdu parkoviště podle hodiny vůči začátku zápasu (den zápasu teple světlem,
   běžný den slabě, pásmo návrhu přerušovaně, čára začátku, ryska nastaveného času); pod ním dvě věty Změřeno (plná čára)
   a Návrh (přerušovaná čára). Na telefonu jdou ty dvě věty před graf, aby byly vidět i na střední výšce listu.
   Všechno dává model.zapasInfo(sport, zacatek) (API.md); tady se nic nepočítá, jen kreslí. Osa grafu je v hodinách vůči začátku,
   jak jsou data (běžný den je změřený ve stejné hodině vůči skutečným začátkům, ne v hodinu, kterou si člověk nastaví).
   Karta se kreslí jen ve večer zápasu a jen když je vidět; při změně času se hýbe jen ryska v grafu. */
import * as F from './format.js';

const NS = 'http://www.w3.org/2000/svg';
const NBSP = F.NBSP;
const IKONA_SPENDLIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
const SPORT_NADPIS = { hokej: 'Večer hokeje', fotbal: 'Večer fotbalu' };
const NAHORE = 6;                 /* px volna nad nejvyšší hodnotou grafu */
let pocitadlo = 0;                /* jedinečná id přechodu a záře v SVG */

const redukce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(znacka, trida, text) {
  const e = document.createElement(znacka);
  if (trida) e.className = trida;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
function svg(znacka, atributy) {
  const e = document.createElementNS(NS, znacka);
  for (const k in atributy) e.setAttribute(k, atributy[k]);
  return e;
}
/* prolnutí obsahu na místě (150 ms), při omezeném pohybu nic */
function prolni(...prvky) {
  if (redukce()) return;
  prvky.forEach(e => { if (e && e.animate) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease' }); });
}
/* hotovou větu modelu „Změřeno: …“ rozdělí na slovo před dvojtečkou a zbytek (text se nemění, jen slovo dostane řez) */
function rozdelVetu(veta) {
  const m = /^([^:]{2,20}:)\s(.*)$/s.exec(veta || '');
  return m ? [m[1], m[2]] : ['', veta || ''];
}
/* hodina vůči začátku slovy: úsek o až o + 1 */
function popisHodiny(o) {
  if (o === -1) return 'hodina před začátkem';
  if (o === 0) return 'první hodina od začátku';
  if (o < 0) return (-o - 1) + '–' + (-o) + NBSP + 'h před začátkem';
  return o + '–' + (o + 1) + NBSP + 'h po začátku';
}
const popisPosunu = o => (o === 0 ? 'začátek' : (o < 0 ? F.MINUS : '+') + F.cislo(Math.abs(o), Number.isInteger(o) ? 0 : 1) + NBSP + 'h');
/* hezký krok mřížky: 10, 20, 25, 50, 100 … */
function krokMrizky(max) {
  const hrube = max / 3, rad = Math.pow(10, Math.floor(Math.log10(hrube)));
  return [1, 2, 2.5, 5, 10].map(k => k * rad).find(k => k >= hrube) || 10 * rad;
}

/* monotónní hladká křivka (Fritsch–Carlson): nepřestřelí nad ani pod naměřené hodnoty; jen tvar čáry, žádné číslo z ní neukazujeme */
function tecny(xs, ys) {
  const n = xs.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return m;
}
function krivka(xs, ys) {
  const m = xs.length > 1 ? tecny(xs, ys) : [0];
  return {
    /* cesta v pixelech: od levého kraje vodorovně, přes body, vodorovně k pravému kraji */
    cesta(sx, sy, x0, x1) {
      let p = 'M' + sx(x0).toFixed(1) + ',' + sy(ys[0]).toFixed(1) + 'L' + sx(xs[0]).toFixed(1) + ',' + sy(ys[0]).toFixed(1);
      for (let i = 0; i < xs.length - 1; i++) {
        const h = xs[i + 1] - xs[i];
        p += 'C' + sx(xs[i] + h / 3).toFixed(1) + ',' + sy(ys[i] + m[i] * h / 3).toFixed(1) + ' '
          + sx(xs[i + 1] - h / 3).toFixed(1) + ',' + sy(ys[i + 1] - m[i + 1] * h / 3).toFixed(1) + ' '
          + sx(xs[i + 1]).toFixed(1) + ',' + sy(ys[i + 1]).toFixed(1);
      }
      return p + 'L' + sx(x1).toFixed(1) + ',' + sy(ys[ys.length - 1]).toFixed(1);
    },
    /* výška křivky v bodě x (jen kvůli bodu na rysce času) */
    v(x) {
      const n = xs.length;
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      let i = 0; while (x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
    },
  };
}

export function pripojZapas(kontejner, app) {
  const { model, stav, pri, akce } = app;
  const id = 'za' + (++pocitadlo);

  /* ---------- kostra (jednou) ---------- */
  const hlava = el('div', 'ap-panel-hlava za-hlava');
  const nadpis = el('h2', 'ap-nadpis', SPORT_NADPIS.hokej); nadpis.id = id + '-nadpis'; nadpis.tabIndex = -1;
  const ke = el('button', 'ap-tlacitko ap-tiche za-ke'); ke.type = 'button'; ke.innerHTML = IKONA_SPENDLIK; ke.append('Ke stadionu');
  const podnadpis = el('p', 'ap-podnadpis za-podnadpis');
  hlava.append(nadpis, ke, podnadpis);

  const telo = el('div', 'ap-panel-telo za-telo');
  const obsah = el('div', 'za-obsah');

  const cisloRadek = el('div', 'za-cislo-radek');
  const cislo = el('p', 'ap-cislo ap-jadro za-cislo');
  const veta = el('p', 'za-veta');
  cisloRadek.append(cislo, veta);

  /* graf: řádek odečtu (bez najetí jednotka a legenda, při najetí hodina a obě čísla), plocha, osa */
  const graf = el('figure', 'za-graf');
  const odecet = el('div', 'za-odecet'); odecet.setAttribute('aria-hidden', 'true');
  const odecetKdy = el('span', 'za-kdy', 'aut za hodinu');
  const radaZapas = el('span', 'za-rada'), radaBezne = el('span', 'za-rada');
  const hodnotaZapas = el('span', 'za-hodnota', 'den zápasu'), hodnotaBezne = el('span', 'za-hodnota', 'běžný den');
  radaZapas.append(el('i', 'ap-cara za-znacka-zapas'), hodnotaZapas);
  radaBezne.append(el('i', 'ap-cara za-znacka-bezne'), hodnotaBezne);
  odecet.append(odecetKdy, radaZapas, radaBezne);

  const plocha = el('div', 'za-plocha');
  plocha.tabIndex = 0; plocha.setAttribute('role', 'slider');
  plocha.setAttribute('aria-label', 'Auta za hodinu na vjezdu parkoviště podle hodiny vůči začátku zápasu, v den zápasu a běžně');
  plocha.setAttribute('aria-orientation', 'horizontal');
  const kresba = svg('svg', { class: 'za-svg', 'aria-hidden': 'true', focusable: 'false' });
  const defs = svg('defs', {});
  const prechod = svg('linearGradient', { id: id + '-prechod', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0 });
  prechod.append(svg('stop', { offset: 0, class: 'za-stop', 'stop-opacity': 0.5 }), svg('stop', { offset: 0.55, class: 'za-stop', 'stop-opacity': 0.14 }),
    svg('stop', { offset: 1, class: 'za-stop', 'stop-opacity': 0 }));
  const zare = svg('filter', { id: id + '-zare', x: '-10%', y: '-40%', width: '120%', height: '180%' });
  zare.appendChild(svg('feGaussianBlur', { stdDeviation: 2.6 }));
  defs.append(prechod, zare);
  const pasmo = svg('rect', { class: 'za-pasmo', y: 0 });
  const pasmoOd = svg('line', { class: 'za-pasmo-hrana', y1: 0 }), pasmoDo = svg('line', { class: 'za-pasmo-hrana', y1: 0 });
  const mrizka = svg('g', { class: 'za-mrizka' });
  const zakladna = svg('line', { class: 'za-zakladna', x1: 0 });
  const zacatekCara = svg('line', { class: 'za-zacatek', y1: 0 });
  const caraBezne = svg('path', { class: 'za-bezne' });
  const plochaSvetla = svg('path', { class: 'za-svetlo', fill: 'url(#' + id + '-prechod)' });
  const caraZare = svg('path', { class: 'za-zare', filter: 'url(#' + id + '-zare)' });
  const cara = svg('path', { class: 'za-cara' });
  /* vybraná hodina: hodnota platí pro celou hodinu, proto se jemně rozsvítí celý její sloupec (pod čarami), body jsou v jeho středu (nad čarami) */
  const najeti = svg('g', { class: 'za-najeti' }), najetiBody = svg('g', { class: 'za-najeti' });
  const najetiSloupec = svg('rect', { y: 0, class: 'za-sloupec' }), najetiBezne = svg('circle', { r: 2.75, class: 'za-bod-bezne' }), najetiZapas = svg('circle', { r: 3.5, class: 'za-bod' });
  najeti.append(najetiSloupec); najetiBody.append(najetiBezne, najetiZapas);
  const ryska = svg('g', { class: 'za-ryska' });
  const ryskaCara = svg('path', {}), ryskaBod = svg('circle', { cx: 0, r: 3 });
  ryska.append(ryskaCara, ryskaBod);
  kresba.append(defs, pasmo, najeti, mrizka, zakladna, pasmoOd, pasmoDo, zacatekCara, caraBezne, plochaSvetla, caraZare, cara, ryska, najetiBody);
  const popisky = el('div', 'za-popisky'); popisky.setAttribute('aria-hidden', 'true');
  const pasmoPopisek = el('span', 'za-pasmo-popisek', 'lampy naplno');
  plocha.append(kresba, popisky, pasmoPopisek);
  const osa = el('div', 'za-osa'); osa.setAttribute('aria-hidden', 'true');
  graf.append(odecet, plocha, osa);

  /* dvě věty: co je změřené a co je náš návrh, slovem i tvarem čáry */
  const dvoji = el('div', 'za-dvoji');
  const zmereno = el('p', 'za-druh za-zmereno'), navrh = el('p', 'za-druh za-navrh');
  dvoji.append(zmereno, navrh);

  obsah.append(cisloRadek, graf, dvoji);
  telo.appendChild(obsah);
  kontejner.replaceChildren(hlava, telo);

  /* ---------- stav karty ---------- */
  let info = null, klicInfo = '', verze = -1, vybrany = -1, tazeni = null, videt = true, spinave = true;
  let rozmer = { w: 0, h: 0 }, sx = null, sy = null, krivkaZapas = null, xs = [], hodiny = [], mezery = [];

  ke.addEventListener('click', () => { if (info) akce.prelet({ x: info.x, y: info.y }); });

  function vetaDoOdstavce(p, text, prerusovana) {
    const [slovo, zbytek] = rozdelVetu(text);
    const znacka = el('i', 'ap-cara' + (prerusovana ? ' ap-prerusovana' : '')); znacka.setAttribute('aria-hidden', 'true');
    const t = el('span', 'za-druh-text');
    if (slovo) t.append(el('strong', null, slovo), ' ' + zbytek); else t.textContent = zbytek;
    p.replaceChildren(znacka, t);
  }

  /* obsah, který závisí na sportu, začátku a pravidle (ne na čase) */
  function vyplnObsah() {
    nadpis.textContent = SPORT_NADPIS[info.sport] || 'Večer zápasu';
    /* kdy okolí opravdu svítí naplno: stejné hodiny, jaké ukáže detail ulice u stadionu (model, rozpisUlice().zapasText,
       „večer zápasu svítí naplno 16:15–21:00“), protože lampy svítí až od 16:15. zapasInfo.oknoText je celé okno pravidla
       (16:00–21:00) a platí jen jako záloha. Když okno končí za světla, rozpis se nemění. */
    let svitiText = null;
    for (const i of info.useky) {
      const u = model.uliceUseku[i]; if (u < 0) continue;
      const t = model.rozpisUlice(u, 'pracovni', { sport: info.sport, zacatek: stav.zacatek }).zapasText;
      const m = t && /\d{1,2}:\d{2}–\d{1,2}:\d{2}/.exec(t);
      svitiText = m ? m[0] : t ? info.oknoText : null;
      break;
    }
    const sviti = info.sviti !== undefined ? !!info.sviti : !!svitiText;
    podnadpis.textContent = sviti
      ? info.misto + ' · ' + F.km(info.km) + ' ulic naplno ' + (info.svitiText || svitiText || info.oknoText)
      : info.misto + ' · okno ' + info.oknoText + ' končí před rozsvícením';

    const g = info.graf, pred = info.predZacatkem;
    cisloRadek.hidden = !pred; graf.hidden = !g;
    if (pred) {
      cislo.textContent = pred.nasobek + '×';
      veta.textContent = 'víc aut na vjezdu parkoviště hodinu před začátkem než v běžný den';
    }
    zmereno.hidden = !info.zmereno;
    if (info.zmereno) vetaDoOdstavce(zmereno, info.zmereno, false);
    vetaDoOdstavce(navrh, info.navrh, true);
    ke.setAttribute('aria-label', 'Ke stadionu: ' + info.misto + ' na mapě');

    if (g) {
      hodiny = g.hodina_vuci_zacatku.slice();
      xs = hodiny.map(o => o + 0.5);                 /* hodnota platí pro celou hodinu, bod je uprostřed */
      const ok = i => g.vjezd_v_den_zapasu[i] != null;
      const iz = hodiny.map((o, i) => i).filter(ok);
      krivkaZapas = iz.length > 1 ? krivka(iz.map(i => xs[i]), iz.map(i => g.vjezd_v_den_zapasu[i])) : null;
      if (!krivkaZapas) graf.hidden = true;
      if (vybrany < 0 || vybrany >= hodiny.length) vybrany = Math.max(0, hodiny.indexOf(-1));
    }
  }

  /* geometrie a kreslení grafu (při změně obsahu nebo velikosti) */
  function kresliGraf() {
    const g = info && info.graf; if (!g || !krivkaZapas) return;
    const w = plocha.clientWidth, h = plocha.clientHeight;
    if (!w || !h) return;
    rozmer = { w, h };
    kresba.setAttribute('width', w); kresba.setAttribute('height', h); kresba.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    const x0 = hodiny[0], x1 = hodiny[hodiny.length - 1] + 1;
    const hodnoty = [...g.vjezd_v_den_zapasu, ...g.vjezd_bezne].filter(v => v != null);
    const max = Math.max(1, ...hodnoty) * 1.06;
    sx = x => (x - x0) / (x1 - x0) * w;
    sy = v => h - (v / max) * (h - NAHORE);
    prechod.setAttribute('y1', sy(max)); prechod.setAttribute('y2', h);

    /* pásmo návrhu: od dvou hodin před začátkem do tří po něm (z modelu) */
    const od = info.od - stav.zacatek, d = info.do - stav.zacatek;
    const px0 = sx(Math.max(x0, od)), px1 = sx(Math.min(x1, d));
    pasmo.setAttribute('x', px0); pasmo.setAttribute('width', Math.max(0, px1 - px0)); pasmo.setAttribute('height', h);
    [[pasmoOd, od], [pasmoDo, d]].forEach(([l, x]) => {
      const p = Math.round(sx(x)) + 0.5, uvnitr = x > x0 && x < x1;
      l.setAttribute('x1', p); l.setAttribute('x2', p); l.setAttribute('y2', h); l.style.display = uvnitr ? '' : 'none';
    });
    pasmoPopisek.style.left = px1 + 'px';
    const pz = Math.round(sx(0)) + 0.5;
    zacatekCara.setAttribute('x1', pz); zacatekCara.setAttribute('x2', pz); zacatekCara.setAttribute('y2', h);
    zakladna.setAttribute('x2', w); zakladna.setAttribute('y1', h - 0.5); zakladna.setAttribute('y2', h - 0.5);

    /* mřížka: nejvýš tři slabé linky, popisky vpravo */
    const krok = krokMrizky(max);
    mrizka.replaceChildren(); popisky.replaceChildren();
    for (let v = krok; v < max - krok * 0.15; v += krok) {
      const y = Math.round(sy(v)) + 0.5;
      mrizka.appendChild(svg('line', { x1: 0, x2: w, y1: y, y2: y }));
      const p = el('span', 'za-mrizka-popisek', F.cislo(v)); p.style.top = y + 'px';
      popisky.appendChild(p);
    }

    /* běžný den slabě, den zápasu světlem: plocha s přechodem do tmy, záře a jasná hrana */
    const ib = hodiny.map((o, i) => i).filter(i => g.vjezd_bezne[i] != null);
    caraBezne.setAttribute('d', ib.length ? krivka(ib.map(i => xs[i]), ib.map(i => g.vjezd_bezne[i])).cesta(sx, sy, x0, x1) : '');
    const c = krivkaZapas.cesta(sx, sy, x0, x1);
    cara.setAttribute('d', c); caraZare.setAttribute('d', c);
    plochaSvetla.setAttribute('d', c + 'L' + w + ',' + h + 'L0,' + h + 'Z');

    /* osa: jen hrany pásma a začátek, v hodinách vůči začátku */
    osa.replaceChildren();
    const znacky = [[od, popisPosunu(od)], [0, 'začátek'], [d, popisPosunu(d)]].filter(([x]) => x >= x0 && x <= x1);
    znacky.forEach(([x, text]) => {
      const s = el('span', null, text), p = (x - x0) / (x1 - x0);
      s.style.left = (p * 100) + '%';
      s.style.transform = p < 0.06 ? 'none' : p > 0.94 ? 'translateX(-100%)' : 'translateX(-50%)';
      osa.appendChild(s);
    });

    najetiSloupec.setAttribute('height', h);
    /* kde ryska času nesmí přeškrtnout popisek v ploše: obdélníky popisků v souřadnicích grafu (zvětšení okna se vydělí) */
    const pr = plocha.getBoundingClientRect(), k = pr.width / w || 1;
    mezery = [pasmoPopisek, ...popisky.children].map(e => e.getBoundingClientRect()).filter(r => r.width > 0)
      .map(r => ({ l: (r.left - pr.left) / k - 3, r: (r.right - pr.left) / k + 3, t: Math.max(0, (r.top - pr.top) / k - 2), b: (r.bottom - pr.top) / k + 2 }))
      .sort((a, b) => a.t - b.t);
    ukazVybrany(); posunRysku();
  }

  /* ryska nastaveného času: jediné, co se hýbe s časem */
  function posunRysku() {
    if (!info || !info.graf || !sx || !krivkaZapas) return;
    const x = stav.cas - stav.zacatek, x0 = hodiny[0], x1 = hodiny[hodiny.length - 1] + 1;
    if (x < x0 || x > x1) { ryska.style.display = 'none'; return; }
    ryska.style.display = '';
    const px = Math.round(sx(x)) + 0.5;
    ryska.setAttribute('transform', 'translate(' + px + ',0)');
    let d = 'M0,0', y = 0;
    for (const m of mezery) if (px >= m.l && px <= m.r && m.b > y) { if (m.t > y) d += 'V' + m.t.toFixed(1); y = m.b; d += 'M0,' + y.toFixed(1); }
    ryskaCara.setAttribute('d', d + 'V' + rozmer.h);
    ryskaBod.setAttribute('cy', sy(krivkaZapas.v(x)).toFixed(1));
  }

  /* vybraná hodina (najetí, prst, šipky): rozsvícený sloupec hodiny, body na obou křivkách, odečet nad grafem */
  function hodnotyHodiny(i) {
    const g = info.graf;
    return { o: hodiny[i], zapas: g.vjezd_v_den_zapasu[i], bezne: g.vjezd_bezne[i] };
  }
  function popisProCtecku(i) {
    const { o, zapas, bezne } = hodnotyHodiny(i);
    return popisHodiny(o) + ': v den zápasu ' + (zapas == null ? 'bez dat' : F.cislo(zapas) + NBSP + 'aut')
      + ', běžně ' + (bezne == null ? 'bez dat' : F.cislo(bezne) + NBSP + 'aut') + ' za hodinu';
  }
  function ukazVybrany() {
    if (!info || !info.graf) return;
    const aktivni = plocha.classList.contains('je-vybrano');
    plocha.setAttribute('aria-valuemin', 0); plocha.setAttribute('aria-valuemax', hodiny.length - 1);
    plocha.setAttribute('aria-valuenow', vybrany); plocha.setAttribute('aria-valuetext', popisProCtecku(vybrany));
    if (!aktivni) {
      odecetKdy.textContent = 'aut za hodinu'; hodnotaZapas.textContent = 'den zápasu'; hodnotaBezne.textContent = 'běžný den';
      odecet.classList.remove('je-odecet'); return;
    }
    const { o, zapas, bezne } = hodnotyHodiny(vybrany);
    odecet.classList.add('je-odecet');
    odecetKdy.textContent = popisHodiny(o);
    hodnotaZapas.textContent = zapas == null ? '–' : F.cislo(zapas);
    hodnotaBezne.textContent = bezne == null ? '–' : F.cislo(bezne);
    if (!sx) return;
    const x = sx(xs[vybrany]), l = Math.round(sx(o)), r = Math.round(sx(o + 1));
    najetiSloupec.setAttribute('x', l); najetiSloupec.setAttribute('width', r - l);
    najetiZapas.setAttribute('cx', x.toFixed(1)); najetiBezne.setAttribute('cx', x.toFixed(1));
    najetiZapas.style.display = zapas == null ? 'none' : ''; najetiBezne.style.display = bezne == null ? 'none' : '';
    if (zapas != null) najetiZapas.setAttribute('cy', sy(zapas).toFixed(1));
    if (bezne != null) najetiBezne.setAttribute('cy', sy(bezne).toFixed(1));
  }
  function vyber(i) {
    if (!info || !info.graf) return;
    if (i === null) { plocha.classList.remove('je-vybrano'); ukazVybrany(); return; }
    vybrany = Math.max(0, Math.min(hodiny.length - 1, i));
    plocha.classList.add('je-vybrano'); ukazVybrany();
  }
  function indexZUdalosti(e) {
    const r = plocha.getBoundingClientRect(); if (!r.width) return vybrany;
    const x0 = hodiny[0], x1 = hodiny[hodiny.length - 1] + 1;
    const x = x0 + (e.clientX - r.left) / r.width * (x1 - x0), i = hodiny.findIndex(o => x < o + 1);
    return i < 0 ? hodiny.length - 1 : i;
  }
  /* myš: najetí ukáže hned; prst: klepnutí nebo tažení do stran (svisle se dál roluje list), výběr zůstane */
  plocha.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' || (tazeni && tazeni === e.pointerId)) vyber(indexZUdalosti(e));
  });
  plocha.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && document.activeElement !== plocha) vyber(null); });
  plocha.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    tazeni = e.pointerId; vyber(indexZUdalosti(e));
  });
  const konecTazeni = () => { tazeni = null; };
  plocha.addEventListener('pointerup', konecTazeni);
  plocha.addEventListener('pointercancel', konecTazeni);
  plocha.addEventListener('focus', () => { vyber(vybrany); });
  plocha.addEventListener('blur', () => { vyber(null); });
  plocha.addEventListener('keydown', e => {
    const posun = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (posun) { vyber(vybrany + posun); e.preventDefault(); return; }
    if (e.key === 'Home') { vyber(0); e.preventDefault(); return; }
    if (e.key === 'End') { vyber(hodiny.length - 1); e.preventDefault(); }
  });

  /* ---------- překreslení podle stavu ---------- */
  function obnov(prolnout) {
    if (stav.den !== 'zapas') { spinave = true; return; }
    if (!videt) { spinave = true; return; }
    const klic = stav.sport + '|' + stav.zacatek + '|' + model.verze;
    if (klic !== klicInfo || spinave) {
      const novy = model.zapasInfo(stav.sport, stav.zacatek);
      if (!novy) return;
      const jinySport = !info || info.sport !== novy.sport;
      info = novy; klicInfo = klic; verze = model.verze;
      vyplnObsah(); kresliGraf();
      if (prolnout && jinySport) prolni(hlava, obsah);
    } else posunRysku();
    spinave = false;
  }

  pri((s, z) => {
    if (s.den !== 'zapas') { spinave = spinave || z.has('sport') || z.has('zacatek'); return; }
    if (z.has('den') || z.has('sport') || z.has('zacatek') || model.verze !== verze) { obnov(!z.has('den')); return; }
    if (z.has('cas')) { if (videt && !spinave) posunRysku(); else spinave = true; }
  });

  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => { if (info && stav.den === 'zapas' && videt) kresliGraf(); }).observe(plocha);
  }
  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver(zaznamy => {
      const bylo = videt; videt = zaznamy[zaznamy.length - 1].isIntersecting;
      if (videt && !bylo && spinave) obnov(false);
    }).observe(kontejner);
  }
  /* písmo se může načíst až po prvním kreslení: popisky pak mají jinou šířku a ryska se jim musí vyhnout jinde */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (info && stav.den === 'zapas') kresliGraf(); });
  obnov(false);
}
