/* Pohled Model: jak model odhaduje provoz tam, kde senzor není, a jak si ho porotce ověří sám.
   Hlavička je jen nadpis a křížek; v těle shora: úvodní věta, zkouška naslepo (číslo, čtení vybraného místa, pole 84 světel,
   legenda), zveřejněná předpověď pro plánované senzory se stažením, tři kroky modelu, přesnost z dat, ulice, kde by senzor
   nejvíc pomohl, a co model neumí. Pořadí je všude stejné: na telefonu je tak na střední výšce listu vidět výsledek zkoušky.
   Čtení stojí nad polem (prst ho nezakryje, na telefonu je vidět) a má pevnou výšku, takže pole při výběru neposkočí.
   Ovládání pole: myš najetím ukáže a klikem ukáže na mapě; prst klepnutím nebo tažením do strany vybere (svislý tah roluje
   list a nic nevybere), na mapu vede tlačítko „Na mapě“; klávesnice šipkami vybírá, Enter ukáže na mapě.
   Všechna čísla a věty o provozu dává model (API.md), tady se nic nepočítá. Popisné věty o modelu (kroky, rozkliknutí) jsou
   tady podle zadání 5.5, dokud je nedá model.texty.
   Kreslí se jen do svého kontejneru a jen když je pohled otevřený. Překresluje se při změně pravidla (model.verze), vybrané
   ulice nebo úseku a vrstvy plánovaných senzorů; změna času ho nezajímá. */
import * as F from './format.js';
import { TYP_CSV } from './export.js';

const IKONA = {
  krizek: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  stahnout: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',
  spendlik: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
};
const PRVNICH_ULIC = 6;        /* kolik ulic „kde by senzor pomohl“ je vidět před rozbalením */
const PRIKLADU = 3;            /* kolik plánovaných míst ukázat jako příklad */
const TADY_DO = 60;            /* m: plánovaný senzor téže ulice blíž než tohle je „tady“, jinak se píše jeho jméno a vzdálenost */
/* jas a velikost světla podle změřeného provozu (logaritmicky, jako snímek 07): jen vzhled, žádné číslo se z toho neukazuje */
const jasSvetla = aut => Math.max(0.12, Math.min(1, (Math.log10(Math.max(100, aut)) - 2) / (Math.log10(18000) - 2)));
const redukce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const NBSP = F.NBSP;
/* vlastní věty pohledu: jednopísmenná předložka nebo spojka nezůstane na konci řádku (česká typografie) */
const cz = t => t.replace(/(^|[\s(])([aiouvkszAIOUVKSZ]) /g, '$1$2' + NBSP);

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
/* text z modelu rozdělený u čárek do nezalomitelných kusů: láme se jen za čárkou, nikdy v rozsahu „1 200–3 300“ */
function poCarkach(text) {
  const f = document.createDocumentFragment(), kusy = String(text).split(', ');
  kusy.forEach((k, i) => {
    f.append(el('span', 'ap-bez-zalomeni mo-kus', k + (i < kusy.length - 1 ? ',' : '')));
    if (i < kusy.length - 1) f.append(' ');
  });
  return f;
}
/* značka odhadu před číslem v řádku seznamu: přerušovaná čára (měření má plnou), pro čtečku skrytá, slovo „asi“ nese text */
function znakOdhadu() { const i = el('i', 'ap-cara ap-prerusovana mo-znak-odhad'); i.setAttribute('aria-hidden', 'true'); return i; }
/* prolnutí obsahu na místě (150 ms), při omezeném pohybu nic */
function prolni(e) { if (!redukce() && e.animate) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease' }); }
/* až bude prohlížeč volný (nejpozději za limit): těžší výpočet nesmí brzdit vyjetí panelu a vlnu světel */
const az = (fn, limit) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: limit }) : setTimeout(fn, Math.min(limit, 900)));

