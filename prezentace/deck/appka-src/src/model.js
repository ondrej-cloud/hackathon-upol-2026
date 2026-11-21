/* Model aplikace: všechny výpočty bez obrazovky. Hodiny úseků bere z pripravData (mapa3d-src/src/data.js), rozpisy počítá
   parametrickým pravidlem (src/pravidla.js), ulice skládá z úseků stejného jména (rozpis podle nejrušnějšího úseku),
   dosazuje víkend (změřený u 80 ulic, jinak poměrem), večer zápasu, energii za noc a za rok (DATA.rok), pásmo odhadu,
   jistotu rozpisu, souhrn města, řádky tabulky a stažení. Dálnice (ŘSD) nesvítí a do souhrnů nepatří.
   Vrací i hotové české texty, ať je každá část nepíše po svém; věty jsou psané jako přínos dat, ne jako výčitka městu.
   Žádné číslo se nevymýšlí: co není v datech, model nevrací. Koruny se nepočítají. Tvary výstupů popisuje API.md. */
import { pripravData } from '../../mapa3d-src/src/data.js';
import { vytvorPravidla, ocistiNastaveni, VYCHOZI_PRAVIDLO, jeVicepruhova, ZAPAD, VYCHOD, sviti } from './pravidla.js';
import * as F from './format.js';
import { csvZRadku, jsonZRadku } from './export.js';

const { NBSP } = F;
const POLOMER_STADIONU = 520;                        /* m, stejně jako snímek 05 */
const MISTO_STADIONU = { hokej: 'Zimní stadion', fotbal: 'Andrův stadion' };
const PLANOVANY_DO = 150;                            /* m: plánovaný senzor „u ulice“ */
const MERI_DO = 60;                                  /* m: senzor, který měří ulici, stojí u ní */
const U_SENZORU = 30;                                /* m: „úsek u senzoru“ */
const HRANICE_NASLEPO = 3000;                        /* aut za den: rušná / klidná ulice ve zkoušce naslepo */
const NOC_OD = Math.floor(ZAPAD), NOC_DO = 24 + VYCHOD;
const DNY_STAZENI = [['pracovni', 'pracovní'], ['vikend', 'víkend']];
const ZVEREJNENO = '22.' + NBSP + '11.' + NBSP + '2026', ZVEREJNENO_ISO = '2026-11-22';
export const DALNICE_VETA = 'Dálnici spravuje ŘSD, ne město. Rozpis pro ni nedáváme.';
const NULA = Object.freeze(new Array(24).fill(0));

const jeVikend = d => d === 'vikend';
const soucet = a => a.reduce((x, y) => x + y, 0);
const mod24 = h => ((h % 24) + 24) % 24;
/* pořadí hodiny v noci (od poledne), ať se dá říct „dřív“ a „později“ přes půlnoc */
const vNoci = h => (h - 12 + 24) % 24;
const JE_DALNICE = /^d\d+(\s+d\d+)*$/i;              /* jména dálnic v mapě: d35, d46, d35 d46, … */
const JE_SILNICE = /^\d+[a-z]?(\s+\d+[a-z]?)*$/i;    /* číslo silnice místo jména: 635, 4464, 46 55 */
const ZKRATKA = /(^|\s)(tř|nám)\./i;
/* stejná ulice pod zkratkou: „tř. Svobody“ = „třída Svobody“, „Kollárovo nám.“ = „Kollárovo náměstí“ */
const klicSkupiny = j => F.klic(String(j).replace(/(^|\s)tř\.\s*/gi, '$1třída ').replace(/(^|\s)nám\.\s*/gi, '$1náměstí '));
const zobrazJmeno = j => (JE_DALNICE.test(j) ? j.toUpperCase() : JE_SILNICE.test(j) ? 'silnice ' + j
  : j.replace(/(^|\s)tř\.\s*/g, '$1třída ').replace(/(^|\s)nám\.(\s|$)/g, '$1náměstí$2').trim());
const slovy = n => ({ 2: 'dva', 3: 'tři', 4: 'čtyři' })[n] || String(n);
const seznamA = a => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' a ' + a[a.length - 1]);
const kratce = x => F.cislo(x, Math.abs(x * 10 - Math.round(x * 10)) < 1e-9 ? 1 : 2);
/* totéž měřené místo v DATA.test a MAPA.senzory: názvy jsou v datech různě uříznuté, porovná se část před čárkou */
const stejneMisto = (a, b) => a === b || String(a).split(',')[0] === String(b).split(',')[0];

/* večer zápasu ze stavu aplikace: { sport, zacatek } nebo null */
export function zapasZeStavu(s) {
  return s && s.den === 'zapas' ? { sport: s.sport === 'fotbal' ? 'fotbal' : 'hokej', zacatek: isFinite(s.zacatek) ? +s.zacatek : 18 } : null;
}

/* vzdálenost bodu od lomené čáry [x1,y1,x2,y2,…] */
function vzdalenostKCare(b, x, y) {
  if (b.length < 4) return Math.hypot(b[0] - x, b[1] - y);
  let d = Infinity;
  for (let k = 2; k < b.length; k += 2) {
    const x1 = b[k - 2], y1 = b[k - 1], dx = b[k] - x1, dy = b[k + 1] - y1, l2 = dx * dx + dy * dy;
    const f = l2 > 0 ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / l2)) : 0;
    d = Math.min(d, Math.hypot(x - x1 - f * dx, y - y1 - f * dy));
  }
  return d;
}

/* rozdělená silnice: mezi jednosměrnými úseky téhož jména jsou dva protisměrné vedle sebe (do 60 m) */
function jeRozdelena(us) {
  const j = us.filter(u => u.jedn);
  const smer = b => Math.atan2(b[b.length - 1] - b[1], b[b.length - 2] - b[0]);
  for (const a of j) for (const c of j) {
    if (a === c) continue;
    const d = Math.atan2(Math.sin(smer(a.body) - smer(c.body)), Math.cos(smer(a.body) - smer(c.body)));
    if (Math.abs(Math.abs(d) - Math.PI) < 0.5 && vzdalenostKCare(c.body, a.cx, a.cy) < 60) return true;
  }
  return false;
}

/* váhy hodin svícení jedné noci: kolik hodin svícení připadá na hodinu dne h (krajní hodiny podílem) */
function vahyNoci(zap, vyp) {
  const w = new Array(24).fill(0);
  for (let h = Math.floor(zap); h < 24; h++) w[h] += h + 1 - Math.max(h, zap);
  for (let h = 0; h < vyp; h++) w[h] += Math.min(h + 1, vyp) - h;
  return w;
}

