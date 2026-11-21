/* Mapa: plátno přes celé okno, noční scéna řízená stavem aplikace (čas, režim, den, vrstvy, vybraná ulice).
   Ovládání: tažením posun, pravým tlačítkem nebo se Shiftem otáčení, kolečkem přiblížení, dvojklik přiblíží na místo;
   dotykem jeden prst posun, dva prsty přiblížení a otáčení, dva prsty svisle náklon, dvojité klepnutí přiblíží, klepnutí
   dvěma prsty oddálí; klávesnicí (když se na mapu dojde tabulátorem) šipky posun, + a − přiblížení.
   Najetí myší ukáže bublinu, klik nebo klepnutí vybere celou ulici (nebo senzor). Kreslí se jen tehdy, když se něco hýbe nebo mění.
   Pod plátnem je vidět úvodní obrázek okna (appka/plakat*.webp): živá mapa se do něj prolne, a když grafika o WebGL přijde
   (webglcontextlost), obrázek se vrátí s tlačítkem „Obnovit mapu“, které scénu postaví znovu na novém plátně.
   pripojMapu(kontejner, app, { MAPA }) vrací { jeWebGL, prelet, celeMesto, priblizit, vlozky, uvod, sahl, vyber, kVyberu, casPodle, obnov }. */
import * as THREE from 'three';
import { mrizka } from '../../../mapa3d-src/src/data.js';
import { vytvorScenu, pripravGeometrii, kontextWebGL } from './scena.js';
import { kameraRig, VZD_MAX } from './kamera.js';
import { hodinaDne } from '../stav.js';
import { zapasZeStavu, vyberZeStavu } from './zdroj.js';
import * as F from '../format.js';

const MISTA = [['Horní náměstí', 'Horní náměstí'], ['Přírodovědecká fakulta UP', 'Přírodovědecká fakulta'], ['Zimní stadion', 'Zimní stadion', 'hokej'],
  ['Andrův stadion', 'Andrův stadion', 'fotbal'], ['Výstaviště Flora', 'Výstaviště Flora']];
const REZIM = { naplno: [1, 0, 0, 0], plan: [0, 1, 0, 0], provoz: [0, 0, 1, 0], rozdil: [0, 0, 0, 1] };
const el = (znacka, trida, text) => { const e = document.createElement(znacka); if (trida) e.className = trida; if (text !== undefined) e.textContent = text; return e; };

