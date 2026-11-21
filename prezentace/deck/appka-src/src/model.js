/* Model aplikace: všechny výpočty bez obrazovky. Hodiny úseků bere z pripravData (mapa3d-src/src/data.js), rozpisy počítá
   parametrickým pravidlem (src/pravidla.js), ulice skládá z úseků stejného jména (rozpis podle nejrušnějšího úseku),
   dosazuje víkend (změřený u 80 ulic, jinak poměrem), večer zápasu, energii za noc a za rok (DATA.rok), pásmo odhadu,
   jistotu rozpisu, souhrn města, řádky tabulky a stažení. Vrací i hotové české texty, ať je každá část nepíše po svém.
   Žádné číslo se nevymýšlí: co není v datech, model nevrací. Koruny se nepočítají. Tvary výstupů popisuje API.md. */
import { pripravData } from '../../mapa3d-src/src/data.js';
import { vytvorPravidla, ocistiNastaveni, VYCHOZI_PRAVIDLO, jeVicepruhova, ZAPAD, VYCHOD, sviti } from './pravidla.js';
import * as F from './format.js';
import { csvZRadku, jsonZRadku } from './export.js';

const { NBSP } = F;
const POLOMER_STADIONU = 520;                        /* m, stejně jako snímek 05 */
const MISTO_STADIONU = { hokej: 'Zimní stadion', fotbal: 'Andrův stadion' };
const PLANOVANY_DO = 150;                            /* m: plánovaný senzor „u ulice“ */
const HRANICE_NASLEPO = 3000;                        /* aut za den: rušná / klidná ulice ve zkoušce naslepo */
const NOC_OD = Math.floor(ZAPAD), NOC_DO = 24 + VYCHOD;
const DNY_STAZENI = [['pracovni', 'pracovní'], ['vikend', 'víkend']];

