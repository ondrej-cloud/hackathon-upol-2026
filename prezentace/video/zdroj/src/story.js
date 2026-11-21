// SCÉNÁŘ: texty a časování titulků. Všechny texty animace se mění TADY (a pak se jen znovu vyrenderuje).
// Verze 3 – jednoduchá, ve stylu prezentace (jedno písmo, žádné rámečky), úvod přímo před Přírodovědeckou fakultou UP:
//   1. Černá. „Olomouc, 3:00“
//   2. Pomalá jízda prázdnou třídou 17. listopadu kolem fakulty, lampy svítí naplno. „Za hodinu tudy projede 30 aut.“
//   3. Stejné místo v 17:00, ulice plná aut, lampy stejně. „V pět odpoledne jich je 850. Lampy to nevědí.“
//   +  Jak: 1 senzory počítají auta → 2 kde senzor není, odhadne to model → 3 každá ulice dostane vlastní rozpis
//   4. Kamera nad městem, hodiny běží od odpoledne do rána, ulice se jedna po druhé tlumí podle provozu.
//   5. Okolí stadionu zůstane jasné. „Když hraje hokej, u stadionu se netlumí.“
//   6. Název jako titulní snímek prezentace: „Světlo na míru. Každá ulice svítí podle svého provozu.“
// Čísla: 30 a 850 aut za hodinu = data týmu, profil „03551.17.listopadu2“ (typický pracovní den: 3:00 = 30, 17:00 = 851).
//        Stejný výpočet dává pro třídu Míru 20 a 895 (původní čísla kostry) – viz ZADANI-A-STAV.md.

export const T = {
  intro: [0.0, 3.4],        // tma, „Olomouc, 3:00“
  problem: [3.4, 14.4],     // jízda třídou 17. listopadu ve 3:00 (prázdno, lampy naplno) → 17:00 (850 aut, lampy stejně)
  data: [14.4, 17.6],       // 1 · senzory počítají auta
  model: [17.6, 21.4],      // 2 · kde senzor není, odhadne to model
  plan: [21.4, 24.6],       // 3 · každá ulice dostane vlastní rozpis
  result: [24.6, 33.6],     // časosběr od odpoledne do rána: ulice se tlumí jedna po druhé; u stadionu se při hokeji netlumí
  title: [33.6, 40.0],      // název
  rush: 10.55,              // okamžik střihu 3:00 → 17:00
  stadium: [28.2, 32.2],    // záběr na okolí stadionu
  end: 40.0,
};

const SRC = 'zdroj: městský sčítač dopravy na tř. 17. listopadu · typický pracovní den, podzim 2026';

