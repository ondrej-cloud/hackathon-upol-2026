/* 10 · závěr, první stav, varianta zaver0:b „prezentace jako ulice“ (noc 22. 11. 2026, týmy n9 a r9b).
   Zapíná se ?var=zaver0:b (nebo tabulkou v js/00-varianty.js). Bez ní tenhle soubor nic nedělá a závěr je dnešní (graf).
   Místo plošného grafu řada lamp na noční ulici z boku, jedna za každý hlavní snímek (data-sal a data-kratce / data-nazev
   všech snímků bez data-zaloha až po závěr, stejně jako dnešní graf). Každá lampa svítí tak, jak v tu chvíli svítil sál.

   Režim „gl“ (tým r9b, výchozí): TÁŽ ulice jako na snímcích 3 a 4. Obraz se skládá živě z vrstev spočítaných sledováním
   paprsků (Blender Cycles, media/ulice/ulice-data.js, načítá js/s02-problem.js): noc + Σ úroveň × světlo lampy, lineárně,
   pak stejná filmová křivka a kódování jako na snímku 3. Render má šest lamp po 314 px, tady je jich devět po 180 px:
   scéna je zmenšená (180/314) a každá lampa „půjčí“ úsek render kolem jedné ze šesti lamp; sousední lampy rendru nesou
   světlo sousedních lamp ulice, takže kužel, kaluž i odlesky přecházejí z lampy na lampu správně. Úseky jdou za sebou
   v pořadí rendru, jen na dvou místech kolem tmavé lampy „Mapa“ se navazuje měkce (prolnutí 36 px).
   Jas: váha vrstvy = úroveň × EXPOZICE (lineární světlo; filmová křivka z něj dělá vnímaný jas, 50 % je zřetelně rozsvícená
   lampa, 38 % viditelně slabší), lampa „teď“ svítí naplno s převýšením TED_NAVIC, aby byla výrazně nejjasnější.
   Mlha v kuželech se jemně chvěje (pomalý šum jen v rozptýleném světle nad zemí, svítidla a kaluže stojí).
   Krok 0: lampy se rozsvěcují zleva doprava v tempu věty (asi 3 s), každá na svou úroveň; „teď“ se rozžhaví poslední a naplno
   a její světlo se rozlije po vozovce a do pravé části plátna. Pak věta o 13 362 lampách.
   Krok 1 (mezerník): světlo „teď“ zalije plátno, ostatní lampy pod ním zhasnou, ulice se přiblíží tak, že lampa „teď“ dojede
   na místo titulní lampy (stožár 1580, zem 930, výška 662 px), a ze světla vyjde titulní lampa a název. Titulní lampa
   u b rovnou naplno (js/s10-zaver.js čte s.zbJas), takže jas lampy nikdy neklesne pod cíl.
   Režim „2d“ (záloha, když chybí WebGL2 nebo data rendru, nebo ?zb=2d): kreslená ulice z první noci (Svetlo.lampa, kužel,
   kaluž), jen s jasnějším převodem úrovní.
   Ladění: ?ulice9=2.4 zastaví příchod v čase 2,4 s od vstupu; ?ulice9k1=0.6 zastaví přechod do kroku 1 v čase 0,6 s
   (jen obraz ulice, CSS přechody běží dál); ?zb=2d vynutí zálohu; ?zbzalit=1 vrátí plné zalití plátna po mezerníku z prvního zásahu (výchozí 0,4; 0 = bez něj). V konzoli window.zbInfo() vrátí režim a úrovně. */