const jeVikend = d => d === 'vikend';
const soucet = a => a.reduce((x, y) => x + y, 0);
/* pořadí hodiny v noci (od poledne), ať se dá říct „dřív“ a „později“ přes půlnoc */
const vNoci = h => (h - 12 + 24) % 24;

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
  function novaUlice(jmeno, idx, bezJmena, jednosmerna) {
    const us = idx.map(i => useky[i]);
    const hl = us.slice().sort(rusnejsi)[0];
    const delka = soucet(us.map(u => u.delka));
    const odhad = hl.zdroj === 0 || hl.zdroj === 2;
    const k = odhad ? koef(hl.druh) : null;
    const pasmo = k ? { od: hl.aut * k[1], do: hl.aut * k[2], odSiroke: hl.aut * k[0], doSiroke: hl.aut * k[3] } : null;
    /* jednosměrná jen skutečná jednosměrka: všechny úseky jednosměrné, nejde o půlky rozdělené silnice, není to hlavní silnice */
    if (jednosmerna === undefined) jednosmerna = us.every(u => u.jedn) && Math.max(...us.map(u => u.druh)) < 2 && !jeRozdelena(us);
    const ruznyProvoz = us.some(u => u.aut !== hl.aut);
    const pruhyText = hl.pruhyMapa > 0 ? hl.pruhyMapa + NBSP + F.mnozne(hl.pruhyMapa, 'pruh', 'pruhy', 'pruhů') : 'počítáme 2' + NBSP + 'pruhy';
    return {
      i: -1, klic: null, jmeno, bezJmena: !!bezJmena,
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
        popis: [F.DRUH[hl.druh], pruhyText, F.delka(delka)].concat(jednosmerna ? ['jednosměrná'] : []).join(' · '),
      },
      trida: 0, nazevIntenzity: '', jistota: null,
      _v: -1, _c: {}, _senzory: null,
    };
  }

  const skupiny = new Map();
  useky.forEach(u => { if (!u.jmeno) return; let g = skupiny.get(u.jm); if (!g) skupiny.set(u.jm, g = []); g.push(u.i); });
  const ulice = [...skupiny.entries()].map(([jm, idx]) => novaUlice(MAPA.jmena[jm], idx, false));
  ulice.sort((a, b) => a.jmeno.localeCompare(b.jmeno, 'cs') || a.useky[0] - b.useky[0]);
  const ulicePodleKlice = new Map(), uliceUseku = new Int32Array(N).fill(-1);
  ulice.forEach((u, i) => {
    u.i = i;
    const zaklad = F.klic(u.jmeno) || 'ulice' + i;
    let k = zaklad, n = 2;
    while (ulicePodleKlice.has(k)) k = zaklad + '-' + n++;
    u.klic = k; ulicePodleKlice.set(k, u);
    u.useky.forEach(j => { uliceUseku[j] = i; useky[j].ulice = i; });
  });

  /* úsek jako samostatná „ulice“ (hlavně úseky beze jména) */
  const pseudo = new Map();
  function uliceZUseku(i) {
    const u = useky[i];
    if (!u) return null;
    /* u úseku se nedá poznat, jestli je půlkou rozdělené silnice; jednosměrnost bere z celé ulice, beze jména ji netvrdí */
    if (!pseudo.has(i)) pseudo.set(i, novaUlice(u.jmeno || 'ulice bez jména', [i], !u.jmeno, u.ulice >= 0 ? ulice[u.ulice].jednosmerna : false));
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

  /* ---------- pravidlo: přepočet všeho, co na něm závisí ---------- */
  function obnov(u) {
    if (u._v === verze) return u;
    u._v = verze; u._c = {};
    const hl = useky[u.hlavni];
    u.trida = hl.trida; u.nazevIntenzity = F.INTENZITA[u.trida];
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
  const vZone = (u, sport) => u.stadion[sport] <= POLOMER_STADIONU;
  const prepisZapasem = (r, ok) => r.map((v, h) => (ok.hodiny[h] ? 100 : v));

  /* ---------- hodiny a rozpisy ---------- */
  const hodiny = (usek, den) => { const u = us(usek); return jeVikend(den) ? u.vikend : u.hod; };

  function rozpisUseku(usek, den, zapas) {
    const u = us(usek), v = jeVikend(den), ok = oknoZapasu(zapas);
    let provoz = v ? u.provVikend : u.prov, z = false;
    if (ok && ok.sviti && vZone(u, ok.sport)) { provoz = prepisZapasem(provoz, ok); z = true; }
    return { plan: u.plan, provoz, trida: u.trida, hod: v ? u.vikend : u.hod, zapas: z };
  }

  function rozpisUlice(x, den, zapas) {
    const u = ul(x), hl = useky[u.hlavni], v = jeVikend(den), ok = oknoZapasu(zapas);
    let provoz = v ? hl.provVikend : hl.prov, z = false;
    if (ok && ok.sviti && u.useky.some(i => vZone(useky[i], ok.sport))) { provoz = prepisZapasem(provoz, ok); z = true; }
    return {
      plan: hl.plan, provoz, trida: hl.trida, hod: v ? hl.vikend : hl.hod, hodPracovni: hl.hod, usek: hl.i,
      vikendDopocitan: v && hl.vikendDopocitan, vikendText: v && hl.vikendDopocitan ? VIKEND_TEXT : null,
      zapas: z, zapasText: z ? 'večer zápasu svítí naplno ' + ok.text : null,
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
  const vCasTlumeni = t => (t === ZAPAD ? 'hned od rozsvícení' : F.vCas(t));

  /* ---------- textura pro scénu: R plán, G podle provozu (výkon × 2,55) ---------- */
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

  /* ---------- věta o rozpisu ---------- */
  function veta(x, den, zapas) {
    const r = rozpisUlice(x, den, zapas);
    if (r.trida === 0) return 'Tahle ulice se netlumí: i ve špičce má nízkou intenzitu.';
    if (r.zapas) return 'Večer zápasu tu lampy svítí naplno ' + oknoZapasu(zapas).text + ', dokud lidé neodjedou.';
    const tp = tlumiOd(r.plan), tv = tlumiOd(r.provoz);
    if (tv === null) return 'Podle provozu svítí celou noc naplno: provoz tu ani v noci neklesne o stupeň. Plán města ubírá ' + vCasTlumeni(tp) + '.';
    if (tp === null) return 'Podle provozu ubírá ' + vCasTlumeni(tv) + ', plán města svítí celou noc naplno.';
    const nv = vNoci(Math.floor(tv)), np = vNoci(Math.floor(tp));
    if (nv < np) return 'Podle provozu ubírá ' + (tv === ZAPAD ? '' : 'už ') + vCasTlumeni(tv) + ', plán města až ' + vCasTlumeni(tp) + '.';
    if (nv > np) return 'Podle provozu ubírá až ' + vCasTlumeni(tv) + ', plán města už ' + vCasTlumeni(tp) + '.';
    const ep = usporaNoci(r.plan), ev = usporaNoci(r.provoz);
    if (Math.abs(ep - ev) < 1e-9) return 'Podle provozu stejně jako plán města: ubírá ' + vCasTlumeni(tv) + '.';
    return 'Podle provozu i plán města ubírají ' + vCasTlumeni(tv) + ', podle provozu ale v noci ubere ' + (ev > ep ? 'víc' : 'méně') + '.';
  }

  /* ---------- energie ---------- */
  function energieRoku(x) {
    const u = ul(x);
    if (!u._c.rok) {
      const hl = useky[u.hlavni], e = usporaRoku(hl.plan, hl.prov, hl.provVikend);
      u._c.rok = { hodin: hodinRoku, plan: e.plan, provoz: e.provoz, text: textEnergie(e, 0), textPresne: textEnergie(e, 1) };
    }
    return u._c.rok;
  }
  const textEnergie = (e, d) => (e.plan < 1e-9 && e.provoz < 1e-9 ? 'svítí celou noc naplno, bez úspory'
    : 'plán města ' + F.uspora(e.plan, d) + ', podle provozu ' + F.uspora(e.provoz, d) + ' proti svícení naplno');
  function energieNoci(x, den, zapas) {
    const r = rozpisUlice(x, den, zapas), e = { plan: usporaNoci(r.plan), provoz: usporaNoci(r.provoz) };
    return { hodin: hodinNoc, plan: e.plan, provoz: e.provoz, text: textEnergie(e, 0) };
  }

  /* ---------- jistota ---------- */
  const jistota = x => ul(x).jistota;
  const jistotaText = x => {
    const j = jistota(x);
    return j === 'spolehlivy' ? 'rozpis je spolehlivý' : j === 'nejisty' ? 'rozpis je nejistý: tady by pomohlo dočasné měření' : null;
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

  /* ---------- rozdíl proti plánu (km úseků po hodinách) ---------- */
  function rozdilPoHodinach(den, zapas) {
    const ok = oknoZapasu(zapas);
    return zCache('rozdil|' + (jeVikend(den) ? 'v' : 'p') + '|' + (ok ? ok.sport + ok.od : ''), () => {
      const ubira = new Array(24).fill(0), pridava = new Array(24).fill(0);
      for (let i = 0; i < N; i++) {
        const r = rozpisUseku(i, den, zapas), d = useky[i].delka / 1000;
        for (let h = 0; h < 24; h++) { if (r.provoz[h] < r.plan[h]) ubira[h] += d; else if (r.provoz[h] > r.plan[h]) pridava[h] += d; }
      }
      return { ubira, pridava };
    });
  }
  function rozdil(cas, den, zapas) {
    const hd = ((cas % 24) + 24) % 24, h = Math.floor(hd);
    if (!sviti(hd)) return { sviti: false, km: 0, kmUbira: 0, kmPridava: 0, text: 'lampy teď nesvítí' };
    const t = rozdilPoHodinach(den, zapas), km = t.ubira[h] + t.pridava[h];
    return { sviti: true, km, kmUbira: t.ubira[h], kmPridava: t.pridava[h], text: km < 0.05 ? 'teď se od plánu neliší' : 'teď se liší ' + F.km(km) + ' ulic' };
  }

  /* ---------- souhrn města (váženo délkou úseků) ---------- */
  const lisiSeVNoci = (a, b) => { for (let t = NOC_OD; t < NOC_DO; t++) if (a[t % 24] !== b[t % 24]) return true; return false; };
  function mesto(den, zapas) {
    const ok = oknoZapasu(zapas);
    return zCache('mesto|' + (jeVikend(den) ? 'v' : 'p') + '|' + (ok ? ok.sport + ok.od : ''), () => {
      let km = 0, kmTlumi = 0, kmLisi = 0, kmE = 0, eRokP = 0, eRokV = 0, eNocP = 0, eNocV = 0;
      const nocPlan = new Array(24).fill(0), nocProv = new Array(24).fill(0), vozokm = new Array(24).fill(0);
      const intenzitaKm = [0, 0, 0], zdrojKm = [0, 0, 0, 0];
      for (let i = 0; i < N; i++) {
        const u = useky[i], r = rozpisUseku(i, den, zapas), d = u.delka / 1000;
        km += d; intenzitaKm[u.trida] += d; zdrojKm[u.zdroj] += d;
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
      const fp = DATA.fakta && DATA.fakta.plan, us_ = DATA.fakta && DATA.fakta.uspora;
      const mil = us_ ? us_.rocne_mil_kc_overeno : null;
      return {
        km, kmText: F.km(km), kmTlumi, kmTlumiText: F.km(kmTlumi), kmLisi, kmLisiText: F.km(kmLisi),
        noc: { plan: nocPlan.map(v => v / km), provoz: nocProv.map(v => v / km), provoz_aut: vozokm },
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

  /* ---------- tabulka rozpisu ---------- */
  function radkyTabulky(den, zapas) {
    const ok = oknoZapasu(zapas);
    return zCache('radky|' + (jeVikend(den) ? 'v' : 'p') + '|' + (ok ? ok.sport + ok.od : ''), () => ulice.map(u => {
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

  /* ---------- stažení (text souboru skládá src/export.js) ---------- */
  function radkyStazeni(seznam) {
    const out = [];
    seznam.forEach(x => {
      const u = ul(x);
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
  const jmenoSouboru = (typ, x) => 'svetlo-na-miru-' + (x ? (ul(x).klic || 'usek') : 'rozpis') + '.' + (typ || 'csv');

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
    return zCache('pomuze', () => ulice.filter(u => obnov(u).jistota === 'nejisty').sort((a, b) => b.delka - a.delka)
      .map(u => ({ ulice: u, delka: u.delka, delkaText: F.delka(u.delka), planovany: planovanyU(u) })));
  }

  /* ulice měřeného místa: podle jména (i „tř.“ = „třída“), jinak nejbližší ulice do 40 m, která má v klíči poslední slovo jména */
  function hledejKlic(nazev, x, y) {
    const varianty = [nazev, String(nazev).replace(/^tř\.\s*/i, 'třída '), String(nazev).replace(/^třída\s+/i, 'tř. ')].map(F.klic).filter(Boolean);
    for (const k of varianty) if (ulicePodleKlice.has(k)) return k;
    for (const k of varianty) {
      let nej = null;
      ulice.forEach(u => { if (u.klic.length >= 5 && k.startsWith(u.klic) && (!nej || u.klic.length > nej.length)) nej = u.klic; });
      if (nej) return nej;
    }
    const slova = String(nazev).split(/\s+/).map(F.klic).filter(w => w.length >= 4);
    if (x === null || x === undefined || !slova.length) return null;
    const u = nejblizsiUlice(x, y, 40);
    return u && slova.some(w => ulice[u.ulice].klic.includes(w)) ? ulice[u.ulice].klic : null;
  }
  function naslepo() {
    return zCache('naslepo', () => {
      const mista = (DATA.test || []).filter(p => p.druh !== 'křižovatka').sort((a, b) => b.zmereno - a.zmereno).map(p => {
        const s = (MAPA.senzory || []).find(q => q.nazev === p.nazev);
        const nazev = F.nazevMista(p.nazev);
        return {
          nazev, druh: p.druh, zmereno: p.zmereno, odhad: p.odhad, trefa: (p.zmereno >= HRANICE_NASLEPO) === (p.odhad >= HRANICE_NASLEPO),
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
  function senzor(id) {
    const s = (MAPA.senzory || []).find(q => q.id === id);
    if (!s) return null;
    const p = s.profil_id !== null && s.profil_id !== undefined ? (DATA.ulice || []).find(u => u.profil_id === s.profil_id) : null;
    const u = nejblizsiUlice(s.x, s.y, 40);
    return {
      id: s.id, nazev: F.nazevMista(s.nazev), typ: s.typ, novy: !!s.novy, x: s.x, y: s.y, aut: s.aut_den,
      autText: textAutSenzoru(s), hod: p ? p.aut_za_hodinu : null, vikend: p ? p.aut_za_hodinu_vikend : null,
      klic: u ? ulice[u.ulice].klic : null,
    };
  }
  function planovane() {
    return zCache('planovane', () => (MAPA.planovane || []).map((p, i) => {
      let nej = null, nd = Infinity;
      useky.forEach(u => { const d = vzdalenostKCare(u.body, p.x, p.y); if (d < nd) { nd = d; nej = u; } });
      const k = nej ? koef(nej.druh) : null;
      return {
        i, nazev: F.nazevMista(p.nazev), x: p.x, y: p.y, odhad: p.odhad,
        text: 'náš odhad asi' + NBSP + F.auta(p.odhad) + (k ? ', nejspíš ' + F.rozsah(p.odhad * k[1], p.odhad * k[2]) : '') + NBSP + 'aut za den',
      };
    }), stale);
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

  /* ---------- hledání ulice ---------- */
  function hledej(text, n = 8) {
    const k = F.klic(text);
    if (!k) return [];
    return ulice.filter(u => u.klic.includes(k))
      .sort((a, b) => (b.klic.startsWith(k) - a.klic.startsWith(k)) || b.aut - a.aut)
      .slice(0, n);
  }

  return {
    get verze() { return verze; },
    get nastaveni() { return { ...nastaveni }; },
    get vychozi() { return P.vychozi; },
    get pravidlo() { return P; },
    N, useky, ulice, ulicePodleKlice, uliceUseku, pomerVikend,
    nastav, hodiny, rozpisUseku, rozpisUlice, hodinyPasmo, hranice, nejisteHodiny, tlumiOd, textura,
    prepnuti, prepnutiText, veta, energieRoku, energieNoci, jistota, jistotaText, nejblizsiSenzory,
    rozdil, mesto, radkyTabulky, csv, json, csvUlice, jmenoSouboru,
    kdePomuzeSenzor, naslepo, presnost, senzor, planovane, zapasInfo,
    uliceZUseku, najdiUlici, hledej,
  };
}
