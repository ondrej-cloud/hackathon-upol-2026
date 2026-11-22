/* Pohled O projektu: krátká, klidná stránka pro toho, kdo chce vědět, co má před sebou a čemu může věřit.
   Shora: hlavička (nadpis, řádek pod ním, kulatý křížek), co to je třemi větami, QR kód pro telefon (jen na počítači, ať je vidět
   bez rolování), čemu věřit (co je měření a co odhad, co aplikace nedělá, plán města a pasport), co pravidlo nebere v úvahu,
   zdroje dat jako seskupené řádky, odkazy (prezentace, repozitář, licence OpenStreetMap; otevírají se v nové záložce)
   a klávesy (jen tam, kde je klávesnice).
   Věty o pravidle a provozu dává model (model.texty, model.pocty), tady se nic nepočítá ani nepřepisuje; doplní se jen
   nezlomitelné mezery u jednopísmenných předložek. Kreslí se až při prvním otevření. Změna času ho nezajímá; při změně pravidla
   (model.verze) se na místě prolnou jen věty z modelu.
   pripojOProjektu(kontejner, app, volby): volby.qr = cesta k obrázku QR kódu aplikace; výchozí 'qr-appka.svg' leží v appka/
   vedle index.html, takže hotová aplikace ho najde sama. Když se obrázek nenačte, zůstane jen adresa. */
import * as F from './format.js';

const NB = F.NBSP;
const PREZENTACE = '../';
const REPOZITAR = 'https://github.com/ondrej-cloud/hackathon-upol-2026';
const LICENCE_OSM = 'https://www.openstreetmap.org/copyright';
const ADRESA = 'svetlo-na-miru.vercel.app/appka';
const QR = 'qr-appka.svg';

const IKONA = {
  krizek: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  ven: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8.5 7H17v8.5"/></svg>',
};
const redukce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(znacka, trida, text) {
  const e = document.createElement(znacka);
  if (trida) e.className = trida;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}
function sekce(id, nadpis, trida) {
  const s = el('section', 'ap-sekce' + (trida ? ' ' + trida : ''));
  if (nadpis) {
    const h = el('h3', 'ap-sekce-nadpis', nadpis); h.id = id;
    s.setAttribute('aria-labelledby', id); s.appendChild(h);
  }
  return s;
}
/* česká typografie: jednopísmenná předložka nebo spojka (k, s, v, z, o, u, a, i) nezůstane na konci řádku
   a číslo se neodtrhne od slova za ním („43 z 247 rozvaděčů“ se nezalomí za „43“, „37 křižovatek“ za „37“) */