export function pripojPohledModel(kontejner, app) {
  const { model, stav, nastav, pri, akce } = app;

  /* ---------- hlavička: jen nadpis a křížek (úvodní věta roluje s obsahem jako v pohledu Město) ---------- */
  const hlava = el('header', 'ap-panel-hlava');
  const nadpis = el('h2', 'ap-nadpis', 'Model provozu'); nadpis.id = 'mo-nadpis'; nadpis.tabIndex = -1;
  const zavrit = tlacitko('ap-ikona ap-kulata', '', IKONA.krizek); zavrit.setAttribute('aria-label', 'Zavřít pohled Model');
  zavrit.addEventListener('click', () => nastav({ pohled: 'mapa' }));
  hlava.append(nadpis, zavrit);
  const telo = el('div', 'ap-panel-telo mo-telo');
  kontejner.replaceChildren(hlava, telo);
  /* vlasová linka pod hlavičkou, jen když obsah zajede pod ni */
  telo.addEventListener('scroll', () => {
    const pod = telo.scrollTop > 2;
    if (hlava.classList.contains('mo-pod-hlavou') !== pod) hlava.classList.toggle('mo-pod-hlavou', pod);
  }, { passive: true });

  let postaveno = false, verze = -1, vyberKlic, vrstvaPlan;
  let naslepo, svetla = [], pole, vybrane = 0, najete = -1;
  let sekcePomuze, seznamUlic, rozbalit, vseUlice = false, spinac, priklady, kostry = [], prikladyCekaji = false;

  /* ---------- zkouška naslepo ---------- */
  function popisMista(m) {
    /* pro čtečku: jméno, změřeno a věta modelu „kdyby tu senzor nebyl…“ (ta říká i odhad, pásmo a zařazení) */
    const zaklad = m.nazev + '. ' + m.text.zmereno + NBSP + 'aut za den. ';
    return zaklad + (m.veta ? m.veta : 'Odhad naslepo asi ' + F.auta(m.odhad) + NBSP + 'aut za den. ' + (m.trefa ? 'Model zařadil správně.' : 'Model se spletl.'));
  }
  function postavNaslepo() {
    naslepo = model.naslepo();
    const s = sekce('mo-naslepo-nadpis', 'Zkouška naslepo');
    s.classList.add('mo-naslepo');

    const vysledek = el('div', 'mo-vysledek');
    const cislo = el('p', 'ap-cislo mo-skore');
    cislo.append(el('span', 'ap-jadro', F.cislo(naslepo.tref)), el('span', 'mo-z', NBSP + 'z' + NBSP + F.cislo(naslepo.celkem)));
    const veta = el('p', 'mo-vysledek-veta');
    veta.append(el('strong', '', 'ulic zařadil model správně jako rušnou, nebo klidnou'),
      ' (od' + NBSP + F.cislo(naslepo.hranice) + NBSP + 'aut za den), aniž místo nebo cokoli do 300' + NBSP + 'm kolem předtím viděl.');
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

    /* legenda stojí stále pod polem (výběr ji neschová) */
    const legenda = el('div', 'mo-legenda');
    const r1 = el('p', 'mo-legenda-radek');
    r1.append(el('i', 'mo-znacka'), 'model zařadil správně', el('i', 'mo-znacka mo-netrefa'), 'spletl se');
    legenda.append(r1, el('p', 'ap-popisek', 'Každé světlo je jedno měřené místo, od nejrušnějšího; větší světlo, víc aut. Vyberte kterékoli.'));

    s.append(vysledek, postavCteni(), pole, legenda);
    ovladaniPole();
    ukazMisto();
    return s;
  }

  /* čtení nad polem: jméno a verdikt, dvě čísla vedle sebe (změřeno plnou čarou, odhad přerušovanou) a věta modelu „kdyby tu
     senzor nebyl…“. Prvky vzniknou jednou a jen se přepisují; výška je pevná, nic neposkočí. Na začátku je vybrané první
     (nejrušnější) místo, takže čtení není nikdy prázdné. */
  let ctJmeno, ctVerdikt, ctNaMape, ctZmereno, ctOdhad, ctVeta;
  function postavCteni() {
    const cteni = el('div', 'mo-cteni');
    if (naslepo.mista.some(m => m.veta)) cteni.classList.add('mo-s-vetou');
    const hlavicka = el('div', 'mo-cteni-hlava'), jm = el('p', 'mo-cteni-nazev');
    ctJmeno = el('strong'); ctVerdikt = el('span', 'mo-cteni-verdikt');
    jm.append(ctJmeno, ctVerdikt);
    ctNaMape = tlacitko('ap-tlacitko mo-na-mape', 'Na mapě', IKONA.spendlik);
    ctNaMape.addEventListener('click', () => proved(vybrane));
    hlavicka.append(jm, ctNaMape);
    const udaj = (tridaCisla, tridaCary, popis) => {
      const d = el('div', 'mo-udaj'), n = el('p', 'ap-cislo ap-maly ' + tridaCisla), p = el('p', 'ap-popisek');
      p.append(el('i', tridaCary), popis);
      d.append(n, p);
      return [d, n];
    };
    const [z, zc] = udaj('mo-zmereno', 'ap-cara', 'změřeno, aut za den');
    const [o, oc] = udaj('ap-odhad', 'ap-cara ap-prerusovana', 'odhad naslepo');
    ctZmereno = zc; ctOdhad = oc;
    const cisla = el('div', 'mo-cteni-cisla'); cisla.append(z, o);
    ctVeta = el('p', 'mo-cteni-veta');
    cteni.append(hlavicka, cisla, ctVeta);
    return cteni;
  }
  function ukazMisto() {
    const a = najete >= 0 ? najete : vybrane;
    svetla.forEach((b, i) => {
      const aktivni = i === a, vybr = i === vybrane ? 'true' : 'false';
      if (b.classList.contains('je-aktivni') !== aktivni) b.classList.toggle('je-aktivni', aktivni);
      if (b.getAttribute('aria-selected') !== vybr) b.setAttribute('aria-selected', vybr);
    });
    pole.setAttribute('aria-activedescendant', svetla[vybrane].id);
    const m = naslepo.mista[a];
    ctJmeno.textContent = m.nazev;
    ctVerdikt.textContent = m.trefa ? 'model zařadil správně' : 'model se spletl';
    ctVerdikt.classList.toggle('mo-trefa', !!m.trefa);
    ctZmereno.textContent = F.auta(m.zmereno);
    ctOdhad.textContent = 'asi' + NBSP + F.auta(m.odhad);
    ctVeta.textContent = m.veta || '';
    /* „Na mapě“ patří k vybranému místu; při najetí myší na jiné světlo se jen schová (nevypne se a zaměřené zůstane vidět) */
    const vid = a === vybrane || document.activeElement === ctNaMape;
    ctNaMape.classList.toggle('je-skryte', !vid);
    ctNaMape.setAttribute('aria-label', 'Ukázat ' + naslepo.mista[vybrane].nazev + ' na mapě');
  }

  /* klik myší, Enter nebo „Na mapě“: vybere úsek u senzoru (stejně jako odkaz #usek=3292, detail ukáže totéž číslo jako
     světlo); místo bez úseku jen ukáže na mapě a zruší starý výběr, aby detail neukazoval jinou ulici */
  function proved(i) {
    const m = naslepo.mista[i];
    if (m.usek >= 0) {
      if (stav.ulice === null && stav.usek === m.usek) akce.prelet({ x: m.x, y: m.y });   /* už vybrané: jen znovu přeletět */
      else nastav({ ulice: null, usek: m.usek, senzor: null });
      return;
    }
    nastav({ ulice: null, usek: -1, senzor: null });
    if (m.x !== null && m.y !== null) akce.prelet({ x: m.x, y: m.y });
  }

  function ovladaniPole() {
    const podBodem = e => {
      const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest ? t.closest('.mo-svetlo') : null;
      return b && pole.contains(b) ? +b.dataset.i : -1;
    };
    const vyber = i => { if (i >= 0 && i !== vybrane) { vybrane = i; ukazMisto(); } };
    /* Typ ukazatele se bere z pointerdown: Safari na iPhonu posílá click po klepnutí jako „mouse“ (WebKit 282988).
       Klik bez pointerdown (klávesnice, čtečka) projde jako klik myší. */
    let typ = '', dotyk = null;
    pole.addEventListener('pointerdown', e => {
      typ = e.pointerType || '';
      if (typ === 'mouse') return;
      dotyk = { id: e.pointerId, x: e.clientX, y: e.clientY, tah: false, posun: false };
    });
    pole.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') { const i = podBodem(e); if (i !== najete) { najete = i; ukazMisto(); } return; }
      if (!dotyk || dotyk.id !== e.pointerId) return;
      const dx = Math.abs(e.clientX - dotyk.x), dy = Math.abs(e.clientY - dotyk.y);
      if (!dotyk.tah && dx > 10 && dx > dy) dotyk.tah = true;          /* tažení do strany přejíždí po světlech */
      if (dotyk.tah) vyber(podBodem(e)); else if (dx + dy > 10) dotyk.posun = true;
    });
    pole.addEventListener('pointerup', e => {
      if (!dotyk || dotyk.id !== e.pointerId) return;
      const d = dotyk; dotyk = null;
      if (!d.tah && !d.posun) vyber(podBodem(e));                     /* klepnutí bez posunu vybere */
    });
    pole.addEventListener('pointercancel', () => { dotyk = null; typ = ''; });   /* list začal rolovat: nic se nevybere */
    pole.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && najete >= 0) { najete = -1; ukazMisto(); } });
    pole.addEventListener('click', e => {
      const dotykem = typ !== '' && typ !== 'mouse'; typ = '';
      if (dotykem) return;
      const b = e.target && e.target.closest ? e.target.closest('.mo-svetlo') : null;
      if (!b || !pole.contains(b)) return;
      const i = +b.dataset.i;
      vybrane = i; ukazMisto(); proved(i);
    });
    /* klávesnice: šipky po řádcích a sloupcích (na kraji výběr stojí), Home a End, Enter nebo mezerník ukáže na mapě */
    pole.addEventListener('keydown', e => {
      const n = svetla.length, sloupcu = Math.max(1, parseInt(getComputedStyle(pole).getPropertyValue('--sloupcu'), 10) || 14);
      let i = vybrane;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); proved(vybrane); return; }
      if (e.key === 'ArrowRight') i = Math.min(n - 1, i + 1);
      else if (e.key === 'ArrowLeft') i = Math.max(0, i - 1);
      else if (e.key === 'ArrowDown') { if (i + sloupcu < n) i += sloupcu; }
      else if (e.key === 'ArrowUp') { if (i - sloupcu >= 0) i -= sloupcu; }
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = n - 1;
      else return;
      e.preventDefault(); e.stopPropagation();     /* šipky jinak posouvají čas noci */
      najete = -1; vybrane = i; ukazMisto();
    });
    ctNaMape.addEventListener('blur', () => { if (najete >= 0 && najete !== vybrane) ukazMisto(); });
  }

  /* ---------- zveřejněná předpověď pro plánované senzory ---------- */
  function postavPredpoved() {
    const pocet = model.pocty.planovanych;
    const s = sekce('mo-predpoved-nadpis', 'Zveřejněná předpověď');
    const hlavicka = el('div', 'mo-predpoved-hlava');
    hlavicka.append(el('span', 'ap-cislo ap-stredni', F.cislo(pocet)), el('span', 'ap-popisek', 'míst, kde město senzor teprve plánuje'));
    const veta = el('p', 'mo-veta', cz('Pro každé jsme předem zveřejnili odhad s pásmem. Až tu senzor začne měřit, porovnejte.'));
    priklady = el('ul', 'ap-skupina mo-seznam mo-priklady');
    priklady.setAttribute('aria-label', 'Příklady předpovědi a vrstva na mapě');
    /* místo pro příklady drží kostra stejného tvaru, dokud model nespočítá plánovaná místa (viz vyplnPriklady) */
    kostry = Array.from({ length: PRIKLADU }, () => {
      const li = el('li', 'mo-kostra-radek'); li.setAttribute('aria-hidden', 'true');
      const r = el('div', 'mo-radek mo-dal'), pod = el('span', 'mo-radek-pod mo-pred');
      pod.append(el('span', 'mo-kus', NBSP), ' ', el('span', 'mo-kus', NBSP));
      const jm = el('span', 'mo-radek-jmeno'); jm.append(el('i', 'ap-kostra mo-kostra'), NBSP);
      pod.firstChild.prepend(el('i', 'ap-kostra mo-kostra mo-kostra-kus'));
      pod.lastChild.prepend(el('i', 'ap-kostra mo-kostra mo-kostra-kus mo-kostra-dlouha'));
      r.append(jm, pod); li.appendChild(r);
      return li;
    });
    /* vypínač vrstvy je poslední řádek skupiny: popisek vlevo, vypínač vpravo (jako v Pravidle) */
    const liVrstva = el('li', 'mo-vrstva-radek');
    const radek = el('label', 'ap-zaskrtni mo-vrstva');
    spinac = el('input', 'ap-spinac'); spinac.type = 'checkbox'; spinac.setAttribute('role', 'switch');
    spinac.checked = !!stav.vrstvy.planovane;
    spinac.addEventListener('change', () => nastav({ vrstvy: { planovane: spinac.checked } }));
    radek.append(el('span', '', 'Plánované senzory na mapě'), spinac);
    liVrstva.appendChild(radek);
    priklady.append(...kostry, liVrstva);
    const ovl = el('div', 'mo-predpoved-akce');
    const stahnout = tlacitko('ap-tlacitko ap-hlavni', 'Stáhnout všech ' + F.cislo(pocet) + ' (CSV)', IKONA.stahnout);
    stahnout.addEventListener('click', () => akce.stahni(model.jmenoSouboru('planovane'), model.csvPlanovane(), TYP_CSV));
    ovl.appendChild(stahnout);
    s.append(hlavicka, veta, priklady, ovl);
    return s;
  }
  /* příklady: model.planovane() při prvním volání hledá ulici ke 103 místům (0,1–0,35 s), proto až když je prohlížeč volný */
  function vyplnPriklady() {
    if (!kostry.length) return;
    if (stav.pohled !== 'model') { prikladyCekaji = true; return; }   /* pohled se mezitím zavřel: až při dalším otevření */
    prikladyCekaji = false;
    const radky = model.planovane().slice(0, PRIKLADU).map(p => {
      const li = el('li'), b = tlacitko('mo-radek mo-dal', '');
      const pod = el('span', 'mo-radek-pod mo-pred'); pod.append(poCarkach(p.text));
      if (pod.firstChild) pod.firstChild.prepend(znakOdhadu());      /* předpověď je vždy odhad: přerušovaná čára jako na mapě */
      b.append(el('span', 'mo-radek-jmeno', p.nazev), pod);
      b.setAttribute('aria-label', p.nazev + ': ' + p.text + '. Ukázat na mapě.');
      /* vybere plánovaný senzor: mapa sama přeletí a ukáže bublinu se jménem a odhadem */
      b.addEventListener('click', () => {
        const id = 'p' + p.i;
        if (stav.senzor === id && stav.vrstvy.planovane) akce.prelet({ x: p.x, y: p.y });
        else nastav({ vrstvy: { planovane: true }, senzor: id });
      });
      li.appendChild(b);
      return li;
    });
    kostry.forEach((k, i) => { if (radky[i]) { k.replaceWith(radky[i]); prolni(radky[i]); } else k.remove(); });
    kostry = [];
  }

  /* ---------- tři kroky ---------- */
  function postavKroky() {
    const p = model.pocty;
    const s = sekce('mo-kroky-nadpis', 'Jak model odhaduje provoz');
    const ol = el('ol', 'mo-kroky');
    [
      [F.cislo(p.useku), 'úseků ulic v mapě', 'Z mapy víme, kam vede a co je kolem; kde to mapa uvádí, i kolik má pruhů.'],
      [F.cislo(p.senzoru), 'měřených míst', 'Na nich se model naučil, kolik aut kde jezdí.'],
      [F.cislo(p.ulic), 'ulic s rozpisem', ['Auta za den →', 'po hodinách →', 'rozpis pro lampy.'].map(k => k.replaceAll(' ', NBSP)).join(' ')],
    ].forEach(([cislo, popisek, veta]) => {
      const li = el('li', 'mo-krok');
      const hlavicka = el('div', 'mo-krok-cislo');
      hlavicka.append(el('span', 'ap-cislo ap-stredni', cislo), el('span', 'ap-popisek', popisek));
      li.append(hlavicka, el('p', 'mo-krok-veta', cz(veta)));
      ol.appendChild(li);
    });
    s.appendChild(ol);
    return s;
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
    sekcePomuze = s;
    s.appendChild(el('p', 'mo-veta', 'Ulice, kde rozpis závisí na přesném čísle, od nejdelší'));
    seznamUlic = el('ul', 'ap-skupina mo-seznam');
    seznamUlic.setAttribute('aria-labelledby', 'mo-pomuze-nadpis');
    rozbalit = tlacitko('ap-tlacitko mo-rozbalit', '');
    rozbalit.addEventListener('click', () => {
      vseUlice = !vseUlice; vyplnPomuze(false);
      /* po sbalení zpátky na začátek seznamu, ať je vidět, co se sbalilo */
      if (!vseUlice) { sekcePomuze.scrollIntoView({ block: 'start' }); rozbalit.focus({ preventScroll: true }); }
    });
    s.append(seznamUlic, rozbalit);
    return s;
  }
  /* plánovaný senzor u ulice: „tady“ jen když se jmenuje po té ulici a stojí blízko; jinak jeho jméno a vzdálenost z modelu */
  function textPlanovany(p) {
    const pl = p.planovany, k = F.klic(pl.nazev);
    const tady = pl.vzdalenost <= TADY_DO && p.ulice.klice.some(kk => kk.length >= 3 && k.includes(kk));
    return tady ? 'město tu senzor už plánuje' : 'město plánuje senzor ' + pl.nazev + ', ' + F.delka(pl.vzdalenost) + ' odsud';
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
      /* odhad a pásmo se lámou jen za čárkou (na úzkém telefonu na dva řádky), nikdy v rozsahu */
      const aut = el('span'); aut.append(poCarkach(p.ulice.texty.aut + NBSP + 'aut za den'));
      if (p.ulice.odhad && aut.firstChild) aut.firstChild.prepend(znakOdhadu());
      pod.append(aut);
      if (p.planovany) pod.append(el('span', 'mo-oddel', ' · '), el('span', 'mo-radek-plan', textPlanovany(p)));
      b.append(jm, dl, pod);
      b.addEventListener('click', () => nastav({ ulice: p.ulice.klic, usek: -1 }));
      li.appendChild(b);
      return li;
    }));
    if (!vse.length) seznamUlic.replaceChildren(el('li', 'mo-prazdno', 'S tímhle pravidlem nezávisí rozpis nikde na přesném čísle'));
    rozbalit.hidden = vse.length <= PRVNICH_ULIC;
    rozbalit.textContent = vseUlice ? 'Ukázat méně' : 'Ukázat všech ' + F.cislo(vse.length);
    rozbalit.setAttribute('aria-expanded', vseUlice ? 'true' : 'false');
    oznacUlici();
    if (prolnout) prolni(seznamUlic);
  }
  /* řádek vybrané ulice podle model.vyber (umí i starý klíč z adresy a vybraný úsek ulice) */
  function oznacUlici() {
    if (!seznamUlic) return;
    const v = model.vyber(stav), k = v && v.celaUlice ? v.celaUlice.klic : null;
    seznamUlic.querySelectorAll('.mo-radek').forEach(b => {
      if (k && b.dataset.klic === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }

  /* ---------- co model neumí, jak počítá ---------- */
  function rozklik(nazev, odstavce) {
    const d = el('details', 'ap-rozklik');
    d.appendChild(el('summary', '', nazev));
    odstavce.forEach(t => d.appendChild(el('p', '', cz(t))));
    return d;
  }
  function postavMeze() {
    const s = el('section', 'ap-sekce mo-meze'); s.setAttribute('aria-label', 'Podrobnosti o modelu');
    s.append(
      rozklik('Co model neumí a kde se plete', [
        'Na malých ulicích se plete o desítky procent. Proto tam nerozhoduje číslo, ale zařazení: ulice, která má i ve špičce nízkou intenzitu, se netlumí vůbec.',
        'Největší silnice model podhodnocuje, tam bereme sčítání ŘSD.',
      ]),
      rozklik('Jak model počítá', [
        'Průměr pěti různých modelů (lasso, Huberova regrese, náhodný les, extra trees, gradient boosting), asi 50 vstupů. Neuronová síť to není, na '
          + F.cislo(model.pocty.senzoru) + ' měřených míst by se přeučila.',
        'Zkouška: vynecháme místo a všechno do 300' + NBSP + 'm a necháme ho odhadnout.',
      ]),
      rozklik('Z čeho model vychází', [
        'Senzorická síť města, detektory u semaforů, celostátní sčítání ŘSD 2025, OpenStreetMap (síť, budovy, obchody, parkoviště, MHD), mikrozóny (obyvatelé), kalendář akcí a počasí, data mobilního operátora o dojížďce (licencovaná, v aplikaci nejsou, jen výsledek).',
      ]),
    );
    return s;
  }

  /* ---------- sestavení a obnova ---------- */
  function postav() {
    const uvod = el('p', 'mo-uvod', 'Kde senzor je, měříme; kde není, dopočítá to model');
    telo.replaceChildren(uvod, postavNaslepo(), postavPredpoved(), postavKroky(), postavPresnost(), postavPomuze(), postavMeze());
    postaveno = true;
    /* světla se při prvním otevření rozsvítí krátkou vlnou od nejrušnějšího (jen průhlednost, do 0,5 s; při omezeném pohybu hned) */
    if (!redukce()) { pole.classList.add('mo-nabeh'); setTimeout(() => pole.classList.remove('mo-nabeh'), 800); }
    /* příklady předpovědi až po vyjetí panelu a vlně světel (do té doby kostra stejného tvaru) */
    setTimeout(() => az(vyplnPriklady, 1500), redukce() ? 0 : 900);
  }
  function obnov() {
    if (stav.pohled !== 'model') return;            /* zavřený pohled nic nepočítá ani nekreslí */
    if (!postaveno) postav();
    else if (prikladyCekaji) { prikladyCekaji = false; setTimeout(() => az(vyplnPriklady, 1500), redukce() ? 0 : 400); }
    if (model.verze !== verze) { const prvni = verze < 0; verze = model.verze; vyplnPomuze(!prvni); }
    const k = stav.ulice + '|' + stav.usek;
    if (k !== vyberKlic) { vyberKlic = k; oznacUlici(); }
    if (stav.vrstvy.planovane !== vrstvaPlan) { vrstvaPlan = stav.vrstvy.planovane; spinac.checked = !!vrstvaPlan; }   /* spinac vzniká v postav() */
  }
  pri((s, z) => {
    if (z.size === 1 && (z.has('cas') || z.has('hraje'))) return;   /* čas noci tenhle pohled neukazuje */
    obnov();
  });
  obnov();
}