(function () {
  'use strict';
  const s = document.getElementById('s-zaver');
  if (!s || !window.Svetlo) return;
  const zAdresy = ((new URLSearchParams(location.search).get('var') || '').match(/(?:^|,)zaver0:([a-z])/i) || [])[1];
  const VAR0 = String((window.Varianty && Varianty.get('zaver0')) || zAdresy || 'a').toLowerCase();
  if (window.Varianty && Varianty.nabidni) Varianty.nabidni('zaver0', ['b', 'c']);
  if (VAR0 !== 'b') return;
  s.dataset.zaver0 = 'b';
  /* poznámky řečníka: u b ulice místo grafu (deck.js čte poznámky z DOM až při zobrazení; varianta a se nemění) */
  try {
    const pz = s.querySelector('script.poznamky-data');
    if (pz) {
      const p = JSON.parse(pz.textContent);
      /* sloučení 2. kola: popis ulice z r9b, citace přesně podle KOSTRY a věta o 13 362 lampách jako volitelná (oprava celku 72bf231) */
      /* krátké poznámky (jen věty a stisky, 22. 11.) se nepřepisují; platí jen pro dřívější dlouhý popis grafu */
      if (String(p[2]).startsWith('Graf se kreslí')) p[2] = 'Ulice se rozsvěcuje sama: jedna lampa za každý snímek, svítí, jak svítil sál (je to táž ulice jako na snímku 375 milionů, spočítaná sledováním paprsků). Tma na úvodní průjezd, rozsvícení na titul, tma na mapu. „Celou dobu jsme svítili podle toho, co se dělo. Teď se tu něco děje, tak svítíme naplno.“ Poslední lampa, teď, se rozsvítí naplno, pokyn pro světla: naplno. Pak se na plátně objeví věta „Teď si to představte na 13 362 lampách.“ (ve scénáři KOSTRA.md není, nahlas jen volitelně, když zbývá čas). Tolik svítidel má Olomouc. Je to vize, ne slib: neříkat, že lampy už dnes jdou řídit naživo.';
      if (String(p[3] || '').indexOf('Graf zhasne') >= 0) p[3] = String(p[3]).replace('Graf zhasne, vrátí se lampa z titulu, nejdřív na půl, pak naplno.', 'Světlo lampy teď zalije plátno, ostatní lampy zhasnou a ze světla vyjde lampa z titulu, rovnou naplno, a název.');
      pz.textContent = JSON.stringify(p);
    }
  } catch (e) { console.warn('zaver0:b poznámky', e); }

  const S = window.Svetlo, { TEPLA, JADRO, rgba } = S;
  const W = 1920, H = 1080;
  const X0 = 150, X1 = 1770;                                   /* stejný rozsah jako dnešní graf: popisky na stejných místech */
  const par = new URLSearchParams(location.search);
  const lad = S.ladeni('ulice9'), ladK1 = S.ladeni('ulice9k1');
  /* opravář kola 3: přechod do kroku 1 bez probliknutí. Měřeno screencastem (tools/noc-k3opr-jas-cas.mjs): dřív průměrný jas 34 →
     116 za 0,49 s, drží do 0,75 s a za 0,5 s spadne na 25 (prolnutí ulice s titulem). Teď se při přiblížení „oko přizpůsobí“
     (expozice obrazu ulice klesá, svítidlo zůstává přepálené naplno), zalití je slabší a pomalejší a prolnutí delší.
     ?zbadapt=0 vrátí přechod z druhého kola (zalití 0,4, náběh 0,45 s, bez přizpůsobení, prolnutí 750–1 250 ms). */
  const ADAPT = S.ladeni('zbadapt') !== 0;
  if (!ADAPT) s.dataset.zbadapt = '0';
  const ZALIT_K1 = typeof S.ladeni('zbzalit') === 'number' ? Math.max(0, S.ladeni('zbzalit')) : (ADAPT ? 0.2 : 0.4);   /* ?zbzalit=1 = plné zalití z prvního zásahu (bylo jako probliknutí), 0 = bez něj */
  const cislo = (jm, vychozi) => typeof S.ladeni(jm) === 'number' ? S.ladeni(jm) : vychozi;
  const EXP_K1 = Math.max(0.05, Math.min(1, cislo('zbexp', 0.35)));   /* expozice ulice po přiblížení (1 = beze změny) */
  const EXP_T = Math.max(0.1, cislo('zbexpt', 0.8));                    /* za kolik sekund expozice klesne */
  const RJ_K1 = Math.max(0, cislo('zbrj', 60));                         /* o kolik px poroste rozptyl kolem svítidla (dřív 150) */
  const VYNUT2D = (par.get('zb') || '').toLowerCase() === '2d';
  const ted = () => performance.now() / 1000;
  const graf = s.querySelector('.za-graf');

  /* časování příchodu (s od vstupu): lampa i se rozsvítí v T0 + i * KROK za NABEH s, poslední („teď“) po PAUZE naplno */
  const T0 = 0.45, KROK = 0.34, NABEH = 0.7, PAUZA = 0.25, TED_NABEH = 1.0, ZALIT = 1.8, VETA = 0.9, VIZE_PO = 2.1;
  /* jas v režimu gl */
  /* váha vrstvy (lineární světlo) = EXPOZICE × 0,5 × (úroveň / 0,5)^STRMOST: 50 % = 0,7 jako slušně rozsvícená lampa, 38 % = 0,40,
     filmová křivka to pak stlačí, takže na obraze je 38 % zřetelně slabší než 50 %, ale pořád svítí; „teď“ = TED (naplno a víc).
     50 % → 0,70, 38 % → 0,36, 100 % → 2,6. */
  const EXPOZICE = 1.4, STRMOST = 2.4, TED = 2.6;
  const vaha = u => u <= 0 ? 0 : EXPOZICE * 0.5 * Math.pow(u / 0.5, STRMOST);

  let n = 0, urovne = [], LX = [], tVstup = -1e3, minule = '', pripraveno = false;
  let zaklad = null, svetlo = null, g = null, sprSvetlo = null, sprCocka = null, popisky = [], obal = null;
  const tTed = () => T0 + (n - 1) * KROK + NABEH * 0.5 + PAUZA;

  const platno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* ---------- příprava DOM (jednou, až při prvním vstupu nebo v klidu po načtení) ---------- */
  function priprav() {
    if (pripraveno) return;
    pripraveno = true;
    const vsechny = Array.from(document.querySelectorAll('.slajd:not([data-zaloha])'));
    let konec = vsechny.indexOf(s); if (konec < 0) konec = vsechny.length - 1;
    const hlavni = vsechny.slice(0, konec + 1);
    /* data-ulice="plna" na závěru (22. 11., světla v aule jdou jen zapnout a vypnout): ulice není záznam světla v sále, všechny lampy svítí naplno */
    const PLNA = s.dataset.ulice === 'plna';
    /* data-ulice="ulice": každá lampa je jedna skutečná ulice ve 21:00 a svítí na výkon podle jejího provozu (DATA.ulice,
       vykon_podle_provozu[21]): z každé úrovně 100, 75 a 50 % tři ulice s největším denním provozem, mezi nimi 17. listopadu;
       úrovně se střídají a poslední lampa (ta, ke které se pak přiblíží) svítí naplno. Když data chybí, všechny naplno. */
    let ULICE = null;
    if (s.dataset.ulice === 'ulice') {
      const H = 21, U = ((window.DATA || {}).ulice || []).filter(u => u.ulice && u.vykon_podle_provozu);
      const jmeno = u => String(u.ulice).replace(/^17 listopadu$/, '17. listopadu').replace(/^Tř /, 'tř. ');
      /* tři ulice po třech lampách (22. 11.): z každé úrovně ta s největším denním provozem, u 75 % 17. listopadu; zleva 50, 75, 100 % */
      const cz = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
      /* ať je rozdíl v provozu vidět: na 50 % ulice, kde ve 21:00 jede nejmíň aut, na 100 % ta, kde jich jede nejvíc, na 75 % 17. listopadu */
      const jedna = L => {
        const v = U.filter(u => u.vykon_podle_provozu[H] === L).sort((a, b) => (L === 50 ? 1 : -1) * (a.aut_za_hodinu[H] - b.aut_za_hodinu[H]));
        const u = (L === 75 && v.find(x => /17.? ?listopadu/.test(x.ulice))) || v[0];
        return u ? { jmeno: jmeno(u), uroven: L, aut: cz(u.aut_za_hodinu[H]), spicka: cz(Math.max.apply(null, u.aut_za_hodinu)) } : null;
      };
      const tri = [jedna(50), jedna(75), jedna(100)];
      if (tri.every(Boolean)) ULICE = tri.flatMap(u => [u, u, u]);
    }
    /* jas lamp na téhle ukázce je schválně zvýrazněný (mocnina 1,8: 75 % se kreslí jako 60 %, 50 % jako 29 %), protože oko vnímá
       polovinu světla jen jako o něco tmavší; čísla pod ulicemi jsou skutečný výkon. Na snímcích 3, 4 a 6 se světlo skládá přesně. */
    urovne = ULICE ? ULICE.map(u => Math.pow(u.uroven / 100, 1.8))
      : hlavni.map(e => { const v = parseFloat(e.dataset.sal); return PLNA || s.dataset.ulice === 'ulice' ? 1 : (isFinite(v) ? Math.max(0, Math.min(100, v)) : 50) / 100; });
    n = urovne.length;
    const w = (X1 - X0) / n;
    LX = urovne.map((_, i) => X0 + (i + 0.5) * w);
    obal = document.createElement('div'); obal.className = 'zb-ulice'; obal.setAttribute('aria-hidden', 'true');
    const pop = document.createElement('div'); pop.className = 'zb-popisky'; pop.setAttribute('aria-hidden', 'true');
    popisky = (ULICE || hlavni).map((e, i) => {
      const p = document.createElement('span');
      p.className = 'zb-popisek' + (!ULICE && e === s ? ' ted' : '') + (urovne[i] <= 0 ? ' tma' : '');
      if (ULICE) {                                                  /* jeden popisek na ulici, pod její prostřední lampou, přes tři lampy */
        if (i % 3 === 1) {
          p.classList.add('zb-ulice-popis');
          p.textContent = e.jmeno; const b = document.createElement('b'); b.textContent = e.uroven + '\u00a0%'; p.appendChild(b);
          const m = document.createElement('small'); m.textContent = e.aut + ' aut za hodinu · ve špičce ' + e.spicka; p.appendChild(m);   /* špička vysvětluje, proč ulice svítí na svůj výkon: výkon je vůči plné úrovni té ulice */
        } else p.hidden = true;
      }
      else p.textContent = e === s ? 'teď' : (e.dataset.kratce || e.dataset.nazev || '');
      p.style.left = (LX[i] - w / 2 - (ULICE ? w : 0)) + 'px'; p.style.width = (ULICE ? 3 * w : w) + 'px';
      pop.appendChild(p);
      return p;
    });
    if (ULICE) [3, 6].forEach(k => { const m = document.createElement('i'); m.className = 'zb-mezera'; m.style.left = (X0 + k * w) + 'px'; pop.appendChild(m); });   /* tma mezi ulicemi */
    graf.insertBefore(obal, graf.firstChild);
    graf.insertBefore(pop, obal.nextSibling);
    if (!VYNUT2D) zkusGL();
    if (!gl) priprav2D();                                       /* s rendrem se kreslená ulice vůbec nekreslí (žádné přeskočení 2d → gl) */
  }

  /* =====================================================================================================================
     Režim gl: vrstvy rendru
     ===================================================================================================================== */
  const SX0 = 178, ROZ = 314, ZEM_S = 896, VYSKA_S = 296, SILNICE_KONEC_S = 1005;   /* render: svítidla, pata, výška (js/s02-problem.js) */
  const SPOD_ULICE = 788;                                       /* kam na plátně padne spodní okraj silnice (popisky od 800) */
  const NOC = 3.2;                                              /* zesílení noční vrstvy (bez něj by zhasnuté lampy nebyly vidět vůbec) */
  const TL = { x: 1580, zem: 930, v: 662 };                     /* titulní lampa (js/s10-zaver.js) */
  let rezim = '', gl = null, glPlatno = null, prog = null, uni = null, texHotovo = 0, glChyba = '';
  let K = 1, OY = 0, J = [], hlava = { x: 0, y: 0 };

  /* který úsek rendru (lampa 0–5) půjčí buňka ulice c = −1 … n (−1 a n jsou kus ulice za krajními lampami, nesvítí).
     Podmínka: buňka lampy, která svítí nebo má svítícího souseda, potřebuje v rendru oba sousedy (úsek 1–4); krajní buňky 0 a 5.
     Pro devět lamp: 0 1 2 3 4 | 2 | 1 2 3 4 5, švy kolem tmavé lampy „Mapa“ (buňka 4). */
  function useky(n) {
    if (n === 9) return [0, 1, 2, 3, 4, 2, 1, 2, 3, 4, 5];
    const out = [0];
    for (let c = 0; c < n; c++) out.push(1 + (c % 4));
    out.push(Math.min(5, out[out.length - 1] + 1));
    return out;
  }

  const VS = `#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const FS = `#version 300 es
precision highp float;
uniform sampler2D u_t0, u_t1, u_t2, u_t3, u_t4, u_t5, u_t6;
uniform float u_max[7];
uniform float u_gama, u_lod, u_exp;
uniform float u_lv[20];      /* váha lampy m (lineární) na indexu m + 4 */
uniform float u_j[16];       /* úsek rendru pro buňku c na indexu c + 1 */
uniform float u_n;
uniform vec4 u_geo;          /* X0, rozestup na plátně, K (zmenšení), OY */
uniform vec4 u_zoom;         /* ox, oy, zvětšení, zeslabení široké záře směrem k nadpisu (1 = plně) */
uniform vec2 u_tr;
uniform float u_cas, u_chveni;
uniform vec4 u_zal;          /* hx, hy, síla jádra, poloměr jádra */
uniform vec4 u_zal2;         /* široká záře: síla, poloměr podél ulice, posun středu dolů, poměr výška/šířka */
uniform vec3 u_barva;        /* barva světla lampy (lineárně) */
out vec4 o;
vec3 vr(sampler2D t, float m, vec2 uv) { return m * pow(textureLod(t, uv, u_lod).rgb, vec3(u_gama)); }
float lv(float m) { int i = int(m) + 4; return (i < 0 || i > 19) ? 0.0 : u_lv[i]; }
float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sum(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
/* mlha: pomalu táhne nahoru a do stran, dvě velikosti chuchvalců (kolem 70 a 33 px ulice) */
float mlha(vec2 p, float t) { vec2 q = p / vec2(74.0, 58.0);
  return 0.62 * sum(q + vec2(0.13 * t, 0.32 * t)) + 0.38 * sum(q * 2.2 + vec2(-0.22 * t, 0.5 * t)) - 0.5; }
vec3 usek(float c, vec2 p, float sh) {
  c = clamp(c, -1.0, u_n);
  float j = u_j[int(c) + 1];
  float lx = u_geo.x + (c + 0.5) * u_geo.y;
  vec2 src = vec2(${SX0}.0 + ${ROZ}.0 * j + (p.x - lx) / u_geo.z, (p.y - u_geo.w) / u_geo.z);
  vec2 uv = src / vec2(${W}.0, ${H}.0);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.0);
  vec3 c0 = ${NOC.toFixed(2)} * vr(u_t0, u_max[0], uv), L = vec3(0.0);   /* noc bez lamp, zesílená: stožáry a ulice jsou tušit i potmě */
  c0 = mix(vec3(dot(c0, vec3(0.2126, 0.7152, 0.0722))), c0, 0.35);        /* bez modrého nádechu: jedinou barvou zůstane světlo lamp */
  float m = c - j, w;
  w = lv(m);       if (w > 0.0) L += w * vr(u_t1, u_max[1], uv);
  w = lv(m + 1.0); if (w > 0.0) L += w * vr(u_t2, u_max[2], uv);
  w = lv(m + 2.0); if (w > 0.0) L += w * vr(u_t3, u_max[3], uv);
  w = lv(m + 3.0); if (w > 0.0) L += w * vr(u_t4, u_max[4], uv);
  w = lv(m + 4.0); if (w > 0.0) L += w * vr(u_t5, u_max[5], uv);
  w = lv(m + 5.0); if (w > 0.0) L += w * vr(u_t6, u_max[6], uv);
  /* chvění jen v rozptýleném světle nad zemí; jasná místa (svítidla) se omezí, ať neblikají */
  float nadZemi = 1.0 - smoothstep(${ZEM_S - 60}.0, ${ZEM_S - 6}.0, src.y);
  /* okraje rendru (nahoře obloha, dole popředí pod silnicí) odejdou do tmy, ať pod popisky není vidět hrana obrazu */
  float okraj = smoothstep(${SILNICE_KONEC_S + 70}.0, ${SILNICE_KONEC_S + 8}.0, src.y) * smoothstep(0.0, 120.0, src.y);
  return (c0 + L + sh * nadZemi * min(L, vec3(0.22))) * okraj;
}
${'' /* filmová křivka a kódování přesně jako na snímku 3 (js/s02-problem.js, TON) */}
vec3 ton(vec3 c) {
  vec3 x = max(c, 0.0) * u_exp;
  vec3 f = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
  vec3 s = vec3(3.0, 5.0, 9.0) / 255.0;
  vec3 e = mix(12.92 * f, 1.055 * pow(f, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), f));
  vec3 o = s + (1.0 - s) * e;
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  return o + (n - 0.5) / 255.0;
}
void main() {
  vec2 q = vec2(gl_FragCoord.x, ${H}.0 - gl_FragCoord.y);
  vec2 p = u_zoom.xy + (q - u_zoom.xy - u_tr) / u_zoom.z;           /* bod ulice v měřítku kroku 0 */
  float f = (p.x - u_geo.x) / u_geo.y - 0.5, a = floor(f), t = f - a;
  float wb = smoothstep(0.5, 0.7, t);                                /* šev mezi úseky: až za stožárem, před další lampou */
  float sh = u_chveni * mlha(p, u_cas);
  vec3 c;
  if (wb <= 0.0) c = usek(a, p, sh);
  else if (wb >= 1.0) c = usek(a + 1.0, p, sh);
  else c = mix(usek(a, p, sh), usek(a + 1.0, p, sh), wb);
  /* na krajích ulice odchází do tmy: devět lamp, ne jedenáct (kusy ulice za krajními lampami); při přiblížení se nepoužije */
  c *= mix(1.0, smoothstep(30.0, 210.0, p.x) * smoothstep(1880.0, 1770.0, p.x), 1.0 - smoothstep(1.0, 1.4, u_zoom.z));
  /* světlo „teď“ v mlze: jádro kolem svítidla a široká záře, obojí lineárně přičtené před křivkou */
  /* jádro: rozptyl v mlze kolem jasného svítidla ubývá zhruba se čtvercem vzdálenosti (dlouhý slabý chvost, žádná koule);
     široká záře: slabé světlo rozlité podél ulice, nízká a široká, střed mezi svítidlem a zemí */
  vec2 d = (q - u_zal.xy) * vec2(1.0, 1.15), e = (q - u_zal.xy - vec2(0.0, u_zal2.z)) * vec2(1.0, 1.0 / u_zal2.w);
  float kNadpisu = mix(1.0, smoothstep(700.0, 1500.0, q.x), u_zoom.w);   /* široká záře nesahá pod nadpis vlevo nahoře */
  c += u_barva * (u_zal.z / (1.0 + dot(d, d) / (u_zal.w * u_zal.w)) + kNadpisu * u_zal2.x * exp(-dot(e, e) / (2.0 * u_zal2.y * u_zal2.y)));
  o = vec4(ton(c), 1.0);
}`;

  function program(gl, vs, fs) {
    const sh = (typ, zdroj) => {
      const x = gl.createShader(typ); gl.shaderSource(x, zdroj); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('shader: ' + gl.getShaderInfoLog(x));
      return x;
    };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('program: ' + gl.getProgramInfoLog(p));
    const u = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < c; i++) { const a = gl.getActiveUniform(p, i), jm = a.name.replace(/\[0\]$/, ''); u[jm] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  const platnaData = d => d && d.w === W && d.h === H && d.zaklad && d.zaklad.src && Array.isArray(d.lampy) && d.lampy.length === 6
    && d.lampy.every(l => l && l.src && l.max > 0) && d.zdroj && d.zdroj.cycles === true;

  /* kontext, program a geometrie hned; textury se dekódují a nahrávají postupně v klidu (po jedné), do té doby 2D */
  function zkusGL() {
    if (gl || glChyba) return;
    const d = window.ULICE_DATA;
    if (!platnaData(d)) return;                                  /* data ještě nejsou: zkusí se znovu po „ulice-pripravena“ */
    try {
      glPlatno = platno(W, H); glPlatno.className = 'zb-gl';
      gl = glPlatno.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (!gl) throw new Error('bez WebGL2');
      glPlatno.addEventListener('webglcontextlost', e => { e.preventDefault(); glChyba = 'kontext ztracen'; prepni2D(); });
      prog = program(gl, VS, FS); uni = prog.u;
      gl.useProgram(prog.p);
      for (let i = 0; i < 7; i++) gl.uniform1i(uni['u_t' + i], i);
      const vrstvy = [d.zaklad].concat(d.lampy);
      gl.uniform1fv(uni.u_max, vrstvy.map(v => +v.max));
      gl.uniform1f(uni.u_gama, +d.gama || 2.4);
      gl.uniform1f(uni.u_exp, 1);
      const w = (X1 - X0) / n;
      K = w / ROZ; OY = SPOD_ULICE - K * SILNICE_KONEC_S;
      hlava = { x: LX[n - 1], y: OY + K * (ZEM_S - VYSKA_S) };
      J = useky(n);
      const uj = new Float32Array(16); J.forEach((j, i) => { if (i < 16) uj[i] = j; });
      gl.uniform1fv(uni.u_j, uj);
      gl.uniform1f(uni.u_n, n);
      gl.uniform4f(uni.u_geo, X0, w, K, OY);
      const lin = c => Math.pow(c / 255, 2.2);
      /* barva rozptýleného světla: skoro jádro svítidla (teplá bílá), jen s trochou teplé; sytější by v polojasu hnědla */
      gl.uniform3f(uni.u_barva, lin(JADRO[0]) * 0.85 + lin(TEPLA[0]) * 0.15, lin(JADRO[1]) * 0.85 + lin(TEPLA[1]) * 0.15, lin(JADRO[2]) * 0.85 + lin(TEPLA[2]) * 0.15);
      gl.bindVertexArray(gl.createVertexArray());
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.DITHER);
      /* textury po jedné v klidu: dekódování obrázku je asynchronní, nahrání + mipmapy jedné vrstvy je 30–55 ms
         (kolo 5: přes plánovač vKlidu níž, ať se nenahrávají uprostřed videa úvodu) */
      const klid = f => vKlidu('ulice-textura', f);
      vrstvy.forEach((v, i) => {
        const im = new Image(); im.src = v.src;
        im.decode().then(() => klid(() => {
          if (gl.isContextLost()) return;
          const t = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          texHotovo++;
          if (texHotovo === vrstvy.length) glHotovo();
        })).catch(e => { glChyba = 'obrázek: ' + (e && e.message || e); console.warn('zaver0:b render se nenačetl, kreslená ulice:', glChyba); prepni2D(); });
      });
    } catch (e) {
      glChyba = String(e && e.message || e); gl = null;
      console.warn('zaver0:b bez rendru, kreslená ulice:', glChyba);
    }
  }
  let glPripraven = false;
  function glHotovo() { glPripraven = true; if (+s.dataset.k === 0) aktivujGL(); }
  /* přepnutí 2d → gl: jen mimo přechod do kroku 1 (jinak až při dalším vstupu) */
  function aktivujGL() {
    if (rezim === 'gl' || glChyba || !glPripraven) return;
    rezim = 'gl'; s.dataset.zb = 'gl';
    obal.textContent = ''; obal.appendChild(glPlatno);
    minule = '';
    if (pripravenoKresleni) snimek();
  }
  function prepni2D() {
    rezim = ''; delete s.dataset.zb;
    priprav2D(); obal.textContent = ''; obal.append(zaklad, svetlo); minule = '';
    if (pripravenoKresleni) snimek();
  }
  addEventListener('ulice-pripravena', () => { if (pripraveno && !VYNUT2D) vKlidu('ulice-gl', zkusGL); });   /* kolo 5: jen v klidu (plánovač níž) */

  /* váhy lamp a záře „teď“ v čase t od vstupu, pr = průběh kroku 1 v sekundách (−1 = krok 0) */
  function stavGL(t, tk) {
    const lv = new Float32Array(20);
    const k1 = tk >= 0;
    const zh = k1 ? 1 - S.hladce(tk / 0.55) : 1;              /* ostatní lampy pod zalitím zhasnou */
    urovne.forEach((u, i) => {
      let a;
      if (i === n - 1) {
        const v = S.hladce((t - tTed()) / TED_NABEH);
        a = (u > 0 ? TED * u : 0) * Math.pow(v, 1.4);          /* rozžhaví se: nejdřív pomalu, pak naplno */
      } else {
        const v = S.hladce((t - T0 - i * KROK) / NABEH);
        a = vaha(u) * v * (1 + 0.1 * Math.sin(Math.PI * Math.min(1, v * 1.15)) * (v < 1 ? 1 : 0)) * zh;   /* drobný náběh přes cíl */
      }
      lv[i + 4] = Math.max(0, a);
    });
    /* záře „teď“: po rozžhavení se rozlije (jádro + široká záře do pravé části plátna) */
    const z = S.hladce((t - tTed() - 0.25) / ZALIT);
    /* krok 0: jádro kolem svítidla a záře rozlitá podél ulice (střed mezi svítidlem a zemí, nízká a široká) */
    /* r9b oprava: širší a silnější záře, ať světlo „teď“ opravdu zalije pravou část plátna (pravá horní část luma kolem 35) */
    let jadro = 0.38 * z, rj = 24 + 8 * z, siroka = 0.034 * z, rs = 320 + 380 * z, dy = 110 * K / 0.5733, pomer = 0.45 + 0.27 * z;
    let zoom = 1, tx = 0, ty = 0, rjNavic = 0, kn = 1, exp = 1;
    if (k1) {
      /* zalití plátna: světlo „teď“ se rozzáří (0,5 s) a jeho rozptyl v mlze přeroste přes celé plátno; nejjasnější je pořád
         u svítidla a k levému dolnímu rohu slábne (žádný plochý závoj). Pak pomalu dolů; .za-graf se prolne s titulem (750–1 250 ms) */
      const TN = ADAPT ? 0.6 : 0.45;
      const nah = S.hladce(tk / TN), dol = S.hladce((tk - TN) / 1.0);
      kn = 1 - nah;
      /* přizpůsobení: expozice obrazu ulice plynule klesá s přiblížením, takže kaluž pod lampou nezalije půl plátna a jas
         plátna klesá k jasu titulu ještě před prolnutím (svítidlo samo zůstane přepálené, lampa svítí dál naplno) */
      if (ADAPT) exp = 1 - (1 - EXP_K1) * S.hladce(tk / EXP_T);
      siroka = (siroka + (0.006 + 0.02 * ZALIT_K1 - siroka) * nah) * (1 - 0.6 * dol);   /* plynule z kroku 0, pak ustoupí (žádný plochý závoj) */
      rs = rs + (850 - rs) * nah;
      pomer = pomer + (0.85 - pomer) * nah; dy = dy * (1 - nah);
      jadro = jadro + 0.9 * nah * ZALIT_K1 * (1 - 0.85 * dol); rjNavic = (ADAPT ? RJ_K1 : 150) * nah * (1 - 0.6 * dol);
      /* přiblížení: lampa „teď“ dojede na místo titulní lampy (svítidlo 1311 × 268, výška 662) */
      const u = 1 - Math.pow(1 - Math.min(1, tk / 0.9), 3);
      const Z = TL.v / (K * VYSKA_S), cilX = TL.x - 269 * TL.v / 668, cilY = TL.zem - TL.v;
      zoom = 1 + (Z - 1) * u; tx = (cilX - hlava.x) * u; ty = (cilY - hlava.y) * u;
    }
    return { lv, jadro, rj, rjNavic, siroka, rs, dy, pomer, zoom, tx, ty, kn, exp };
  }
  function kresliGL(t, tk) {
    const st = stavGL(t, tk);
    const lod = Math.max(0, Math.log2(1 / (K * st.zoom)));
    gl.viewport(0, 0, W, H);
    gl.useProgram(prog.p);
    gl.uniform1fv(uni.u_lv, st.lv);
    gl.uniform1f(uni.u_lod, lod);
    gl.uniform1f(uni.u_exp, st.exp);
    gl.uniform4f(uni.u_zoom, hlava.x, hlava.y, st.zoom, st.kn);
    gl.uniform2f(uni.u_tr, st.tx, st.ty);
    gl.uniform1f(uni.u_cas, S.REDUKCE ? 0 : ted() % 1000);
    gl.uniform1f(uni.u_chveni, S.REDUKCE || tisk ? 0 : 0.85);
    const hx = hlava.x + st.tx, hy = hlava.y + st.ty;          /* svítidlo „teď“ na plátně (po přiblížení) */
    gl.uniform4f(uni.u_zal, hx, hy, st.jadro, st.rj * Math.sqrt(st.zoom) + st.rjNavic);   /* r9b oprava: rozptyl při přiblížení neroste s obrazem (jinak záblesk) */
    gl.uniform4f(uni.u_zal2, st.siroka, st.rs, st.dy * st.zoom, st.pomer);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* =====================================================================================================================
     Režim 2d (záloha): kreslená ulice z první noci
     ===================================================================================================================== */
  const ZEM = 700, VYSKA = 262, LY = ZEM - VYSKA, SK = VYSKA / 668, PATA = 269 * SK;
  const SILNICE = [ZEM + 14, ZEM + 86], STREDOVA = ZEM + 50;
  function elipsa(gc, x, y, r, zastavky, sx, sy) {
    gc.save(); gc.translate(x, y); gc.scale(sx, sy);
    const gr = gc.createRadialGradient(0, 0, 0, 0, 0, r);
    zastavky.forEach(([p, b]) => gr.addColorStop(p, b));
    gc.fillStyle = gr; gc.beginPath(); gc.arc(0, 0, r, 0, 6.2832); gc.fill(); gc.restore();
  }
  function priprav2D() {
    if (zaklad) return;
    zaklad = platno(W, H); zaklad.className = 'zb-zaklad';
    svetlo = platno(W, H); svetlo.className = 'zb-svetlo';
    if (rezim !== 'gl') obal.append(zaklad, svetlo);
    /* krok 1 (jen 2d): lampa „teď“ se přiblíží na místo titulní lampy přes CSS transformaci */
    const TV = 662, TLX = 1580 - 269 * TV / 668, TLY = 930 - TV;
    obal.style.setProperty('--zb-ox', LX[n - 1].toFixed(1) + 'px'); obal.style.setProperty('--zb-oy', LY.toFixed(1) + 'px');
    obal.style.setProperty('--zb-tx', (TLX - LX[n - 1]).toFixed(1) + 'px'); obal.style.setProperty('--zb-ty', (TLY - LY).toFixed(1) + 'px');
    obal.style.setProperty('--zb-m', (TV / VYSKA).toFixed(4));
    g = svetlo.getContext('2d');
    kresliZaklad(zaklad.getContext('2d'));
    sprSvetlo = spriteSvetla(); sprCocka = spriteCocky();
  }
  function kresliZaklad(gz) {
    const nebe = gz.createLinearGradient(0, 0, 0, ZEM);
    nebe.addColorStop(0, '#040406'); nebe.addColorStop(0.55, '#07070a'); nebe.addColorStop(1, '#0b0b0d');
    gz.fillStyle = nebe; gz.fillRect(0, 0, W, ZEM);
    gz.fillStyle = '#080b13'; gz.fillRect(0, ZEM, W, SILNICE[0] - ZEM);
    const asfalt = gz.createLinearGradient(0, SILNICE[0], 0, SILNICE[1]);
    asfalt.addColorStop(0, '#05070d'); asfalt.addColorStop(1, '#04060a');
    gz.fillStyle = asfalt; gz.fillRect(0, SILNICE[0], W, SILNICE[1] - SILNICE[0]);
    gz.fillStyle = '#030509'; gz.fillRect(0, SILNICE[1], W, H - SILNICE[1]);
    gz.fillStyle = 'rgba(42,51,69,0.35)'; for (let x = -30; x < W; x += 120) gz.fillRect(x, STREDOVA, 60, 2);
    LX.forEach(x => S.lampa(gz, x + PATA, ZEM, VYSKA, 0, { bezSvetla: true }));
  }
  const SW = 640, SY = 230, SH = VYSKA + SY + 130, SX = SW / 2;
  function spriteSvetla() {
    const c = platno(SW, SH), q = c.getContext('2d'), zem = SY + VYSKA, s0 = SY + VYSKA + 14, s1 = SY + VYSKA + 86;
    q.globalCompositeOperation = 'lighter';
    elipsa(q, SX, SY + 120, 300, [[0, rgba(TEPLA, 0.075)], [0.45, rgba(TEPLA, 0.028)], [1, rgba(TEPLA, 0)]], 1, 0.75);
    const k = platno(SW, SH), kq = k.getContext('2d');
    S.kuzel(kq, SX, SY, 0.88 * VYSKA, VYSKA, 1, TEPLA);
    if (typeof q.filter === 'string') { q.filter = 'blur(10px)'; q.drawImage(k, 0, 0); q.filter = 'none'; } else q.drawImage(k, 0, 0);
    elipsa(q, SX, zem + 6, 0.9 * VYSKA, [[0, rgba(JADRO, 0.58)], [0.4, rgba(TEPLA, 0.25)], [1, rgba(TEPLA, 0)]], 1, 0.12);
    const obr = q.createLinearGradient(SX - 180, 0, SX + 180, 0);
    for (let p = 0; p <= 1.0001; p += 0.1) { const d = (p - 0.5) * 360 / 120; obr.addColorStop(Math.min(1, p), rgba(JADRO, Math.exp(-d * d))); }
    q.fillStyle = obr; q.globalAlpha = 0.26; q.fillRect(0, s0 - 2, SW, 2);
    q.globalAlpha = 0.16; q.fillRect(0, SY + VYSKA + 50, SW, 2);
    q.globalAlpha = 1;
    q.save(); q.beginPath(); q.rect(0, s0, SW, s1 - s0); q.clip();
    elipsa(q, SX, s0 - 6, 96, [[0, rgba(JADRO, 0.55)], [0.3, rgba(TEPLA, 0.22)], [1, rgba(TEPLA, 0)]], 0.08, 1);
    elipsa(q, SX, s0, 100, [[0, rgba(TEPLA, 0.16)], [0.5, rgba(TEPLA, 0.05)], [1, rgba(TEPLA, 0)]], 0.45, 1);
    elipsa(q, SX, s0, 220, [[0, rgba(TEPLA, 0.1)], [0.5, rgba(TEPLA, 0.03)], [1, rgba(TEPLA, 0)]], 0.8, 0.36);
    q.restore();
    return c;
  }
  function spriteCocky() {
    const c = platno(SW, SH), q = c.getContext('2d'), x = SX + PATA, zem = SY + VYSKA;
    q.globalCompositeOperation = 'lighter';
    q.strokeStyle = rgba(TEPLA, 0.3); q.lineWidth = Math.max(1, 3 * SK); q.lineCap = 'round';
    q.beginPath(); q.moveTo(x - 6 * SK, zem - 4 * SK); q.lineTo(x - 6 * SK, zem - 582 * SK);
    q.bezierCurveTo(x - 6 * SK, zem - 654 * SK, x - 58 * SK, zem - 678 * SK, x - 130 * SK, zem - 678 * SK); q.lineTo(x - 218 * SK, zem - 678 * SK); q.stroke();
    q.fillStyle = rgba(JADRO, 0.95); q.beginPath(); q.ellipse(SX, SY, 36 * SK, Math.max(1.5, 6 * SK), 0, 0, 6.2832); q.fill();
    S.zar(q, SX, SY, 0.42 * VYSKA, 0.62);
    return c;
  }
  let stozary = null;
  function vrstvaStozaru() {
    if (stozary) return stozary;
    stozary = platno(W, H);
    const q = stozary.getContext('2d');
    LX.forEach(x => S.lampa(q, x + PATA, ZEM, VYSKA, 0, { bezSvetla: true }));
    return stozary;
  }
  function jasy2D(t) {
    return urovne.map((u, i) => {
      if (i === n - 1) return u * S.hladce((t - tTed()) / TED_NABEH);
      const u0 = S.hladce((t - T0 - i * KROK) / NABEH);
      return u * u0 * (1 + 0.12 * Math.sin(Math.PI * u0) * (u0 < 1 ? 1 : 0));
    });
  }
  /* záloha 2d, pr = průběh přechodu do kroku 1 (0–1): ostatní lampy a zalití zhasnou, „teď“ zůstává naplno (oprava celku 22. 11.,
     zachovaná při sloučení 2. kola: dřív ubrala na 50 % a titulní lampa se pak vracela na 100 %, ztmavnutí právě po „svítíme naplno“) */
  function kresli2D(t, pr) {
    const zh = 1 - S.hladce(pr / 0.55), tf = 1;
    const j = jasy2D(t).map((a, i) => a * (i === n - 1 ? tf : zh)), z = S.hladce((t - tTed() - 0.12) / ZALIT);
    const otisk = j.map(x => x.toFixed(3)).join(',') + '|' + z.toFixed(3) + '|' + zh.toFixed(3);
    if (otisk === minule) return;
    minule = otisk;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    if (z > 0 && zh > 0.002) {
      const lx = LX[n - 1], r = 300 + 900 * z, a = zh * (0.85 * Math.min(1, 1.8 * z) - 0.5 * S.hladce((z - 0.4) / 0.6));
      const gr = g.createRadialGradient(lx, LY, 0, lx, LY, r);
      gr.addColorStop(0, rgba(JADRO, 0.6 * a)); gr.addColorStop(0.1, rgba(TEPLA, 0.32 * a)); gr.addColorStop(0.32, rgba(TEPLA, 0.1 * a));
      gr.addColorStop(0.65, rgba(TEPLA, 0.03 * a)); gr.addColorStop(1, rgba(TEPLA, 0));
      g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(lx - r, LY - r, 2 * r, 2 * r);
    }
    /* jas lampy vnímaně (r9b: dřív a^1,6, 50 % vypadalo jako 15 %), „teď“ druhým průchodem zřetelně víc */
    const videt = a => Math.pow(Math.min(1, a), 0.75);
    const lampy = spr => j.forEach((a, i) => {
      if (a <= 0.002) return;
      const b = videt(a); g.globalAlpha = b; g.drawImage(spr, LX[i] - SX, LY - SY);
      if (i === n - 1) { g.globalAlpha = 0.6 * b; g.drawImage(spr, LX[i] - SX, LY - SY); }
    });
    g.globalCompositeOperation = 'lighter';
    lampy(sprSvetlo);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(vrstvaStozaru(), 0, LY - 30, W, VYSKA + 50, 0, LY - 30, W, VYSKA + 50);
    g.globalCompositeOperation = 'lighter';
    lampy(sprCocka);
    if (z > 0) { g.globalAlpha = 1; S.zar(g, LX[n - 1], LY, 120 + 260 * z, 0.5 * z * tf); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  /* =====================================================================================================================
     Řízení: vstup, krok, tisk, smyčka
     ===================================================================================================================== */
  /* přechod do kroku 1: tK1 = začátek (stisk mezerníku), -1e3 = hned konečný stav (skok, návrat, F5) */
  let tK1 = -1e3, kMinule = 0, tisk = false, pripravenoKresleni = false;
  const PRECHOD = ADAPT ? 2.0 : 1.6;                            /* gl: zalití a prolnutí s titulem (do 1,7 s); 2d: 0,9 s jako dřív */
  const tk1 = () => (tisk || +s.dataset.k < 1) ? -1 : (ladK1 !== null ? ladK1 : Math.max(0, ted() - tK1));
  function snimek() {
    priprav();
    pripravenoKresleni = true;
    const t = lad !== null ? lad : ted() - tVstup, tk = tk1();
    popisky.forEach((p, i) => p.classList.toggle('je', i === n - 1 ? t >= tTed() - 0.05 : t >= T0 + i * KROK + 0.25));
    s.classList.toggle('zb-veta', t >= VETA);
    s.classList.toggle('zb-vize', t >= tTed() + VIZE_PO);
    if (rezim === 'gl') kresliGL(t, tk >= 0 ? Math.min(tk, 30) : -1);
    else if (g) kresli2D(t, tk < 0 ? 0 : Math.min(1, tk / 0.9));   /* bez g: render se ještě nahrává (ulice zatím tmavá) */
  }
  /* titulní lampa u b: ze světla „teď“ vyjde rovnou naplno (pod zalitím 0,35–0,85 s), nikdy neklesne pod cíl.
     js/s10-zaver.js to volá místo své křivky 0 → 50 → 100 %, jen když je zvolená b a běží režim gl. */
  s.zbJas = tl => rezim === 'gl' ? S.hladce((tl - 0.35) / 0.5) : null;

  /* =====================================================================================================================
     Příprava předem jen v klidu (kolo 4 f19eda7, kolo 5 plánovač)
     ===================================================================================================================== */
  /* Kolo 4: vstup na 9.0 škobrtal o přípravu finále (2D finále js/s10b-finale.js, 3D město js/s10c-*.js: spojení shaderů), proto
     se u b připravuje předem. Dřív se ale všechno pustilo v první nečinné chvíli po načtení: při studeném startu úlohy 0,2–0,48 s
     (ulice b, spojení shaderu), 0,05 s (2D finále) a 0,22 s (3D město), a když řečník stiskl mezerník hned po načtení, běžely
     uprostřed videa úvodu (měřeno tools/noc-k5-mer.mjs --ukol nacteni, out/noc/kolo5/).
     Kolo 5: každá část (ulice b, každá její vrstva rendru, 2D finále, 3D město) jde zvlášť přes plánovač vKlidu():
     requestIdleCallback (náhrada setTimeout), nejdřív po prvním vykreslení úvodu (load + dva snímky), a jen v klidu:
       - na úvodu jen v kroku 0, dokud ho řečník nerozjel (černá, video neběží); po prvním kroku úvodu už na úvodu nic,
       - na dalších snímcích až KLID_MS po posledním stisku (řečník mluví, animace kroku doběhla),
       - nejpozději od vstupu na snímek před závěrem (8) v nejbližší nečinné chvíli; na závěru hned (jako dřív při vstupu).
     Před každou částí se klid ověří znovu. Finále svou těžkou část (priprav po načtení mapy) pošle přes Finale.klid, který nastavuje
     jen tenhle soubor; bez zaver0:b Finale.klid neexistuje a finále se chová jako dřív.
     ?zbfinale=0 vrátí přípravu finále až při vstupu na závěr (ulice b se dál připraví předem v klidu).
     V Performance zůstanou míry zb-<část> (začátek a délka každé části). */
  const KLID_MS = 4000;
  const FINALE_PREDEM = S.ladeni('zbfinale') !== 0;
  const fronta = [];
  let poVykresleni = false, vynutit = false, uvodRozjety = false, posledniPohyb = 0, ceka = false, hlidac = 0, ulicePripravena = false;
  const predZaverem = (() => { let e = s.previousElementSibling; while (e && !(e.classList && e.classList.contains('slajd'))) e = e.previousElementSibling; return e; })();
  function smiTed() {
    if (vynutit || s.classList.contains('aktivni')) return true;
    if (!poVykresleni) return false;
    const d = window.deck;
    if (!d) return true;
    const a = document.querySelector('section.slajd.aktivni');
    if (a && a.id === 's-uvod') return !uvodRozjety && d.krok === 0;
    return performance.now() - posledniPohyb >= KLID_MS;
  }
  function planuj() {
    if (ceka || !fronta.length) return;
    ceka = true;
    const dal = () => {
      ceka = false;
      if (!fronta.length) return;
      if (!smiTed()) { clearTimeout(hlidac); hlidac = setTimeout(planuj, 400); return; }
      const [jm, f] = fronta.shift(), z = 'zb-' + jm;
      try { performance.mark(z); } catch (e) { /* nic */ }
      try { f(); } catch (e) { console.warn('zaver0:b příprava předem (' + jm + ')', e); }
      try { performance.measure(z, z); } catch (e) { /* nic */ }
      planuj();
    };
    if (window.requestIdleCallback) requestIdleCallback(dal, { timeout: 2000 }); else setTimeout(dal, 60);
  }
  function vKlidu(jm, f) { fronta.push([jm, f]); planuj(); }
  /* pohyb prezentace: stisk, klepnutí, adresa. Na úvodu stačí první krok, aby se tam už nic nepouštělo (běží video). */
  const pohyb = () => { posledniPohyb = performance.now(); };
  addEventListener('keydown', pohyb, true); addEventListener('click', pohyb, true); addEventListener('hashchange', pohyb);
  const uvod = document.getElementById('s-uvod');
  if (uvod) uvod.addEventListener('krok', e => { if (e.detail && e.detail.k > 0) uvodRozjety = true; });
  if (predZaverem) predZaverem.addEventListener('vstup', () => { vynutit = true; planuj(); });
  /* ulice b: render až s daty rendru (jinak by se zbytečně kreslila záložní 2d); data ohlásí js/s02-problem.js */
  const castUlice = () => {
    if (pripraveno) return;
    if (VYNUT2D || ulicePripravena || platnaData(window.ULICE_DATA)) priprav();
    else addEventListener('ulice-pripravena', () => vKlidu('ulice', castUlice), { once: true });
  };
  addEventListener('ulice-pripravena', () => { ulicePripravena = true; });
  if (FINALE_PREDEM) (window.Finale = window.Finale || {}).klid = f => vKlidu('finale-priprav', f);
  addEventListener('load', () => requestAnimationFrame(() => requestAnimationFrame(() => {
    poVykresleni = true;
    vKlidu('ulice', castUlice);
    if (FINALE_PREDEM) {
      vKlidu('finale2d', () => { const F = window.Finale; if (F && F.nacti2d) F.nacti2d(); });
      vKlidu('mesto3d', () => { const F = window.Finale; if (F && F.rezie && F.rezie.nacti) F.rezie.nacti(); });
    }
  })));

  /* kolo 5: nadpis při vstupu dopředu naskočí až po zmizení nadpisu snímku 8 (css/s10-zaver0-b.css .zb-nadpis-pozde) */
  let nadpisCas = 0;
  const nadpisPozde = zap => {
    clearTimeout(nadpisCas);
    s.classList.toggle('zb-nadpis-pozde', zap);
    if (zap) nadpisCas = setTimeout(() => s.classList.remove('zb-nadpis-pozde'), 1100);
  };
  s.addEventListener('odchod', () => nadpisPozde(false));
  s.addEventListener('vstup', e => {
    if (glPripraven && rezim !== 'gl') aktivujGL();
    const anim = e.detail.dopredu && !S.REDUKCE && +s.dataset.k === 0;
    nadpisPozde(anim);
    tVstup = anim ? ted() : -1e3;
    tK1 = -1e3; kMinule = +s.dataset.k || 0; tisk = false;
    minule = ''; snimek();
  });
  s.addEventListener('krok', e => {
    const k = e.detail.k;
    if (k >= 1) nadpisPozde(false);
    tK1 = (k >= 1 && kMinule < 1 && !e.detail.hned && !S.REDUKCE) ? ted() : -1e3;
    kMinule = k; tisk = false;
    if (pripraveno) snimek();
  });
  s.addEventListener('tisk', () => {
    priprav();
    if (rezim !== 'gl' && !g) { priprav2D(); obal.textContent = ''; obal.append(zaklad, svetlo); }   /* render ještě není: tisk kreslenou */
    tVstup = -1e3; tisk = true; minule = ''; snimek();
    /* tisk: obraz WebGL se do PDF spolehlivě nedostane, proto jeho kopie do obyčejného plátna hned po vykreslení */
    if (rezim === 'gl') {
      try {
        let k = obal.querySelector('.zb-tisk');
        if (!k) { k = platno(W, H); k.className = 'zb-tisk'; obal.appendChild(k); }
        const q = k.getContext('2d'); q.clearRect(0, 0, W, H); q.drawImage(glPlatno, 0, 0);
      } catch (e) { console.warn('zaver0:b tisk', e); }
    }
  });
  /* krok 0: gl kreslí každý snímek (chvění mlhy), 2d jen při změně; krok 1 jen během přechodu */
  S.smycka(s, () => { const tk = tk1(); if (+s.dataset.k === 0 || (tk >= 0 && tk < (rezim === 'gl' ? PRECHOD : 0.9))) snimek(); });
  window.zbInfo = () => ({ rezim: rezim || '2d', chyba: glChyba, textur: texHotovo, urovne: urovne.slice(), useky: J.slice(), K: +K.toFixed(4) });
})();
