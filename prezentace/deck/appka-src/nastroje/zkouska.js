/* Zkušební okno pro jednu část aplikace. Postaví kolem části totéž, co kolem ní postaví hotová aplikace: kontejner se stejným id,
   třídami a rozměry (css/15-okno.css), na telefonu list zdola (.ap-list). Pod ním nakreslí noční mapu z dat (jen kulisa, aby bylo
   vidět sklo panelů) a části dá app = { model, stav, nastav, pri, akce }. Vlastník: dohled.

   Použití ve zkousky/<část>.js:
     import { zkusebniOkno } from '../nastroje/zkouska.js';
     import { pripojDetail } from '../src/detail.js';
     const { app, kontejner } = zkusebniOkno('detail');        // 'detail' | 'rozpis' | 'model' | 'mesto' | 'pravidlo' | 'oprojektu' | 'zapas' | 'predvolby'
   U místa 'pravidlo' vrací navíc `prouzek` (kontejner #ap-prouzek pro proužek „vlastní nastavení“).
     pripojDetail(kontejner, app);

   Stav řídí adresa jako v aplikaci (#ulice=tovarni&cas=21.5&den=vikend, #usek=3292&cas=19 …). Navíc ?zarazka=mala|stredni|velka
   nastaví výšku listu na telefonu. Z nástroje prohlizec.mjs:
     vyraz:__appka.app.nastav({ulice:'tovarni'})      změna stavu
     vyraz:JSON.stringify(__appka.akce)               co část zavolala z akcí (prelet, stahni); soubor se při zkoušce nestahuje */
import { stav, nastav, pri, nactiZAdresy } from '../src/stav.js';
import { vytvorModel, zapasZeStavu } from '../src/model.js';

const STYL = `
  html, body { margin: 0; height: 100%; background: var(--noc); }
  #appka { position: fixed; inset: 0; height: 100dvh; overflow: hidden; background: var(--noc); }
  .zk-mapa { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .zk-popis { position: absolute; left: 20px; top: 22px; margin: 0; font-size: 12px; color: var(--text3); pointer-events: none; }
  .zk-kulisa { margin: 0 16px 12px; border-radius: 12px; background: var(--ap-vypln3); color: var(--text3); font-size: 13px; display: flex; align-items: center; padding: 0 14px; flex: none; }
  @media (max-width: 640px) { .zk-popis { display: none; } }
  @media print { .zk-mapa, .zk-popis, .zk-kulisa { display: none !important; } }
`;
const MISTA = {
  detail: { id: 'ap-detail', znacka: 'aside', tridy: 'ap-panel ap-vyjizdi-vpravo', popis: 'Detail ulice' },
  rozpis: { id: 'ap-pohled-rozpis', znacka: 'section', tridy: 'ap-panel ap-plny ap-vyjizdi-vlevo ok-pohled', popis: 'Rozpis pro lampy' },
  model: { id: 'ap-pohled-model', znacka: 'section', tridy: 'ap-panel ap-vyjizdi-vlevo ok-pohled', popis: 'Model' },
  mesto: { id: 'ap-pohled-mesto', znacka: 'section', tridy: 'ap-panel ap-vyjizdi-vlevo ok-pohled', popis: 'Město' },
  pravidlo: { id: 'ap-pohled-pravidlo', znacka: 'section', tridy: 'ap-panel ap-vyjizdi-vlevo ok-pohled', popis: 'Pravidlo' },
  oprojektu: { id: 'ap-pohled-oprojektu', znacka: 'section', tridy: 'ap-panel ap-vyjizdi-vlevo ok-pohled', popis: 'O projektu' },
  /* karta nad lištou času (počítač) nebo oddíl v úvodním obsahu listu (telefon); otevřená, když je zvolen večer zápasu */
  zapas: { id: 'ap-zapas', znacka: 'section', tridy: 'ap-panel ap-vyjizdi-dole ok-karta', popis: 'Večer zápasu', karta: true },
  /* řádek kapslí pod přepínačem pohledů (počítač) nebo nahoře v úvodním obsahu listu (telefon) */
  predvolby: { id: 'ap-predvolby', znacka: 'nav', tridy: '', popis: 'Zkuste', volne: true },
};

