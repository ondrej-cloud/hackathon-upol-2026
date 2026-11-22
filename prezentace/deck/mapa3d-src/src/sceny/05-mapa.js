/* Scéna snímku 05 (s-mapa): senzory, měřené a odhadnuté ulice, noc podle plánu a podle provozu, fakulta, stadiony
   (v kroku hokeje svítí model haly Zimního stadionu, hala.js).
   Kroky viz slajdy/05-mapa.html. HTML nad městem (štítky, odečet, čas, najetí, legenda) je v sekci; myš chytá .mp-scena.
   Rozhraní scén a ctx popisuje hlavička src/mapa.js. */
import { vyberBezSenzoru, usekUBodu, mrizka } from '../data.js';
import { vytvorOdecet, zaokrouhli, rozsah } from '../odecet.js';
import { noc, zNoci, NOC_DELKA } from '../cas.js';
import { postavHalu } from '../hala.js';
import { postavRozpisB } from './05-mapa-rozpis-b.js';

const NBSP = ' ';
const cz = x => (window.cisloCz ? window.cisloCz(x) : String(Math.round(x)));
/* krátká verze pro pětiminutovou prezentaci: z původních devíti stavů (0–8) se mezerníkem prochází jen šest.
   Vynechané (noc podle plánu města, ulice bez senzoru, návrat na přehled) zůstávají v kódu; vrátí je úprava KROKY a data-kroky ve slajdy/05-mapa.html. */
const KROKY = [0, 1, 2, 2, 4, 7];   /* krok 3 snímku (pravidlo na 17. listopadu) nechává mapu ve stavu „model dopočítal“ */   /* 22. 11.: krok „Tady sedíte.“ (5) je z hlavní části pryč, z rozpisu se letí rovnou ke stadionu */
/* Noční opravy 22. 11. (tým nm). ?mapa_noc=0 vrátí přesně dřívější chování. Co dělají:
   - nadpis, odečet a hodiny kroků „Tady sedíte.“ a hokej naskočí až při 88 % přeletu kamery, hodiny k fakultě nejedou pozpátku;
   - hokej: kamera přiletí v 17:00 (hodinu před zápasem, začátek zápasu 18:00 jako na záložním snímku 06-hokej), pak běží večer
     do 21:45; okolí Zimního stadionu svítí naplno, zbytek města tlumí podle rozpisu, po 21:00 (lidé odjeli) ztlumí i stadion.
     „5× víc aut“ stojí u stadionu místo panelu vpravo, štítek Andrův stadion zmizí, zóna naplno jen kolem Zimního stadionu;
   - při odchodu ze snímku zmizí texty hned (žádné „5×“ přes další snímek);
   - v kroku „Tady sedíte.“ zmizí podružné popisky (osa dole, režim, legenda, štítek senzor), čísla zůstávají;
   - vstup na mapu: senzory se začnou rozsvěcet o 0,45 s dřív. Model fakulty z dálky viz mapa.js. */
const NOC = new URLSearchParams(location.search).get('mapa_noc') !== '0';
/* hokej (opravy po prověrce): bez hodin a bez běžícího večera, čas stojí na 20:30 jako dřív (během zápasu, zbytek města už tlumí
   podle rozpisu). Kamera přiletí blíž k Zimnímu stadionu, okolí se po doletu rozsvítí naplno, „5×“ stojí za hranou zóny. */
const HOKEJ_HODINA = 20.5, HOKEJ_ZONA_M = 360;   /* zóna naplno: menší než dřívějších 520 m, ať je vidět ztlumené okolí */
/* Varianta hokej:b (druhá noc, tým RH; ?var=hokej:b, výchozí a = chování výš). Po doletu a rozsvícení okolí stadionu se JEDNOU
   rozběhnou hodiny 20:30 → 22:45 (5,6 s, rozjezd a dojezd). Město tlumí ulici po ulici podle svého rozpisu (stejný shader a stejná
   data jako krok „Každá ulice svůj rozpis“, každá ulice přepne s vlastním zpožděním do 27 min), okolí Zimního stadionu (stejná zóna
   360 m jako ve variantě a) zůstane na 100 %. Na 22:45 obraz stojí. Zpět, dvojstisk i odchod hodiny vrátí na 20:30 (krok, odchod).
   Ladění: ?hokej_od=20.5&hokej_do=22.75&hokej_beh=5.6 (hodiny a délka běhu v s). Jen s mapa_noc (bez ?mapa_noc=0). */
const HOKEJ_B = NOC && (window.Varianty && typeof window.Varianty.get === 'function'
  ? window.Varianty.get('hokej') === 'b'
  : /(?:^|,)\s*hokej:b\s*(?=,|$)/i.test(String(new URLSearchParams(location.search).get('var') || '')));
if (window.Varianty && typeof window.Varianty.nabidni === 'function') window.Varianty.nabidni('hokej', NOC ? ['a', 'b'] : ['a']);
/* Varianta rozpis:b (ráno 22. 11., tým m53; ?var=rozpis:b, výchozí a = chování výš): krok „Každá ulice svůj rozpis.“ (#5.3) přeletí
   blíž ke čtvrti kolem třídy Kosmonautů, hodiny jednou proběhnou 17:00 → 21:00 a u sedmi ulic stojí jejich rozpis (05-mapa-rozpis-b.js).
   Jen s mapa_noc (bez ?mapa_noc=0), jen ve vnitřním stavu 4. */
const ROZPIS_B = NOC && (window.Varianty && typeof window.Varianty.get === 'function'
  ? window.Varianty.get('rozpis') === 'b'
  : /(?:^|,)\s*rozpis:b\s*(?=,|$)/i.test(String(new URLSearchParams(location.search).get('var') || '')));