export function pripojMapu(kontejner, app, { MAPA }) {
  const { model, stav, nastav, pri } = app;
  const REDUKCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dotaz = new URLSearchParams(location.search), okno = kontejner.closest('#appka') || kontejner;

  /* plocha drží plátno a poslouchá ukazatel; plátno se dá vyměnit (nová scéna po ztrátě WebGL), plocha zůstává */
  const plocha = el('div', 'ma-plocha');
  const stitkyEl = el('div', 'ma-stitky'), bublina = el('div', 'ap-bublina ma-bublina'), bublinaSenzoru = el('div', 'ap-bublina ma-bublina ma-bublina-senzor');
  bublina.setAttribute('role', 'tooltip'); bublinaSenzoru.setAttribute('role', 'status');
  const obnovit = el('button', 'ap-tlacitko ap-plovouci ma-obnovit', 'Obnovit mapu'); obnovit.type = 'button'; obnovit.hidden = true;
  kontejner.append(plocha, stitkyEl, bublina, bublinaSenzoru, obnovit);
  let nacitam = okno.querySelector('.ma-nacitam');                   /* „Načítám mapu Olomouce…“ z index.html: zmizí s prvním snímkem */
  const uklidNacitani = () => { if (nacitam) { nacitam.remove(); nacitam = null; } };

  /* barvy jen z proměnných základu; tma scény je noční modrá jako v prezentaci */
  const styl = getComputedStyle(document.documentElement);
  const barva = (jmeno, nahrada) => { const m = /^#([0-9a-f]{6})$/i.exec(styl.getPropertyValue(jmeno).trim()); return m ? [0, 2, 4].map(k => parseInt(m[1].slice(k, k + 2), 16)) : nahrada; };
  const krat = (c, k) => c.map(v => v * k), smes = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const tepla = barva('--svetlo', [255, 194, 122]), jadro = barva('--svetlo-jadro', [255, 241, 214]), tlumena = barva('--svetlo-tlumene', [160, 122, 76]);
  const plan = barva('--plan', [198, 205, 217]), planTlumena = barva('--plan-tlumena', [100, 108, 123]), text = barva('--text', [245, 245, 247]);
  const barvy = {
    tepla, jadro, studena: plan, bila: text,
    t100: jadro, t75: krat(tepla, 0.94), t50: krat(tlumena, 0.96),
    s100: smes(plan, text, 0.8), s75: krat(plan, 0.84), s50: krat(planTlumena, 0.95),
    noc: [4, 7, 13], zem: [7, 11, 20], budova: [11, 15, 25], sit: [20, 24, 32],
  };

  /* ---------- WebGL: scéna na plátně; dá se postavit znovu ---------- */
  const DOTYK = matchMedia('(pointer: coarse)').matches;
  let pomer = Math.min(DOTYK ? 1.5 : 2, window.devicePixelRatio || 1);          /* na telefonu stačí 1,5: šetří grafiku i baterii */
  const denStavu = () => (stav.den === 'vikend' ? 'vikend' : 'pracovni');
  let platno = null, S = null, U = null, UP = null, kamera = null, rig = null, G = null, ztraceno = false;
  function postavScenu() {
    const nove = el('canvas', 'ma-platno');
    nove.setAttribute('role', 'img'); nove.tabIndex = 0;
    nove.setAttribute('aria-label', 'Noční mapa Olomouce. Každá ulice svítí podle výkonu lamp v nastavený čas; ulici najdete také hledáním. Šipky mapu posouvají, plus a minus přibližují.');
    const gl = dotaz.has('bezwebgl') ? null : kontextWebGL(nove);
    if (!gl) return false;
    let s;
    try {
      G = G || pripravGeometrii(model.useky, model.uliceUseku, MAPA.budovy);
      s = vytvorScenu(nove, gl, { N: model.useky.length, rozpis: model.textura(denStavu(), zapasZeStavu(stav)), budovy: MAPA.budovy, senzory: MAPA.senzory, planovane: MAPA.planovane }, G, barvy);
    } catch (e) { console.error(e); return false; }
    if (S) { try { S.renderer.dispose(); } catch (e) { /* nevadí */ } }
    if (platno) platno.remove();
    const stary = rig;
    platno = nove; S = s; U = S.U; UP = S.UP; kamera = S.kamera;
    rig = kameraRig(kamera, REDUKCE);
    if (stary) { rig.velikost(stary.sirka, stary.vyska); rig.letDo({ ...stary.cil }, 0); }
    plocha.appendChild(platno);
    platno.addEventListener('webglcontextlost', e => { e.preventDefault(); ztrata(); });
    platno.addEventListener('webglcontextrestored', znovu);
    platno.addEventListener('keydown', klavesy);
    platno.addEventListener('focus', () => { zKlavesnice = performance.now() - posledniTab < 150; });
    platno.addEventListener('blur', () => { zKlavesnice = false; });
    try { delete window.__THREE__; } catch (e) { /* nevadí */ }
    return true;
  }
  const nic = () => {};
  if (!postavScenu()) {
    /* bez WebGL: pod větou zůstane úvodní obrázek a zbytek aplikace funguje dál */
    uklidNacitani(); kontejner.classList.add('ma-bez-webgl');
    kontejner.appendChild(el('p', 'ma-bez-webgl-veta', '3D mapa se tu nespustí. Ulici najdete hledáním.'));
    return { jeWebGL: false, prelet: nic, celeMesto: nic, priblizit: nic, vlozky: nic, uvod: nic, sahl: nic, obnov: nic, kVyberu: nic, casPodle: nic, vyber: () => null };
  }
  const najdi = mrizka(model.useky);

  /* ---------- pohledy kamery ---------- */
  const vlozka = { vlevo: 0, vpravo: 0, nahore: 0, dole: 0 };
  function vychoziPohled() {
    const p = rig.sirka / rig.vyska;
    return { x: 100, y: -120, vzd: Math.min(VZD_MAX, 6200 * Math.max(1, Math.pow(1.5 / p, 0.62))), azim: p < 0.8 ? 0.12 : 0.22, sklon: p < 0.8 ? 1.02 : 0.9 };
  }
  /* skriptovany: běží přelet, o který si uživatel neřekl (úvod, ukázka) */
  let zvetseni = 1, natocenoRucne = false, skriptovany = false, posledniZasah = -1e9;
  function celeMesto(T = 2) { natocenoRucne = false; rig.letDo(vychoziPohled(), T); skriptovany = performance.now() - posledniZasah > 1200; zadej(); }
  function priblizit(f) { rig.letDo({ vzd: rig.cil.vzd * f }, 0.45); zadej(); }
  /* volná plocha mezi panely (px) */
  const volno = () => ({ w: Math.max(160, rig.sirka - vlozka.vlevo - vlozka.vpravo), h: Math.max(160, rig.vyska - vlozka.nahore - vlozka.dole) });

  /* co je vybrané: jednotně z modelu (celá ulice, nebo jeden úsek z odkazu #usek=…); null = nic */
  const vyber = () => vyberZeStavu(model, stav);
  /* přelet k ulici (objekt, index nebo klíč), k sadě úseků { useky: [...] } nebo k bodu { x, y }; volby: vzd, trvani, hned */
  function prelet(co, volby = {}) {
    if (co === null || co === undefined) return;
    let x, y, vzd;
    const bod = typeof co === 'object' && 'x' in co && 'y' in co && !('useky' in co);
    const azim = rig.cil.azim, sklon = natocenoRucne ? rig.cil.sklon : Math.min(rig.cil.sklon, 0.78);
    if (bod) { x = co.x; y = co.y; vzd = volby.vzd || Math.min(rig.cil.vzd, 1500); }
    else {
      const ul = typeof co === 'object' && Array.isArray(co.useky) ? co : model.najdiUlici(co);
      if (!ul || !ul.useky.length) return;
      /* rozsah ulice v osách obrazovky (doprava, dopředu) při současném natočení */
      const c = Math.cos(azim), s = Math.sin(azim);
      let r0 = Infinity, r1 = -Infinity, f0 = Infinity, f1 = -Infinity;
      ul.useky.forEach(k => { const b = model.useky[k].body; for (let n = 0; n < b.length; n += 2) { const r = b[n] * c + b[n + 1] * s, f = -b[n] * s + b[n + 1] * c; r0 = Math.min(r0, r); r1 = Math.max(r1, r); f0 = Math.min(f0, f); f1 = Math.max(f1, f); } });
      const rs = (r0 + r1) / 2, fs = (f0 + f1) / 2, v = volno();
      x = rs * c - fs * s; y = rs * s + fs * c;
      vzd = Math.max((r1 - r0) / (0.62 * v.w * U.uMpp.value), (f1 - f0) * Math.sin(sklon) / (0.62 * v.h * U.uMpp.value), 900);
      vzd = Math.min(vzd, 7000);
      if (volby.vzd) vzd = volby.vzd;
    }
    const presun = Math.hypot(x - rig.ted.x, y - rig.ted.y);
    const T = volby.hned ? 0 : volby.trvani || Math.max(1.5, Math.min(3.2, 1.3 + presun / 2600 + Math.abs(Math.log(vzd / rig.ted.vzd)) * 0.45));
    rig.letDo({ x, y, vzd, azim, sklon }, T);
    skriptovany = performance.now() - posledniZasah > 1200;           /* přelet bez čerstvého zásahu uživatele spustil skript (ukázka) */
    zadej();
  }
  /* kamera k tomu, co je vybrané: k celé ulici, u odkazu na jeden úsek (#usek=…) k tomu úseku */
  function kVyberu(hned, v = vyber()) {
    if (!v) return;
    if (v.jeUsek && stav.usek >= 0) prelet({ useky: [stav.usek] }, { hned, vzd: 1100 }); else prelet(v, { hned });
  }
  /* panely kolem mapy: střed pohledu se posune doprostřed volné plochy */
  function vlozky(v) {
    Object.assign(vlozka, v);
    rig.cil.posun = (vlozka.vpravo - vlozka.vlevo) / 2; rig.cil.posunY = (vlozka.dole - vlozka.nahore) / 2;
    zadej();
  }

  /* ---------- cíle animací ---------- */
  const cil = { rezim: REZIM[stav.rezim] || REZIM.provoz, jistota: 0, senzory: 0, planovane: 0, vyber: 0, najeti: 0 };
  let zobrazenyCas = stav.cas, zapnuto = model.pravidlo && model.pravidlo.sviti(stav.cas) ? 1 : 0, najety = -1, klicSvetla = '';
  const sviti = h => (model.pravidlo ? model.pravidlo.sviti(h) : true);

  function nactiVyber() {
    const v = vyber();
    if (v && v.useky && v.useky.length) { S.nastavVyber(v.useky); cil.vyber = 1; } else cil.vyber = 0;      /* při zrušení výběru zvýraznění dohasne */
    return v;
  }
  function nactiVrstvy(hned) {
    const v = stav.vrstvy;
    S.budovy.visible = !!v.budovy;
    if (v.senzory && !S.senzory.visible) { S.senzory.visible = true; U.uObjev.value = hned || REDUKCE ? 99 : -0.15; }
    if (v.planovane && !S.planovane.visible) { S.planovane.visible = true; UP.uObjev.value = hned || REDUKCE ? 99 : -0.15; }
    cil.senzory = v.senzory ? 1 : 0; cil.planovane = v.planovane ? 1 : 0; cil.jistota = v.jistota ? 1 : 0;
    nactiStitky();
    if (hned) { U.uSila.value = cil.senzory; UP.uSila.value = cil.planovane; U.uJistota.value = cil.jistota; }
  }
  function nactiRozpis(plynule) {
    S.nastavRozpis(model.textura(denStavu(), zapasZeStavu(stav)), plynule && !REDUKCE);
    klicSvetla = '';
  }
  /* celý stav do (nové) scény naráz: po startu a po obnovení ztraceného WebGL */
  function stavDoSceny() {
    U.uRezim.value.fromArray(cil.rezim); U.uZapnuto.value = zapnuto; U.uHodina.value = hodinaDne(zobrazenyCas); U.uNoc.value = zapnuto ? 1 : 1.9;
    nactiVrstvy(true); ukazSenzor();
    U.uVyberSila.value = nactiVyber() ? 1 : 0;
    klicSvetla = ''; zahrivani = 6;
  }

  /* ---------- štítky míst a bubliny ---------- */
  const stitky = MISTA.filter(([k]) => MAPA.mista && MAPA.mista[k]).map(([k, nazev, sport]) => {
    const e = el('span', 'ma-stitek'), pod = el('small', ''); e.append(el('b', '', nazev), pod); stitkyEl.appendChild(e);
    return { e, pod, b: MAPA.mista[k], sport, vid: null, dole: null, aktivni: false, w: 0, h: 0 };
  });
  /* kdy okolí stadionu svítí naplno: hodiny z věty modelu o ulici v zóně (začínají až rozsvícením), jinak celé okno pravidla */
  function kdyNaplno() {
    const z = zapasZeStavu(stav), info = model.zapasInfo(stav.sport, stav.zacatek);
    const ul = (info.useky || []).map(i => model.uliceUseku[i]).find(i => i >= 0);
    const veta = ul !== undefined ? model.rozpisUlice(ul, 'pracovni', z).zapasText : null, m = veta && /\d{1,2}:\d{2}–\d{1,2}:\d{2}/.exec(veta);
    return m ? m[0] : info.oknoText;
  }
  /* které štítky jsou zapnuté: vrstva Místa, a večer zápasu vždy stadion, kde se hraje (s hodinami, kdy okolí svítí naplno) */
  function nactiStitky() {
    stitky.forEach(t => {
      const hraje = stav.den === 'zapas' && t.sport === stav.sport;
      t.aktivni = !!stav.vrstvy.mista || hraje;
      const veta = hraje && model.zapasInfo ? 'večer zápasu · naplno ' + kdyNaplno() : '';
      if (t.pod.textContent !== veta) t.pod.textContent = veta;
      t.w = t.e.offsetWidth; t.h = t.e.offsetHeight;
    });
    stitky.sort((a, b) => (b.pod.textContent ? 1 : 0) - (a.pod.textContent ? 1 : 0));          /* stadion se zápasem má přednost */
  }
  const senzorPodleId = new Map(MAPA.senzory.map((s, i) => [s.id, i]));
  function vybranySenzor() {
    const id = stav.senzor; if (!id) return null;
    if (/^p\d+$/.test(id)) { const p = MAPA.planovane[+id.slice(1)]; return p ? { planovany: true, i: +id.slice(1), x: p.x, y: p.y } : null; }
    const i = senzorPodleId.get(id); return i === undefined ? null : { planovany: false, i, x: MAPA.senzory[i].x, y: MAPA.senzory[i].y };
  }
  /* bublina nad bodem (nebo pod ním u horního kraje); u krajů okna se drží celá uvnitř */
  function umisti(e, p, pod) {
    const pul = e.offsetWidth * zvetseni / 2 + 12, x = Math.max(pul, Math.min(rig.sirka - pul, p.x));
    e.style.setProperty('--x', (x / zvetseni).toFixed(1) + 'px'); e.style.setProperty('--y', (p.y / zvetseni).toFixed(1) + 'px'); e.classList.toggle('ap-pod', !!pod);
  }
  function rozmistiStitky() {
    /* štítek stojí nad svým bodem; když by překryl jiný, jde pod bod, a když ani to nejde, schová se */
    const obsazeno = [];
    const volne = r => !obsazeno.some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]);
    stitky.forEach(t => {
      let vid = false, dole = false, p = null;
      if (t.aktivni) {
        p = rig.naObrazovku(t.b[0], t.b[1], 14);
        vid = p.vid && p.x > vlozka.vlevo + 40 && p.x < rig.sirka - vlozka.vpravo - 40 && p.y > vlozka.nahore + 28 && p.y < rig.vyska - vlozka.dole - 12;
        if (vid) {
          const w = t.w * zvetseni, h = t.h * zvetseni;
          let r = [p.x - w / 2 - 4, p.y - h - 8, p.x + w / 2 + 4, p.y - 4];
          if (!volne(r)) { r = [r[0], p.y + 8, r[2], p.y + h + 12]; dole = true; vid = volne(r); }
          if (vid) obsazeno.push(r);
        }
      }
      if (vid) t.e.style.transform = `translate(${(p.x / zvetseni).toFixed(1)}px, ${(p.y / zvetseni).toFixed(1)}px) translate(-50%, ${dole ? '10px' : 'calc(-100% - 6px)'})`;
      if (vid !== t.vid) { t.vid = vid; t.e.classList.toggle('je-videt', vid); }
    });
    const s = vybranySenzor();
    if (s) { const p = rig.naObrazovku(s.x, s.y, 3); umisti(bublinaSenzoru, p, p.y < vlozka.nahore + 200); }
  }
  const radek = (popis, hodnota, trida) => { const r = el('div', 'ap-radek'); r.append(el('span', '', popis), el('span', trida || '', hodnota)); return r; };
  /* bublina vybraného senzoru: co naměřil a co by na jeho místě řekl model (zkouška naslepo); u plánovaného zveřejněný odhad */
  function ukazSenzor() {
    const s = vybranySenzor();
    U.uSenzorVyber.value = s && !s.planovany ? s.i : -1; UP.uSenzorVyber.value = s && s.planovany ? s.i : -1;
    bublinaSenzoru.classList.toggle('je-videt', !!s);
    if (!s) return;
    bublinaSenzoru.textContent = '';
    if (s.planovany) {
      const p = model.planovane()[s.i];
      bublinaSenzoru.append(el('p', 'ap-bublina-nadpis', p.nazev), el('div', '', 'plánovaný senzor města'), el('p', 'ma-bublina-veta', p.veta || p.text));
    } else {
      const d = model.senzor(stav.senzor);
      bublinaSenzoru.append(el('p', 'ap-bublina-nadpis', d.nazev), el('div', 'ap-teple', 'změřeno ' + d.autText.replace(/^změřeno\s*/, '')),
        el('div', 'ap-tlumene', (d.typ === 'křižovatka' ? 'detektory u semaforu' : 'senzor města') + (d.novy ? ' · nový' : '')));
      if (d.naslepo) bublinaSenzoru.append(el('p', 'ma-bublina-veta', d.naslepo));
    }
  }
  /* výkon lamp na úseku v nastavený čas: popisek a hodnota v barvě režimu */
  function vykonTed(i) {
    const r = model.rozpisUseku(i, denStavu(), zapasZeStavu(stav)), h = Math.floor(hodinaDne(stav.cas));
    if (r.dalnice) return ['dálnice', 'spravuje ŘSD, bez rozpisu', 'ap-tlumene'];
    if (!sviti(stav.cas)) return ['lampy teď', 'nesvítí', 'ap-tlumene'];
    const p = F.procenta(r.plan[h]), v = F.procenta(r.provoz[h]);
    if (stav.rezim === 'naplno') return ['naplno teď', F.procenta(100), 'ap-jadro'];
    if (stav.rezim === 'plan') return ['plán města teď', p, 'ap-studene'];
    if (stav.rezim === 'provoz') return ['podle provozu teď', v, 'ap-teple'];
    return ['plán · podle provozu', p + ' · ' + v, r.provoz[h] > r.plan[h] ? 'ap-studene' : r.provoz[h] < r.plan[h] ? 'ap-teple' : 'ap-tlumene'];
  }
  function ukazNajeti(co, p) {
    const i = co && co.usek !== undefined ? co.usek : -1;
    if (i !== najety) {
      najety = i;
      if (i >= 0) { const ul = model.uliceUseku[i]; U.uNajeti.value.x = ul >= 0 ? -1 : i; U.uNajeti.value.y = ul >= 0 ? ul + 1 : 0; cil.najeti = 1; } else cil.najeti = 0;
      zadej();
    }
    kontejner.classList.toggle('ma-nad-ulici', !!co);
    if (!co) { bublina.classList.remove('je-videt'); return; }
    bublina.textContent = '';
    if (co.senzor !== undefined) {
      const s = co.planovany ? MAPA.planovane[co.senzor] : MAPA.senzory[co.senzor];
      bublina.append(el('p', 'ap-bublina-nadpis', F.nazevMista(s.nazev)), el('div', 'ap-tlumene', co.planovany ? 'plánovaný senzor' : 'měřené místo'));
    } else {
      const u = model.uliceZUseku(i);
      bublina.append(el('p', 'ap-bublina-nadpis', u.jmeno), radek('aut za den · ' + u.texty.zdrojKratce, u.texty.autKratce, u.odhad ? 'ap-odhad' : ''), radek(...vykonTed(i)));
    }
    umisti(bublina, p, p.y < vlozka.nahore + 110);
    bublina.classList.add('je-videt');
  }
  const skryjNajeti = () => ukazNajeti(null);

  /* ---------- smyčka: kreslí se jen na vyžádání ---------- */
  let raf = 0, minule = 0, casy = [], pomale = 0, kresliTreba = true, tokCasu = null, cisloSnimku = 0, snimekSvetla = 0, zahrivani = 6, kaluze = false;
  function zadej() { kresliTreba = true; if (!raf && !ztraceno) raf = requestAnimationFrame(snimek); }
  const k = (ted, c, dt, r) => (REDUKCE ? c : c + (ted - c) * Math.exp(-r * dt));
  const dal = (a, b) => Math.abs(a - b) > 0.002;
  function snimek(ted) {
    raf = 0;
    if (ztraceno) return;
    const plynule = ted - minule < 100, dt = plynule ? Math.min(0.05, (ted - minule) / 1000) : 1 / 60;
    /* hustota pixelů dolů, když grafika nestíhá (průměr přes 40 po sobě jdoucích snímků nad 26 ms) */
    if (plynule && pomer > 1) { casy.push(ted - minule); if (casy.length >= 40) { const prumer = casy.reduce((a, b) => a + b, 0) / casy.length; casy = []; if (prumer > 26 && ++pomale >= 2) { pomale = 0; pomer = Math.max(1, pomer - 0.25); velikost(); } else if (prumer <= 26) pomale = 0; } } else casy = [];
    minule = ted;
    let hybe = false;

    /* čas. Stav nese celé čtvrthodiny (to ukazuje popisek). Při přehrávání a tažení osy teče mapě čas plynule, o půl čtvrthodiny
       napřed: nový stav lamp je celý vidět právě ve chvíli, kdy popisek přeskočí na celou. Jinak mapa k času ze stavu dobíhá,
       aby se světlo při skoku času nezměnilo naráz. */
    const presny = tokCasu && !REDUKCE ? tokCasu() : null, tece = presny !== null;
    if (tece) zobrazenyCas = presny + 0.125;
    else if (!REDUKCE && Math.abs(stav.cas - zobrazenyCas) > 0.004) { zobrazenyCas += (stav.cas - zobrazenyCas) * (1 - Math.exp(-13 * dt)); hybe = true; }
    else zobrazenyCas = stav.cas;
    const prechod = stav.hraje ? 0.3 : 0.1;                              /* při přehrávání se lampy stmívají pomaleji, ať je to vidět */
    U.uPrechod.value = dal(U.uPrechod.value, prechod) ? k(U.uPrechod.value, prechod, dt, 6) : prechod;
    U.uHodina.value = hodinaDne(zobrazenyCas);
    const ma = sviti(stav.cas) ? 1 : 0;
    if (zapnuto !== ma) { zapnuto = REDUKCE ? ma : Math.max(0, Math.min(1, zapnuto + (ma ? 1 : -1) * dt / 1.3)); hybe = true; }
    U.uZapnuto.value = zapnuto;
    const noc = ma ? 1 : 1.9;
    if (dal(U.uNoc.value, noc)) { U.uNoc.value = k(U.uNoc.value, noc, dt, 1.6); hybe = true; } else U.uNoc.value = noc;

    /* režim, vrstvy, prolnutí rozpisů */
    const r = U.uRezim.value; let rozdil = 0;
    for (let n = 0; n < 4; n++) { const c = cil.rezim[n], v = r.getComponent(n); rozdil += Math.abs(v - c); r.setComponent(n, dal(v, c) ? k(v, c, dt, 6) : c); }
    if (rozdil > 0.002) hybe = true;
    if (dal(U.uJistota.value, cil.jistota)) { U.uJistota.value = k(U.uJistota.value, cil.jistota, dt, 6); hybe = true; } else U.uJistota.value = cil.jistota;
    if (U.uMichani.value > 0) { U.uMichani.value = Math.max(0, U.uMichani.value - dt / 0.45); hybe = true; }
    [[U, cil.senzory, S.senzory], [UP, cil.planovane, S.planovane]].forEach(([u, c, o]) => {
      if (dal(u.uSila.value, c)) { u.uSila.value = k(u.uSila.value, c, dt, 7); hybe = true; } else { u.uSila.value = c; if (!c) o.visible = false; }
      if (o.visible && u.uObjev.value < 4) { u.uObjev.value += dt; hybe = true; }
    });
    /* zvýraznění vybrané a najeté ulice */
    if (dal(U.uVyberSila.value, cil.vyber)) { U.uVyberSila.value = k(U.uVyberSila.value, cil.vyber, dt, 9); hybe = true; } else U.uVyberSila.value = cil.vyber;
    const nj = U.uNajeti.value;
    if (dal(nj.z, cil.najeti)) { nj.z = k(nj.z, cil.najeti, dt, 16); hybe = true; } else { nj.z = cil.najeti; if (!cil.najeti) { nj.x = -1; nj.y = 0; } }

    hybe = rig.krok(dt) || hybe;
    const t = rig.ted;
    U.uOhnisko.value.set(t.x, -t.y, t.vzd * 0.8 + 700, t.vzd * 1.7 + 1800);
    /* zblízka jsou podél ulic vidět kaluže světla po 34 m: je to kresba, ne polohy lamp, a u zdroje mapy se to napíše */
    const jsouKaluze = zapnuto > 0.5 && cil.jistota === 0 && 34 / S.mpp(t.vzd) > 13;
    if (jsouKaluze !== kaluze) { kaluze = jsouKaluze; okno.classList.toggle('ma-kaluze', kaluze); }

    /* světelná mapa jen při změně světla ulic (přechod mezi hodinami, režim, rozsvícení, vrstva jistoty, nový rozpis) */
    const h = U.uHodina.value + U.uPrechod.value, vPrechodu = h - Math.floor(h) < U.uPrechod.value;
    const klic = [Math.floor(h), vPrechodu ? h.toFixed(4) : '', r.x.toFixed(3), r.y.toFixed(3), r.z.toFixed(3), r.w.toFixed(3), zapnuto.toFixed(3), U.uJistota.value.toFixed(3), U.uMichani.value.toFixed(3)].join('|');
    /* když se zároveň hýbe kamera, stačí světelnou mapu přepočítat v každém druhém snímku (světlo na zemi se mění pozvolna);
       poslední stav se dokreslí vždy */
    cisloSnimku++;
    /* zahřátí: prvních pár snímků po startu se světelná mapa počítá pokaždé znovu; grafika si při tom připraví vše potřebné
       a první stmívání při přehrávání se pak nezadrhne (dřív stál první přepočet 150–200 ms) */
    if (zahrivani > 0) { zahrivani--; klicSvetla = ''; hybe = true; }
    const zmenaSvetla = klic !== klicSvetla && (!(hybe || tece) || cisloSnimku - snimekSvetla >= 2 || kresliTreba || zahrivani > 0);
    if (zmenaSvetla) { klicSvetla = klic; snimekSvetla = cisloSnimku; }
    /* kreslí se jen snímek, ve kterém se něco změnilo; když čas teče a světlo se zrovna nemění, smyčka jen běží naprázdno */
    const kresleno = zmenaSvetla || hybe || kresliTreba;
    if (kresleno) { kresliTreba = false; S.kresli(zmenaSvetla); rozmistiStitky(); uklidNacitani(); }
    hlasPohyb(kresleno);
    if ((hybe || tece || klic !== klicSvetla) && !raf) raf = requestAnimationFrame(snimek);
  }
  /* Dokud se mapa hýbe (přelet, tažení, přehrávání), dostane okno třídu ma-v-pohybu a sklo panelů se přestane rozmazávat:
     rozmazat mapu pod panely v každém snímku stálo na integrované grafice při 1920 × 1080 každý čtvrtý snímek.
     V klidu (260 ms bez kreslení) se sklo vrátí. Jeden osamělý snímek (najetí myší, přepnutí vrstvy) se nepočítá. */
  let serie = 0, pohyb = false, klid = 0;
  function hlasPohyb(kresleno) {
    serie = kresleno ? serie + 1 : 0;
    const ma = stav.hraje || serie >= 3;
    if (ma) { clearTimeout(klid); klid = 0; if (!pohyb) { pohyb = true; okno.classList.add('ma-v-pohybu'); } }
    else if (pohyb && !klid) klid = setTimeout(() => { klid = 0; if (stav.hraje) return; pohyb = false; okno.classList.remove('ma-v-pohybu'); }, 260);
  }

  function velikost() {
    const w = Math.max(1, kontejner.clientWidth), h = Math.max(1, kontejner.clientHeight);
    zvetseni = +getComputedStyle(stitkyEl).zoom || 1;                 /* štítky a bubliny jsou na projektoru větší stejně jako ovládání */
    S.velikost(w, h, pomer); rig.velikost(w, h); klicSvetla = ''; zadej();
  }

  /* ---------- ztráta WebGL: úvodní obrázek a tlačítko, které mapu postaví znovu ---------- */
  function ztrata() {
    if (ztraceno) return;
    ztraceno = true; cancelAnimationFrame(raf); raf = 0;
    skryjNajeti(); kontejner.classList.add('ma-ztraceno'); obnovit.hidden = false;
  }
  function znovu() {
    if (!ztraceno) return;
    if (!postavScenu()) return;                                       /* grafika pořád není: obrázek a tlačítko zůstávají */
    ztraceno = false; kontejner.classList.remove('ma-ztraceno'); obnovit.hidden = true;
    stavDoSceny(); velikost();
  }
  obnovit.addEventListener('click', znovu);

  /* ---------- ukazatel: myš i prsty (poslouchá plocha, plátno se může vyměnit) ---------- */
  const v3 = new THREE.Vector3();
  const poloha = e => { const rc = plocha.getBoundingClientRect(); return { x: e.clientX - rc.left, y: e.clientY - rc.top }; };
  function hledejPod(p, prst) {
    /* senzory mají přednost (když je vrstva zapnutá): myší do 14 px od bodu, prstem do 22 px */
    let nej = null, nd = prst ? 22 : 14;
    const zkus = (seznam, planovany) => seznam.forEach((s, i) => { const q = rig.naObrazovku(s.x, s.y, 3); if (!q.vid) return; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < nd) { nd = d; nej = { senzor: i, planovany }; } });
    if (stav.vrstvy.senzory) zkus(MAPA.senzory, false);
    if (stav.vrstvy.planovane) zkus(MAPA.planovane, true);
    if (nej) return nej;
    const g = rig.naZemi(p.x, p.y); if (!g) return null;
    /* ulice: myší do 11 px, prstem do 22 px */
    const i = najdi(g.x, g.y, Math.max(6, (prst ? 22 : 11) * S.mpp(kamera.position.distanceTo(v3.set(g.x, 0, -g.y)))));
    return i >= 0 ? { usek: i, g } : null;
  }
  let zMapy = false;
  function klikNa(p, prst) {
    const co = hledejPod(p, prst);
    zMapy = true;
    if (!co) nastav({ ulice: null, usek: -1, senzor: null });
    else if (co.senzor !== undefined) nastav({ senzor: co.planovany ? 'p' + co.senzor : MAPA.senzory[co.senzor].id });
    else { const ul = model.uliceUseku[co.usek]; nastav({ ulice: ul >= 0 ? model.ulice[ul].klic : null, usek: co.usek, senzor: null }); pridrzVeVyhledu(co.g); }
    zMapy = false;
  }
  /* po kliknutí na ulici: když by místo zůstalo pod panelem detailu nebo u kraje, mapa se k němu jemně posune */
  function pridrzVeVyhledu(g) {
    requestAnimationFrame(() => {
      const p = rig.naObrazovku(g.x, g.y), posun = rig.cil.posun - rig.ted.posun, posunY = rig.cil.posunY - rig.ted.posunY;
      const x = p.x - posun, y = p.y - posunY, o = 70;
      const dx = x < vlozka.vlevo + o ? vlozka.vlevo + o - x : x > rig.sirka - vlozka.vpravo - o ? rig.sirka - vlozka.vpravo - o - x : 0;
      const dy = y < vlozka.nahore + o ? vlozka.nahore + o - y : y > rig.vyska - vlozka.dole - o ? rig.vyska - vlozka.dole - o - y : 0;
      if (!dx && !dy) return;
      const a = rig.naZemi(p.x, p.y), b = rig.naZemi(p.x + dx, p.y + dy);
      if (a && b) { rig.letDo({ x: rig.cil.x - (b.x - a.x), y: rig.cil.y - (b.y - a.y) }, 0.9); zadej(); }
    });
  }

  const prsty = new Map();
  let tah = null, dva = null, posledniKlik = { t: 0, x: 0, y: 0 }, cekaNajeti = 0, posledniMys = null;
  plocha.addEventListener('contextmenu', e => e.preventDefault());
  plocha.addEventListener('pointerdown', e => {
    if (ztraceno || (e.pointerType === 'mouse' && e.button === 1)) return;
    const p = poloha(e);
    try { plocha.setPointerCapture(e.pointerId); } catch (err) { /* nevadí */ }
    prsty.set(e.pointerId, p);
    rig.zasah(); skriptovany = false; posledniZasah = performance.now();   /* sáhnutí do mapy zastaví rozběhnutý přelet */
    if (prsty.size === 1) tah = { ujeto: 0, t: performance.now(), otoc: e.pointerType === 'mouse' && (e.button === 2 || e.shiftKey), prah: e.pointerType === 'mouse' ? 4 : 10, prave: e.button === 2, bylDva: false, prst: e.pointerType !== 'mouse' };
    else { dva = null; if (tah) { tah.bylDva = true; tah.tDva = performance.now(); tah.ujetoDva = 0; } }
    kontejner.classList.add('ma-tahne'); skryjNajeti();
  });
  plocha.addEventListener('pointermove', e => {
    if (ztraceno) return;
    const p = poloha(e);
    if (prsty.has(e.pointerId)) {
      const pred = prsty.get(e.pointerId); prsty.set(e.pointerId, p);
      if (prsty.size >= 2) {
        const [a, b] = [...prsty.values()];
        const stred = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, vzdal = Math.hypot(b.x - a.x, b.y - a.y), uhel = Math.atan2(b.y - a.y, b.x - a.x);
        if (tah) tah.ujetoDva = (tah.ujetoDva || 0) + Math.abs(p.x - pred.x) + Math.abs(p.y - pred.y);
        if (!dva) dva = { stred, vzdal, uhel, vzdal0: vzdal, uhel0: uhel, stred0: stred, otoceno: 0, toci: false, druh: '' };
        else {
          /* nejdřív poznat gesto: oba prsty svisle stejným směrem a stejně daleko od sebe = náklon; jinak sevření, otáčení a posun */
          if (!dva.druh) {
            const dStred = Math.hypot(stred.x - dva.stred0.x, stred.y - dva.stred0.y), dVzdal = Math.abs(vzdal - dva.vzdal0);
            let dUhel = uhel - dva.uhel0; dUhel = Math.abs(Math.atan2(Math.sin(dUhel), Math.cos(dUhel)));
            if (dVzdal > 14 || dUhel > 0.12) dva.druh = 'stah';
            else if (dStred > 12) dva.druh = Math.abs(stred.y - dva.stred0.y) > 2.2 * Math.abs(stred.x - dva.stred0.x) && Math.abs(Math.sin(uhel)) < 0.75 ? 'naklon' : 'stah';
          }
          if (dva.druh === 'naklon') { natocenoRucne = true; rig.naklon(stred.y - dva.stred.y); }
          else if (dva.druh === 'stah') {
            const g = rig.naZemi(stred.x, stred.y);
            rig.posun(rig.naZemi(dva.stred.x, dva.stred.y), g);
            if (vzdal > 12 && dva.vzdal > 12) rig.priblizKBodu(dva.vzdal / vzdal, g);
            let da = uhel - dva.uhel; da = Math.atan2(Math.sin(da), Math.cos(da));
            dva.otoceno += da;                                      /* otáčet až po zřetelném pootočení, ať se při přibližování mapa netočí sama */
            if (Math.abs(dva.otoceno) > 0.14 || dva.toci) { dva.toci = true; natocenoRucne = true; rig.otocKolem(da, g); }
          }
          dva.stred = stred; dva.vzdal = vzdal; dva.uhel = uhel;
        }
        zadej();
      } else if (tah) {
        const dx = p.x - pred.x, dy = p.y - pred.y;
        tah.ujeto += Math.abs(dx) + Math.abs(dy);
        if (tah.ujeto > tah.prah) {
          if (tah.otoc) { natocenoRucne = true; rig.otoc(dx, dy); } else rig.posun(rig.naZemi(pred.x, pred.y), rig.naZemi(p.x, p.y));
          zadej();
        }
      }
      return;
    }
    if (e.pointerType !== 'mouse') return;                           /* bublina z najetí je jen pro myš; prst vybírá klepnutím rovnou */
    posledniMys = p;
    if (!cekaNajeti) cekaNajeti = requestAnimationFrame(() => { cekaNajeti = 0; if (posledniMys && !prsty.size && !ztraceno) ukazNajeti(hledejPod(posledniMys), posledniMys); });
  });
  const pust = e => {
    if (!prsty.has(e.pointerId)) return;
    const p = prsty.get(e.pointerId); prsty.delete(e.pointerId); dva = null;
    if (prsty.size) return;
    kontejner.classList.remove('ma-tahne');
    const t = tah, ted = performance.now(); tah = null;
    if (!t || e.type !== 'pointerup' || ztraceno) return;
    /* klepnutí dvěma prsty (krátké, bez pohybu): oddálit */
    if (t.bylDva) { if (ted - t.tDva < 320 && (t.ujetoDva || 0) < 24 && t.ujeto <= t.prah) priblizit(1 / 0.5); return; }
    if (t.ujeto > t.prah || t.prave || ted - t.t > 700) return;
    if (ted - posledniKlik.t < 340 && Math.hypot(p.x - posledniKlik.x, p.y - posledniKlik.y) < 30) {
      /* dvojklik nebo dvojité klepnutí: přiblížit na místo */
      const g = rig.naZemi(p.x, p.y), f = 0.45;
      if (g) { rig.letDo({ x: g.x + (rig.cil.x - g.x) * f, y: g.y + (rig.cil.y - g.y) * f, vzd: rig.cil.vzd * f }, 0.55); zadej(); }
      posledniKlik.t = 0; return;
    }
    posledniKlik = { t: ted, x: p.x, y: p.y };
    klikNa(p, t.prst);
  };
  plocha.addEventListener('pointerup', pust); plocha.addEventListener('pointercancel', pust);
  plocha.addEventListener('pointerleave', () => { posledniMys = null; if (!prsty.size) skryjNajeti(); });
  plocha.addEventListener('wheel', e => {
    e.preventDefault();
    if (ztraceno) return;
    const p = poloha(e), d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    rig.priblizKBodu(Math.exp(d * (e.ctrlKey ? 0.01 : 0.0015)), rig.naZemi(p.x, p.y));
    skryjNajeti(); zadej();
  }, { passive: false });

  /* ---------- klávesnice na mapě ----------
     Šipky jinde mění čas. Mapu posouvají, jen když na ni člověk došel tabulátorem (má viditelné zaměření); + a − přibližují. */
  let posledniTab = -1e9, zKlavesnice = false;
  addEventListener('keydown', e => { if (e.key === 'Tab') posledniTab = performance.now(); }, true);
  function klavesy(e) {
    if (ztraceno || e.ctrlKey || e.metaKey || e.altKey) return;
    const krok = rig.cil.vzd * 0.12, c = Math.cos(rig.cil.azim), s = Math.sin(rig.cil.azim);
    const smer = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (smer && zKlavesnice) {
      /* doprava a dopředu v osách obrazovky → východ a sever v datech */
      rig.letDo({ x: rig.cil.x + (smer[0] * c - smer[1] * s) * krok, y: rig.cil.y + (smer[0] * s + smer[1] * c) * krok }, 0.25);
      e.preventDefault(); e.stopPropagation(); zadej();
    } else if (e.key === '+' || e.key === '=' || e.key === '-') { priblizit(e.key === '-' ? 1 / 0.7 : 0.7); e.preventDefault(); e.stopPropagation(); }
  }

  /* ---------- stav ---------- */
  pri((s, z) => {
    if (ztraceno) return;
    if (z.has('rezim')) cil.rezim = REZIM[s.rezim] || REZIM.provoz;
    if (z.has('den') || z.has('sport') || z.has('zacatek')) { nactiRozpis(true); nactiStitky(); }
    if (z.has('vrstvy')) nactiVrstvy(false);
    if (z.has('ulice') || z.has('usek')) {
      const v = nactiVyber();
      if (!zMapy && v && (z.has('ulice') || !s.ulice)) kVyberu(false, v);
    }
    if (z.has('senzor')) { ukazSenzor(); if (!zMapy) { const v = vybranySenzor(); if (v) prelet({ x: v.x, y: v.y }, { vzd: Math.min(rig.cil.vzd, 2200) }); } }
    if (najety >= 0 && (z.has('cas') || z.has('rezim') || z.has('den'))) skryjNajeti();
    if (z.has('hraje')) hlasPohyb(false);
    zadej();
  });

  /* ---------- začátek ---------- */
  new ResizeObserver(() => { if (!ztraceno) velikost(); }).observe(kontejner);
  velikost();
  rig.letDo(vychoziPohled(), 0);
  stavDoSceny();
  requestAnimationFrame(() => kontejner.classList.add('ma-hotovo'));

  /* úvod (jen když se aplikace otevře bez stavu v adrese): kamera pomalu klesne z výšky k městu */
  function uvod() {
    if (REDUKCE) return;
    const v = vychoziPohled();
    rig.letDo({ ...v, vzd: Math.min(VZD_MAX, v.vzd * 1.55), sklon: Math.min(1.3, v.sklon + 0.28), azim: v.azim - 0.2 }, 0);
    rig.letDo(v, 7.5);
    skriptovany = true;
    zadej();
  }
  /* uživatel sáhl jinam než do mapy (klik, klávesa, kolečko, dotyk): skriptovaný přelet (úvod, ukázka) se zastaví tam, kde je;
     přelet, o který si sám řekl (hledání, řádek tabulky, předvolba), rychle doletí k cíli, ať nezůstane viset na půl cesty.
     Sáhnutí přímo do mapy zastaví každý přelet hned (pointerdown na ploše). */
  function sahl() {
    posledniZasah = performance.now();
    if (!rig.leti()) return;
    if (skriptovany) rig.zasah(); else rig.dolet(0.35);
    skriptovany = false; zadej();
  }

  return {
    jeWebGL: true, prelet, celeMesto, priblizit, vlozky, uvod, sahl, vyber, kVyberu,
    /* odkud brát plynulý čas při přehrávání a tažení osy: funkce vrací čas, nebo null, když čas neteče */
    casPodle: fn => { tokCasu = fn; },
    /* nový výpočet (změna pravidla): scéna si vezme novou texturu rozpisů */
    obnov: () => { if (ztraceno) return; nactiRozpis(true); nactiVyber(); zadej(); },
    /* jen pro zkoušení */
    ladeni: { get rig() { return rig; }, get S() { return S; }, zadej, hledejPod, get pomer() { return pomer; }, get ztraceno() { return ztraceno; } },
  };
}
