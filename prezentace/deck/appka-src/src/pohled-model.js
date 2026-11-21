/* Pohled Model: jak model odhaduje provoz tam, kde senzor není, a jak si ho porotce ověří sám.
   Shora: hlavička (nadpis, jedna věta, křížek), tři kroky modelu, zkouška naslepo jako pole 84 světel (najetí, klepnutí, šipky,
   tažení prstem; klik přeletí na mapě a vybere ulici), přesnost z dat, ulice, kde by senzor nejvíc pomohl, zveřejněná předpověď
   pro plánované senzory se stažením a co model neumí. Všechna čísla a věty o provozu dává model (API.md), tady se nic nepočítá.
   Popisné věty o modelu (kroky, rozkliknutí) jsou zatím tady podle zadání 5.5, dokud je nedá model.texty.
   Kreslí se jen do svého kontejneru a jen když je pohled otevřený. Překresluje se při změně pravidla (model.verze), vybrané ulice
   a vrstvy plánovaných senzorů; změna času ho nezajímá. */
import * as F from './format.js';
import { TYP_CSV } from './export.js';

const IKONA = {
  krizek: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  stahnout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',
  spendlik: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
};
const PRVNICH_ULIC = 6;        /* kolik ulic „kde by senzor pomohl“ je vidět před rozbalením */
const PRIKLADU = 3;            /* kolik plánovaných míst ukázat jako příklad */
/* jas a velikost světla podle změřeného provozu (logaritmicky, jako snímek 07): jen vzhled, žádné číslo se z toho neukazuje */
const jasSvetla = aut => Math.max(0.12, Math.min(1, (Math.log10(Math.max(100, aut)) - 2) / (Math.log10(18000) - 2)));
const redukce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(znacka, trida, text) {
  const e = document.createElement(znacka);
  if (trida) e.className = trida;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
function tlacitko(trida, text, ikona) {
  const b = el('button', trida); b.type = 'button';
  if (ikona) b.innerHTML = ikona;
  if (text) b.append(text);
  return b;
}
function sekce(id, nadpis) {
  const s = el('section', 'ap-sekce'); s.setAttribute('aria-labelledby', id);
  const h = el('h3', 'ap-sekce-nadpis', nadpis); h.id = id;
  s.appendChild(h);
  return s;
}
/* prolnutí obsahu na místě (150 ms), při omezeném pohybu nic */
function prolni(e) { if (!redukce() && e.animate) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease' }); }

export function pripojPohledModel(kontejner, app) {
  const { model, stav, nastav, pri, akce } = app;

  /* ---------- hlavička ---------- */
  const hlava = el('header', 'ap-panel-hlava');
  const titul = el('div');
  const nadpis = el('h2', 'ap-nadpis', 'Model provozu'); nadpis.id = 'mo-nadpis'; nadpis.tabIndex = -1;
  const uvod = el('p', 'mo-uvod', 'Kde senzor je, měříme. Kde není, dopočítá to model.');
  titul.append(nadpis, uvod);
  const zavrit = tlacitko('ap-ikona ap-kulata', '', IKONA.krizek); zavrit.setAttribute('aria-label', 'Zavřít pohled Model');
  zavrit.addEventListener('click', () => nastav({ pohled: 'mapa' }));
  hlava.append(titul, zavrit);
  const telo = el('div', 'ap-panel-telo mo-telo');
  kontejner.replaceChildren(hlava, telo);
  /* vlasová linka pod hlavičkou, jen když obsah zajede pod ni */
  telo.addEventListener('scroll', () => hlava.classList.toggle('mo-pod-hlavou', telo.scrollTop > 2), { passive: true });

  let postaveno = false, verze = -1, vybranaUlice, vrstvaPlan;
  let naslepo, svetla = [], pole, cteni, vybrane = -1, najete = -1;
  let seznamUlic, rozbalit, vseUlice = false, spinac, priklady;

  /* ---------- tři kroky ---------- */
  function postavKroky() {
    const p = model.pocty;
    const s = sekce('mo-kroky-nadpis', 'Jak model odhaduje provoz');
    const ol = el('ol', 'mo-kroky');
    [
      [F.cislo(p.useku), 'úseků ulic v mapě', 'U každého víme, kam vede, kolik má pruhů a co je kolem.'],
      [F.cislo(p.senzoru), 'měřených míst', 'Na nich se model naučil, kolik aut kde jezdí.'],
      [F.cislo(p.ulic), 'ulic s rozpisem', ['Auta za den →', 'po hodinách →', 'rozpis pro lampy.'].map(k => k.replaceAll(' ', F.NBSP)).join(' ')],
    ].forEach(([cislo, popisek, veta]) => {
      const li = el('li', 'mo-krok');
      const hlavicka = el('div', 'mo-krok-cislo');
      hlavicka.append(el('span', 'ap-cislo ap-stredni', cislo), el('span', 'ap-popisek', popisek));
      li.append(hlavicka, el('p', 'mo-krok-veta', veta));
      ol.appendChild(li);
    });
    s.appendChild(ol);
    return s;
  }

  /* ---------- zkouška naslepo: pole světel ---------- */
  function popisMista(m) {
    return m.nazev + ', ' + m.druh + '. ' + m.text.zmereno + ', ' + m.text.odhad + ' aut za den. ' + (m.trefa ? 'Model zařadil správně.' : 'Model se spletl.');
  }
  function postavNaslepo() {
    naslepo = model.naslepo();
    const s = sekce('mo-naslepo-nadpis', 'Zkouška naslepo');
    s.classList.add('mo-naslepo');

    const vysledek = el('div', 'mo-vysledek');
    const cislo = el('p', 'ap-cislo mo-skore');
    cislo.append(el('span', 'ap-jadro', F.cislo(naslepo.tref)), el('span', 'mo-z', F.NBSP + 'z' + F.NBSP + F.cislo(naslepo.celkem)));
    const veta = el('p', 'mo-vysledek-veta');
    veta.append(el('strong', '', 'ulic zařadil model správně jako rušnou, nebo klidnou'),
      ' (od' + F.NBSP + F.cislo(naslepo.hranice) + F.NBSP + 'aut za den), aniž místo nebo cokoli do 300' + F.NBSP + 'm kolem předtím viděl.');
    vysledek.append(cislo, veta);

    pole = el('div', 'mo-svetla');
    pole.setAttribute('role', 'listbox'); pole.tabIndex = 0;
    pole.setAttribute('aria-label', 'Zkouška naslepo: ' + F.cislo(naslepo.celkem) + ' měřených míst od nejrušnějšího. Šipkami vyberte místo, Enter ho ukáže na mapě.');
    svetla = naslepo.mista.map((m, i) => {
      const b = el('div', 'mo-svetlo');
      b.id = 'mo-svetlo-' + i; b.dataset.i = i;
      b.setAttribute('role', 'option'); b.setAttribute('aria-selected', 'false');
      b.setAttribute('aria-label', popisMista(m));
      b.style.setProperty('--v', jasSvetla(m.zmereno).toFixed(3));
      b.style.setProperty('--i', i);
      if (m.trefa) b.dataset.trefa = '';
      return b;
    });
    pole.append(...svetla);

    cteni = el('div', 'mo-cteni');
    s.append(vysledek, pole, cteni);
    postavCteni();
    ovladaniPole();
    ukazMisto();
    return s;
  }

  /* čtení pod polem: vybrané nebo najeté místo, jinak legenda. Prvky vzniknou jednou a jen se přepisují (pevná výška, nic
     neposkočí, zaměřené tlačítko „Na mapě“ se při najetí myší neztratí). */
  let ctLegenda, ctMisto, ctJmeno, ctDruh, ctNaMape, ctZmereno, ctOdhad, ctVerdikt;
  function postavCteni() {
    ctLegenda = el('div', 'mo-legenda');
    const r1 = el('p', 'mo-legenda-radek');
    r1.append(el('i', 'mo-znacka'), 'model zařadil správně', el('i', 'mo-znacka mo-netrefa'), 'spletl se');
    ctLegenda.append(r1, el('p', 'ap-popisek', 'Každé světlo je jedno měřené místo, od nejrušnějšího; větší světlo, víc aut.'));
    ctMisto = el('div', 'mo-misto');
    const hlavicka = el('div', 'mo-cteni-hlava'), jm = el('p', 'mo-cteni-nazev');
    ctJmeno = el('strong'); ctDruh = el('span', 'mo-tlumene');
    jm.append(ctJmeno, ctDruh);
    ctNaMape = tlacitko('ap-tlacitko ap-male mo-na-mape', 'Na mapě', IKONA.spendlik);
    ctNaMape.addEventListener('click', () => { if (vybrane >= 0) proved(vybrane); });
    hlavicka.append(jm, ctNaMape);
    const cisla = el('p', 'mo-cteni-cisla');
    ctZmereno = el('span'); ctOdhad = el('span', 'ap-odhad'); ctVerdikt = el('span');
    cisla.append(el('i', 'ap-cara'), ctZmereno, el('span', 'mo-tlumene', ' · '), el('i', 'ap-cara ap-prerusovana'), ctOdhad,
      el('span', 'mo-tlumene mo-oddel', ' · '), ctVerdikt);
    ctMisto.append(hlavicka, cisla);
    cteni.append(ctLegenda, ctMisto);
  }
  function ukazMisto() {
    const a = najete >= 0 ? najete : vybrane;
    svetla.forEach((b, i) => { b.classList.toggle('je-aktivni', i === a); b.setAttribute('aria-selected', i === vybrane ? 'true' : 'false'); });
    if (vybrane >= 0) pole.setAttribute('aria-activedescendant', svetla[vybrane].id); else pole.removeAttribute('aria-activedescendant');
    ctLegenda.hidden = a >= 0; ctMisto.hidden = a < 0;
    if (a < 0) return;
    const m = naslepo.mista[a];
    ctJmeno.textContent = m.nazev;
    ctDruh.textContent = ' · ' + m.druh;
    ctZmereno.textContent = F.NBSP + m.text.zmereno;
    ctOdhad.textContent = F.NBSP + m.text.odhad + F.NBSP + 'aut za den';
    ctVerdikt.textContent = m.trefa ? 'zařadil správně' : 'spletl se';
    ctVerdikt.className = 'mo-verdikt ' + (m.trefa ? 'mo-trefa' : 'mo-tlumene');
    /* „Na mapě“ jen u vybraného místa (klik, klávesnice, prst); při najetí myší jen čtení, místo pro tlačítko zůstane */
    const lzeNaMapu = a === vybrane && najete < 0 && (m.x !== null || !!m.klic);
    ctNaMape.classList.toggle('je-skryte', !lzeNaMapu);
    ctNaMape.disabled = !lzeNaMapu;
    ctNaMape.setAttribute('aria-label', 'Ukázat ' + m.nazev + ' na mapě');
  }

  /* klik, Enter nebo druhé klepnutí: vybere ulici místa a přeletí k němu */
  function proved(i) {
    const m = naslepo.mista[i];
    if (m.klic) nastav({ ulice: m.klic, usek: -1 });
    if (m.x !== null && m.y !== null) akce.prelet({ x: m.x, y: m.y });
  }

  function ovladaniPole() {
    const podBodem = e => {
      const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest ? t.closest('.mo-svetlo') : null;
      return b && pole.contains(b) ? +b.dataset.i : -1;
    };
    /* myš: najetí ukáže, klik provede */
    pole.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') { const i = podBodem(e); if (i !== najete) { najete = i; ukazMisto(); } return; }
      if (!dotyk || dotyk.id !== e.pointerId) return;
      if (Math.abs(e.clientX - dotyk.x) + Math.abs(e.clientY - dotyk.y) > 10) dotyk.posun = true;
      const i = podBodem(e);
      if (i >= 0 && i !== vybrane) { vybrane = i; ukazMisto(); }
    });
    pole.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && najete >= 0) { najete = -1; ukazMisto(); } });
    pole.addEventListener('click', e => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const i = podBodem(e); if (i < 0) return;
      vybrane = i; najete = i; ukazMisto(); proved(i);
    });
    /* prst: dotyk ukáže místo pod prstem, tažení vodorovně přejíždí po světlech (svislý pohyb roluje list),
       druhé klepnutí na totéž světlo ho ukáže na mapě (nebo tlačítko „Na mapě“ pod polem) */
    let dotyk = null;
    pole.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      const i = podBodem(e);
      dotyk = { id: e.pointerId, x: e.clientX, y: e.clientY, posun: false, bylo: vybrane };
      if (i >= 0 && i !== vybrane) { vybrane = i; ukazMisto(); }
    });
    pole.addEventListener('pointerup', e => {
      if (!dotyk || dotyk.id !== e.pointerId) return;
      const i = podBodem(e), d = dotyk; dotyk = null;
      if (!d.posun && i >= 0 && i === d.bylo) proved(i);
    });
    pole.addEventListener('pointercancel', () => { dotyk = null; });
    /* klávesnice: šipky po řádcích a sloupcích, Home a End, Enter nebo mezerník ukáže na mapě */
    pole.addEventListener('keydown', e => {
      const n = svetla.length, sloupcu = Math.max(1, parseInt(getComputedStyle(pole).getPropertyValue('--sloupcu'), 10) || 14);
      let i = vybrane < 0 ? 0 : vybrane;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (vybrane >= 0) proved(vybrane); return; }
      if (e.key === 'ArrowRight') i = Math.min(n - 1, i + 1);
      else if (e.key === 'ArrowLeft') i = Math.max(0, i - 1);
      else if (e.key === 'ArrowDown') i = Math.min(n - 1, i + sloupcu);
      else if (e.key === 'ArrowUp') i = Math.max(0, i - sloupcu);
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = n - 1;
      else return;
      e.preventDefault(); e.stopPropagation();     /* šipky jinak posouvají čas noci */
      najete = -1; vybrane = i; ukazMisto();
    });
    pole.addEventListener('focus', () => { if (vybrane < 0 && pole.matches(':focus-visible')) { vybrane = 0; ukazMisto(); } });
  }

  /* ---------- přesnost (jen z dat) ---------- */
  function postavPresnost() {
    const s = sekce('mo-presnost-nadpis', 'Jak přesné to je');
    const t = el('table', 'ap-tabulka mo-tabulka');
    t.setAttribute('aria-labelledby', 'mo-presnost-nadpis');
    const thead = el('thead'), hr = el('tr');
    const th1 = el('th', '', 'Kde'), th2 = el('th', 'ap-c', 'Typická chyba');
    th1.scope = 'col'; th2.scope = 'col';
    hr.append(th1, th2); thead.appendChild(hr);
    const tb = el('tbody');
    model.presnost().forEach(r => {
      const tr = el('tr'), kde = el('td'), ch = el('td', 'ap-c', r.chyba);
      /* plná čára = se senzorem (měření), přerušovaná = bez senzoru (odhad), jako na mapě */
      const mereno = /^se senzorem/.test(r.kde);
      const radek = el('span', 'mo-kde');
      radek.append(el('i', mereno ? 'ap-cara' : 'ap-cara ap-prerusovana'), el('span', '', r.kde));
      kde.appendChild(radek);
      if (r.pozn) kde.appendChild(el('span', 'mo-pozn', r.pozn));
      tr.append(kde, ch); tb.appendChild(tr);
    });
    t.append(thead, tb);
    s.appendChild(t);
    return s;
  }

  /* ---------- kde by senzor nejvíc pomohl (mění se s pravidlem) ---------- */
  function postavPomuze() {
    const s = sekce('mo-pomuze-nadpis', 'Kde by senzor nejvíc pomohl');
    s.appendChild(el('p', 'mo-veta', 'Ulice, kde rozpis závisí na přesném čísle, od nejdelší.'));
    seznamUlic = el('ul', 'ap-skupina mo-seznam');
    seznamUlic.setAttribute('aria-labelledby', 'mo-pomuze-nadpis');
    rozbalit = tlacitko('ap-tlacitko ap-tiche mo-rozbalit', '');
    rozbalit.addEventListener('click', () => { vseUlice = !vseUlice; vyplnPomuze(false); if (!vseUlice) rozbalit.focus(); });
    s.append(seznamUlic, rozbalit);
    return s;
  }
  function vyplnPomuze(prolnout) {
    const vse = model.kdePomuzeSenzor();
    const vidno = vseUlice ? vse : vse.slice(0, PRVNICH_ULIC);
    seznamUlic.replaceChildren(...vidno.map(p => {
      const li = el('li');
      const b = tlacitko('mo-radek mo-dal', '');
      b.dataset.klic = p.ulice.klic;
      const jm = el('span', 'mo-radek-jmeno', p.ulice.jmeno);
      const dl = el('span', 'mo-radek-hodnota', p.delkaText);
      const pod = el('span', 'mo-radek-pod');
      pod.append(el('span', 'mo-bez-zalomeni', p.ulice.texty.aut + F.NBSP + 'aut za den'));
      if (p.planovany) pod.append(el('span', 'mo-tlumene mo-oddel', ' · '), el('span', 'mo-radek-plan', 'město tu senzor už plánuje'));
      b.append(jm, dl, pod);
      b.addEventListener('click', () => nastav({ ulice: p.ulice.klic, usek: -1 }));
      li.appendChild(b);
      return li;
    }));
    if (!vse.length) seznamUlic.replaceChildren(el('li', 'mo-prazdno', 'S tímhle pravidlem nezávisí rozpis nikde na přesném čísle.'));
    rozbalit.hidden = vse.length <= PRVNICH_ULIC;
    rozbalit.textContent = vseUlice ? 'Ukázat méně' : 'Ukázat všech ' + F.cislo(vse.length);
    rozbalit.setAttribute('aria-expanded', vseUlice ? 'true' : 'false');
    oznacUlici();
    if (prolnout) prolni(seznamUlic);
  }
  function oznacUlici() {
    if (!seznamUlic) return;
    seznamUlic.querySelectorAll('.mo-radek').forEach(b => {
      if (b.dataset.klic && b.dataset.klic === stav.ulice) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }

  /* ---------- zveřejněná předpověď pro plánované senzory ---------- */
  function postavPredpoved() {
    const pocet = model.pocty.planovanych;
    const s = sekce('mo-predpoved-nadpis', 'Zveřejněná předpověď');
    const hlavicka = el('div', 'mo-predpoved-hlava');
    hlavicka.append(el('span', 'ap-cislo ap-stredni', F.cislo(pocet)), el('span', 'ap-popisek', 'míst, kde město senzor teprve plánuje'));
    const veta = el('p', 'mo-veta', 'Pro každé jsme předem zveřejnili odhad s pásmem. Až tu senzor začne měřit, porovnejte.');
    priklady = el('ul', 'ap-skupina mo-seznam mo-priklady');
    priklady.setAttribute('aria-label', 'Příklady předpovědi');
    const ovl = el('div', 'mo-predpoved-akce');
    const stahnout = tlacitko('ap-tlacitko ap-hlavni', 'Stáhnout všech ' + F.cislo(pocet) + ' (CSV)', IKONA.stahnout);
    stahnout.addEventListener('click', () => akce.stahni(model.jmenoSouboru('planovane'), model.csvPlanovane(), TYP_CSV));
    const radek = el('label', 'ap-zaskrtni mo-vrstva');
    spinac = el('input', 'ap-spinac'); spinac.type = 'checkbox'; spinac.setAttribute('role', 'switch');
    spinac.checked = !!stav.vrstvy.planovane;
    spinac.addEventListener('change', () => nastav({ vrstvy: { planovane: spinac.checked } }));
    radek.append(spinac, el('span', '', 'Plánované senzory na mapě'));
    ovl.append(stahnout, radek);
    s.append(hlavicka, veta, priklady, ovl);
    return s;
  }
  /* příklady: model.planovane() při prvním volání hledá ulici ke 103 místům (~0,1 s), proto až po prvním snímku pohledu */
  function vyplnPriklady() {
    model.planovane().slice(0, PRIKLADU).forEach(p => {
      const li = el('li'), b = tlacitko('mo-radek mo-dal', '');
      b.append(el('span', 'mo-radek-jmeno', p.nazev), el('span', 'mo-radek-pod', p.text));
      b.setAttribute('aria-label', p.nazev + ': ' + p.text + '. Ukázat na mapě.');
      b.addEventListener('click', () => { nastav({ vrstvy: { planovane: true } }); akce.prelet({ x: p.x, y: p.y }); });
      li.appendChild(b); priklady.appendChild(li);
    });
  }

  /* ---------- co model neumí, jak počítá ---------- */
  function rozklik(nazev, odstavce) {
    const d = el('details', 'ap-rozklik');
    d.appendChild(el('summary', '', nazev));
    odstavce.forEach(t => d.appendChild(el('p', '', t)));
    return d;
  }
  function postavMeze() {
    const s = el('section', 'ap-sekce mo-meze'); s.setAttribute('aria-label', 'Podrobnosti o modelu');
    s.append(
      rozklik('Co model neumí a kde se plete', [
        'Na malých ulicích se plete o desítky procent. Proto tam nerozhoduje číslo, ale zařazení: pod 3' + F.NBSP + '000 aut za den se netlumí vůbec.',
        'Největší silnice model podhodnocuje, tam bereme sčítání ŘSD.',
      ]),
      rozklik('Jak model počítá', [
        'Průměr pěti různých modelů (lasso, Huberova regrese, náhodný les, extra trees, gradient boosting), asi 50 vstupů. Neuronová síť to není, na 120 měřených míst by se přeučila.',
        'Zkouška: vynecháme místo a všechno do 300' + F.NBSP + 'm a necháme ho odhadnout.',
      ]),
      rozklik('Z čeho model vychází', [
        'Senzorická síť města, detektory u semaforů, celostátní sčítání ŘSD 2025, OpenStreetMap (síť, budovy, obchody, parkoviště, MHD), mikrozóny (obyvatelé), kalendář akcí a počasí, data mobilního operátora o dojížďce (licencovaná, v aplikaci nejsou, jen výsledek).',
      ]),
    );
    return s;
  }

  /* ---------- sestavení a obnova ---------- */
  function postav() {
    telo.replaceChildren(postavKroky(), postavNaslepo(), postavPresnost(), postavPomuze(), postavPredpoved(), postavMeze());
    postaveno = true;
    /* světla se při prvním otevření rozsvítí vlnou od nejrušnějšího (jen průhlednost, 0,7 s; při omezeném pohybu hned) */
    if (!redukce()) { pole.classList.add('mo-nabeh'); setTimeout(() => pole.classList.remove('mo-nabeh'), 1200); }
    requestAnimationFrame(() => setTimeout(vyplnPriklady, 0));
  }
  function obnov() {
    if (stav.pohled !== 'model') return;            /* zavřený pohled nic nepočítá ani nekreslí */
    if (!postaveno) postav();
    if (model.verze !== verze) { const prvni = verze < 0; verze = model.verze; vyplnPomuze(!prvni); }
    if (stav.ulice !== vybranaUlice) { vybranaUlice = stav.ulice; oznacUlici(); }
    if (stav.vrstvy.planovane !== vrstvaPlan) { vrstvaPlan = stav.vrstvy.planovane; spinac.checked = !!vrstvaPlan; }   /* spinac vzniká v postav() */
  }
  pri((s, z) => {
    if (z.size === 1 && (z.has('cas') || z.has('hraje'))) return;   /* čas noci tenhle pohled neukazuje */
    obnov();
  });
  obnov();
}