export function zkusebniOkno(misto) {
  const M = MISTA[misto]; if (!M) throw new Error('neznámé místo: ' + misto);
  const dotaz = new URLSearchParams(location.search), telefon = innerWidth <= 640;
  nactiZAdresy();
  const jePohled = !M.karta && !M.volne && misto !== 'detail';
  if (jePohled && !/pohled=/.test(location.hash)) nastav({ pohled: misto });
  if (M.karta && !/den=/.test(location.hash)) nastav({ den: 'zapas' });

  const model = vytvorModel(window.MAPA, window.DATA);
  const pravidlo = () => model.nastav({ kapacita: stav.kapacita, rezerva: stav.rezerva, norma: stav.norma });
  pravidlo();
  /* první posluchač: model je přepočítaný dřív, než se části překreslí (stejně to dělá okno aplikace) */
  pri((s, z) => { if (z.has('kapacita') || z.has('rezerva') || z.has('norma')) pravidlo(); });

  const zaznam = [];
  const akce = {
    prelet: (kam) => { zaznam.push(['prelet', kam && (kam.klic || kam.jmeno || [kam.x, kam.y])]); },
    celeMesto: () => { zaznam.push(['celeMesto']); },
    stahni: (jmeno, obsah, typ) => { zaznam.push(['stahni', jmeno, String(obsah).length, typ]); },
  };
  const app = { model, stav, nastav, pri, akce };

  const styl = document.createElement('style'); styl.textContent = STYL; document.head.appendChild(styl);
  const koren = document.getElementById('appka') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'appka' }));
  const platno = Object.assign(document.createElement('canvas'), { className: 'zk-mapa' }); platno.setAttribute('aria-hidden', 'true');
  const vrstva = Object.assign(document.createElement('div'), { className: 'ok-vrstva' });
  koren.append(platno, vrstva);
  vrstva.appendChild(Object.assign(document.createElement('p'), { className: 'zk-popis', textContent: 'zkouška části: ' + misto }));

  const kontejner = document.createElement(telefon ? 'div' : M.znacka);
  kontejner.id = M.id; kontejner.setAttribute('aria-label', M.popis);
  let list = null;
  if (telefon) {
    /* telefon: list zdola s úchytem; u detailu nad ním stojí řádek času a hledání (tady jen kulisy stejné výšky) */
    list = document.createElement('section'); list.className = 'ap-list je-otevreny'; list.setAttribute('aria-label', M.popis);
    const uchop = Object.assign(document.createElement('button'), { className: 'ap-uchop', type: 'button' }); uchop.setAttribute('aria-label', 'Zvětšit nebo zmenšit list');
    const PORADI = ['mala', 'stredni', 'velka'];
    uchop.addEventListener('click', () => { list.dataset.zarazka = PORADI[(PORADI.indexOf(list.dataset.zarazka) + 1) % 3]; });
    list.appendChild(uchop);
    if (misto === 'detail') {
      const cas = Object.assign(document.createElement('div'), { className: 'zk-kulisa', textContent: 'přehrát · čas · posuvník noci' }); cas.style.height = '52px';
      const hledani = Object.assign(document.createElement('div'), { className: 'zk-kulisa', textContent: 'Hledat ulici' }); hledani.style.height = '44px';
      list.append(cas, hledani);
    }
    if (M.karta || M.volne) {
      /* oddíl v úvodním obsahu listu: list roluje jako celek, oddíl má výšku podle obsahu */
      const telo = Object.assign(document.createElement('div'), { className: 'ap-panel-telo' }), domov = Object.assign(document.createElement('div'), { className: 'ok-obsah' });
      kontejner.className = M.karta ? 'ok-karta' : '';
      const dalsi = Object.assign(document.createElement('div'), { className: 'zk-kulisa', textContent: 'další obsah listu (pohledy, noc, legenda)' }); dalsi.style.cssText = 'height:220px;margin:16px 0 0';
      telo.append(kontejner, dalsi); domov.appendChild(telo); list.appendChild(domov);
    } else { kontejner.className = 'ok-obsah'; list.appendChild(kontejner); }
    vrstva.appendChild(list);
  } else {
    kontejner.className = M.tridy;
    vrstva.appendChild(kontejner);
  }

  let prouzek = null;
  if (misto === 'pravidlo') { prouzek = document.createElement('div'); prouzek.id = 'ap-prouzek'; vrstva.appendChild(prouzek); }
  const vybrano = () => !!(stav.ulice || stav.usek >= 0);
  function rozloz() {
    if (telefon) list.dataset.zarazka = dotaz.get('zarazka') || (misto !== 'detail' ? 'velka' : vybrano() ? 'stredni' : 'mala');
    else if (!M.volne) kontejner.classList.toggle('je-otevreny', misto === 'detail' ? vybrano() : M.karta ? stav.den === 'zapas' : stav.pohled === misto);
    if (telefon && M.karta) kontejner.hidden = stav.den !== 'zapas';
    if (telefon && misto === 'detail') kontejner.hidden = !vybrano();
  }

  /* kulisa: síť ulic z dat, jas podle rozpisu ve zvolenou hodinu (žádný výpočet navíc, jen čtení textury modelu) */
  function kresli() {
    const dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    platno.width = Math.round(w * dpr); platno.height = Math.round(h * dpr);
    const c = platno.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#04070d'; c.fillRect(0, 0, w, h);
    const m = Math.max(w, h) / 8000, sx = w * (telefon ? 0.5 : 0.45), sy = h * (telefon ? 0.3 : 0.5);
    const hod = Math.floor(((stav.cas % 24) + 24) % 24), den = hod < 16 && hod >= 8;
    const tex = model.textura(stav.den, zapasZeStavu(stav));
    const vyber = stav.ulice ? model.najdiUlici(stav.ulice) : null, vybrane = new Set(vyber ? vyber.useky : stav.usek >= 0 ? [stav.usek] : []);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.globalCompositeOperation = 'lighter';
    for (const u of model.useky) {
      const plan = tex[(u.i * 24 + hod) * 4] / 2.55, provoz = tex[(u.i * 24 + hod) * 4 + 1] / 2.55;
      const vykon = den ? 0 : stav.rezim === 'naplno' ? 100 : stav.rezim === 'plan' ? plan : provoz;
      const je = vybrane.has(u.i), jas = je ? 1 : 0.05 + 0.5 * Math.pow(vykon / 100, 1.6);
      c.strokeStyle = je ? 'rgba(255,241,214,' + jas + ')' : stav.rezim === 'plan' ? 'rgba(198,205,217,' + jas + ')' : 'rgba(255,194,122,' + jas + ')';
      c.lineWidth = (je ? 1.6 : 0) + 0.5 + 2.2 * Math.min(1, (u.aut || 0) / 22000);
      c.beginPath();
      for (let k = 0; k < u.body.length; k += 2) { const x = sx + u.body[k] * m, y = sy - u.body[k + 1] * m; k ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
  }

  let ceka = 0;
  const prekresli = () => { if (!ceka) ceka = requestAnimationFrame(() => { ceka = 0; kresli(); }); };
  pri((s, z) => { rozloz(); if (['cas', 'den', 'rezim', 'ulice', 'usek', 'sport', 'zacatek', 'kapacita', 'rezerva', 'norma'].some(k => z.has(k))) prekresli(); });
  addEventListener('resize', prekresli);
  rozloz(); kresli();

  window.__appka = { app, akce: zaznam, kontejner, list, prouzek };
  document.documentElement.dataset.pripraveno = '1';
  return { app, kontejner, list, telefon, prouzek };
}
