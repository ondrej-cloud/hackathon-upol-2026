/* Detail ulice (část „detail“): pravý panel na počítači, obsah listu zdola na telefonu. Ukazuje to, co vrátí model.vyber(stav):
   celou ulici, nebo jeden úsek z odkazu #usek=… (tam míří QR kód z prezentace).
   Nahoře bez posouvání: jméno, velké číslo aut a odkud je (měření plná čára, odhad přerušovaná, „asi“ a pásmo), dva pruhy rozpisu
   přes noc 12:00–12:00 s ryskou času (tah myší i prstem po nich mění čas) a věta o rozpisu; pod tím proč je teď takový výkon.
   Níž graf dne, časy přepnutí, energie za rok, jistota a nejbližší měření, co pravidlo nebere v úvahu; v patě odkaz, tisk a CSV.
   Všechna čísla a věty dává model (API.md); tady se jen skládají a kreslí. Při změně času se posune jen ryska a přepíše pár textů,
   obsah se staví znovu jen při změně výběru, dne, zápasu nebo pravidla (model.verze). Když panel není vidět, nedělá nic.
   Tisk na A4 (css/90-tisk.css) bere tenhle obsah a bloky .de-jen-tisk. */
import * as F from './format.js';
import { zapasZeStavu } from './model.js';
import { TYP_CSV } from './export.js';
import { adresa, CAS_OD, CAS_DO } from './stav.js';