if (window.Varianty && typeof window.Varianty.nabidni === 'function') window.Varianty.nabidni('rozpis', NOC ? ['a', 'b'] : ['a']);
/* rozpis:b: poznámky řečníka popisují běh hodin a rozpisy ulic (věta řečníka zůstává beze změny); jen při ?var=rozpis:b */
if (ROZPIS_B) {
  try {
    const el = document.querySelector('#s-mapa script.poznamky-data'), p = JSON.parse(el.textContent);
    const i = p.findIndex(x => /každá (?:ulice )?dostane vlastní rozpis|dostane každá ulice vlastní rozpis/.test(x));
    if (i >= 0) {
      p[i] += ' (Na plátně: kamera sletí ke čtvrti kolem třídy Kosmonautů, hodiny jednou proběhnou 17:00 → 21:00. U sedmi ulic běží jejich rozpis:'
        + ' Tovární a Wittgensteinova uberou v 18:00, 17. listopadu v 19:00, třída Kosmonautů ve 20:00, Nezvalova, Štursova a Kavaleristů svítí naplno. Ve 21:00 obraz stojí.)';
      el.textContent = JSON.stringify(p);
    }
  } catch (e) { /* poznámky jsou jen pro řečníka */ }
}
const HB_OD = 20.5, HB_DO = 22.75, HB_BEH = 5.6, HB_PAUZA = 0.35, HB_PAUZA_HNED = 1.2;   /* s: čekání po rozsvícení okolí, po skoku adresou */
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
/* px: štítek „5×“ výš než střed stadionu, ať neleží na hlavní silnici, která od stadionu vede doprava: u stadionu svítí naplno,
   dál od něj se během večera ztlumí (to je ten kontrast) */
const HB_STITEK_DY = -220, HB_STITEK_DX = 40;   /* po prověrce: výš a doprava, ať „113 aut místo 22“ neleží na silnici ke kruhovému objezdu */
/* hokej:b po prověrce: zóna naplno jako v poznámkách záložního snímku hokeje (96-vykyvy: „kruh asi 500 m kolem obou stadionů“),
   plně svítí do 0,55 × 500 = 275 m od Zimního i Androva stadionu, do 500 m přechází na rozpis (shader uUd1/uUd2) */
const HB_ZONA = 500;
/* hokej:b: poznámky řečníka popisují běžící hodiny (věta řečníka zůstává beze změny); jen při ?var=hokej:b */
if (HOKEJ_B) {
  try {
    const el = document.querySelector('#s-mapa script.poznamky-data'), p = JSON.parse(el.textContent);
    const i = p.findIndex(x => /^\[mezerník\] Přelet ke stadion/.test(x));
    if (i >= 0) {
      p[i] = p[i].replace(/^\[mezerník\] Přelet ke stadionům, okolí se rozsvítí naplno\./, '[mezerník] Přelet ke stadionům, okolí obou stadionů (asi 500 m, naplno do 275 m) se rozsvítí naplno. Štítek „Hodinu před hokejem“ zmizí, jakmile se rozběhnou hodiny. '
        + 'Hodiny jednou proběhnou 20:30 → 22:45 (asi 5,5 s): město tlumí ulici po ulici podle svého rozpisu, okolí stadionů zůstane na 100 %. Na 22:45 obraz stojí.');
      el.textContent = JSON.stringify(p);
    }
  } catch (e) { /* poznámky jsou jen pro řečníka */ }
}

let m = null;
export default {
  sekce: 's-mapa',
  vytvor(ctx) { m = postav(ctx); },
  krok(ctx, k, hned) { m.krok(k, hned); },
  vstup(ctx, o) { m.vstup(o); },
  snimek(ctx, dt) { m.snimek(dt); },
  odchod() { m.odchod(); },
  tisk() { m.krok(8, true); },
};