export function vytvorModel(MAPA, DATA) {
  let nastaveni = { ...VYCHOZI_PRAVIDLO }, P = vytvorPravidla(nastaveni), verze = 1;
  const D = pripravData(MAPA, DATA, P);
  const useky = D.useky, N = useky.length;
  const cache = new Map(), stale = new Map();            /* cache se po změně pravidla maže, stale ne (nezávisí na pravidle) */
  const zCache = (k, fn, m = cache) => { if (!m.has(k)) m.set(k, fn()); return m.get(k); };
  const fp = (DATA.fakta && DATA.fakta.plan) || null;

  /* ---------- víkend: poměr víkend ÷ pracovní den po hodinách ze všech měřených ulic dohromady ---------- */
  const merene = (DATA.ulice || []).filter(u => u.aut_za_hodinu && u.aut_za_hodinu_vikend);
  const sP = new Array(24).fill(0), sV = new Array(24).fill(0);
  merene.forEach(u => { for (let h = 0; h < 24; h++) { sP[h] += u.aut_za_hodinu[h]; sV[h] += u.aut_za_hodinu_vikend[h]; } });
  const pomerVikend = sP.map((p, h) => (p > 0 ? sV[h] / p : 1));
  const VIKEND_TEXT = 'víkend dopočítán podle ' + merene.length + ' měřených ulic';

  /* ---------- rok: váhy hodin svícení z DATA.rok (pracovní noci a víkendy zvlášť; po půlnoci platí typ dalšího dne) ---------- */
  const R = DATA.rok, vahyRoku = [new Array(24).fill(0), new Array(24).fill(0)];
  let hodinRoku = 0;
  if (R && R.zap) {
    for (let i = 0; i < R.zap.length; i++) {
      const tVecer = R.typ[i] ? 1 : 0, tRano = (i + 1 < R.zap.length ? R.typ[i + 1] : R.typ[i]) ? 1 : 0;
      for (let h = Math.floor(R.zap[i]); h < 24; h++) vahyRoku[tVecer][h] += h + 1 - Math.max(h, R.zap[i]);
      for (let h = 0; h < R.vyp[i]; h++) vahyRoku[tRano][h] += Math.min(h + 1, R.vyp[i]) - h;
      hodinRoku += 24 - R.zap[i] + R.vyp[i];
    }
  }
  const vahyNoc = vahyNoci(ZAPAD, VYCHOD), hodinNoc = soucet(vahyNoc);
  /* úspora v % proti svícení naplno */
  const usporaRoku = (plan, provP, provV) => {
    let a = 0, b = 0;
    for (let h = 0; h < 24; h++) { a += (vahyRoku[0][h] + vahyRoku[1][h]) * plan[h]; b += vahyRoku[0][h] * provP[h] + vahyRoku[1][h] * provV[h]; }
    return { plan: 100 - a / hodinRoku, provoz: 100 - b / hodinRoku };
  };
  const usporaNoci = r => { let a = 0; for (let h = 0; h < 24; h++) a += vahyNoc[h] * r[h]; return 100 - a / hodinNoc; };

  /* ---------- úseky: doplnění ---------- */
  const mista = MAPA.mista || {};
  const stadiony = {};
  Object.keys(MISTO_STADIONU).forEach(s => { const m = mista[MISTO_STADIONU[s]]; if (m) stadiony[s] = { x: m[0], y: m[1] }; });
  const koef = druh => (MAPA.pasmo && (MAPA.pasmo[druh] || MAPA.pasmo[String(druh)])) || null;
  useky.forEach(u => {
    u.pruhyMapa = MAPA.useky[u.i][1] || 0;
    u.vice = jeVicepruhova(u.pruhyMapa, u.jedn);
    u.dalnice = u.t >= 6 || JE_DALNICE.test(u.jmeno);
    if (u.profil && u.profil.ulice && u.profil.ulice.aut_za_hodinu_vikend) {
      const p = u.profil.ulice, s = soucet(p.aut_za_hodinu);
      u.vikend = p.aut_za_hodinu_vikend.map(q => u.aut * q / s);
      u.vikendDopocitan = false;
    } else {
      u.vikend = u.hod.map((q, h) => q * pomerVikend[h]);
      u.vikendDopocitan = true;
    }
    u.stadion = {};
    Object.keys(MISTO_STADIONU).forEach(s => { u.stadion[s] = stadiony[s] ? vzdalenostKCare(u.body, stadiony[s].x, stadiony[s].y) : Infinity; });
    u.ulice = -1;
  });

  /* ---------- ulice = všechny úseky stejného jména ---------- */
  /* nejrušnější úsek: nejvíc aut. Při shodě: menší kapacita (víc světla, bezpečnější), vyšší třída silnice,
     pak jen kvůli popisu obousměrný a s víc pruhy v mapě (kapacita je pro 1 a 2 pruhy stejná), delší */
  const kapPruhu = u => Math.max(2, u.pruhy || 2);
  const rusnejsi = (a, b) => b.aut - a.aut || kapPruhu(a) - kapPruhu(b) || b.t - a.t || a.jedn - b.jedn || b.pruhyMapa - a.pruhyMapa || b.delka - a.delka || a.i - b.i;
  const pruhyText = p => (p > 0 ? p + NBSP + F.mnozne(p, 'pruh', 'pruhy', 'pruhů') : 'počítáme 2' + NBSP + 'pruhy');
  function novaUlice(jmeno, idx, bezJmena, jednosmerna) {
    const vse = idx.map(i => useky[i]), vlastni = vse.filter(u => !u.dalnice);
    const dalnice = !vlastni.length, us = dalnice ? vse : vlastni;      /* u smíšené ulice se počítá jen z městských úseků */
    const hl = us.slice().sort(rusnejsi)[0];
    const delka = soucet(us.map(u => u.delka));
    const odhad = !dalnice && (hl.zdroj === 0 || hl.zdroj === 2);
    const k = odhad ? koef(hl.druh) : null;
    const pasmo = k ? { od: hl.aut * k[1], do: hl.aut * k[2], odSiroke: hl.aut * k[0], doSiroke: hl.aut * k[3] } : null;
    /* jednosměrná jen skutečná jednosměrka: všechny úseky jednosměrné, nejde o půlky rozdělené silnice, není to hlavní silnice */
    if (jednosmerna === undefined) jednosmerna = !dalnice && us.every(u => u.jedn) && Math.max(...us.map(u => u.druh)) < 2 && !jeRozdelena(us);
    const ruznyProvoz = us.some(u => u.aut !== hl.aut);
    return {
      i: -1, klic: null, klice: [], jmeno, bezJmena: !!bezJmena, dalnice, silnice: !bezJmena && JE_SILNICE.test(String(jmeno).replace(/^silnice /, '')),
      druh: hl.druh, nazevDruhu: F.DRUH[hl.druh], pruhy: hl.pruhy, pruhyZnamy: hl.pruhyMapa > 0,
      delka, jednosmerna, useky: idx, hlavni: hl.i, aut: hl.aut, zdroj: hl.zdroj, odhad, ruznyProvoz, pasmo, pasmoKoef: k,
      texty: {
        aut: pasmo ? 'asi' + NBSP + F.auta(hl.aut) + ', nejspíš ' + F.rozsah(pasmo.od, pasmo.do) : F.auta(hl.aut),
        autKratce: pasmo ? F.rozsah(pasmo.od, pasmo.do) : F.auta(hl.aut),
        cislo: pasmo ? F.rozsah(pasmo.od, pasmo.do) : F.auta(hl.aut),
        siroke: pasmo ? F.rozsah(pasmo.odSiroke, pasmo.doSiroke) : null,
        zdroj: F.ZDROJ[hl.zdroj], zdrojKratce: F.ZDROJ_KRATCE[hl.zdroj],
        podleUseku: ruznyProvoz ? 'podle nejrušnějšího úseku' : null,
        /* sčítání ŘSD se na jednosměrné půlce rozdělené silnice dělí dvěma (model/29_mapa_data.py), číslo je tedy za jeden směr */
        smer: hl.jedn && hl.zdroj === 3 ? 'v jednom směru' : null,
        popis: dalnice ? 'dálnice · spravuje ŘSD · ' + F.delka(delka)
          : [F.DRUH[hl.druh], pruhyText(hl.pruhyMapa), F.delka(delka)].concat(jednosmerna ? ['jednosměrná'] : []).join(' · '),
      },
      trida: 0, nazevIntenzity: '', jistota: null,
      _v: -1, _c: {}, _senzory: null,
    };
  }

  const skupiny = new Map();
  useky.forEach(u => {
    if (!u.jmeno) return;
    const k = klicSkupiny(u.jmeno);
    let g = skupiny.get(k);
    if (!g) skupiny.set(k, g = { idx: [], jmena: new Map() });
    g.idx.push(u.i); g.jmena.set(u.jmeno, (g.jmena.get(u.jmeno) || 0) + u.delka);
  });
  const ulice = [...skupiny.entries()].map(([k, g]) => {
    /* jméno skupiny: bez zkratky „tř.“ a „nám.“, jinak to s nejdelšími úseky */
    const jm = [...g.jmena.entries()].sort((a, b) => ZKRATKA.test(a[0]) - ZKRATKA.test(b[0]) || b[1] - a[1])[0][0];
    const u = novaUlice(zobrazJmeno(jm), g.idx, false);
    u.klic = k; u.klice = [...new Set([k, ...[...g.jmena.keys()].map(F.klic)])]; u.nazvy = [...g.jmena.keys()];
    return u;
  });
  ulice.sort((a, b) => a.jmeno.localeCompare(b.jmeno, 'cs') || a.useky[0] - b.useky[0]);
  const ulicePodleKlice = new Map(), uliceUseku = new Int32Array(N).fill(-1);
  ulice.forEach((u, i) => {
    u.i = i;
    if (!u.klic) u.klic = 'ulice' + i;
    u.useky.forEach(j => { uliceUseku[j] = i; useky[j].ulice = i; });
  });
  ulice.forEach(u => u.klice.forEach(k => { if (k && !ulicePodleKlice.has(k)) ulicePodleKlice.set(k, u); }));
  ulice.forEach(u => ulicePodleKlice.set(u.klic, u));

  /* úsek jako samostatná „ulice“ (hlavně úseky beze jména a odkaz #usek=…) */
  const pseudo = new Map();
  function uliceZUseku(i) {
    const u = useky[i];
    if (!u) return null;
    /* u úseku se nedá poznat, jestli je půlkou rozdělené silnice; jednosměrnost bere z celé ulice, beze jména ji netvrdí */
    if (!pseudo.has(i)) {
      const cela = u.ulice >= 0 ? ulice[u.ulice] : null;
      pseudo.set(i, novaUlice(cela ? cela.jmeno : 'ulice bez jména', [i], !u.jmeno, cela ? cela.jednosmerna : false));
    }
    return obnov(pseudo.get(i));
  }
  function najdiUlici(x) {
    if (x === null || x === undefined) return null;
    if (typeof x === 'number') return ulice[x] || null;
    if (typeof x === 'string') return ulicePodleKlice.get(x) || null;
    return x && x.useky && x.hlavni !== undefined ? x : null;
  }
  const ul = x => { const u = najdiUlici(x); if (!u) throw new Error('model: neznámá ulice ' + x); return obnov(u); };
  const us = x => (typeof x === 'number' ? useky[x] : x);
  const sRozpisem = () => ulice.filter(u => !u.dalnice);

  /* ---------- pravidlo: přepočet všeho, co na něm závisí ---------- */
  function obnov(u) {
    if (u._v === verze) return u;
    u._v = verze; u._c = {};
    const hl = useky[u.hlavni];
    u.trida = hl.trida; u.nazevIntenzity = u.dalnice ? '' : F.INTENZITA[u.trida];
    if (u.pasmoKoef) {
      const k = u.pasmoKoef, max = Math.max(...hl.hod);
      const a = P.stupen(max * k[1], hl.pruhy, hl.vice), b = P.stupen(max * k[2], hl.pruhy, hl.vice);
      u.jistota = a === u.trida && b === u.trida ? 'spolehlivy' : 'nejisty';
    } else u.jistota = null;
    return u;
  }
  function prepocitej() {
    for (const u of useky) {
      const n = P.trida(u.hod, u.pruhy, u.vice);
      u.trida = u.intenzita = n;
      u.plan = P.rozpisPlan(u.hod, u.pruhy, n, u.vice);
      u.prov = P.rozpisProvoz(u.hod, u.pruhy, n, u.vice);
      u.provVikend = P.rozpisProvoz(u.vikend, u.pruhy, n, u.vice);
    }
    cache.clear();
    ulice.forEach(obnov);
  }
  prepocitej();

  function nastav(z) {
    const n = ocistiNastaveni({ ...nastaveni, ...(z || {}) });
    if (n.kapacita === nastaveni.kapacita && n.rezerva === nastaveni.rezerva && n.norma === nastaveni.norma) return false;
    nastaveni = n; P = vytvorPravidla(n); verze++;
    prepocitej();
    return true;
  }

  /* ---------- večer zápasu ---------- */
  function oknoZapasu(z) {
    if (!z || !stadiony[z.sport] || !isFinite(z.zacatek)) return null;
    const od = +z.zacatek - 2, d = +z.zacatek + 3, hodiny = new Array(24).fill(false);
    for (let h = 0; h < 24; h++) if ((h < d && h + 1 > od) || (h + 24 < d && h + 25 > od)) hodiny[h] = true;
    /* opravdu se to týká svícení? */
    let sv = false;
    for (let t = NOC_OD; t < NOC_DO; t++) if (hodiny[t % 24]) sv = true;
    const prvni = Math.floor(od), posledni = Math.ceil(d);
    return { sport: z.sport, zacatek: +z.zacatek, od, do: d, hodiny, sviti: sv, text: F.rozsahCasu(Math.max(prvni, ZAPAD), posledni % 24) };
  }
  const vZone = (u, sport) => !u.dalnice && u.stadion[sport] <= POLOMER_STADIONU;
  const prepisZapasem = (r, ok) => r.map((v, h) => (ok.hodiny[h] ? 100 : v));

  /* ---------- hodiny a rozpisy ---------- */
  const hodiny = (usek, den) => { const u = us(usek); return jeVikend(den) ? u.vikend : u.hod; };

  function rozpisUseku(usek, den, zapas) {
    const u = us(usek), v = jeVikend(den), ok = oknoZapasu(zapas);
    if (u.dalnice) return { plan: NULA, provoz: NULA, trida: u.trida, hod: v ? u.vikend : u.hod, zapas: false, dalnice: true };
    let provoz = v ? u.provVikend : u.prov, z = false;
    if (ok && ok.sviti && vZone(u, ok.sport)) { provoz = prepisZapasem(provoz, ok); z = true; }
    return { plan: u.plan, provoz, trida: u.trida, hod: v ? u.vikend : u.hod, zapas: z, dalnice: false };
  }

  function rozpisUlice(x, den, zapas) {
    const u = ul(x), hl = useky[u.hlavni], v = jeVikend(den), ok = oknoZapasu(zapas);
    const zaklad = { trida: hl.trida, hod: v ? hl.vikend : hl.hod, hodPracovni: hl.hod, usek: hl.i };
    if (u.dalnice) return { ...zaklad, plan: NULA, provoz: NULA, vikendDopocitan: false, vikendText: null, zapas: false, zapasText: null, dalnice: true };
    let provoz = v ? hl.provVikend : hl.prov, z = false;
    if (ok && ok.sviti && u.useky.some(i => vZone(useky[i], ok.sport))) { provoz = prepisZapasem(provoz, ok); z = true; }
    return {
      ...zaklad, plan: hl.plan, provoz,
      vikendDopocitan: v && hl.vikendDopocitan, vikendText: v && hl.vikendDopocitan ? VIKEND_TEXT : null,
      zapas: z, zapasText: z ? 'večer zápasu svítí naplno ' + ok.text : null, dalnice: false,
    };
  }

  function hodinyPasmo(x, den) {
    const u = ul(x), k = u.pasmoKoef;
    if (!k) return null;
    const hod = hodiny(u.hlavni, den);
    return { od: hod.map(q => q * k[1]), do: hod.map(q => q * k[2]), odSiroke: hod.map(q => q * k[0]), doSiroke: hod.map(q => q * k[3]) };
  }
  function hranice(x) { const hl = useky[ul(x).hlavni]; return P.hranice(hl.pruhy, hl.vice); }
  function nejisteHodiny(x, den) {
    const u = ul(x), k = u.pasmoKoef;
    if (!k) return null;
    const hl = useky[u.hlavni], hod = hodiny(hl, den), prov = jeVikend(den) ? hl.provVikend : hl.prov;
    const okraj = q => P.rozpisProvoz(hod.map(a => a * q), hl.pruhy, P.trida(hl.hod.map(a => a * q), hl.pruhy, hl.vice), hl.vice);
    const lo = okraj(k[1]), hi = okraj(k[2]);
    return prov.map((v, h) => v !== lo[h] || v !== hi[h]);
  }

  /* kdy (desetinná hodina) večer poprvé klesne výkon pod 100 %; když už při rozsvícení, je to čas rozsvícení (16.25);
     null = celou noc naplno */
  function tlumiOd(r) {
    for (let t = NOC_OD; t < NOC_DO; t++) if (r[t % 24] < 100) return t === NOC_OD ? ZAPAD : t % 24;
    return null;
  }
  const odCasu = t => (t === ZAPAD ? 'hned od rozsvícení' : 'od' + NBSP + F.cas(t));

  /* ---------- textura pro scénu: R plán, G podle provozu (výkon × 2,55); dálnice 0 ---------- */
  function textura(den, zapas) {
    const ok = oknoZapasu(zapas);
    return zCache('tex|' + (jeVikend(den) ? 'v' : 'p') + '|' + (ok ? ok.sport + ok.od : ''), () => {
      const a = new Uint8Array(24 * N * 4);
      for (let i = 0; i < N; i++) {
        const r = rozpisUseku(i, den, zapas);
        for (let h = 0; h < 24; h++) {
          const o = (i * 24 + h) * 4;
          a[o] = Math.round(r.plan[h] * 2.55); a[o + 1] = Math.round(r.provoz[h] * 2.55); a[o + 2] = 0; a[o + 3] = 255;
        }
      }
      return a;
    });
  }

  /* ---------- časy přepnutí, jak by se nahrály do lampy ---------- */
  function prepnuti(r, zap = ZAPAD, vyp = VYCHOD) {
    const h0 = Math.floor(zap);
    let ted = r[h0 % 24];
    const out = [{ cas: zap, vykon: ted, text: F.cas(zap) + NBSP + 'rozsvítit' + NBSP + ted + NBSP + '%' }];
    for (let t = h0 + 1; t < vyp + 24; t++) {
      const h = t % 24;
      if (r[h] !== ted) { ted = r[h]; out.push({ cas: h, vykon: ted, text: F.cas(h) + NBSP + '→' + NBSP + ted + NBSP + '%' }); }
    }
    out.push({ cas: vyp, vykon: 0, text: F.cas(vyp) + NBSP + 'zhasnout' });
    return out;
  }
  const prepnutiText = (r, zap, vyp) => prepnuti(r, zap, vyp).map(p => p.text).join(' · ');

  /* ---------- věta o rozpisu (přínos dat, ne výčitka plánu) ---------- */
  function veta(x, den, zapas) {
    const r = rozpisUlice(x, den, zapas);
    if (r.dalnice) return DALNICE_VETA;
    if (r.trida === 0) return 'Tady se nic nemění: i ve špičce tu jezdí málo aut, lampy svítí celou noc naplno.';
    if (r.zapas) return 'Večer zápasu tu lampy svítí naplno ' + oknoZapasu(zapas).text + ', dokud lidé neodjedou.';
    const tp = tlumiOd(r.plan), tv = tlumiOd(r.provoz);
    if (tv === null) return 'Provoz tu ani v noci neklesne o stupeň, proto podle provozu svítí celou noc naplno. Plán města ubírá ' + odCasu(tp) + '.';
    if (tp === null) return 'Letošní provoz dovoluje ubrat ' + odCasu(tv) + '.';
    const nv = vNoci(Math.floor(tv)), np = vNoci(Math.floor(tp));
    if (nv < np) return 'Letošní provoz dovoluje ubrat ' + odCasu(tv) + ', plán města ubírá ' + odCasu(tp) + '.';
    if (nv > np) return 'Plán města ubírá ' + odCasu(tp) + ', letošní provoz dovoluje ubrat ' + odCasu(tv) + '.';
    const ep = usporaNoci(r.plan), ev = usporaNoci(r.provoz);
    if (Math.abs(ep - ev) < 1e-9) return 'Letošní provoz vychází stejně jako plán města: ubírá ' + odCasu(tv) + '.';
    return 'Plán města i letošní provoz ubírají ' + odCasu(tv) + '; podle provozu se v noci ubere ' + (ev > ep ? 'víc' : 'méně') + '.';
  }

  /* ---------- proč je v tu hodinu takový výkon: dva řádky s dosazenými čísly ---------- */
  function proc(x, cas, den, zapas) {
    const u = ul(x), hd = mod24(cas), h = Math.floor(hd);
    if (u.dalnice) return { hodina: h, vykon: 0, text: DALNICE_VETA, kapacita: null };
    const r = rozpisUlice(u, den, zapas), hl = useky[u.hlavni], vykon = r.provoz[h];
    const vic = P.norma && hl.vice, pV = vic ? 65 : 45, pN = vic ? 35 : 15, H = P.hranice(hl.pruhy, hl.vice), kap = P.kapacitaUlice(hl.pruhy);
    const pr = Math.max(2, hl.pruhy || 2);
    const kapacita = 'Kapacita ' + F.cislo(kap) + NBSP + 'aut za hodinu = ' + F.cislo(P.KAP) + ' na pruh × ' + pr + NBSP + F.mnozne(pr, 'pruh', 'pruhy', 'pruhů') + '. '
      + (P.KAP === VYCHOZI_PRAVIDLO.kapacita ? F.cislo(P.KAP) + ' je náš předpoklad' : F.cislo(P.KAP) + ' je vaše nastavení (náš předpoklad je ' + F.cislo(VYCHOZI_PRAVIDLO.kapacita) + ')')
      + ', ' + (hl.pruhyMapa >= 2 ? 'pruhy jsou z OpenStreetMap' : hl.pruhyMapa === 1 ? 'OpenStreetMap uvádí 1 pruh, počítáme nejméně 2' : 'OpenStreetMap počet pruhů neuvádí, počítáme 2') + '. '
      + (P.rezerva ? 'Rezerva ' + P.rezerva + NBSP + '% (× ' + kratce(P.REZERVA) + ') je ' + (P.rezerva === VYCHOZI_PRAVIDLO.rezerva ? 'taky náš předpoklad' : 'vaše nastavení') + '.' : 'Rezervu máte vypnutou.')
      + (vic ? ' Vícepruhová silnice: hranice 65 a 35 % kapacity (přepínač normy).' : '');
    const C = F.cas(h) + ' · ';
    if (!sviti(hd)) return { hodina: h, vykon: 0, text: F.cas(hd) + ' · lampy nesvítí, svítí se ' + F.rozsahCasu(ZAPAD, VYCHOD) + '.', kapacita };
    const ok = oknoZapasu(zapas);
    if (r.zapas && ok.hodiny[h]) {
      return { hodina: h, vykon, kapacita,
        text: C + 'večer zápasu: do ' + POLOMER_STADIONU + NBSP + 'm od stadionu se svítí naplno od 2 hodin před začátkem do 3 hodin po něm (' + ok.text + ') → ' + vykon + NBSP + '%.' };
    }
    const odh = u.odhad, q = r.hod[h], qr = q * P.REZERVA, asi = odh ? 'asi ' : '';
    const spicka = jeVikend(den) ? 've špičce pracovního dne' : 've špičce';
    if (r.trida === 0) {
      const max = Math.max(...hl.hod), md = Math.round(max) < Math.round(H.nizka) ? F.cislo(Math.round(max)) : F.cislo(max, 1);
      return { hodina: h, vykon, kapacita,
        text: C + 'ulice má ' + spicka + ' nejvýš ' + asi + md + NBSP + 'aut za hodinu, to je pod ' + F.cislo(Math.round(H.nizka)) + ' (' + pN + NBSP + '% kapacity) → nízká intenzita → netlumí se → ' + vykon + NBSP + '%.' };
    }
    const s = P.stupen(qr, hl.pruhy, hl.vice), d = r.trida - s;
    /* zobrazený součin má sedět se zobrazeným číslem (916 × 1,2 = 1 099); u hranice na desetiny, ať „pod“ a „nad“ souhlasí */
    const qd = Math.round(q), qrd = Math.round(qd * P.REZERVA), nN = Math.round(H.nizka), nV = Math.round(H.vysoka);
    const sedi = s === 0 ? qrd < nN : s === 1 ? qrd > nN && qrd <= nV : qrd > nV;
    const [tq, tqr] = sedi ? [F.cislo(qd), F.cislo(qrd)] : [F.cislo(q, 1), F.cislo(qr, 1)];
    const zaklad = asi + tq + NBSP + 'aut' + (P.rezerva ? ' × ' + kratce(P.REZERVA) + ' = ' + asi + tqr : '');
    const pasmo = s === 0 ? 'pod ' + F.cislo(Math.round(H.nizka)) + ' (' + pN + NBSP + '% kapacity) → nízká intenzita'
      : s === 1 ? 'mezi ' + F.cislo(Math.round(H.nizka)) + ' a ' + F.cislo(Math.round(H.vysoka)) + ' (' + pN + '–' + pV + NBSP + '% kapacity) → střední intenzita'
        : 'nad ' + F.cislo(Math.round(H.vysoka)) + ' (' + pV + NBSP + '% kapacity) → vysoká intenzita';
    const krok = d >= 2 ? 'o dva stupně níž' : d === 1 ? 'o stupeň níž' : 'naplno';
    return { hodina: h, vykon, kapacita,
      text: C + zaklad + ', to je ' + pasmo + '. Ulice má ' + spicka + ' ' + ['nízkou', 'střední', 'vysokou'][r.trida] + ' → ' + krok + ' → ' + vykon + NBSP + '%.' };
  }

  /* ---------- energie ---------- */
  function energieRoku(x) {
    const u = ul(x);
    if (u.dalnice) return null;
    if (!u._c.rok) {
      const hl = useky[u.hlavni], e = usporaRoku(hl.plan, hl.prov, hl.provVikend);
      u._c.rok = { hodin: hodinRoku, plan: e.plan, provoz: e.provoz, text: textEnergie(e, 0), textPresne: textEnergie(e, 1) };
    }
    return u._c.rok;
  }
  const textEnergie = (e, d) => (e.plan < 1e-9 && e.provoz < 1e-9 ? 'svítí celou noc naplno, bez úspory'
    : 'plán města ' + F.uspora(e.plan, d) + ', podle provozu ' + F.uspora(e.provoz, d) + ' proti svícení naplno');
  function energieNoci(x, den, zapas) {
    const r = rozpisUlice(x, den, zapas);
    if (r.dalnice) return null;
    const e = { plan: usporaNoci(r.plan), provoz: usporaNoci(r.provoz) };
    return { hodin: hodinNoc, plan: e.plan, provoz: e.provoz, text: textEnergie(e, 0) };
  }

  /* ---------- jistota ---------- */
  const jistota = x => ul(x).jistota;
  const jistotaText = x => {
    const j = jistota(x);
    return j === 'spolehlivy' ? 'rozpis vychází stejně v celém pásmu odhadu' : j === 'nejisty' ? 'rozpis tu závisí na přesném čísle: pomohlo by dočasné měření' : null;
  };

  /* ---------- nejbližší měření ---------- */
  const vzdalenostUlice = (u, x, y) => Math.min(...u.useky.map(i => vzdalenostKCare(useky[i].body, x, y)));
  const textVzdalenosti = d => (d < 25 ? 'přímo u ulice' : F.delka(d));
  /* u křižovatky detektory u semaforů počítají všechna auta, která do ní vjedou */
  const textAutSenzoru = s => F.auta(s.aut_den) + NBSP + 'aut za den' + (s.typ === 'křižovatka' ? ', celá křižovatka' : '');
  function nejblizsiSenzory(x, n = 3) {
    const u = ul(x);
    if (!u._senzory) {
      u._senzory = (MAPA.senzory || []).map(s => ({ s, d: vzdalenostUlice(u, s.x, s.y) })).sort((a, b) => a.d - b.d).slice(0, 10).map(({ s, d }) => ({
        id: s.id, nazev: F.nazevMista(s.nazev), typ: s.typ, x: s.x, y: s.y, vzdalenost: d, aut: s.aut_den,
        text: { nazev: F.nazevMista(s.nazev), vzdalenost: textVzdalenosti(d), aut: textAutSenzoru(s) },
      }));
    }
    return u._senzory.slice(0, n);
  }
  /* senzory (ne křižovatky), které měří přímo tuhle ulici: stojí u ní a mají ji ve jméně */
  function mericiSenzory(u) {
    if (u._merici === undefined) {
      const kl = u.klice.length ? u.klice : [F.klic(u.jmeno)];
      u._merici = (MAPA.senzory || []).filter(s => s.typ === 'senzor' && vzdalenostUlice(u, s.x, s.y) <= MERI_DO
        && F.nazevMista(s.nazev).split(/\s+/).map(F.klic).some(w => w.length >= 4 && kl.some(k => k.includes(w))))
        .sort((a, b) => a.aut_den - b.aut_den);
    }
    return u._merici;
  }

  /* ---------- výběr pro detail, mapu a odkazy ---------- */
  function popisUseku(i, cela) {
    const u = useky[i];
    if (u.dalnice) return 'úsek dálnice · spravuje ŘSD';
    const sen = cela ? mericiSenzory(cela).find(s => vzdalenostKCare(u.body, s.x, s.y) <= U_SENZORU) : null;
    const co = sen ? 'úsek u senzoru' : ['úsek bez měření', 'měřený úsek', 'úsek s měřením a odhadem', 'úsek se sčítáním ŘSD'][u.zdroj];
    return [co, F.DRUH[u.druh], pruhyText(u.pruhyMapa), cela ? 'celá ulice ' + F.delka(cela.delka) : 'úsek ' + F.delka(u.delka)].join(' · ');
  }
  /* věta o víc senzorech na ulici; tady = úsek, u kterého jeden z nich stojí */
  function vetaSenzory(cela, usek) {
    const mer = mericiSenzory(cela);
    if (mer.length < 2) return null;
    const max = mer[mer.length - 1], hl = useky[cela.hlavni];
    const tady = usek ? mer.find(s => vzdalenostKCare(usek.body, s.x, s.y) <= U_SENZORU) : null;
    const uvod = 'Ulici měří ' + slovy(mer.length) + ' ' + F.mnozne(mer.length, 'senzor', 'senzory', 'senzorů') + ': ';
    const podleMax = F.zaokrouhli(hl.aut) === F.zaokrouhli(max.aut_den);
    if (tady) {
      const dalsi = mer.filter(s => s !== tady).map(s => 'o' + NBSP + F.delka(Math.hypot(s.x - tady.x, s.y - tady.y)) + ' dál ' + F.auta(s.aut_den));
      return uvod + seznamA(['tady ' + F.auta(tady.aut_den)].concat(dalsi)) + NBSP + 'aut za den. '
        + (tady === max && podleMax ? 'Rozpis celé ulice je podle tohoto, rušnějšího úseku.' : 'Tady ukazujeme tento úsek, rozpis celé ulice je podle ' + (podleMax ? (mer.length === 2 ? 'rušnějšího.' : 'nejrušnějšího.') : 'nejrušnějšího úseku.'));
    }
    return uvod + seznamA(mer.map(s => F.auta(s.aut_den))) + NBSP + 'aut za den. Rozpis celé ulice je podle '
      + (podleMax ? (mer.length === 2 ? 'rušnějšího.' : 'nejrušnějšího.') : 'nejrušnějšího úseku (' + cela.texty.cislo + NBSP + 'aut, ' + cela.texty.zdrojKratce + ').');
  }
  /* věta pro úsek s odhadem na ulici, která má jinde měření nebo sčítání */
  function vetaZbytek(cela, usek) {
    if (!(usek.zdroj === 0 || usek.zdroj === 2)) return null;
    const jinde = cela.useky.map(i => useky[i]).filter(u => !u.dalnice && (u.zdroj === 1 || u.zdroj === 3));
    if (!jinde.length) return null;
    const hl = useky[cela.hlavni], z = hl.zdroj === 1 || hl.zdroj === 3 ? hl : jinde.slice().sort(rusnejsi)[0];
    return 'Na tomhle úseku senzor ani sčítání není, číslo je odhad modelu. Jinde na ulici ' + (z.zdroj === 3 ? 'je sčítání ŘSD 2025' : 'měří senzor')
      + ': až ' + F.auta(z.aut) + NBSP + 'aut za den' + (z.jedn && z.zdroj === 3 ? ' v jednom směru' : '')
      + (z === hl ? '; podle toho má rozpis celá ulice.' : '.');
  }
  function vyber(s) {
    if (!s) return null;
    const i = s.usek === null || s.usek === undefined || s.usek === '' ? -1 : +s.usek;
    const platnyUsek = Number.isInteger(i) && i >= 0 && i < N;
    if (s.ulice) {
      const u = najdiUlici(String(s.ulice));
      if (!u) return null;
      obnov(u);
      const klik = platnyUsek && uliceUseku[i] === u.i ? useky[i] : null;
      let poznamka = null;
      if (!u.dalnice && klik && !klik.dalnice && klik.aut !== u.aut) {
        const p = uliceZUseku(i);
        poznamka = 'Vybraný úsek má ' + p.texty.aut + NBSP + 'aut za den (' + p.texty.zdrojKratce + '); rozpis celé ulice je podle nejrušnějšího úseku.';
      } else if (!u.dalnice) poznamka = vetaSenzory(u, null);
      return { ulice: u, jeUsek: false, celaUlice: u, useky: u.useky, nadpis: u.jmeno, popis: u.texty.popis, poznamka, dalnice: u.dalnice ? DALNICE_VETA : null };
    }
    if (!platnyUsek) return null;
    const p = uliceZUseku(i), useku = useky[i], cela = useku.ulice >= 0 ? obnov(ulice[useku.ulice]) : null;
    let poznamka = null;
    if (!useku.dalnice && cela) poznamka = vetaZbytek(cela, useku) || vetaSenzory(cela, useku)
      || (useku.aut !== cela.aut ? 'Celá ulice má rozpis podle nejrušnějšího úseku: ' + cela.texty.aut + NBSP + 'aut za den (' + cela.texty.zdrojKratce + ').' : null);
    return { ulice: p, jeUsek: true, celaUlice: cela, useky: cela ? cela.useky : [i], nadpis: p.jmeno, popis: popisUseku(i, cela), poznamka, dalnice: useku.dalnice ? DALNICE_VETA : null };
  }

  /* ---------- rozdíl proti plánu (km úseků po hodinách, bez dálnic) ---------- */
  function rozdilPoHodinach(den, zapas) {
    const ok = oknoZapasu(zapas);
    return zCache('rozdil|' + (jeVikend(den) ? 'v' : 'p') + '|' + (ok ? ok.sport + ok.od : ''), () => {
      const ubira = new Array(24).fill(0), pridava = new Array(24).fill(0);
      for (let i = 0; i < N; i++) {
        if (useky[i].dalnice) continue;
        const r = rozpisUseku(i, den, zapas), d = useky[i].delka / 1000;
        for (let h = 0; h < 24; h++) { if (r.provoz[h] < r.plan[h]) ubira[h] += d; else if (r.provoz[h] > r.plan[h]) pridava[h] += d; }
      }
      return { ubira, pridava };
    });
  }
  function rozdil(cas, den, zapas) {
    const hd = mod24(cas), h = Math.floor(hd);
    if (!sviti(hd)) return { sviti: false, km: 0, kmUbira: 0, kmPridava: 0, text: 'lampy teď nesvítí', textObe: 'lampy teď nesvítí', textUbira: null, textPridava: null };
    const t = rozdilPoHodinach(den, zapas), a = t.ubira[h], b = t.pridava[h], km = a + b;
    const nic = x => x < 0.05;
    const textUbira = nic(a) ? null : 'letošní provoz dovoluje ubrat víc na ' + F.km(a);
    const textPridava = nic(b) ? null : 'svítit víc než plán je potřeba na ' + F.km(b);
    const textObe = nic(km) ? 'teď se od plánu neliší'
      : textUbira && textPridava ? textUbira + ' · ' + textPridava
        : textUbira ? textUbira + ' · nikde není potřeba svítit víc než plán'
          : textPridava + ' · ubrat víc teď provoz nedovoluje nikde';
    return { sviti: true, km, kmUbira: a, kmPridava: b, text: nic(km) ? 'teď se od plánu neliší' : 'teď se liší ' + F.km(km) + ' ulic', textObe, textUbira, textPridava };
  }

  /* ---------- souhrn města (váženo délkou úseků, bez dálnic) ---------- */
  const lisiSeVNoci = (a, b) => { for (let t = NOC_OD; t < NOC_DO; t++) if (a[t % 24] !== b[t % 24]) return true; return false; };
  function mesto(den, zapas) {
    const ok = oknoZapasu(zapas);
    return zCache('mesto|' + (jeVikend(den) ? 'v' : 'p') + '|' + (ok ? ok.sport + ok.od : ''), () => {
      let km = 0, kmR = 0, kmTlumi = 0, kmLisi = 0, kmE = 0, eRokP = 0, eRokV = 0, eNocP = 0, eNocV = 0;
      const nocPlan = new Array(24).fill(0), nocProv = new Array(24).fill(0), vozokm = new Array(24).fill(0);
      const intenzitaKm = [0, 0, 0], zdrojKm = [0, 0, 0, 0];
      for (let i = 0; i < N; i++) {
        const u = useky[i], d = u.delka / 1000;
        km += d;
        if (u.dalnice) continue;
        const r = rozpisUseku(i, den, zapas);
        kmR += d; intenzitaKm[u.trida] += d; zdrojKm[u.zdroj] += d;
        if (tlumiOd(r.provoz) !== null) kmTlumi += d;
        if (lisiSeVNoci(r.provoz, r.plan)) kmLisi += d;
        for (let h = 0; h < 24; h++) { nocPlan[h] += d * r.plan[h]; nocProv[h] += d * r.provoz[h]; vozokm[h] += d * r.hod[h]; }
        if (u.trida >= 1) {
          const e = usporaRoku(u.plan, u.prov, u.provVikend);
          kmE += d; eRokP += d * e.plan; eRokV += d * e.provoz;
          eNocP += d * usporaNoci(r.plan); eNocV += d * usporaNoci(r.provoz);
        }
      }
      const eRok = { plan: kmE ? eRokP / kmE : 0, provoz: kmE ? eRokV / kmE : 0 }, eNoc = { plan: kmE ? eNocP / kmE : 0, provoz: kmE ? eNocV / kmE : 0 };
      const textE = e => 'Na ulicích, kde se tlumí: plán města ' + F.uspora(e.plan) + ', podle provozu ' + F.uspora(e.provoz) + '.';
      const us_ = DATA.fakta && DATA.fakta.uspora;
      const mil = us_ ? us_.rocne_mil_kc_overeno : null;
      return {
        km, kmText: F.km(km), kmSRozpisem: kmR, kmSRozpisemText: F.km(kmR),
        kmTlumi, kmTlumiText: F.km(kmTlumi), kmLisi, kmLisiText: F.km(kmLisi),
        noc: { plan: nocPlan.map(v => v / kmR), provoz: nocProv.map(v => v / kmR), provoz_aut: vozokm },
        energie: { ...eRok, km: kmE, text: textE(eRok), pozn: 'váženo délkou ulic, počty lamp po ulicích neznáme' },
        energieNoc: { ...eNoc, km: kmE, text: textE(eNoc) },
        intenzitaKm, zdrojKm,
        penize: mil === null || mil === undefined ? null : {
          milKc: mil,
          text: (Number.isInteger(mil) ? F.cislo(mil) + NBSP + F.mnozne(mil, 'milion', 'miliony', 'milionů') : F.cislo(mil, 1) + NBSP + 'milionu') + ' korun ročně',
          pod: 'odhad úspory na elektřině za osvětlení, ověřeno konzultací na hackathonu 21.' + NBSP + '11.' + NBSP + '2026',
        },
        olomouc: fp ? {
          svitidel: fp.svitidel, rozvadecu: fp.rozvadecu, rozvadecuSRegulaci: fp.rozvadecu_s_regulaci, rokRegulace: fp.rok,
          hodinSviceni: fp.hodin_sviceni_rocne, modernizaceMilKc: fp.modernizace_mil_kc, modernizaceRoky: fp.modernizace_roky, zdroj: fp.zdroj,
          texty: {
            svitidel: F.cislo(fp.svitidel) + NBSP + 'svítidel',
            rozvadecu: F.cislo(fp.rozvadecu) + NBSP + 'rozvaděčů (v roce ' + fp.rok + ' jich ' + fp.rozvadecu_s_regulaci + ' umělo regulovat)',
            hodin: F.cislo(fp.hodin_sviceni_rocne) + NBSP + 'hodin svícení ročně',
            modernizace: 'modernizace za ' + F.cislo(fp.modernizace_mil_kc, 1) + NBSP + 'milionu korun v letech ' + fp.modernizace_roky,
            zdroj: 'Zdroj: ' + fp.zdroj,
          },
        } : null,
      };
    });
  }

  /* ---------- počty (nikdo je nepíše napevno) ---------- */
  function pocty() {
    return zCache('pocty', () => {
      const dal = ulice.filter(u => u.dalnice), sr = ulice.length - dal.length;
      const km = soucet(useky.map(u => u.delka)) / 1000, kmDalnic = soucet(useky.filter(u => u.dalnice).map(u => u.delka)) / 1000;
      return {
        jmen: MAPA.jmena.length, ulic: sr, vsechUlic: ulice.length, dalnic: dal.length, useku: N, usekuDalnic: useky.filter(u => u.dalnice).length,
        km, kmDalnic, kmSRozpisem: km - kmDalnic, senzoru: (MAPA.senzory || []).length, planovanych: (MAPA.planovane || []).length,
        texty: {
          ulic: F.cislo(sr) + NBSP + F.mnozne(sr, 'ulice', 'ulice', 'ulic') + ' s rozpisem',
          km: 'v mapě ' + F.km(km) + ' silnic, z toho ' + F.km(kmDalnic) + ' dálnic bez rozpisu',
          dalnice: 'Dálnice (' + dal.map(u => u.jmeno).join(', ') + ') spravuje ŘSD, ne město; rozpis pro ně nedáváme.',
        },
      };
    }, stale);
  }

  /* ---------- hotové poctivé věty ---------- */
  function texty() {
    return zCache('texty', () => {
      let kmMistni = 0, kmMistniTlumi = 0;
      useky.forEach(u => { if (u.dalnice || u.druh !== 0) return; kmMistni += u.delka / 1000; if (tlumiOd(u.prov) !== null) kmMistniTlumi += u.delka / 1000; });
      const nehody = DATA.nehody && Array.isArray(DATA.nehody.krizovatky) ? DATA.nehody.krizovatky.length : null;
      return {
        plan: fp ? 'Plán města: časy regulace jsou z Plánu rozvoje veřejného osvětlení města Olomouce (11/' + fp.rok + '). '
          + 'Kterou regulaci má která ulice, v otevřených datech není, proto ji zařazujeme podle letošního provozu. '
          + 'V roce ' + fp.rok + ' umělo tlumit ' + fp.rozvadecu_s_regulaci + ' z ' + fp.rozvadecu + ' rozvaděčů.' : null,
        nebere: [
          'Chodci a cyklisté: pravidlo počítá jen auta. Z ' + F.km(kmMistni) + ' místních ulic se podle provozu ubírá jen na ' + F.km(kmMistniTlumi) + ', ostatní svítí celou noc naplno.',
          'Přechody pro chodce' + (fp && fp.prechodu ? ' (podle plánu města ' + F.cislo(fp.prechodu) + ')' : '') + ': pravidlo je nerozlišuje, rozpis platí pro ulici. Přisvětlení přechodů rozpis nemění.',
          'Rychlost: pravidlo bere jen to, kolik aut za hodinu projede, ne jak rychle.',
          'Nehody: do pravidla nevstupují.' + (nehody ? ' Nehody na jedno auto známe pro ' + nehody + ' křižovatek se semafory (Policie ČR 2023–2025).' : ''),
        ],
        pasport: 'Rozpis je po ulicích. Kolik lamp stojí na které ulici, nevíme: je to v pasportu osvětlení města, který není veřejný. '
          + 'Lampy z pasportu si město k úsekům přiřadí v GIS. Které lampy umí tlumit, vědí Technické služby.',
        dalnice: DALNICE_VETA,
        mistniKm: kmMistni, mistniTlumiKm: kmMistniTlumi,
      };
    });
  }

  /* ---------- tabulka rozpisu (bez dálnic) ---------- */
  function radkyTabulky(den, zapas) {
    const ok = oknoZapasu(zapas);
    return zCache('radky|' + (jeVikend(den) ? 'v' : 'p') + '|' + (ok ? ok.sport + ok.od : ''), () => sRozpisem().map(u => {
      obnov(u);
      const r = rozpisUlice(u, den, zapas), e = energieRoku(u), od = u.trida === 0 ? null : tlumiOd(r.provoz);
      return {
        ulice: u, i: u.i, klic: u.klic, jmeno: u.jmeno, druh: u.druh, nazevDruhu: u.nazevDruhu,
        aut: u.aut, autText: u.texty.autKratce, zdroj: u.zdroj, zdrojText: u.texty.zdrojKratce, odhad: u.odhad,
        trida: u.trida, nazevIntenzity: u.nazevIntenzity, plan: r.plan, provoz: r.provoz,
        tlumiOd: od, tlumiOdText: od === null ? 'netlumí se' : F.cas(od), tlumi: od !== null, lisiSe: lisiSeVNoci(r.provoz, r.plan),
        energie: e.provoz, energiePlan: e.plan, energieText: F.uspora(e.provoz), energiePlanText: F.uspora(e.plan),
        rozdil: e.provoz - e.plan, jistota: u.jistota, jistotaText: u.jistota ? F.JISTOTA[u.jistota] : '',
      };
    }));
  }

  /* ---------- stažení (text souboru skládá src/export.js; dálnice ne) ---------- */
  function radkyStazeni(seznam) {
    const out = [];
    seznam.forEach(x => {
      const u = ul(x);
      if (u.dalnice) return;
      DNY_STAZENI.forEach(([den, nazev]) => {
        const r = rozpisUlice(u, den, null);
        out.push({
          ulice: u.jmeno, den: nazev, druh: u.nazevDruhu, pruhy: u.pruhy, aut_za_den: F.zaokrouhli(u.aut),
          aut_pasmo_od: u.pasmo ? F.zaokrouhli(u.pasmo.od) : null, aut_pasmo_do: u.pasmo ? F.zaokrouhli(u.pasmo.do) : null,
          zdroj: F.ZDROJ[u.zdroj] + (u.texty.smer ? ', ' + u.texty.smer : ''), intenzita: F.INTENZITA[u.trida], jistota: u.jistota ? F.JISTOTA[u.jistota] : null, vykon: r.provoz.slice(),
        });
      });
    });
    return out;
  }
  const csv = () => csvZRadku(radkyStazeni(ulice));
  const csvUlice = x => csvZRadku(radkyStazeni([x]));
  const json = () => jsonZRadku(radkyStazeni(ulice), { ...nastaveni, vychozi: P.vychozi });
  const jmenoSouboru = (typ, x) => (typ === 'planovane' ? 'svetlo-na-miru-odhad-planovane-senzory.csv'
    : 'svetlo-na-miru-' + (x ? (ul(x).klic || 'usek') : 'rozpis') + '.' + (typ || 'csv'));

  /* ---------- pohled Model ---------- */
  /* plánovaný senzor do 150 m od ulice (nezávisí na pravidle, počítá se jednou na ulici) */
  function planovanyU(u) {
    if (u._planovany === undefined) {
      let nej = null;
      (MAPA.planovane || []).forEach(p => {
        const d = vzdalenostUlice(u, p.x, p.y);
        if (d <= PLANOVANY_DO && (!nej || d < nej.vzdalenost)) nej = { nazev: F.nazevMista(p.nazev), vzdalenost: d, odhad: p.odhad };
      });
      u._planovany = nej;
    }
    return u._planovany;
  }
  function kdePomuzeSenzor() {
    return zCache('pomuze', () => sRozpisem().filter(u => obnov(u).jistota === 'nejisty').sort((a, b) => b.delka - a.delka)
      .map(u => ({ ulice: u, delka: u.delka, delkaText: F.delka(u.delka), planovany: planovanyU(u) })));
  }

  /* ulice měřeného místa: podle jména (i „tř.“ = „třída“), jinak nejbližší ulice do 40 m, která má v klíči slovo jména */
  function hledejKlic(nazev, x, y) {
    const varianty = [nazev, String(nazev).replace(/^tř\.\s*/i, 'třída '), String(nazev).replace(/^třída\s+/i, 'tř. ')].map(F.klic).filter(Boolean);
    for (const k of varianty) if (ulicePodleKlice.has(k)) return ulicePodleKlice.get(k).klic;
    for (const k of varianty) {
      let nej = null;
      ulicePodleKlice.forEach((u, kk) => { if (kk.length >= 5 && k.startsWith(kk) && (!nej || kk.length > nej[0].length)) nej = [kk, u]; });
      if (nej) return nej[1].klic;
    }
    const slova = String(nazev).split(/\s+/).map(F.klic).filter(w => w.length >= 4);
    if (x === null || x === undefined || !slova.length) return null;
    const u = nejblizsiUlice(x, y, 40);
    return u && slova.some(w => ulice[u.ulice].klice.some(k => k.includes(w))) ? ulice[u.ulice].klic : null;
  }
  const trefa = p => (p.zmereno >= HRANICE_NASLEPO) === (p.odhad >= HRANICE_NASLEPO);
  function naslepo() {
    return zCache('naslepo', () => {
      const mista = (DATA.test || []).filter(p => p.druh !== 'křižovatka').sort((a, b) => b.zmereno - a.zmereno).map(p => {
        const s = (MAPA.senzory || []).find(q => stejneMisto(q.nazev, p.nazev));
        const nazev = F.nazevMista(p.nazev);
        return {
          nazev, druh: p.druh, zmereno: p.zmereno, odhad: p.odhad, trefa: trefa(p),
          klic: hledejKlic(nazev, s ? s.x : null, s ? s.y : null), x: s ? s.x : null, y: s ? s.y : null,
          text: { zmereno: 'změřeno ' + F.auta(p.zmereno), odhad: 'odhad ' + F.auta(p.odhad) },
        };
      });
      return { tref: mista.filter(m => m.trefa).length, celkem: mista.length, hranice: HRANICE_NASLEPO, mista };
    }, stale);
  }

  function presnost() {
    const m = DATA.fakta && DATA.fakta.model;
    if (!m) return [];
    const rozp = o => { const v = Object.values(o); return Math.min(...v) + '–' + Math.max(...v) + NBSP + '%'; };
    const pr = x => x + NBSP + '%';
    return [
      { kde: 'se senzorem, celý den', chyba: rozp(m.chyba_se_senzorem_den), pozn: null },
      { kde: 'se senzorem, jedna hodina', chyba: rozp(m.chyba_se_senzorem_hodina), pozn: null },
      { kde: 'bez senzoru, hlavní silnice', chyba: pr(m.chyba_bez_senzoru.hlavni),
        pozn: m.kontrola_rsd ? 'proti nezávislému sčítání ŘSD 2025 na ' + m.kontrola_rsd.useku + ' úsecích: ' + pr(m.kontrola_rsd.chyba) : null },
      { kde: 'bez senzoru, sběrné ulice', chyba: pr(m.chyba_bez_senzoru.sberne), pozn: null },
      { kde: 'bez senzoru, místní ulice', chyba: pr(m.chyba_bez_senzoru.mistni),
        pozn: m.mistni ? 's ' + m.mistni.nejistych + ' nejistými senzory ' + pr(m.mistni.chyba_vsechny) : null },
      { kde: 'bez senzoru, křižovatky', chyba: pr(m.chyba_bez_senzoru.krizovatky), pozn: null },
    ];
  }

  /* ---------- senzory a plánovaná místa ---------- */
  function nejblizsiUlice(x, y, r) {
    let nej = null, nd = r;
    useky.forEach(u => { if (u.ulice < 0) return; const d = vzdalenostKCare(u.body, x, y); if (d < nd) { nd = d; nej = u; } });
    return nej;
  }
  const DRUH_TESTU = { 'místní ulice': 0, 'sběrná ulice': 1, 'hlavní silnice': 2 };
  /* co by model odhadl, kdyby tu senzor nebyl (DATA.test: každé místo odhadnuto modelem, který ho ani okolí 300 m neviděl) */
  function vetaNaslepo(s) {
    const p = (DATA.test || []).find(t => stejneMisto(t.nazev, s.nazev));
    if (!p) return { veta: null, trefa: null };
    const k = koef(DRUH_TESTU[p.druh]);
    if (p.druh === 'křižovatka' || !k) {
      return { veta: 'Kdyby tu detektory nebyly, model by odhadl asi ' + F.auta(p.odhad) + NBSP + 'aut za den (změřeno ' + F.auta(p.zmereno) + ').', trefa: null };
    }
    const t = trefa(p), tisice = F.cislo(HRANICE_NASLEPO);
    return {
      veta: 'Kdyby tu senzor nebyl, model by odhadl asi ' + F.auta(p.odhad) + ', nejspíš ' + F.rozsah(p.odhad * k[1], p.odhad * k[2]) + NBSP + 'aut za den. '
        + (t ? 'Zařazení pod nebo nad ' + tisice + NBSP + 'aut za den by vyšlo stejně.'
          : 'Zařazení by vyšlo jinak: model by ulici měl za ' + (p.odhad >= HRANICE_NASLEPO ? 'rušnou' : 'klidnou') + ', změřeno je ' + (p.zmereno >= HRANICE_NASLEPO ? 'nad' : 'pod') + ' ' + tisice + NBSP + 'aut za den.'),
      trefa: t,
    };
  }
  function senzor(id) {
    const s = (MAPA.senzory || []).find(q => q.id === id);
    if (!s) return null;
    const p = s.profil_id !== null && s.profil_id !== undefined ? (DATA.ulice || []).find(u => u.profil_id === s.profil_id) : null;
    const u = nejblizsiUlice(s.x, s.y, 40), n = vetaNaslepo(s);
    return {
      id: s.id, nazev: F.nazevMista(s.nazev), typ: s.typ, novy: !!s.novy, x: s.x, y: s.y, aut: s.aut_den,
      autText: textAutSenzoru(s), hod: p ? p.aut_za_hodinu : null, vikend: p ? p.aut_za_hodinu_vikend : null,
      klic: u ? ulice[u.ulice].klic : null, naslepo: n.veta, naslepoTrefa: n.trefa,
    };
  }
  function planovane() {
    return zCache('planovane', () => (MAPA.planovane || []).map((p, i) => {
      let nej = null, nd = Infinity;
      useky.forEach(u => { if (u.dalnice) return; const d = vzdalenostKCare(u.body, p.x, p.y); if (d < nd) { nd = d; nej = u; } });
      const k = nej ? koef(nej.druh) : null;
      const od = k ? p.odhad * k[1] : null, do_ = k ? p.odhad * k[2] : null;
      const pasmoText = k ? ', nejspíš ' + F.rozsah(od, do_) : '';
      return {
        i, nazev: F.nazevMista(p.nazev), x: p.x, y: p.y, odhad: p.odhad, druh: nej ? nej.druh : null, od, do: do_,
        text: 'náš odhad asi' + NBSP + F.auta(p.odhad) + pasmoText + NBSP + 'aut za den',
        veta: 'Náš odhad zveřejněný ' + ZVEREJNENO + ': asi ' + F.auta(p.odhad) + pasmoText + NBSP + 'aut za den. Až tu senzor začne měřit, porovnejte.',
      };
    }), stale);
  }
  function csvPlanovane() {
    const radky = planovane().map(p => [p.nazev, p.x, p.y, p.druh === null ? '' : F.DRUH[p.druh], F.zaokrouhli(p.odhad),
      p.od === null ? '' : F.zaokrouhli(p.od), p.do === null ? '' : F.zaokrouhli(p.do), ZVEREJNENO_ISO]);
    const bunka = v => { const s = String(v); return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    return '﻿' + [['misto', 'x_m', 'y_m', 'druh_ulice', 'odhad_aut_za_den', 'pasmo_od', 'pasmo_do', 'zverejneno'].join(';')]
      .concat(radky.map(r => r.map(bunka).join(';'))).join('\r\n') + '\r\n';
  }

  function zapasInfo(sport, zacatek = 18) {
    const ok = oknoZapasu({ sport, zacatek });
    if (!ok) return null;
    const st = stadiony[sport], g = DATA.stadion && DATA.stadion[sport];
    const zone = useky.filter(u => vZone(u, sport)).map(u => u.i);
    let pred = null;
    if (g) {
      const j = g.hodina_vuci_zacatku.indexOf(-1);
      if (j >= 0) pred = { v_den_zapasu: g.vjezd_v_den_zapasu[j], bezne: g.vjezd_bezne[j], nasobek: Math.round(g.vjezd_v_den_zapasu[j] / g.vjezd_bezne[j]) };
    }
    const proti = sport === 'hokej' ? 'hokejem' : 'fotbalem';
    return {
      sport, misto: MISTO_STADIONU[sport], x: st.x, y: st.y, polomer: POLOMER_STADIONU, od: ok.od, do: ok.do, oknoText: F.rozsahCasu(ok.od, ok.do),
      useky: zone, km: soucet(zone.map(i => useky[i].delka)) / 1000, graf: g || null, predZacatkem: pred, zapasu: g ? g.zapasu : null,
      zmereno: pred ? 'Změřeno: hodinu před ' + proti + ' ' + pred.v_den_zapasu + NBSP + 'aut na vjezdu parkoviště místo ' + pred.bezne
        + ', tedy ' + pred.nasobek + '×' + NBSP + 'víc (průměr ' + g.zapasu + NBSP + 'zápasů, podzim 2026).' : null,
      navrh: 'Návrh: večer zápasu netlumíme, dokud lidé neodjedou.',
    };
  }

  /* ---------- hledání ---------- */
  function hledej(text, n = 8) {
    const k = F.klic(text);
    if (!k) return [];
    return ulice.filter(u => u.klice.some(kk => kk.includes(k)))
      .sort((a, b) => (b.klice.some(kk => kk.startsWith(k)) - a.klice.some(kk => kk.startsWith(k))) || b.aut - a.aut)
      .slice(0, n);
  }
  /* ulice i místa, jak je lidé píšou: bez diakritiky, „tr“ i „tř.“, „nam“ i „náměstí“; čísla silnic až za ulicemi */
  function hledejVse(text, n = 8) {
    const surovy = String(text || '').trim();
    if (!F.klic(surovy)) return [];
    const varianty = [...new Set([surovy, surovy.replace(/^tr\.?\s+/i, 'třída ').replace(/^tř\.?\s+/i, 'třída '), surovy.replace(/(^|\s)nam\.?(\s|$)/i, '$1náměstí$2').replace(/(^|\s)nám\.?(\s|$)/i, '$1náměstí$2')]
      .map(F.klic).filter(Boolean))];
    const slovaStart = (jm, k) => String(jm).split(/\s+/).some(w => { const kw = F.klic(w); return kw && kw.startsWith(k); });
    const vysl = [];
    ulice.forEach(u => {
      const zasah = varianty.some(k => u.klice.some(kk => kk.includes(k)));
      if (!zasah) return;
      const zacatek = varianty.some(k => u.klice.some(kk => kk.startsWith(k)) || slovaStart(u.jmeno, k));
      const hl = useky[u.hlavni];
      vysl.push({
        typ: 'ulice', jmeno: u.jmeno, ulice: u, x: hl.cx, y: hl.cy,
        vedlejsi: u.dalnice ? 'dálnice · spravuje ŘSD' : u.nazevDruhu + ' · ' + u.texty.autKratce + NBSP + 'aut za den' + (u.odhad ? ' · odhad' : ''),
        _poradi: (u.silnice || u.dalnice ? 2 : 0), _zacatek: zacatek ? 0 : 1, _aut: u.aut,
      });
    });
    Object.keys(mista).forEach(jm => {
      const k = F.klic(jm);
      if (!varianty.some(v => k.includes(v))) return;
      vysl.push({ typ: 'misto', jmeno: jm, ulice: null, x: mista[jm][0], y: mista[jm][1], vedlejsi: 'místo na mapě',
        _poradi: 1, _zacatek: varianty.some(v => k.startsWith(v) || slovaStart(jm, v)) ? 0 : 1, _aut: 0 });
    });
    vysl.sort((a, b) => a._poradi - b._poradi || a._zacatek - b._zacatek || b._aut - a._aut || a.jmeno.localeCompare(b.jmeno, 'cs'));
    /* místo, které přesně odpovídá dotazu (Horní náměstí), patří nahoru */
    const presne = vysl.findIndex(v => v.typ === 'misto' && varianty.includes(F.klic(v.jmeno)));
    if (presne > 0) vysl.unshift(vysl.splice(presne, 1)[0]);
    return vysl.slice(0, n).map(({ _poradi, _zacatek, _aut, ...v }) => v);
  }

  return {
    get verze() { return verze; },
    get nastaveni() { return { ...nastaveni }; },
    get vychozi() { return P.vychozi; },
    get pravidlo() { return P; },
    get pocty() { return pocty(); },
    get texty() { return texty(); },
    N, useky, ulice, ulicePodleKlice, uliceUseku, pomerVikend,
    nastav, hodiny, rozpisUseku, rozpisUlice, hodinyPasmo, hranice, nejisteHodiny, tlumiOd, textura,
    prepnuti, prepnutiText, veta, proc, energieRoku, energieNoci, jistota, jistotaText, nejblizsiSenzory,
    vyber, rozdil, mesto, radkyTabulky, csv, json, csvUlice, jmenoSouboru,
    kdePomuzeSenzor, naslepo, presnost, senzor, planovane, csvPlanovane, zapasInfo,
    uliceZUseku, najdiUlici, hledej, hledejVse,
  };
}