const SVG = d => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const IKONA = {
  krizek: SVG('<path d="M7 7l10 10M17 7L7 17"/>'),
  odkaz: SVG('<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>'),
  fajfka: SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  tisk: SVG('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),
  stahnout: SVG('<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>'),
  spendlik: SVG('<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
  lupa: SVG('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/>'),
};
/* pruh rozpisu začíná v poledne, aby noc byla v jednom kuse */
const HODINY_PRUHU = Array.from({ length: 24 }, (_, i) => (i + 12) % 24);
const OSA_PRUHU = [0, 0.25, 0.5, 0.75, 1].map(t => [t, F.cas(12 + 24 * t)]);
const OSA_GRAFU = [0, 0.25, 0.5, 0.75].map(t => [t, F.cas(24 * t)]);
const NAZEV_DNE = { pracovni: 'pracovní den', vikend: 'víkend a svátek', zapas: 'večer zápasu' };
const mezi = (v, a, b) => Math.max(a, Math.min(b, v));

/* el('p', { class, text, html (jen vlastní ikony), onclick, …atributy }, …děti) */
function el(znacka, vlastnosti, ...deti) {
  const e = document.createElement(znacka);
  for (const [k, v] of Object.entries(vlastnosti || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const d of deti) if (d !== null && d !== undefined && d !== false) e.append(d);
  return e;
}
/* barva z proměnné (#rrggbb) s průhledností, pro plátno */
function rgba(hex, a) {
  const h = String(hex).trim().replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function pripojDetail(kontejner, app) {
  const { model, stav, nastav, pri, akce } = app;
  const redukce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- kostra: hlava, tělo, pata (stálé prvky; mění se jen obsah) ---------- */
  const nadpis = el('h2', { class: 'ap-nadpis ap-velky de-nadpis', tabindex: '-1' });
  const popis = el('p', { class: 'ap-podnadpis de-popis' });
  const hlavaText = el('div', { class: 'de-hlava-text' }, nadpis, popis);
  const zavrit = el('button', { class: 'ap-ikona ap-kulata', type: 'button', 'aria-label': 'Zavřít detail', title: 'Zavřít (Esc)', html: IKONA.krizek,
    onclick: () => nastav({ ulice: null, usek: -1 }) });
  const hlava = el('div', { class: 'ap-panel-hlava de-hlava' }, hlavaText, zavrit);
  const obsah = el('div', { class: 'de-obsah' });
  const telo = el('div', { class: 'ap-panel-telo de-telo' }, obsah);

  const odkazText = el('span', { text: 'Odkaz' });
  const odkaz = el('button', { class: 'ap-tlacitko ap-tiche de-odkaz', type: 'button', html: IKONA.odkaz, title: 'Zkopírovat odkaz na tuhle ulici', onclick: kopiruj }, odkazText);
  const tisk = el('button', { class: 'ap-ikona de-tisk', type: 'button', 'aria-label': 'Vytisknout', title: 'Vytisknout na A4', html: IKONA.tisk, onclick: () => window.print() });
  const csv = el('button', { class: 'ap-tlacitko de-csv', type: 'button', html: IKONA.stahnout, title: 'Stáhnout rozpis téhle ulice (CSV pro Excel)', onclick: stahniCsv }, el('span', { text: 'Rozpis CSV' }));
  const hlaska = el('p', { class: 'ap-ctecka', role: 'status' });
  const pata = el('div', { class: 'ap-panel-pata de-pata' }, odkaz, el('span', { class: 'de-mezera' }), tisk, csv, hlaska);
  kontejner.classList.add('de-detail');
  let odrolovano = false;
  telo.addEventListener('scroll', () => {
    const ted = telo.scrollTop > 2;
    if (ted !== odrolovano) { odrolovano = ted; hlava.classList.toggle('je-odrolovano', ted); }
  }, { passive: true });
  kontejner.replaceChildren(hlava, telo, pata);

  /* ---------- stav části ---------- */
  let klic = null;            /* co je nakreslené: výběr | den | zápas | verze pravidla */
  let vyber = null, u = null, r = null, hodGraf = null, graf = null;
  let ukazano = false;        /* panel má obsah z posledního výběru */
  let viditelne = true, ceka = false;
  let klicCasu = null, klicCtvrti = null, najetaHodina = null;
  const prvky = {};           /* odkazy na prvky, které se mění s časem */

  /* ---------- obsah podle výběru ---------- */
  function postav(v, prolnout, nahoru) {
    vyber = v; u = v.ulice;
    const den = stav.den, zapas = zapasZeStavu(stav);
    nadpis.textContent = v.nadpis; nadpis.title = v.nadpis;
    nadpis.classList.toggle('de-velke', !!u.bezJmena);
    popis.textContent = v.popis;
    for (const k of Object.keys(prvky)) delete prvky[k];
    graf = null; hodGraf = null; klicCasu = null; klicCtvrti = null; najetaHodina = null;

    hlavaText.querySelector('.de-tisk-hlava')?.remove();
    hlavaText.prepend(tiskovaHlava(v, den));
    const deti = [];
    if (v.dalnice) {
      r = null;
      deti.push(el('section', { class: 'ap-sekce de-hlavni' }, el('p', { class: 'de-veta de-dalnice', text: v.dalnice })));
    } else {
      r = model.rozpisUlice(u, den, zapas);
      /* nahoře jen odpověď; vzorec, graf, časy, energie, jistota a co pravidlo nebere až pod jedním rozkliknutím */
      const hlavni = sekceHlavni(v, den, zapas);
      const jak = el('details', { class: 'ap-rozklik de-jak' }, el('summary', { text: 'Jak jsme to spočítali' }),
        hlavni.proc, v.poznamka ? el('p', { class: 'de-poznamka', text: v.poznamka }) : null,
        sekceGraf(den), sekcePrepnuti(), sekceEnergie(den, zapas), sekceJistota(), sekceRozkliky());
      jak.addEventListener('toggle', () => { if (jak.open && graf) { sirka = graf.plocha.offsetWidth; kresliGraf(); } });
      deti.push(hlavni.sekce, el('section', { class: 'ap-sekce de-jak-sekce' }, jak));
    }
    deti.push(tiskovaPata());
    obsah.replaceChildren(...deti);
    tisk.hidden = !!v.dalnice; csv.hidden = !!v.dalnice; pata.hidden = false;
    if (nahoru) telo.scrollTop = 0;
    if (prolnout && !redukce.matches) [obsah, hlavaText].forEach(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' }));
    if (graf) kresliGraf();
  }

  /* nadpis jen pro tisk: čím je list, jaký den */
  function tiskovaHlava(v, den) {
    return el('p', { class: 'de-jen-tisk de-tisk-hlava' }, el('span', { text: 'Světlo na míru · rozpis lamp' }),
      el('span', { text: v.dalnice ? '' : 'rozpis pro: ' + NAZEV_DNE[den] + (den === 'zapas' ? ' (' + (stav.sport === 'fotbal' ? 'fotbal' : 'hokej') + ', začátek ' + F.cas(stav.zacatek) + ')' : '') }));
  }
  function tiskovaPata() {
    return el('div', { class: 'de-jen-tisk de-tisk-pata' },
      el('p', { text: 'Návrh pro město, lampy neřídí. Rozpis spočítaný z provozu je podklad pro rozhodnutí, ne řízení osvětlení.' }),
      el('p', { text: 'Světlo na míru, Hackathon Olomouckého kraje 2026 · vytištěno ' + F.datum(new Date()) }),
      el('p', { class: 'de-tisk-adresa', text: location.href.split('#')[0] + adresa() }));
  }

  /* 1–4: číslo, odkud je, pruhy rozpisu, věta, proč je teď takový výkon */
  function sekceHlavni(v, den, zapas) {
    const t = u.texty;
    /* hlavní věta pro hodinu z posuvníku (přepisuje ji casPosun): kolik aut za hodinu, na kolik můžou lampy svítit, plán města vedle */
    prvky.pasmo = model.hodinyPasmo(u, den);
    prvky.odpoved = el('p', { class: 'de-odpoved', 'aria-live': 'polite' });
    prvky.plan = el('p', { class: 'de-plan' });
    /* odkud číslo je, jedním řádkem: denní počet a kdo ho měří; u odhadu „asi“, pásmo a přerušovaná čára */
    const upresneni = [t.smer, t.podleUseku].filter(Boolean);
    const zaDen = 'aut za pracovní den' + (upresneni.length ? ' (' + upresneni.join(', ') + ')' : '');
    const zdrojText = u.odhad
      ? (u.zdroj === 0 ? 'Odhad modelu, senzor tu není: ' : F.ZDROJ[u.zdroj].charAt(0).toUpperCase() + F.ZDROJ[u.zdroj].slice(1) + ': ') + t.aut + F.NBSP + zaDen + '.'
      : t.cislo + F.NBSP + zaDen + ', ' + textZdroje() + '.';
    const zdroj = el('p', { class: 'ap-popisek de-zdroj' }, el('span', { class: 'ap-cara ap-teple' + (u.odhad ? ' ap-prerusovana' : ''), 'aria-hidden': 'true' }), el('span', { text: zdrojText }));
    const hledat = el('button', { class: 'ap-tlacitko de-hledat', type: 'button', html: IKONA.lupa, onclick: () => akce.hledej && akce.hledej() }, el('span', { text: 'Najděte si svou ulici' }));

    /* pruhy: plán města studeně, podle provozu teple; svislá ryska času; celé je to posuvník času (tah, klik, šipky) */
    const pas = el('div', { class: 'de-pas' });
    const ryska = el('div', { class: 'de-ryska' });
    const radek = (nazev, trida, rozpis, studeny) => el('div', { class: 'de-pruh-radek' },
      el('span', { class: 'de-pruh-nazev ' + trida, text: nazev }), pruh(rozpis, studeny));
    const osa = el('div', { class: 'de-osa', 'aria-hidden': 'true' }, ...OSA_PRUHU.map(([x, s]) => el('span', { style: '--x:' + x, text: s })));
    const rozpis = el('div', {
      class: 'de-rozpis', role: 'slider', tabindex: '0', 'aria-label': 'Rozpis lamp přes noc; posunem měníte čas',
      'aria-valuemin': CAS_OD, 'aria-valuemax': CAS_DO, 'aria-orientation': 'horizontal',
    }, radek('plán města', 'ap-studene', r.plan, true), radek('podle provozu', 'ap-jadro', r.provoz, false), osa, el('div', { class: 'de-ryska-pas', 'aria-hidden': 'true' }, ryska));
    pas.append(rozpis);
    tahniCas(rozpis);
    prvky.ryska = ryska; prvky.rozpis = rozpis;

    const veta = el('p', { class: 'de-veta', text: model.veta(u, den, zapas) });
    /* druh dne: víkend (případně dopočítaný); večer zápasu u stadionu: co je změřeno a co je návrh */
    const denText = [den === 'vikend' ? 'víkend a svátek' : null, r.vikendText].filter(Boolean).join(' · ');
    const zi = r.zapas && zapas ? model.zapasInfo(zapas.sport, zapas.zacatek) : null;
    const denEl = denText ? el('p', { class: 'ap-popisek de-den', text: denText })
      : zi ? el('div', { class: 'de-den de-zapas' }, zi.zmereno ? el('p', { text: zi.zmereno }) : null, el('p', { text: zi.navrh })) : null;

    prvky.procNadpis = el('h3', { class: 'ap-sekce-nadpis de-proc-nadpis' });
    prvky.procNadpisTisk = el('h3', { class: 'ap-sekce-nadpis de-jen-tisk' });
    prvky.procText = el('p', { class: 'de-proc-text' });
    prvky.procKapacita = el('p', { class: 'ap-popisek de-proc-kapacita' });
    const proc = el('div', { class: 'de-proc' }, prvky.procNadpis, prvky.procNadpisTisk, prvky.procText, prvky.procKapacita);

    /* pořadí podle priorit: odpověď, odkud číslo je, pruhy a hned pod nimi věta; hledání až za nimi (na telefonu vidět bez posouvání) */
    return { sekce: el('section', { class: 'ap-sekce de-hlavni' }, prvky.odpoved, prvky.plan, zdroj, pas, veta, denEl, hledat), proc };
  }

  /* odkud je číslo jednou větou: u měření i který senzor a jak daleko (ze seznamu nejbližších měření modelu) */
  function textZdroje() {
    const t = u.texty;
    if (u.zdroj !== 1) return t.zdroj;
    const meri = model.nejblizsiSenzory(model.uliceZUseku(u.hlavni), 10).find(s => s.typ === 'senzor' && F.auta(s.aut) === F.auta(u.aut));
    if (!meri) return t.zdroj;
    const kde = meri.text.vzdalenost === 'přímo u ulice' ? 'přímo u ulice' : meri.text.vzdalenost + F.NBSP + 'odsud';
    return 'měří městský senzor ' + meri.text.nazev + ', ' + kde;
  }

  /* pruh noci z 24 políček (.ap-rozpis-pruh): jas = výkon; přes den tma; krajní hodiny svícení jen z části (16:15, 7:15) */
  function pruh(rozpis, studeny) {
    const P = model.pravidlo, zap = P.ZAPAD, vyp = P.VYCHOD;
    const p = el('div', { class: 'ap-rozpis-pruh de-pruh' + (studeny ? ' ap-studene' : ''), 'aria-hidden': 'true' });
    for (const h of HODINY_PRUHU) {
      const od = h === Math.floor(zap) ? zap - h : 0, doo = h === Math.floor(vyp) ? vyp - h : 1;
      const sviti = P.sviti(h + od + 0.001) || P.sviti(h + doo - 0.001);
      const i = el('i');
      if (sviti) {
        i.style.setProperty('--v', rozpis[h] / 100);
        i.dataset.v = rozpis[h];
        if (od > 0) i.style.setProperty('--od', od);
        if (doo < 1) i.style.setProperty('--do', doo);
      }
      p.append(i);
    }
    return p;
  }

  /* tah myší nebo prstem po pruzích nastaví čas (čtvrthodiny); šipky ±15 min, se Shiftem ±1 h, Home a End */
  function tahniCas(rozpis) {
    let tah = null;
    const casZ = e => {
      const pas = rozpis.querySelector('.de-pruh').getBoundingClientRect();
      const t = (e.clientX - pas.left) / (pas.width || 1);
      return mezi(Math.round((12 + 24 * t) * 4) / 4, CAS_OD, CAS_DO);
    };
    rozpis.addEventListener('pointerdown', e => {
      if (e.button) return;
      tah = e.pointerId;
      try { rozpis.setPointerCapture(e.pointerId); } catch (err) { /* nevadí */ }
      rozpis.classList.add('je-tazeny');
      nastav({ cas: casZ(e), hraje: false });
    });
    rozpis.addEventListener('pointermove', e => { if (tah === e.pointerId) nastav({ cas: casZ(e) }); });
    const konec = e => { if (tah !== e.pointerId) return; tah = null; rozpis.classList.remove('je-tazeny'); };
    rozpis.addEventListener('pointerup', konec); rozpis.addEventListener('pointercancel', konec);
    rozpis.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const krok = { ArrowLeft: -0.25, ArrowDown: -0.25, ArrowRight: 0.25, ArrowUp: 0.25, PageDown: -1, PageUp: 1 }[e.key];
      let cas = null;
      if (krok !== undefined) cas = stav.cas + (e.shiftKey && Math.abs(krok) < 1 ? krok * 4 : krok);
      else if (e.key === 'Home') cas = CAS_OD;
      else if (e.key === 'End') cas = CAS_DO;
      if (cas === null) return;
      e.preventDefault();
      nastav({ cas: mezi(Math.round(cas * 4) / 4, CAS_OD, CAS_DO), hraje: false });
    });
  }

  /* 5: graf dne. Plocha ze světla, hranice intenzity, nastavený čas; u odhadu pásmo; o víkendu slabě pracovní den */
  function sekceGraf(den) {
    hodGraf = { hod: r.hod, pracovni: den === 'vikend' ? r.hodPracovni : null, pasmo: model.hodinyPasmo(u, den), hranice: model.hranice(u) };
    const platno = el('canvas', { class: 'de-platno', 'aria-hidden': 'true' });
    const ted = el('div', { class: 'de-graf-ted', 'aria-hidden': 'true' });
    const bod = el('div', { class: 'de-graf-bod', 'aria-hidden': 'true' });
    const najeti = el('div', { class: 'de-graf-najeti', 'aria-hidden': 'true' });
    const popisky = el('div', { class: 'de-graf-popisky', 'aria-hidden': 'true' });
    const plocha = el('div', {
      class: 'de-graf', tabindex: '0', role: 'group', 'aria-roledescription': 'graf',
      'aria-label': 'Auta za hodinu během ' + (den === 'vikend' ? 'víkendu' : 'pracovního dne') + '. Šipkami vlevo a vpravo projdete hodiny.',
    }, platno, popisky, ted, bod, najeti);
    const cteni = el('p', { class: 'de-cteni' });
    const osa = el('div', { class: 'de-graf-osa', 'aria-hidden': 'true' }, ...OSA_GRAFU.map(([x, s]) => el('span', { style: '--x:' + x, text: s })));
    const legenda = [u.odhad ? 'přerušovaně odhad, plocha kolem pásmo 25–75 %' : null,
      den === 'vikend' ? 'slabá čára: pracovní den' : null, 'čárkovaně hranice intenzity (' + hraniceText() + ')'].filter(Boolean).join(' · ');
    graf = { platno, plocha, ted, bod, najeti, cteni, popisky, W: 0, H: 0, ymax: 1 };
    prohlizejGraf(plocha);
    return el('section', { class: 'ap-sekce de-graf-sekce' },
      el('div', { class: 'de-graf-hlava' }, el('h3', { class: 'ap-sekce-nadpis', text: 'Auta po hodinách' }), cteni),
      plocha, osa, el('p', { class: 'ap-popisek de-legenda', text: legenda }));
  }
  const hraniceText = () => {
    const P = model.pravidlo, hl = model.useky[u.hlavni], vic = P.norma && hl.vice;
    return (vic ? '35 a 65' : '15 a 45') + F.NBSP + '% kapacity';
  };

  /* hodnota křivky v čase x (hodiny 0–24): křivka jde středy hodin, vyhlazená kvadratickými oblouky */
  const hodnota = (a, h) => a[((h % 24) + 24) % 24];
  function naKrivce(a, x) {
    const i = Math.floor(x), s = x - i;
    const ya = (hodnota(a, i - 1) + hodnota(a, i)) / 2, yb = (hodnota(a, i) + hodnota(a, i + 1)) / 2;
    return (1 - s) * (1 - s) * ya + 2 * s * (1 - s) * hodnota(a, i) + s * s * yb;
  }
  function krivka(c, a, X, Y, zpet) {
    const bod = i => [X(i + 0.5), Y(hodnota(a, i))];
    const stred = i => { const [ax, ay] = bod(i - 1), [bx, by] = bod(i); return [(ax + bx) / 2, (ay + by) / 2]; };
    if (!zpet) {
      const [sx, sy] = stred(0); c.moveTo(sx, sy);
      for (let i = 0; i < 24; i++) { const [px, py] = bod(i), [ex, ey] = stred(i + 1); c.quadraticCurveTo(px, py, ex, ey); }
    } else {
      const [sx, sy] = stred(24); c.lineTo(sx, sy);
      for (let i = 23; i >= 0; i--) { const [px, py] = bod(i), [ex, ey] = stred(i); c.quadraticCurveTo(px, py, ex, ey); }
    }
  }

  function kresliGraf() {
    if (!graf || !hodGraf) return;
    const { platno, plocha, popisky } = graf;
    const W = plocha.offsetWidth, H = plocha.offsetHeight;
    if (!W || !H) return;
    const rect = plocha.getBoundingClientRect(), s = (rect.width / W) * Math.min(2, devicePixelRatio || 1);
    platno.width = Math.round(W * s); platno.height = Math.round(H * s);
    const c = platno.getContext('2d');
    c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, W, H);
    const css = getComputedStyle(kontejner), barva = n => css.getPropertyValue(n).trim();
    const svetlo = barva('--svetlo'), jadro = barva('--svetlo-jadro'), plan = barva('--plan'), tlumena = barva('--plan-tlumena');
    const { hod, pracovni, pasmo, hranice } = hodGraf;
    const ymax = Math.max(...hod, ...(pasmo ? pasmo.do : []), ...(pracovni || []), hranice.nizka) * 1.15 || 1;
    const nahore = 4, dole = 1;
    const X = x => (x / 24) * W, Y = v => H - dole - (v / ymax) * (H - nahore - dole);
    graf.W = W; graf.H = H; graf.Y = Y;

    /* hranice intenzity: čárkovaně, popisky pásem vpravo (DOM, ať je písmo stejné jako všude) */
    c.save(); c.strokeStyle = tlumena; c.lineWidth = 1; c.setLineDash([3, 3]);
    const cary = [['nizka', hranice.nizka], ['vysoka', hranice.vysoka]].filter(([, v]) => v < ymax);
    cary.forEach(([, v]) => { const y = Math.round(Y(v)) + 0.5; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); });
    c.restore();
    /* popisky pásem: „vysoká“ nad horní čarou, „střední“ nad dolní (když se mezi čáry vejde), „nízká“ pod dolní */
    const yN = Y(hranice.nizka), yV = hranice.vysoka < ymax ? Y(hranice.vysoka) : null;
    const pop = [];
    if (yV !== null && yV > 13) pop.push(['vysoká', yV, 'de-nad']);
    if (yN > 13 && (yV === null || yN - yV > 15)) pop.push(['střední', yN, 'de-nad']);
    if (H - yN > 14) pop.push(['nízká', yN, 'de-pod']);
    popisky.replaceChildren(...pop.map(([t, y, tr]) => el('span', { class: tr, style: 'top:' + y.toFixed(1) + 'px', text: t })));

    /* pásmo odhadu 25–75 % */
    if (pasmo) {
      c.beginPath(); krivka(c, pasmo.do, X, Y, false); krivka(c, pasmo.od, X, Y, true); c.closePath();
      c.fillStyle = rgba(svetlo, 0.13); c.fill();
    }
    /* o víkendu slabě pracovní den */
    if (pracovni) {
      c.save(); c.beginPath(); krivka(c, pracovni, X, Y, false);
      c.strokeStyle = rgba(plan, 0.35); c.lineWidth = 1; c.stroke(); c.restore();
    }
    /* plocha ze světla a obrys, který září */
    const max = Math.max(...hod);
    const g = c.createLinearGradient(0, Y(max), 0, H);
    g.addColorStop(0, rgba(svetlo, 0.42)); g.addColorStop(0.55, rgba(svetlo, 0.12)); g.addColorStop(1, rgba(svetlo, 0.02));
    c.beginPath(); krivka(c, hod, X, Y, false); c.lineTo(W, H); c.lineTo(0, H); c.closePath();
    c.fillStyle = g; c.fill();
    c.save(); c.beginPath(); krivka(c, hod, X, Y, false);
    c.strokeStyle = jadro; c.lineWidth = 1.5; c.lineJoin = 'round'; c.shadowColor = rgba(svetlo, 0.85); c.shadowBlur = 8;
    if (u.odhad) c.setLineDash([5, 4]);
    c.stroke(); c.restore();
    graf.ymax = ymax;
    casPosun();
  }

  /* prohlížení grafu: najetí myší, tah prstem, šipky; ukáže hodinu a počet aut. Čas aplikace nemění. */
  function prohlizejGraf(plocha) {
    let prst = null;
    const hodinaZ = e => { const b = plocha.getBoundingClientRect(); return mezi(Math.floor(((e.clientX - b.left) / (b.width || 1)) * 24), 0, 23); };
    plocha.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || prst === e.pointerId) najed(hodinaZ(e)); });
    plocha.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; prst = e.pointerId; najed(hodinaZ(e)); });
    const pust = e => { if (prst === e.pointerId) { prst = null; najed(null); } };
    plocha.addEventListener('pointerup', pust); plocha.addEventListener('pointercancel', pust);
    plocha.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') najed(null); });
    plocha.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const zaklad = najetaHodina === null ? Math.floor(((stav.cas % 24) + 24) % 24) : najetaHodina;
      const h = { ArrowLeft: zaklad - 1, ArrowRight: zaklad + 1, Home: 0, End: 23 }[e.key];
      if (h === undefined) return;
      e.preventDefault(); najed(((h % 24) + 24) % 24);
    });
    plocha.addEventListener('focus', () => graf && graf.cteni.setAttribute('aria-live', 'polite'));
    plocha.addEventListener('blur', () => { if (graf) graf.cteni.removeAttribute('aria-live'); najed(null); });
  }
  function najed(h) {
    if (!graf) return;
    najetaHodina = h;
    graf.najeti.classList.toggle('je-videt', h !== null);
    if (h !== null) graf.najeti.style.transform = 'translateX(' + (((h + 0.5) / 24) * graf.W).toFixed(1) + 'px)';
    graf.cteni.textContent = cteni(h === null ? Math.floor(((stav.cas % 24) + 24) % 24) : h);
  }
  /* „19:00 · 550 aut“; u odhadu „asi“ a pásmo */
  function cteni(h) {
    if (!hodGraf) return '';
    const q = hodGraf.hod[h], p = hodGraf.pasmo;
    return F.cas(h) + ' · ' + (p ? 'asi' + F.NBSP + F.auta(q) + F.NBSP + 'aut (' + F.rozsah(p.od[h], p.do[h]) + ')' : F.auta(q) + F.NBSP + 'aut');
  }

  /* 6: časy přepnutí tak, jak by se nahrály do lampy (podle provozu) */
  function sekcePrepnuti() {
    const pr = model.prepnuti(r.provoz);
    const radky = pr.map(p => {
      const cas = F.cas(p.cas), zbytek = p.text.startsWith(cas) ? p.text.slice(cas.length).trim() : p.text;
      const li = el('li', { class: 'ap-radek' }, el('span', { class: 'de-prepnuti-cas', text: cas }), el('span', { text: zbytek }));
      return { li, cas: p.cas };
    });
    prvky.prepnuti = radky;
    return el('section', { class: 'ap-sekce' }, el('h3', { class: 'ap-sekce-nadpis', text: 'Časy přepnutí' }),
      el('ul', { class: 'ap-skupina de-prepnuti', 'aria-label': 'Časy přepnutí podle provozu', style: '--radku:' + Math.ceil(radky.length / 2) }, ...radky.map(x => x.li)),
      el('p', { class: 'ap-popisek de-pod-skupinou', text: 'podle provozu, tak jak by se nahrály do lampy' }));
  }

  /* 7: energie za rok; o víkendu a večer zápasu i jedna taková noc */
  function sekceEnergie(den, zapas) {
    const e = model.energieRoku(u);
    const deti = [el('h3', { class: 'ap-sekce-nadpis', text: 'Energie za rok' })];
    if (e.plan < 0.05 && e.provoz < 0.05) {
      deti.push(el('p', { class: 'de-energie-veta', text: e.text }));
    } else {
      deti.push(el('div', { class: 'de-dve' },
        el('div', {}, el('p', { class: 'ap-cislo ap-maly ap-studene', text: F.uspora(e.plan, 1) }), el('p', { class: 'ap-popisek', text: 'plán města' })),
        el('div', {}, el('p', { class: 'ap-cislo ap-maly ap-jadro', text: F.uspora(e.provoz, 1) }), el('p', { class: 'ap-popisek', text: 'podle provozu' }))));
    }
    deti.push(el('p', { class: 'ap-popisek de-pod-energii', text: 'proti svícení naplno · ' + F.hodin(e.hodin) + ' svícení za rok, pracovní dny i víkendy' }));
    if (den === 'vikend' || (den === 'zapas' && r.zapas)) {
      const n = model.energieNoci(u, den, zapas);
      deti.push(el('p', { class: 'de-noc' }, el('span', { class: 'de-noc-nazev', text: (den === 'vikend' ? 'Jedna víkendová noc: ' : 'Večer zápasu: ') }), n.text
        + (den === 'zapas' ? '. Večery zápasů v ročním součtu nejsou.' : '.')));
    }
    return el('section', { class: 'ap-sekce de-energie' }, ...deti);
  }

  /* 8: jistota (jen u odhadu) a tři nejbližší měření; klik přeletí k měření a vybere ho */
  function sekceJistota() {
    const jt = model.jistotaText(u);
    const senzory = model.nejblizsiSenzory(u, 3);
    const deti = [];
    if (jt) deti.push(el('h3', { class: 'ap-sekce-nadpis', text: 'Jak jisté to je' }), el('p', { class: 'de-jistota', text: jt.charAt(0).toUpperCase() + jt.slice(1) + '.' }));
    deti.push(el('h3', { class: 'ap-sekce-nadpis de-senzory-nadpis' + (jt ? ' de-druhy-nadpis' : ''), text: 'Nejbližší měření' }),
      el('ul', { class: 'ap-skupina de-senzory' }, ...senzory.map(s => el('li', {},
        el('button', { class: 'de-senzor', type: 'button', title: 'Ukázat na mapě', html: IKONA.spendlik, onclick: () => { akce.prelet({ x: s.x, y: s.y }); nastav({ senzor: s.id }); } },
          el('span', { class: 'de-senzor-nazev', text: s.text.nazev }),
          el('span', { class: 'de-senzor-udaj', text: s.text.vzdalenost + ' · ' + s.text.aut }))))));
    return el('section', { class: 'ap-sekce de-jistota-sekce' }, ...deti);
  }

  /* 9: rozkliknutí: co pravidlo nebere v úvahu, širší pásmo odhadu, kolik je tu lamp, odkud je plán města */
  function sekceRozkliky() {
    const T = model.texty;
    const rozklik = (nazev, ...deti) => el('details', { class: 'ap-rozklik' }, el('summary', { text: nazev }), ...deti);
    return el('section', { class: 'ap-sekce de-rozkliky' },
      rozklik('Co pravidlo nebere v úvahu', el('ul', { class: 'de-nebere' }, ...T.nebere.map(t => el('li', { text: t })))),
      u.texty.siroke ? rozklik('Širší pásmo odhadu', el('p', { text: 'Pásmo 10–90' + F.NBSP + '%: ' + u.texty.siroke + F.NBSP + 'aut za pracovní den. Užší pásmo 25–75' + F.NBSP + '% je u čísla nahoře.' })) : null,
      rozklik('Kolik je tu lamp', el('p', { text: T.pasport })),
      T.plan ? rozklik('Odkud je plán města', el('p', { text: T.plan })) : null);
  }

  /* ---------- čas: jen ryska, pár textů; víc až při změně hodiny ---------- */
  function casPosun() {
    if (!vyber || vyber.dalnice || !prvky.ryska) return;
    const t = stav.cas, hd = ((t % 24) + 24) % 24, h = Math.floor(hd);
    prvky.ryska.style.transform = 'translateX(' + (((t - 12) / 24) * 100).toFixed(3) + '%)';
    prvky.rozpis.style.setProperty('--t', ((t - 12) / 24).toFixed(4));            /* ryska v každém pruhu zvlášť (telefon) */
    if (graf && graf.W) {
      const x = (hd / 24) * graf.W, y = graf.Y(naKrivce(hodGraf.hod, hd - 0.5 < 0 ? hd - 0.5 + 24 : hd - 0.5));
      graf.ted.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
      graf.bod.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    }
    /* texty: při svícení stačí po hodinách, přes den po čtvrthodinách (věta o tom, kdy se svítí, nese přesný čas) */
    const sviti = model.pravidlo.sviti(hd), ctvrt = Math.round(t * 4);
    /* hodnota posuvníku pro čtečky: po čtvrthodinách */
    if (ctvrt !== klicCtvrti) {
      klicCtvrti = ctvrt;
      prvky.rozpis.setAttribute('aria-valuenow', ctvrt / 4);
      prvky.rozpis.setAttribute('aria-valuetext', F.cas(ctvrt / 4) + (sviti ? ', plán města ' + F.procenta(r.plan[h]) + ', podle provozu ' + F.procenta(r.provoz[h]) : ', lampy nesvítí'));
    }
    const k = sviti ? 'h' + h : 'q' + ctvrt;
    if (k === klicCasu) return;
    klicCasu = k;
    const p = model.proc(u, t, stav.den, zapasZeStavu(stav));
    prvky.procNadpis.textContent = sviti ? 'Proč teď ' + F.procenta(p.vykon) : 'Proč teď nesvítí';
    prvky.procNadpisTisk.textContent = sviti ? 'Výkon ' + F.vCas(h) + ': ' + F.procenta(p.vykon) : 'Výkon ' + F.vCas(hd) + ': lampy nesvítí';
    prvky.procText.textContent = p.text;
    prvky.procKapacita.textContent = p.kapacita || '';
    /* hlavní věta: „V 19:00 tudy jede 550 aut za hodinu. Lampy tu můžou svítit na 75 %.“ a vedle plán města */
    const kdy = F.vCas(sviti ? h : hd), Kdy = kdy.charAt(0).toUpperCase() + kdy.slice(1);
    if (sviti) {
      const q = r.hod[h], pm = prvky.pasmo;
      const aut = (u.odhad ? 'asi' + F.NBSP + F.auta(q) : F.cislo(Math.round(q))) + F.NBSP + 'aut za hodinu' + (u.texty.smer ? ' ' + u.texty.smer : '')
        + (u.odhad && pm ? ' (nejspíš ' + F.rozsah(pm.od[h], pm.do[h]) + ')' : '');
      const cislo = el('strong', { class: 'de-vykon', text: F.procenta(p.vykon) });
      prvky.odpoved.replaceChildren(Kdy + ' tudy jede ' + aut + '. ',
        el('span', { class: 'de-odpoved-lampy' }, p.vykon < 100 ? 'Lampy tu můžou svítit na ' : 'Lampy tu mají svítit naplno, ', cislo, '.'));
      prvky.plan.replaceChildren(el('span', { class: 'ap-cara ap-studene', 'aria-hidden': 'true' }), 'plán města: ' + F.procenta(r.plan[h]));
      prvky.plan.hidden = false;
    } else {
      prvky.odpoved.replaceChildren(Kdy + ' lampy nesvítí. ', el('span', { class: 'de-odpoved-lampy', text: 'Na pruzích níž vyberte hodinu v noci.' }));
      prvky.plan.hidden = true;
    }
    if (graf && najetaHodina === null) graf.cteni.textContent = cteni(h);
    /* řádek časů přepnutí, který platí teď */
    if (prvky.prepnuti) {
      const vNoci = x => (((x - 12) % 24) + 24) % 24, ted = vNoci(hd);
      let aktivni = null;
      if (sviti) prvky.prepnuti.forEach(p2 => { if (vNoci(p2.cas) <= ted) aktivni = p2; });
      prvky.prepnuti.forEach(p2 => p2.li.toggleAttribute('aria-current', p2 === aktivni));
    }
  }

  /* ---------- pata ---------- */
  let casovacOdkazu = 0;
  async function kopiruj() {
    const url = location.href.split('#')[0] + adresa();
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch (e) {
      const pole = el('textarea', { readonly: true, 'aria-hidden': 'true', style: 'position:fixed;opacity:0;pointer-events:none' });
      pole.value = url; document.body.append(pole); pole.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      pole.remove();
    }
    if (!ok) return;
    odkaz.querySelector('svg').outerHTML = IKONA.fajfka; odkazText.textContent = 'Zkopírováno'; hlaska.textContent = 'Odkaz zkopírován';
    clearTimeout(casovacOdkazu);
    casovacOdkazu = setTimeout(() => { odkaz.querySelector('svg').outerHTML = IKONA.odkaz; odkazText.textContent = 'Odkaz'; hlaska.textContent = ''; }, 1500);
  }
  function stahniCsv() {
    if (!u || (vyber && vyber.dalnice)) return;
    akce.stahni(model.jmenoSouboru('csv', u), model.csvUlice(u), TYP_CSV);
  }

  /* ---------- odkaz na ulici, kterou mapa nezná: věta místo prázdného panelu ---------- */
  function neznama() {
    vyber = null; u = null; r = null; graf = null; hodGraf = null;
    nadpis.textContent = 'Ulice není v mapě'; nadpis.title = ''; nadpis.classList.remove('de-velke');
    popis.textContent = '';
    obsah.replaceChildren(el('div', { class: 'ap-prazdne' }, el('strong', { text: 'Odkaz míří na ulici, kterou mapa nezná.' }),
      el('span', { text: 'Najděte ji v hledání, nebo klepněte na ulici v mapě.' })));
    hlavaText.querySelector('.de-tisk-hlava')?.remove();
    pata.hidden = true;
  }

  /* ---------- překreslení podle stavu ---------- */
  function obnov(jenCas) {
    if (jenCas && klic && ukazano) { if (viditelne) casPosun(); else ceka = true; return; }
    const v = model.vyber(stav);
    if (!v) {
      /* nic nevybráno: obsah zůstane, dokud panel nezajede; okno ho zavře. Neznámý klíč v adrese: věta. */
      if ((stav.ulice || stav.usek >= 0) && viditelne) { if (klic !== 'neznama') neznama(); klic = 'neznama'; ukazano = false; }
      else { klic = null; ukazano = false; }
      return;
    }
    if (!viditelne) { ceka = true; return; }
    ceka = false;
    const zapas = stav.den === 'zapas' ? stav.sport + '@' + stav.zacatek : '';
    const k = [stav.ulice || '', stav.usek, stav.den, zapas, model.verze].join('|');
    if (k !== klic) {
      const jinyVyber = !klic || klic.split('|').slice(0, 2).join('|') !== k.split('|').slice(0, 2).join('|');
      postav(v, ukazano, jinyVyber);
      klic = k; ukazano = true;
    }
    casPosun();
  }

  const JEN_CAS = new Set(['cas', 'hraje', 'rychlost', 'rezim', 'pohled', 'vrstvy', 'senzor']);
  pri((s, z) => {
    if ([...z].every(x => JEN_CAS.has(x))) { if (z.has('cas')) obnov(true); return; }
    obnov(false);
  });
  /* kontejner mimo obrazovku (list na malé zarážce, skrytý) nic nepočítá; dožene se, až bude vidět */
  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver(zaznamy => {
      viditelne = zaznamy[zaznamy.length - 1].isIntersecting;
      if (viditelne && ceka) obnov(false);
    }).observe(kontejner);
  }
  let sirka = 0;
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      const w = graf && graf.plocha.offsetWidth;
      if (graf && w && w !== sirka) { sirka = w; kresliGraf(); }
    }).observe(kontejner);
  }
  /* adresa na papíře odpovídá tomu, co je vidět v okamžiku tisku (čas se mezitím mohl posunout) */
  addEventListener('beforeprint', () => { const a = obsah.querySelector('.de-tisk-adresa'); if (a) a.textContent = location.href.split('#')[0] + adresa(); });
  obnov(false);

  return { obnov: () => obnov(false) };
}