function vlnka(t) {
  let pred;
  do { pred = t; t = t.replace(/(^|[\s(„])([ksvzouaiKSVZOUAI]) /g, '$1$2' + NB); } while (t !== pred);
  return t.replace(/(\d) (?=[a-záčďéěíňóřšťúůýž])/g, '$1' + NB);
}
/* věta z modelu ve tvaru „Chodci a cyklisté: pravidlo počítá jen auta…“: to před dvojtečkou je hlavička řádku (tučně), text se nemění.
   Závorka v hlavičce („Přechody pro chodce (podle plánu města 585):“) už tučně není, ať číslo v ní nesvítí jako hlavní údaj. */
function vetaSHlavou(text, znacka) {
  const e = el(znacka, 'op-text');
  const i = text.indexOf(': ');
  if (i > 0 && !text.slice(0, i).includes('. ')) {
    const z = text.slice(0, i).indexOf(' (');
    const konec = z > 0 ? z : i + 1;
    e.append(el('strong', 'op-hlava', vlnka(text.slice(0, konec))), vlnka(text.slice(konec, i + 1)) + ' ' + vlnka(text.slice(i + 2)));
  } else e.textContent = vlnka(text);
  return e;
}
/* prolnutí obsahu na místě (150 ms), při omezeném pohybu nic */
function prolni(e) { if (!redukce() && e.animate) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease' }); }

export function pripojOProjektu(kontejner, app, volby = {}) {
  const { model, stav, nastav, pri } = app;

  /* ---------- hlavička ---------- */
  const hlava = el('header', 'ap-panel-hlava op-hlavicka');
  const titul = el('div');
  const nadpis = el('h2', 'ap-nadpis', 'O projektu'); nadpis.id = 'op-nadpis'; nadpis.tabIndex = -1;
  /* řádek pod nadpisem: na telefonu se hackathon zalomí na vlastní řádek bez tečky (styl) */
  const podnadpis = el('p', 'ap-podnadpis');
  podnadpis.append(el('span', '', 'Světlo na' + NB + 'míru'), el('span', 'op-tecka', ' · '), el('span', 'op-akce', 'Hackathon Olomouckého kraje' + NB + '2026'));
  titul.append(nadpis, podnadpis);
  const zavrit = el('button', 'ap-ikona ap-kulata'); zavrit.type = 'button';
  zavrit.innerHTML = IKONA.krizek; zavrit.setAttribute('aria-label', 'Zavřít O projektu');
  zavrit.addEventListener('click', () => nastav({ pohled: 'mapa' }));
  hlava.append(titul, zavrit);
  /* tělo je stránka ke čtení: jde zaměřit klávesnicí a rolovat šipkami, i když v něm zrovna není odkaz */
  const telo = el('div', 'ap-panel-telo op-telo');
  telo.tabIndex = 0; telo.setAttribute('role', 'region'); telo.setAttribute('aria-labelledby', 'op-nadpis');
  /* rámeček zaměření jen pro příchod klávesou Tab: po kliknutí myší (nebo klepnutí) do textu ho klávesa aplikace nerozsvítí */
  telo.addEventListener('pointerdown', e => { if (!(e.target instanceof Element && e.target.closest('a, button'))) telo.classList.add('op-mysi'); });
  telo.addEventListener('blur', () => telo.classList.remove('op-mysi'));
  kontejner.replaceChildren(hlava, telo);
  /* po odrolování oddělí hlavičku vlasová linka (jako okraj rolování v iOS); jen přepnutí třídy, nic se nepřekresluje */
  let odrolovano = false;
  telo.addEventListener('scroll', () => {
    const je = telo.scrollTop > 2;
    if (je !== odrolovano) { odrolovano = je; hlava.classList.toggle('je-odrolovano', je); }
  }, { passive: true });

  let postaveno = false, verze = -1, vetyPlan = null, vetyNebere = null;

  /* ---------- co to je, třemi větami ---------- */
  function postavCo() {
    const s = sekce(null, null, 'op-co'); s.setAttribute('aria-label', 'Co to je');
    s.appendChild(el('p', 'op-uvod', vlnka(
      'Světlo na míru je rozpis stmívání veřejného osvětlení pro každou ulici Olomouce, spočítaný podle skutečného provozu. '
      + 'Kde senzor je, provoz měříme; kde není, dopočítá ho model. '
      + 'Výsledek je návrh pro město: na které ulici a od kolika hodin dovoluje provoz lampy ztlumit.')));
    return s;
  }

  /* ---------- čemu věřit ---------- */
  function postavVerit() {
    const s = sekce('op-verit-nadpis', 'Čemu věřit');
    s.appendChild(el('p', 'op-klicova', vlnka('Odhady v mapě jsou výstup modelu, ne měření. U každé ulice je napsáno, odkud číslo pochází.')));
    /* stejné značky jako u čísla v detailu ulice: plná čára měření, přerušovaná odhad */
    const legenda = el('ul', 'op-legenda');
    [['ap-cara ap-teple', 'změřeno senzorem města nebo sčítáním ŘSD'],
     ['ap-cara ap-teple ap-prerusovana', 'odhad modelu: u' + NB + 'ulice vždy s' + NB + 'pásmem, nikdy jako přesné číslo']].forEach(([cara, text]) => {
      const li = el('li'); const z = el('i', cara); z.setAttribute('aria-hidden', 'true');
      li.append(z, el('span', '', text)); legenda.appendChild(li);
    });
    s.appendChild(legenda);
    s.appendChild(el('p', 'op-text', vlnka('Aplikace lampy neřídí a provoz nepředpovídá v reálném čase. '
      + 'Rozpis je spočítaný na typický pracovní den, víkend a večer zápasu a je to návrh pro město.')));
    vetyPlan = el('div', 'op-model');
    s.appendChild(vetyPlan);
    return s;
  }

  /* ---------- co pravidlo nebere v úvahu ---------- */
  function postavNebere() {
    const s = sekce('op-nebere-nadpis', 'Co pravidlo nebere v' + NB + 'úvahu');
    vetyNebere = el('ul', 'op-vety');
    s.appendChild(vetyNebere);
    return s;
  }

  /* věty z modelu: přepočítají se s pravidlem (počet km místních ulic, kde se ubírá) */
  function vyplnVety(animuj) {
    const t = model.texty;
    vetyPlan.replaceChildren(...[t.plan ? vetaSHlavou(t.plan, 'p') : null, t.pasport ? el('p', 'op-text', vlnka(t.pasport)) : null].filter(Boolean));
    vetyNebere.replaceChildren(...(t.nebere || []).map(v => vetaSHlavou(v, 'li')));
    if (animuj) { prolni(vetyPlan); prolni(vetyNebere); }
  }

  /* ---------- zdroje dat: seskupené řádky ---------- */
  function postavZdroje() {
    const s = sekce('op-zdroje-nadpis', 'Zdroje dat');
    const ul = el('ul', 'ap-skupina op-zdroje');
    const senzoru = model.pocty && model.pocty.senzoru ? F.cislo(model.pocty.senzoru) + NB + 'měřených míst' : null;
    [
      ['Senzorická síť města Olomouce a detektory u semaforů', 'otevřená data' + (senzoru ? ' · ' + senzoru : '')],
      ['Sčítání ŘSD' + NB + '2025', 'celostátní sčítání dopravy'],
      ['© přispěvatelé OpenStreetMap', 'síť ulic, počty pruhů, budovy, obchody, parkoviště, MHD · licence ODbL'],
      ['Plán rozvoje veřejného osvětlení města Olomouce (11/2021)', 'časy regulace, svítidla a rozvaděče'],
      ['Nehody Policie ČR', '2023–2025, křižovatky se semafory'],
      ['Rozpis zápasů hc-olomouc.cz', 'termíny pro večer zápasu'],
    ].forEach(([jmeno, co]) => {
      const li = el('li', 'op-zdroj');
      li.append(el('span', 'op-zdroj-jmeno', vlnka(jmeno)), el('span', 'op-zdroj-co', co));
      ul.appendChild(li);
    });
    /* zbylé vstupy modelu stejnými slovy jako v pohledu Model (rozklik „Z čeho model vychází“) */
    s.append(ul, el('p', 'op-pozn', vlnka('Model vychází i z počtu obyvatel po mikrozónách, kalendáře akcí a počasí '
      + 'a z licencovaných dat mobilního operátora o dojížďce. Data operátora v aplikaci nejsou, je tu jen výsledek modelu.')));
    return s;
  }

  /* ---------- odkazy: nová záložka ---------- */
  function postavOdkazy() {
    const s = sekce('op-odkazy-nadpis', 'Odkazy');
    const ul = el('ul', 'ap-skupina op-odkazy');
    [['Prezentace', PREZENTACE], ['Zdrojový kód na GitHubu', REPOZITAR], ['Licence dat OpenStreetMap', LICENCE_OSM]].forEach(([text, kam]) => {
      const a = el('a', 'op-odkaz'); a.href = kam; a.target = '_blank'; a.rel = 'noopener';
      a.append(el('span', 'op-odkaz-text', text), el('span', 'ap-ctecka', ' (otevře se v nové záložce)'));
      a.insertAdjacentHTML('beforeend', IKONA.ven);
      const li = el('li'); li.appendChild(a); ul.appendChild(li);
    });
    s.appendChild(ul);
    return s;
  }

  /* ---------- otevřít v telefonu: jen na počítači (styl oddíl na telefonu schová) ---------- */
  function postavTelefon() {
    const s = sekce('op-telefon-nadpis', 'Otevřít v telefonu', 'op-telefon');
    const radek = el('div', 'op-qr');
    const qr = volby.qr === undefined ? QR : volby.qr;
    const BEZ_KODU = 'V telefonu otevřete adresu:';
    const veta = el('p', 'op-text', vlnka(qr ? 'Namiřte na kód fotoaparát telefonu nebo zadejte adresu:' : BEZ_KODU));
    if (qr) {
      const img = el('img', 'op-qr-obrazek');
      img.width = 132; img.height = 132; img.decoding = 'async';
      img.alt = 'QR kód aplikace: ' + ADRESA;
      /* obrázek se nenačetl: žádný prázdný čtverec, jen adresa a věta bez kódu */
      img.addEventListener('error', () => { img.remove(); veta.textContent = BEZ_KODU; });
      img.src = qr;
      radek.appendChild(img);
    }
    const text = el('div', 'op-qr-text');
    text.append(veta, el('p', 'op-adresa', ADRESA));
    radek.appendChild(text);
    s.appendChild(radek);
    return s;
  }

  /* ---------- klávesy: jen tam, kde je klávesnice (styl oddíl jinde schová) ---------- */
  function postavKlavesy() {
    const s = sekce('op-klavesy-nadpis', 'Klávesy', 'op-klavesy');
    const dl = el('dl', 'op-klavesy-seznam');
    const kbd = k => el('kbd', 'ap-klavesa', k);
    [
      [[kbd('mezerník')], 'Přehrát a zastavit noc'],
      [[kbd('←'), kbd('→')], 'Posunout čas o čtvrt hodiny, se Shiftem o hodinu'],
      [[kbd('1'), el('span', 'op-pomlcka', '–'), kbd('4')], 'Naplno, Plán města, Podle provozu, Rozdíl'],
      [[kbd('/')], 'Hledat ulici'],
      [[kbd('Esc')], 'Zavřít panel'],
    ].forEach(([klavesy, co]) => {
      const dt = el('dt'); dt.append(...klavesy);
      dl.append(dt, el('dd', '', vlnka(co)));
    });
    s.appendChild(dl);
    return s;
  }

  /* ---------- sestavení a obnova ---------- */
  function postav() {
    /* QR hned pod úvodem: u stolu je to hlavní akce pohledu na počítači (na telefonu je oddíl schovaný) */
    telo.replaceChildren(postavCo(), postavTelefon(), postavVerit(), postavNebere(), postavZdroje(), postavOdkazy(), postavKlavesy());
    postaveno = true;
  }
  function obnov() {
    if (stav.pohled !== 'oprojektu') return;           /* zavřený pohled nic nedělá */
    const prvni = !postaveno;
    if (prvni) postav();
    if (model.verze !== verze) { verze = model.verze; vyplnVety(!prvni); }
  }
  pri((s, z) => {
    /* zajímá ho jen otevření a pravidlo (po něm model zvýší verzi); čas, přehrávání, ulice ani režim ne */
    if (!(z.has('pohled') || z.has('kapacita') || z.has('rezerva') || z.has('norma'))) return;
    obnov();
  });
  obnov();
}