function postav(ctx) {
  const { THREE, U, D, M, P, Sv, rig, kamera, POHLEDY, MISTA, ladeni } = ctx;
  const DATA = ctx.DATA || {}, REDUKCE = Sv.REDUKCE, s = ctx.sekce;
  const $ = q => s.querySelector(q);
  const host = $('.mp-scena'), vrstvaStitku = $('.mp-stitky'), najetiEl = $('.mp-najeti');
  const casEl = $('.mp-cas'), osaEl = $('.mp-osa'), znackaEl = $('.mp-znacka'), hodinyEl = $('.mp-hodiny');
  const odecet = vytvorOdecet($('.mp-odecet'), P);
  const pocet = $('.mp-pocet'); if (pocet) pocet.textContent = M.senzory.length;
  const najdi = mrizka(D.useky);

  /* ---------- místa a ukázky ---------- */
  const { fakulta: FAK, senzor: SEN, zimniStadion: ZS, andruvStadion: AS } = MISTA;
  const usekFakulta = usekUBodu(D.useky, '17. listopadu', SEN[0], SEN[1]);
  const senzorFakulta = M.senzory.reduce((n, x, i) => (Math.hypot(x.x - SEN[0], x.y - SEN[1]) < Math.hypot(M.senzory[n].x - SEN[0], M.senzory[n].y - SEN[1]) ? i : n), 0);
  const usekBez = vyberBezSenzoru(D.useky);
  const F = (DATA.fakta && DATA.fakta.fakulta) || null;
  const ul550 = (DATA.ulice || []).find(u => u.profil_id === (F ? F.profil_id : 550));
  const AKCE = (DATA.fakta && DATA.fakta.akce) || null, HOKEJ = DATA.stadion && DATA.stadion.hokej;

  function odecetUseku(u) {
    const pas = u.zdroj === 0 ? M.pasmo[u.druh] || M.pasmo[String(u.druh)] : null;
    let nejiste = null;
    if (pas) {
      const lo = P.rozpisProvoz(u.hod.map(q => q * pas[1]), u.pruhy), hi = P.rozpisProvoz(u.hod.map(q => q * pas[2]), u.pruhy);
      nejiste = u.prov.map((v, h) => v !== lo[h] || v !== hi[h]);
    }
    return {
      typ: 'ulice', jmeno: u.jmeno || 'ulice bez jména', stitek: ['odhad modelu', 'měřeno', 'měření a odhad', 'sčítání ŘSD 2025'][u.zdroj],
      cislo: pas ? rozsah(u.aut * pas[1], u.aut * pas[2]) : cz(zaokrouhli(u.aut)), mekke: u.zdroj === 0 || u.zdroj === 2,
      hod: u.hod, pasmo: pas, plan: u.plan, prov: u.prov, nejiste,
    };
  }
  const ODECET = {
    fakulta: ul550 ? {
      typ: 'ulice', jmeno: '17. listopadu', stitek: 'měřeno', cislo: cz(zaokrouhli(F ? F.aut_den : ul550.aut_za_den)),
      hod: ul550.aut_za_hodinu, plan: P.rozpisPlan(ul550.aut_za_hodinu, ul550.pruhu || 2), prov: P.rozpisProvoz(ul550.aut_za_hodinu, ul550.pruhu || 2),
    } : usekFakulta && odecetUseku(usekFakulta),
    bez: usekBez && odecetUseku(usekBez),
    stadion: AKCE ? {
      typ: 'akce', jmeno: 'Hodinu před hokejem', cislo: AKCE.nasobek + '×', radek: 'víc aut',
      pod: `${AKCE.hokej_vjezd[0]} aut místo ${AKCE.hokej_vjezd[1]}` + (HOKEJ ? `, průměr ${HOKEJ.zapasu} zápasů` : ''),
    } : null,
  };

  /* ---------- hala Zimního stadionu (hala.js): jen v kroku hokeje, místo krabice z mapy; rozsvítí se s doletem kamery ---------- */
  let hala = null;
  try { hala = postavHalu(ctx); } catch (e) { console.warn('mapa: hala Zimního stadionu', e); hala = null; }
  const HALA_ROZSVIT = 1.2, HALA_ZHASNI = 0.6, HALA_DECH = 0.05, HALA_DECH_S = 4.2;   /* s; dýchání ±5 % s periodou 4,2 s */

  /* ---------- rozpis:b: rozpisy ulic v kroku „Každá ulice svůj rozpis.“ (jen s ?var=rozpis:b) ---------- */
  let RB = null;
  if (ROZPIS_B) { try { RB = postavRozpisB(ctx); } catch (e) { console.warn('mapa: rozpis:b', e); RB = null; } }

  /* ---------- štítky v mapě ---------- */
  s.classList.toggle('mp-noc', NOC);
  const STITKY = [
    { text: 'Přírodovědecká fakulta', b: FAK, kroky: [5], vyska: 26, sModelem: true },   /* nad střechou modelu (atika 20 m, technika 25,5 m) */
    { text: 'senzor', b: SEN, kroky: NOC ? [] : [5] },
    /* nad hřebenem haly (bez haly nad středem stadionu na zemi) */
    { text: 'Zimní stadion', b: hala ? hala.stred : ZS, kroky: [7], vyska: hala ? hala.vyska + 2 : 0 },
    { text: 'Andrův stadion', b: AS, kroky: NOC ? [] : [7] },
    /* noc: „5× víc aut“ ukotvené u Zimního stadionu, vpravo od něj */
    ...(NOC && ODECET.stadion ? [{ html: `<span class="mp-h-pred">${ODECET.stadion.jmeno}</span><b>${ODECET.stadion.cislo}</b><span class="mp-h-vic">${ODECET.stadion.radek}</span><span class="mp-h-pod">${ODECET.stadion.pod}</span>`, b: ZS, kroky: [7], vpravo: true }] : []),
  ].map(t => {
    const e = document.createElement('div'); e.className = 'mp-stitek' + (t.dole ? ' dole' : '') + (t.vpravo ? ' mp-hokej' : '');
    if (t.html) e.innerHTML = t.html; else e.textContent = t.text;
    vrstvaStitku.appendChild(e); return { ...t, e, vid: false };
  });

  /* ---------- posuvník času ---------- */
  for (let n = 0; n <= NOC_DELKA; n++) {
    const h = zNoci(n), t = document.createElement('i');
    t.className = 'mp-ryska' + (n % 2 === 0 ? ' velka' : '');
    t.style.left = (n / NOC_DELKA * 100) + '%';
    if (n % 2 === 0 && n > 0 && n < NOC_DELKA) { const p = document.createElement('span'); p.textContent = h + ':00'; t.appendChild(p); }
    osaEl.appendChild(t);
  }
  osaEl.style.setProperty('--sviti-od', (noc(P.ZAPAD) / NOC_DELKA * 100) + '%');
  osaEl.style.setProperty('--sviti-do', (noc(P.VYCHOD) / NOC_DELKA * 100) + '%');

  /* ---------- stav ---------- */
  const st = {
    k: 0, pohled: null, vybrany: -1, vybranyKlik: false, najety: -1, udZpozdeni: 0, udPristani: false, udRampa: -1, pevnaHodina: ladeni('hodina'), minulaN: null,
    okna: { v: 0, cil: 0, ceka: false },      /* okna fakulty: 0 tma, 1 rozsvícená; ceka = rozsvítit, až přelet projde 92 % */
    hala: { v: 0, cil: 0, ceka: false, t: 0 },   /* hala Zimního stadionu: totéž jako okna; t = s od plného rozsvícení (dýchání) */
    leti: false, cekaOdecet: undefined,   /* noc: přelet k místu, odečet čekající na dolet */
    hb: null,                             /* hokej:b: běh večera { pauza, t, hotovo } nebo null (jiný krok, varianta a) */
  };
  const HB = {
    od: num(ladeni('hokej_od'), HB_OD), do: num(ladeni('hokej_do'), HB_DO), beh: Math.max(0.5, num(ladeni('hokej_beh'), HB_BEH)),
    zona: Math.max(1, num(ladeni('hokej_zona'), HB_ZONA)),   /* jen ladění a srovnání (?hokej_zona=1 = město bez zápasu) */
    dy: num(ladeni('hokej_dy'), HB_STITEK_DY),
    /* ?hokej_zona_do=21: okolí stadionu naplno jen do 21:00 jako pravidlo na záložním snímku hokeje (16:00–21:00), pak podle rozpisu */
    zonaDo: num(ladeni('hokej_zona_do'), null),
  };
  const C = ctx.cil;

  /* ---------- kamera jako filmová jízda (kamera.js) ----------
     „Tady sedíte.“ a „A když je hokej?“ jsou přelety 3,8 s, štítky najedou při 90 % přeletu, okna fakulty se rozsvítí při 92 % (1,2 s),
     večer zápasu u stadionů najede 0,3 s před dosednutím.
     Ladění: ?let=0..1 zmrazí přelet z pózy předchozího kroku do pózy tohoto kroku v podílu u (např. #1.4?let=0.5),
             ?poza=x,y,vzd,azim,sklon,posun přepíše pózu záběru fakulta/stadion/bez (hledání záběru bez přestavby). */
  const DOBA_LETU = 3.8, DOBA_PREHLEDU = 4.5, K_MISTUM = ['fakulta', 'bez', 'stadion'].concat(RB ? ['rozpis'] : []);   /* rozpis:b: přelet ke čtvrti jako k místu (3,8 s) */
  const POZA = String(new URLSearchParams(location.search).get('poza') || '').split(',').map(Number);
  /* noc: záběr na hokej blíž a jen na Zimní stadion, ať je vidět hranice zóny naplno a ztlumené okolí */
  const POHLED_HOKEJ = { x: ZS[0] + 60, y: ZS[1] - 40, vzd: 1250, azim: -0.4, sklon: 0.62, posun: 330 };   /* 1250 m (dřív 1800): hala zimního stadionu je v záběru větší */
  /* hokej:b: širší záběr, stadion se zónou vlevo od středu a kolem něj dost města, které se během večera ztlumí */
  const POHLED_HOKEJ_B = { x: ZS[0] + 260, y: ZS[1] - 120, vzd: 2700, azim: -0.4, sklon: 0.7, posun: 330 };
  const pozaKroku = jm => (POZA.length === 6 && POZA.every(isFinite) && K_MISTUM.includes(jm)
    ? { x: POZA[0], y: POZA[1], vzd: POZA[2], azim: POZA[3], sklon: POZA[4], posun: POZA[5] } : NOC && jm === 'stadion' ? (HOKEJ_B ? POHLED_HOKEJ_B : POHLED_HOKEJ) : RB && jm === 'rozpis' ? RB.poza : POHLEDY[jm]);
  /* pohled, který patří vnitřnímu stavu k (stejná logika jako v krok) */
  const pohledStavu = k => {
    let p = k <= 2 ? 'k' + Math.max(0, k) : RB && k === 4 ? 'rozpis' : k <= 4 ? 'noc' : k === 5 ? 'fakulta' : k === 6 ? (POHLEDY.bez ? 'bez' : 'celek') : k === 7 ? 'stadion' : 'celek';
    const lp = ladeni('pohled'); if (lp && POHLEDY[lp]) p = lp;
    return p;
  };

  function blikniZnacku() { znackaEl.classList.add('skok'); setTimeout(() => znackaEl.classList.remove('skok'), 60); }
  const zvyrazneni = (v, i) => { const u = D.useky[i]; if (u) v.set(i, u.jm, u.cx, -u.cy); else v.set(-1, -1, 0, 0); };
  function vyber(i, klik) { st.vybrany = i; st.vybranyKlik = !!klik; zvyrazneni(U.uVyber.value, i); }

  /* ---------- kroky ---------- */
  function krok(krokSnimku, hned) {
    const k = KROKY[krokSnimku] !== undefined ? KROKY[krokSnimku] : krokSnimku;
    const byl = st.k; st.k = k;
    hned = hned || REDUKCE;
    rychlaKulisa(NOC);
    /* odhalení ulic: měřené od kroku 1, odhad od kroku 2; světlo se šíří od senzorů */
    ctx.ulice(k >= 1, k >= 2, hned);
    C.noc = k === 0 ? 0.3 : 1;
    C.velikost = k === 0 ? 46 : k <= 2 ? 24 : 18;
    C.senzorLM = k === 0 ? 1 : 0;
    C.ud = 0; st.udZpozdeni = 0; st.udPristani = false; st.udRampa = -1;
    /* ladění ?let=u: z pózy předchozího kroku přelet do pózy tohoto kroku, zastavený v podílu u (data jsou hned) */
    const letLadeni = hned && !REDUKCE && ladeni('let') !== null && krokSnimku > 0 && KROKY[krokSnimku - 1] !== undefined;
    vyber(-1);
    U.uSenzorVyber.value = k === 5 ? senzorFakulta : -1;
    let pohled = 'k' + Math.min(k, 2), odc = null;
    if (k <= 2) { ctx.rezim(''); ctx.nastavCas(17, hned); }
    else if (k === 3) { ctx.rezim('plan'); ctx.nastavCas(17, true); ctx.nastavCas('beh'); pohled = 'noc'; }
    else if (k === 4 && RB) { ctx.rezim('provoz'); ctx.nastavCas(17, true); pohled = 'rozpis'; }   /* rozpis:b: hodiny stojí na 17:00, rozběhne je RB po doletu */
    else if (k === 4) { ctx.rezim('provoz'); if (!hned) blikniZnacku(); ctx.nastavCas(17, true); ctx.nastavCas('beh'); pohled = 'noc'; }
    else if (k === 5) { ctx.rezim('provoz'); ctx.nastavCas(19.5, hned || NOC); pohled = 'fakulta'; odc = ODECET.fakulta; if (usekFakulta) vyber(usekFakulta.i); }   /* noc: čas hned (hodiny jsou při přeletu schované), ne pozpátku přes půlnoc */
    else if (k === 6) { ctx.rezim('provoz'); ctx.nastavCas(20.5, hned); pohled = POHLEDY.bez ? 'bez' : 'celek'; odc = ODECET.bez; if (usekBez) vyber(usekBez.i); }
    else if (k === 7) { ctx.rezim('provoz'); ctx.nastavCas(HOKEJ_B ? HB.od : NOC ? HOKEJ_HODINA : 20.5, hned || NOC); pohled = 'stadion'; odc = NOC ? null : ODECET.stadion; if (hned && !letLadeni) st.udZpozdeni = 0.01; else st.udPristani = true; }   /* špičky jednou větou: 5× u stadionu a okolí, které se ten večer netlumí (samostatný snímek o hokeji je záložní); světlo zápasu najede 0,3 s před dosednutím kamery */
    else { ctx.rezim('provoz'); ctx.nastavCas('beh'); pohled = 'celek'; }
    /* noc: zóna „naplno“ jen kolem Zimního stadionu (uUd2 = totéž místo), jinak obě jako dřív */
    if (NOC && k === 7 && HOKEJ_B) { U.uUd1.value.set(ZS[0], -ZS[1], HB.zona); U.uUd2.value.set(AS[0], -AS[1], HB.zona); }   /* hokej:b: oba stadiony, 500 m */
    else if (NOC && k === 7) { U.uUd1.value.set(ZS[0], -ZS[1], HOKEJ_ZONA_M); U.uUd2.value.set(ZS[0], -ZS[1], HOKEJ_ZONA_M); } else { U.uUd1.value.set(ZS[0], -ZS[1], 520); U.uUd2.value.set(AS[0], -AS[1], 520); }
    s.classList.remove('mp-pryc');
    /* hokej:b: večer poběží jednou od začátku; jiný krok běh zruší (čas nastavil řádek výš, hodiny nezůstanou v polovině) */
    st.hb = HOKEJ_B && k === 7 ? { pauza: hned ? HB_PAUZA_HNED : HB_PAUZA, t: 0, hotovo: false } : null;
    if (st.hb && REDUKCE) { ctx.nastavCas(HB.do, true); st.hb.hotovo = true; }
    s.classList.toggle('mp-hokej-b', !!st.hb);
    s.classList.toggle('mp-stridme', NOC && (k === 5 || k === 7));
    if (st.pevnaHodina !== null) ctx.nastavCas(st.pevnaHodina, true);
    if (ladeni('rezim')) ctx.rezim(ladeni('rezim'));
    const lp = ladeni('pohled'); if (lp && POHLEDY[lp]) pohled = lp;
    const lv = ladeni('vyber'); if (lv !== null && D.useky[lv]) { vyber(lv, true); odc = odecetUseku(D.useky[lv]); }
    if (hned) { U.uPlan.value = C.plan; U.uProvoz.value = C.provoz; U.uNoc.value = C.noc; U.uVelikost.value = C.velikost; U.uSenzorLM.value = C.senzorLM; }
    /* kamera: v přehledu se jen pomalu posouvá, k místům přelétá */
    const daleko = K_MISTUM.includes(pohled) || K_MISTUM.includes(st.pohled);
    if (letLadeni) {
      const pred = pohledStavu(KROKY[krokSnimku - 1]);
      rig.letDo(pozaKroku(pred), 0);
      rig.letDo(pozaKroku(pohled), K_MISTUM.includes(pohled) || K_MISTUM.includes(pred) ? DOBA_LETU : DOBA_PREHLEDU);
      rig.zmraz(+ladeni('let'));
    } else if (pohled !== st.pohled || hned) ctx.letDo(pozaKroku(pohled), hned ? 0 : daleko ? DOBA_LETU : DOBA_PREHLEDU);
    st.pohled = pohled;
    /* okna fakulty: tma při příletu, rozsvítí se, když přelet projde 92 %; hned (skok, omezený pohyb) rovnou svítí */
    if (pohled === 'fakulta') {
      if (hned && !letLadeni) { st.okna.cil = 1; st.okna.v = 1; st.okna.ceka = false; }
      else if (st.okna.cil < 1) st.okna.ceka = true;
    } else { st.okna.cil = 0; st.okna.ceka = false; if (hned) st.okna.v = 0; }
    /* hala Zimního stadionu: stojí jen v kroku hokeje, při přeletu tmavá, rozsvítí se jako okna fakulty (92 % přeletu, 1,2 s);
       hned (skok, omezený pohyb) rovnou svítí. Jiný krok: zhasne (0,6 s) a zmizí, krabici z mapy vrátí snimek */
    const ha = st.hala;
    if (k === 7) {
      if (hala) hala.ukaz(true);
      if (hned && !letLadeni) { ha.cil = 1; ha.v = 1; ha.ceka = false; }
      else if (ha.cil < 1) ha.ceka = true;
    } else {
      ha.cil = 0; ha.ceka = false;
      if (hned) { ha.v = 0; if (hala) hala.ukaz(false); }
    }
    rig.nastavUnos(K_MISTUM.includes(pohled) ? 0.004 : 0.012);
    /* noc: při přeletu k místu nadpis, odečet a hodiny počkají na 88 % přeletu (snimek) */
    st.leti = NOC && !hned && K_MISTUM.includes(pohled) && rig.leti();
    s.classList.toggle('mp-leti', st.leti);
    st.cekaOdecet = st.leti ? (odc || null) : undefined;
    odecet.ukaz(st.leti ? null : (odc || null));
    s.classList.toggle('mp-odecet-je', !!odc && !st.leti);
    s.classList.toggle('mp-hodiny-je', k >= 3 && !(NOC && k === 7 && !HOKEJ_B));   /* noc: hokej bez hodin, ať neodporují „Hodinu před hokejem“; hokej:b hodiny má (běží) */
    s.classList.toggle('mp-legenda1', k >= 1); s.classList.toggle('mp-legenda2', k >= 2);
    if (RB) RB.krok(k, hned && !letLadeni);   /* rozpis:b: skok adresou = konečný stav, jiný krok rozpisy schová a vrátí styl ulic */
    if (byl !== k) skryjNajeti();
  }

  function vstup({ dopredu, hned }) {
    if (dopredu && hned && st.k === 0 && !REDUKCE) {
      /* příchod ze tmy: senzory se rozsvítí od středu, kamera pomalu klesá */
      U.uObjev.value = NOC ? 0.3 : -0.6; U.uNoc.value = 0.05;   /* noc: senzory se rozsvítí dřív, kratší tma po vstupu */
      ctx.letDo(POHLEDY.uvod, 0); ctx.letDo(POHLEDY.k0, 9, { profil: 'ven' });   /* jen dojezd: kamera už jede, když se snímek rozsvítí */
    } else U.uObjev.value = 99;
    rychlaKulisa(NOC);
    s.classList.add('mp-hotovo');
  }
  /* noc: při vstupu na mapu se kulisa města prolne rychleji a bez čekání (css .kulisa.je.mp-rychle); ostatní snímky města beze změny */
  function rychlaKulisa(ano) { const kl = document.querySelector('.kulisa'); if (kl) kl.classList.toggle('mp-rychle', !!ano); }
  /* při návratu z jiného snímku města se na pohled kroku přeletí; okna fakulty mimo tenhle snímek nesvítí */
  function odchod() {
    skryjNajeti(); st.pohled = null; st.udPristani = false; st.udRampa = -1;
    st.okna.cil = 0; st.okna.v = 0; st.okna.ceka = false;
    st.hala.cil = 0; st.hala.v = 0; st.hala.ceka = false; if (hala) { hala.svit(0); hala.ukaz(false); }   /* krabice budov sdílejí další snímky města */
    st.leti = false; st.cekaOdecet = undefined; s.classList.remove('mp-leti'); rychlaKulisa(false);
    if (st.hb) { st.hb = null; s.classList.remove('mp-hokej-b', 'mp-hokej-bezi'); }   /* hokej:b: běh večera končí s odchodem (návrat ho pustí znovu od 20:30) */
    if (RB) RB.odchod();   /* rozpis:b: rozpisy pryč, styl ulic zpět (návrat pustí hodiny znovu od 17:00) */
    U.uUd1.value.set(ZS[0], -ZS[1], 520); U.uUd2.value.set(AS[0], -AS[1], 520);
    if (NOC) s.classList.add('mp-pryc');   /* texty zmizí hned, ať se neprolínají do dalšího snímku */
    const f = ctx.fakulta(); if (f) f.okna(0);
  }

  /* ---------- smyčka (po posunu kamery, před kreslením) ---------- */
  function snimek(dt) {
    if (st.udZpozdeni > 0) { st.udZpozdeni -= dt; if (st.udZpozdeni <= 0) C.ud = 1; }   /* večer zápasu: okolí stadionů se po příletu rozsvítí naplno */
    /* večer zápasu najede 0,3 s před dosednutím kamery u stadionů */
    if (st.udPristani && (!rig.leti() || rig.zbyva() <= 0.3)) { st.udPristani = false; if (NOC) st.udRampa = 0; else C.ud = 1; }
    /* noc: po doletu se okolí stadionu rozsvěcí pomalu (2 s), zbytek města zůstává ztlumený: je vidět, kde se ten večer netlumí */
    if (st.udRampa >= 0) { st.udRampa = Math.min(1, st.udRampa + dt / 2); C.ud = st.udRampa * st.udRampa * (3 - 2 * st.udRampa); if (st.udRampa >= 1) st.udRampa = -1; }
    /* hokej:b: až kamera dosedne a okolí stadionu svítí naplno, hodiny jednou proběhnou večer (rozjezd i dojezd měkce) a zůstanou stát */
    const hb = st.hb;
    if (hb && !hb.hotovo && (hb.bezi || (!st.leti && !rig.leti() && C.ud >= 1 && st.udRampa < 0 && !st.udPristani && st.udZpozdeni <= 0))) {
      if (hb.pauza > 0) hb.pauza -= dt;
      else {
        hb.bezi = true;
        hb.t = Math.min(HB.beh, hb.t + dt);
        const u = hb.t / HB.beh, e = u * u * (3 - 2 * u);
        const h = HB.od + (HB.do - HB.od) * e;
        ctx.nastavCas(h, true);
        if (HB.zonaDo !== null && h >= HB.zonaDo) C.ud = 0;   /* jen s ?hokej_zona_do: po konci pravidla okolí zpět na rozpis */
        if (u >= 1) hb.hotovo = true;
      }
    }
    /* hokej:b: jakmile hodiny vyrazí (nebo rovnou stojí na konci), „Hodinu před hokejem“ zmizí, ať neodporuje hodinám (věta je v poznámkách) */
    if (HOKEJ_B) s.classList.toggle('mp-hokej-bezi', !!(hb && (hb.bezi || hb.hotovo)));
    if (RB) RB.snimek(dt);   /* rozpis:b: běh hodin 17:00 → 21:00, rozpisy u ulic, záblesk při ubrání */
    /* noc: konec přeletu k místu (kamera opticky dosedla), teď naskočí nadpis, hodiny a odečet */
    if (st.leti && (!rig.leti() || rig.postup() >= 0.75 || rig.zbyva() <= 0.6)) {
      st.leti = false; s.classList.remove('mp-leti');
      if (st.cekaOdecet !== undefined) { const o = st.cekaOdecet; st.cekaOdecet = undefined; odecet.ukaz(o); s.classList.toggle('mp-odecet-je', !!o); }
    }
    /* okna fakulty: rozsvítí se jednou, za 1,2 s, když přelet k fakultě projde 92 % */
    const ok = st.okna, fak = ctx.fakulta();
    if (ok.ceka && (!rig.leti() || rig.postup() >= 0.92)) { ok.ceka = false; ok.cil = 1; }
    if (REDUKCE) ok.v = ok.cil;
    else if (ok.v < ok.cil) ok.v = Math.min(ok.cil, ok.v + dt / 1.2);
    else if (ok.v > ok.cil) ok.v = Math.max(ok.cil, ok.v - dt / 0.6);
    if (fak) fak.okna(ok.v * ok.v * (3 - 2 * ok.v));
    /* hala Zimního stadionu: stejné rozsvícení jako okna fakulty, po plném rozsvícení jemně dýchá (s omezeným pohybem ne) */
    const ha = st.hala;
    if (ha.ceka && (!rig.leti() || rig.postup() >= 0.92)) { ha.ceka = false; ha.cil = 1; }
    if (REDUKCE) ha.v = ha.cil;
    else if (ha.v < ha.cil) ha.v = Math.min(ha.cil, ha.v + dt / HALA_ROZSVIT);
    else if (ha.v > ha.cil) ha.v = Math.max(ha.cil, ha.v - dt / HALA_ZHASNI);
    ha.t = ha.v >= 1 ? ha.t + dt : 0;
    if (hala) {
      const dech = REDUKCE ? 1 : 1 + HALA_DECH * Math.sin(ha.t * 2 * Math.PI / HALA_DECH_S) * Math.min(1, ha.t / 2);
      hala.svit(ha.v * ha.v * (3 - 2 * ha.v) * dech);
      if (st.k !== 7 && ha.v <= 0) hala.ukaz(false);   /* po zhasnutí pryč, krabice z mapy zpět */
    }
    zvyrazneni(U.uNajeti.value, st.najety);
    const h = ctx.hodina(), n = noc(h);
    if (st.minulaN !== null && n < st.minulaN - 6) blikniZnacku();   /* noc v běhu začala znovu */
    st.minulaN = n;
    stitky();
    posuvnik(h);
    odecet.cas(h);
  }

  function stitky() {
    STITKY.forEach(t => {
      let vid = t.kroky.includes(st.k) && (!rig.leti() || rig.postup() >= 0.9);   /* kamera po přistání nestojí: štítky najedou ke konci přeletu */
      if (vid || t.vid) {
        const p = ctx.naPlatno(t.b[0], t.b[1], t.vyska && (!t.sModelem || ctx.fakulta()) ? t.vyska : 0);
        vid = vid && p.videt && p.x > 40 && p.x < 1880 && p.y > 120 && p.y < 900;
        if (t.vpravo) {   /* „5×“ až za pravou hranou zóny naplno, ať tma pod číslem neleží na okolí stadionu */
          let xz = p.x;
          for (let a = 0; a < 8; a++) xz = Math.max(xz, ctx.naPlatno(t.b[0] + Math.cos(a * Math.PI / 4) * HOKEJ_ZONA_M, t.b[1] + Math.sin(a * Math.PI / 4) * HOKEJ_ZONA_M).x);
          t.e.style.transform = `translate(${(xz + 60 + (HOKEJ_B ? HB_STITEK_DX : 0)).toFixed(1)}px, ${(p.y + (HOKEJ_B ? HB.dy : 0)).toFixed(1)}px) translate(0, -50%)`;
        } else t.e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, ${t.dole ? '22px' : 'calc(-100% - 22px)'})`;
      }
      if (vid !== t.vid) { t.vid = vid; t.e.classList.toggle('je', vid); }
    });
  }
  let posledniMinuta = -1;
  function posuvnik(hodina) {
    const n = Math.max(0, Math.min(NOC_DELKA, noc(hodina)));
    znackaEl.style.transform = `translateX(${(n / NOC_DELKA * 1620).toFixed(1)}px)`;
    const minuta = Math.round(hodina * 60) % 1440;
    if (minuta !== posledniMinuta) { posledniMinuta = minuta; hodinyEl.textContent = Sv.cas(hodina); s.classList.toggle('mp-den', !P.sviti(hodina)); }
  }

  /* ---------- myš (jen na aktivním snímku) ---------- */
  const zde = () => s.classList.contains('aktivni');
  const naPlochu = e => { const rc = host.getBoundingClientRect(); return { x: (e.clientX - rc.left) * 1920 / rc.width, y: (e.clientY - rc.top) * 1080 / rc.height }; };
  const povolen = i => { const z = D.useky[i].zdroj; return (z === 1 || z === 3) ? st.k >= 1 : st.k >= 2; };
  const bod = new THREE.Vector3();
  function hledej(p) {
    if (st.k < 1) return -1;
    const g = rig.naZemi(p.x, p.y);
    if (!g) return -1;
    const mpp = 2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) / 1080 * kamera.position.distanceTo(bod.set(g.x, 0, -g.y));
    return najdi(g.x, g.y, Math.max(5, 9 * mpp), povolen);
  }
  function ukazNajeti(i, p) {
    st.najety = i;
    host.classList.toggle('nad-ulici', i >= 0);
    if (i < 0) { najetiEl.classList.remove('je'); return; }
    const u = D.useky[i];
    const pas = u.zdroj === 0 ? M.pasmo[u.druh] : null;
    najetiEl.innerHTML = `<b>${(u.jmeno || 'ulice bez jména').replace(/</g, '&lt;')}</b><span>${pas ? rozsah(u.aut * pas[1], u.aut * pas[2]) : cz(zaokrouhli(u.aut))}${NBSP}aut za den · ${['odhad', 'měřeno', 'měření a odhad', 'sčítání ŘSD'][u.zdroj]}</span>`;
    const vlevo = p.x > 1400;
    najetiEl.style.transform = `translate(${(p.x + (vlevo ? -22 : 22)).toFixed(0)}px, ${(p.y - 18).toFixed(0)}px) translate(${vlevo ? '-100%' : '0'}, -100%)`;
    najetiEl.classList.add('je');
  }
  function skryjNajeti() { st.najety = -1; najetiEl.classList.remove('je'); host.classList.remove('nad-ulici'); }

  let tah = null, cekaHover = null;
  host.addEventListener('contextmenu', e => e.preventDefault());
  host.addEventListener('pointerdown', e => {
    if (!zde()) return;
    const p = naPlochu(e);
    tah = { id: e.pointerId, p, start: p, rezim: e.button === 2 || e.shiftKey ? 'posun' : 'otoc', ujeto: 0, t: performance.now() };
    host.setPointerCapture(e.pointerId); host.classList.add('tahne'); skryjNajeti();
  });
  host.addEventListener('pointermove', e => {
    if (!zde()) return;
    const p = naPlochu(e);
    if (tah && tah.id === e.pointerId) {
      const dx = p.x - tah.p.x, dy = p.y - tah.p.y;
      tah.ujeto += Math.abs(dx) + Math.abs(dy);
      if (tah.ujeto > 4) {
        if (tah.rezim === 'posun') rig.posun(rig.naZemi(tah.p.x, tah.p.y), rig.naZemi(p.x, p.y)); else rig.otoc(dx, dy);
      }
      tah.p = p;
      return;
    }
    if (cekaHover) return;
    cekaHover = requestAnimationFrame(() => { cekaHover = null; ukazNajeti(hledej(p), p); });
  });
  const pust = e => {
    if (!tah || tah.id !== e.pointerId) return;
    const klik = tah.ujeto <= 4 && e.type === 'pointerup';
    host.classList.remove('tahne'); tah = null;
    if (!klik) return;
    const i = hledej(naPlochu(e));
    if (i >= 0) {
      st.cekaOdecet = undefined;
      vyber(i, true); odecet.ukaz(odecetUseku(D.useky[i])); s.classList.add('mp-odecet-je');
      const u = D.useky[i];   /* ulice se posune vlevo od odečtu, aby ho nepřekřížila */
      ctx.letDo({ x: u.cx, y: u.cy, vzd: Math.min(rig.cil.vzd, 3200), posun: 330 }, 1.6);
    }
    else if (st.vybranyKlik) { vyber(-1); krokOdecet(); }
  };
  host.addEventListener('pointerup', pust); host.addEventListener('pointercancel', pust);
  host.addEventListener('pointerleave', () => { if (!tah) skryjNajeti(); });
  host.addEventListener('wheel', e => {
    e.preventDefault();
    if (!zde()) return;
    const p = naPlochu(e), d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    rig.priblizKBodu(Math.exp(d * (e.ctrlKey ? 0.01 : 0.0015)), rig.naZemi(p.x, p.y));
  }, { passive: false });
  /* odečet patřící ke kroku (po zrušení výběru kliknutím do prázdna) */
  function krokOdecet() {
    const o = st.k === 5 ? ODECET.fakulta : st.k === 6 ? ODECET.bez : st.k === 7 ? ODECET.stadion : null;
    if (st.k === 5 && usekFakulta) vyber(usekFakulta.i); else if (st.k === 6 && usekBez) vyber(usekBez.i);
    odecet.ukaz(o || null); s.classList.toggle('mp-odecet-je', !!o);
  }

  /* tažení času */
  let tahCasu = null;
  const casZ = e => { const rc = osaEl.getBoundingClientRect(); return zNoci(Math.max(0, Math.min(1, (e.clientX - rc.left) / rc.width)) * NOC_DELKA); };
  casEl.addEventListener('pointerdown', e => { tahCasu = e.pointerId; casEl.setPointerCapture(e.pointerId); casEl.classList.add('tahne'); ctx.nastavCas(casZ(e), true); });
  casEl.addEventListener('pointermove', e => { if (tahCasu === e.pointerId) ctx.nastavCas(casZ(e), true); });
  const pustCas = e => { if (tahCasu === e.pointerId) { tahCasu = null; casEl.classList.remove('tahne'); } };
  casEl.addEventListener('pointerup', pustCas); casEl.addEventListener('pointercancel', pustCas);

  /* měření (tools/noc-rh-hokej.mjs): body mřížky po 20 m v px plochy, okolí stadionu (do 300 m) a zbytek města (450–1500 m) */
  s.__hokejBody = () => {
    const zona = [], mesto = [];
    /* hokej:b: okolí = do 275 m od kteréhokoli stadionu (plně svítí), město = dál než 600 m od obou; geometrie pevná i s ?hokej_zona */
    const SB = HOKEJ_B ? [(ZS[0] + AS[0]) / 2, (ZS[1] + AS[1]) / 2] : ZS;
    for (let dx = -1500; dx <= 1500; dx += 20) for (let dy = -1500; dy <= 1500; dy += 20) {
      const x = SB[0] + dx, y = SB[1] + dy;
      const d = HOKEJ_B ? Math.min(Math.hypot(x - ZS[0], y - ZS[1]), Math.hypot(x - AS[0], y - AS[1])) : Math.hypot(dx, dy);
      const cil = HOKEJ_B ? (d <= HB_ZONA * 0.55 ? zona : d >= HB_ZONA + 100 && Math.hypot(dx, dy) <= 1500 ? mesto : null)
        : d <= 300 ? zona : d >= 450 && d <= 1500 ? mesto : null;
      if (!cil) continue;
      const p = ctx.naPlatno(x, y, 0);
      if (p.videt && p.x > 4 && p.x < 1916 && p.y > 4 && p.y < 1076) cil.push(Math.round(p.x), Math.round(p.y));
    }
    return { zona, mesto, hodina: ctx.hodina(), ud: U.uUdSila.value };
  };

  /* ladění: ?dalsi=2 po načtení dvakrát stiskne mezerník (po 1,5 s), ať jde vyfotit i přechod */
  const dalsi = ladeni('dalsi');
  for (let n = 0; n < (dalsi || 0); n++) setTimeout(() => window.deck && window.deck.dalsi(), 600 + n * 1500);

  return { krok, vstup, odchod, snimek };
}