export const STORY = {
  T,
  project: 'Světlo na míru',
  // Titulky: kicker (malý řádek nad), title (hlavní sdělení, max 2 řádky – \n), sub (doplňující věta), src (drobný řádek se zdrojem čísla).
  // pos: 'bl' vlevo dole (výchozí), 'c' střed.  accent: část title zvýrazněná teplou barvou lamp.
  captions: [
    { id: 'c-open',    t0: 0.55, t1: 3.3,  pos: 'c', kicker: '', title: 'Olomouc, 3:00', accent: '', sub: '' },
    { id: 'c-street',  t0: 5.0,  t1: 10.2, kicker: '', title: 'Třída 17. listopadu.\nZa hodinu tudy projede 30 aut.', accent: '30 aut.', sub: '', src: SRC },
    { id: 'c-rush',    t0: 11.0, t1: 14.3, kicker: '', title: 'V pět odpoledne jich je 850.\nLampy to nevědí.', accent: 'Lampy to nevědí.', sub: 'Svítí podle hodin, ne podle provozu.', src: SRC },
    { id: 'c-data',    t0: 14.8, t1: 17.5, kicker: '1 · Senzory', title: 'Senzory počítají auta.', accent: '', sub: '' },
    { id: 'c-model',   t0: 17.9, t1: 21.3, kicker: '2 · Model', title: 'Kde senzor není,\nodhadne to model.', accent: 'odhadne to model.', sub: '' },
    { id: 'c-plan',    t0: 21.7, t1: 24.5, kicker: '3 · Rozpis', title: 'Každá ulice dostane\nvlastní rozpis.', accent: 'vlastní rozpis.', sub: 'Do lampy se nahraje předem.' },
    { id: 'c-dim',     t0: 24.9, t1: 28.0, kicker: '', title: 'Večer provoz klesá\na ulice se ztlumí.', accent: 'ulice se ztlumí.', sub: 'Každá podle svého rozpisu. Šetří se elektřina.' },
    { id: 'c-stadium', t0: 28.4, t1: 32.3, kicker: '', title: 'Když hraje hokej,\nu stadionu se netlumí.', accent: 'u stadionu se netlumí.', sub: '' },
    { id: 'c-night',   t0: 32.6, t1: 34.9, kicker: '', title: 'Přes noc zůstává ztlumeno.\nRáno se světlo vrátí.', accent: 'Ráno se světlo vrátí.', sub: '' },
  ],
  // Velké číslo výsledku se NEPOUŽÍVÁ (kostra: úsporu nenafukovat, nejvýš pět čísel v celé prezentaci).
  result: { t0: 999, t1: 1000, value: 0, prefix: '', suffix: '', label: '', note: '' },
  // Závěrečný titul = titulní snímek prezentace (prezentace/deck/slajdy/01-titul.html)
  title: {
    kicker: 'Hackathon Olomouckého kraje 2026',
    main: 'Světlo na míru',
    tagline: 'Každá ulice svítí podle svého provozu.',
    footer: 'Gymnázium Olomouc-Hejčín',   // jako na titulním snímku prezentace; lze změnit (název týmu, jména)
  },
  // Popisky ve scéně
  hud: {
    tag: 'Světlo na míru',
    gaugeTraffic: 'provoz', gaugeLamps: 'výkon lamp',
    graphTitle: '', legendTraffic: 'provoz', legendLamps: 'výkon lamp', legendFixed: 'dosud', legendSaved: 'ušetřená energie',
    steps: ['Senzory', 'Model', 'Rozpis'],
    modeBefore: 'Dnes · jeden rozpis pro všechny hlavní ulice', modeAfter: 'Světlo na míru · každá ulice podle svého provozu',
    sensorLegend: 'dopravní senzory města (skutečné polohy)',
    levels: ['100 %', '75 %', '50 %'],
    stadiumTitle: 'Zimní stadion', stadiumSub: 'hraje se hokej · lampy svítí naplno',
  },
  // Rovnice modelu (ve verzi 3 se ve filmu neukazují; odpovídají skutečnému modelu projektu – hodí se do prezentace).
  equations: [
    { id: 'typical', tex: '\\hat{y}_{u}(d,h)=\\operatorname{med}_{k=1..4}\\; y_{u}(d-7k,\\,h)', note: 'typický den z posledních 4 týdnů' },
    { id: 'ensemble', tex: '\\hat{Y}_{u}=\\tfrac{1}{5}\\sum_{m=1}^{5} f_{m}(\\mathbf{x}_{u})', note: 'průměr 5 modelů: lasso · Huber · náhodný les · extra trees · gradient boosting' },
    { id: 'hourly', tex: '\\hat{y}_{u}(h)=\\hat{Y}_{u}\\cdot p_{\\,\\text{typ}(u)}(h)', note: 'denní odhad × typický průběh dne' },
    { id: 'level', tex: 'L_{u}(h)=\\begin{cases}100\\,\\% & \\rho>0{,}45\\\\ 75\\,\\% & 0{,}15<\\rho\\le 0{,}45\\\\ 50\\,\\% & \\rho\\le 0{,}15\\end{cases}\\qquad \\rho=\\dfrac{1{,}2\\,\\hat{y}_{u}(h)}{C_{u}}', note: 'třída osvětlení podle poměru provozu a kapacity (rezerva 20 %)' },
    { id: 'energy', tex: 'E=\\sum_{u}\\sum_{h} P_{u}\\,L_{u}(h)\\,\\Delta t', note: 'spotřeba = příkon × úroveň × čas' },
  ],
};
