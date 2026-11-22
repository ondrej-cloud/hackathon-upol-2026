/* 00 · úvod: sedm kroků mezerníkem. Obraz je video bez textu (VIDEO.src = media/uvod.mp4, render 3D scény od Dana);
   texty, hodiny a počítadlo kreslí tenhle soubor nad ním. S prázdným VIDEO.src kreslí obraz plátno (původní stupeň C, záloha).
   Obraz i texty jsou čistá funkce (krok k, čas t od stisku); po uplynutí TRVANI[k] krok drží konečný stav.
   Ladění bez klávesnice:
     ?uvod=5            krok 5, konečný stav (totéž co #1.5)
     ?uvod=5&uvodt=3.2  krok 5 v čase 3,2 s od stisku, zastavený obraz (pro snímky obrazovky)
     ?zvuk=0            bez zvuku průjezdu (úvod je úplný i potichu)
     ?video=            bez videa, obraz kreslí plátno
     ?video=media/jine.mp4  zkouška jiného videa bez úpravy souboru */
(function () {
  'use strict';
  const s = document.getElementById('s-uvod');
  if (!s || !window.Svetlo || !window.DATA) return;

  /* ---------- časová osa: jediná tabulka, ze které čte i budoucí render filmu ---------- */
  const TRVANI = [0, 0, 3.0, 5.0, 6.0, 8.0, 6.0, 9.0];   /* sekundy animace kroku 0–7, potom drží */
  const T = {
    vynoreni: 3.0,                     /* krok 2: z černé */
    auto: { start: 0.3, z0: 53.25, v: 15 }, /* krok 3: auto 53 m daleko, 15 m/s; kameru míjí v 3.85 s (stejně jako ve videu) */
    kles: 4.2,                         /* krok 4: číslo „30“ naskočí, když auto přejede senzor (4.4 s od stisku) */
    den: [3, 15],                      /* krok 5: hodiny */
    noc: [15, 27], noc_trvani: 3.6,    /* krok 6: hodiny 15:00 → 3:00 v prvních 3,6 s, pak stoupání k lampě */
    zpet: 2.4, vecer: [17, 23.5],      /* krok 7: hodiny zpět na 17:00 téhož večera (lampy už svítí), pak večerem */
  };
  const FPS = 30;
  /* video bez textu (stupeň B a A): src prázdné = kreslí se plátno.
     kroky = [začátek, konec děje, konec klidného dojezdu] úseku kroku 1–7 v sekundách videa (tabulka z renderu: out/uvod/kroky.json).
     Krok se přehraje i s dojezdem a zastaví na jeho posledním snímku; ten je zároveň prvním snímkem dalšího úseku. */
  const VIDEO = { src: 'media/uvod.mp4', kroky: [[0, 1, 1], [1, 4, 18], [18, 23, 29], [29, 35, 43], [43, 51, 57], [57, 63, 71], [71, 80, 84]] };
  const zVideo = Svetlo.ladeni('video'); if (typeof zVideo === 'string') VIDEO.src = zVideo;
  const OBRAZ_3D = Svetlo.ladeni('obraz') !== null;          /* ?obraz=1: rozmístění textů jako nad videem (pro náhledy složené z renderu) */
  /* ?uvodpuv=1: texty v původní podobě z 21. 11. (bílé „3:00“ v kroku 1, malé „100 %“, počítadlo v kroku 6 zhasne); opravy kolizí platí vždy */
  const PUV = Svetlo.ladeni('uvodpuv') !== null;
  if (PUV) s.classList.add('uv-puv');
  const VYKON_VE_VIDEU = PUV ? [1104, 468] : [1090, 420];    /* poloha údaje o výkonu lampy v kroku 6 nad videem [px] (112 px písmo: nad svítidlem vpravo) */
  const ZVUK = Svetlo.ladeni('zvuk') !== 0;               /* jeden přepínač zvuku: ?zvuk=0 */
  /* Děj E (noc 22. 11.): video, ve kterém kamera v kroku 7 nejdřív 2,2 s stojí u lampy ve 3:00, celá ulice naráz ubere na výkon pro
     30 aut za hodinu a teprve potom stoupá (render out/noc/nu/uvod_e.mp4, režie out/noc/nu/src_e/director.js, tabulka E7 tamtéž).
     Zapne se samo podle jména videa (…uvod_e…) nebo ?dej=e. S původním videem se nic nemění. */
  const DEJ_E = /uvod_e/.test(VIDEO.src) || Svetlo.ladeni('dej') === 'e';
  const E7 = { drz: 2.2, dim: [0.3, 1.3], zpet: [4.4, 5.8] };

  const U = DATA.ulice.find(u => u.profil_id === 550);
  const AUT = U.aut_za_hodinu, MAX = Math.max.apply(null, AUT);
  const cz = x => (window.cisloCz ? window.cisloCz(x) : String(Math.round(x)));
  const H = Svetlo.hladce, M = Svetlo.mezi, cl = (u) => Math.max(0, Math.min(1, u));
  const autV = h => { h = ((h % 24) + 24) % 24; const a = Math.floor(h), f = h - a; return AUT[a] + (AUT[(a + 1) % 24] - AUT[a]) * f; };

  /* ---------- hodiny podle kroku a času ---------- */
  /* krok 6: 15:00 → 3:00 za 3,6 s; soumrak běží pomaleji, aby se jas obrazu neměnil rychleji než zhruba za vteřinu (stejná funkce jako v renderu videa) */
  function hodina6(t) { if (t <= 1.6) return 15 + 2.67 * Math.pow(Math.max(0, t) / 1.6, 1.5); const x = Math.min(1, (t - 1.6) / 2.0); return 17.67 + 9.33 * (0.537 * (x - 2 * x * x + x * x * x) + 3 * x * x - 2 * x * x * x); }
  function hodina(k, t) {
    if (k <= 4) return 3;
    if (k === 5) return M(T.den[0], T.den[1], H(t / TRVANI[5]));
    if (k === 6) return hodina6(t);
    if (DEJ_E) {                                                   /* děj E: drží 3:00, během výstupu zpět na 19:00, nad městem do 23:30 */
      if (t < E7.zpet[0]) return 3;
      if (t < E7.zpet[1]) return 3 - 8 * H((t - E7.zpet[0]) / (E7.zpet[1] - E7.zpet[0]));
      return 19 + 4.5 * Math.min(1, (t - E7.zpet[1]) / (TRVANI[7] - E7.zpet[1]));
    }
    if (t < T.zpet) return 3 - 10 * H(t / T.zpet);                 /* zpět na 17:00 téhož večera */
    if (t < 5.0) return 17 + 2.0 * (t - T.zpet) / (5.0 - T.zpet);  /* během výstupu jen 17:00 → 19:00 */
    return 19 + 4.5 * Math.min(1, (t - 5.0) / (TRVANI[7] - 5.0));  /* nad městem 19:00 → 23:30: ulice se tlumí jedna po druhé (stejně jako ve videu) */
  }
  /* okamžik kroku, kdy hodiny přejdou danou hodinu (pro spínání lamp podle hodin, přechod aspoň 1 s) */
  function kdy(k, cil) { let a = 0, b = TRVANI[k] || 1; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (hodina(k, c) < cil) a = c; else b = c; } return a; }
  const ZHAS5 = kdy(5, Pravidla.VYCHOD), ROZ6b = kdy(6, Pravidla.ZAPAD);
  const ROZ7 = T.zpet + (Pravidla.ZAPAD - T.vecer[0]) / (T.vecer[1] - T.vecer[0]) * (TRVANI[7] - T.zpet);   /* krok 7: večerní rozsvícení */

  /* jas lamp na ulici (0–1); v noci vždy svítí, nikdy nereagují na auto */
  function lampy(k, t) {
    if (k <= 4) return 1;
    if (k === 5) return 1 - H((t - ZHAS5 + 1.0) / 1.0);          /* vypnuto nejpozději v 7:15 */
    if (k === 6) return H((t - ROZ6b) / 1.0);
    return 1;
  }
  /* denní světlo oblohy 0–1 (změny aspoň 1 s) */
  function den(k, t) {
    if (k === 5) { const h = hodina(5, t); return H((h - 5.5) / 4.5); }
    if (k === 6) return 1 - H(t / 1.6);
    return 0;
  }

  /* ---------- kamera: ohnisko (fx, fy) a zvětšení z ---------- */
  const ZAKLAD = { fx: 960, fy: 540, z: 1 }, NIZKO = { fx: 1180, fy: 760, z: 1.3 }, LAMPA = { fx: 1260, fy: 170, z: 1.75 }, NEBE = { fx: 1260, fy: -700, z: 1.75 };
  const mixK = (a, b, u) => ({ fx: M(a.fx, b.fx, u), fy: M(a.fy, b.fy, u), z: M(a.z, b.z, u) });
  function kamera(k, t) {
    if (k <= 2) { const c = { fx: 960, fy: 540, z: 1 + 0.025 * H(k < 2 ? 0 : t / T.vynoreni) }; return c; }
    const posunuto = { fx: 960, fy: 540, z: 1.025 };
    if (k === 3) return posunuto;
    if (k === 4) return mixK(posunuto, NIZKO, H(t / T.kles));
    if (k === 5) return NIZKO;
    if (k === 6) return mixK(NIZKO, LAMPA, H((t - T.noc_trvani) / (TRVANI[6] - T.noc_trvani)));
    return mixK(LAMPA, NEBE, H(t / 3.2));
  }

  /* ---------- texty: čistá funkce (k, t) ---------- */
  const el = {
    misto: s.querySelector('.uv-misto'), hodiny: s.querySelector('.uv-hodiny'), poc: s.querySelector('.uv-pocitadlo'),
    cislo: s.querySelector('.uv-cislo'), vykon: s.querySelector('.uv-vykon'), zdroj: s.querySelector('.uv-zdroj'),
  };
  /* zdroj podle KOSTRA.md („typický pracovní den, podzim 2026“); ?uvodpuv=1 vrátí původní text i to, že je vidět jen v kroku 4 */
  el.zdroj.textContent = PUV ? `Senzor na 17. listopadu u fakulty, typický pracovní den, podzim 2026` : `Senzor 17. listopadu, typický pracovní den, podzim 2026`;
  /* výkon lampy: „100 %“ = svítí podle hodin (kroky 6 a 7); děj E: úroveň pro provoz ve 3:00 z DATA (vykon_podle_provozu[3]) */
  const VYK_PROVOZ = U.vykon_podle_provozu[3];
  const op = (e, a) => { const v = cl(a).toFixed(3); if (e.style.opacity !== v) e.style.opacity = v; };
  const txt = (e, v) => { if (e.textContent !== v) e.textContent = v; };
  /* krok 4: „30“ a zdrojový řádek naskočí spolu s bílým pulzem senzoru (video S1 bez řezu: pulz asi 4,6 s od stisku, plně vidět v 5,2 s;
     s řezem se čekalo na výjezd kamery z výkopu, proto dřív −1,3 s) */
  const NABEH4 = (t) => (t - T.kles - 0.4) / 0.6;
  function texty(k, t, cam) {
    op(el.misto, k === 1 ? t / 1.0 : 0);
    const h = hodina(k, t);
    /* krok 7: hodiny nikdy neběží viditelně pozpátku: „3:00“ zhasne, během přetáčení jsou skryté a rozsvítí se až na večerním čase */
    const Z7 = DEJ_E ? E7.zpet : [0, T.zpet];
    const ho = k === 5 ? t / 0.8 : k === 6 ? 1 : k === 7 ? (t < Z7[1] ? 1 - (t - Z7[0]) / 0.3 : (t - Z7[1]) / 0.4) : 0;
    op(el.hodiny, ho);
    txt(el.hodiny, k === 7 && t < Z7[1] ? Svetlo.cas(3) : Svetlo.cas(h));
    let pa = 0, n = AUT[3];
    if (k === 4) pa = NABEH4(t);
    else if (k === 5) { pa = 1; n = h >= T.den[1] - 1e-6 ? AUT[15] : autV(h); }
    else if (k === 6) { pa = PUV ? 1 - (t - T.noc_trvani) / 1.0 : 1; n = h >= T.noc[1] - 1e-6 ? AUT[3] : autV(h); }   /* 30 aut zůstane vedle 100 % (pointa) */
    else if (k === 7 && !PUV) pa = DEJ_E ? 1 - (t - E7.drz) / 0.4 : 1 - t / 0.35;   /* odchází spolu s výkonem lampy */
    op(el.poc, pa); txt(el.cislo, cz(Math.round(n)));
    op(el.zdroj, k === 4 ? NABEH4(t) : k === 5 ? (PUV ? 0 : 1) : k === 6 && !PUV ? 1 - t / 0.5 : 0);   /* na začátku kroku 6 zdroj dozní za 0,5 s, ne skokem */
    /* 100 % vedle svítidla nejbližší lampy. Plátno: lampa je v obraze pořád, údaj drží celý krok 6.
       Video: kamera k lampě teprve stoupá, údaj se objeví až v posledních 0,7 s děje a při odjezdu v kroku 7 rychle zmizí.
       Děj E: v kroku 7 kamera ještě stojí, výkon spolu s ulicí ubere na úroveň pro 30 aut za hodinu a zmizí, až kamera stoupá. */
    const NAD_VIDEEM = VIDEO.src || OBRAZ_3D;
    const vy = NAD_VIDEEM ? (k === 6 ? cl((t - (TRVANI[6] - 0.7)) / 0.7) : k === 7 ? cl(DEJ_E ? 1 - (t - E7.drz) / 0.4 : 1 - t / 0.35) : 0)
                          : (k === 6 ? cl((t - ROZ6b - 0.4) / 0.8) : 0);
    op(el.vykon, vy);
    if (vy > 0) txt(el.vykon, `${k === 7 && DEJ_E ? Math.round(M(100, VYK_PROVOZ, H((t - E7.dim[0]) / (E7.dim[1] - E7.dim[0])))) : 100} %`);
    if (vy > 0) {
      if (NAD_VIDEEM) el.vykon.style.transform = `translate(${VYKON_VE_VIDEU[0]}px, ${VYKON_VE_VIDEU[1]}px)`;      /* ve videu je hlava lampy uprostřed obrazu */
      else { const h = naObrazovku(cam, HLAVA.x, HLAVA.y), st = naObrazovku(cam, L0.x, L0.y); el.vykon.style.transform = `translate(${Math.round(st.x + 44)}px, ${Math.round(Math.max(330, h.y + 70))}px)`; }
    }   /* vpravo od stožáru nejbližší lampy, pod hodinami */
  }

  /* ---------- scéna ulice (perspektiva: kamera 1,6 m nad chodníkem, úběžník VX, VY) ---------- */
  const c = s.querySelector('.uv-platno'), g = c.getContext('2d'), W = 1920, HH = 1080;
  const VX = 700, VY = 520, F = 1000, OCI = 1.6;
  const P = (X, Y, z) => ({ x: VX + F * X / z, y: VY + F * (OCI - Y) / z });
  const LAMPY_Z = [14, 28, 42, 56, 70, 86], LAMPA_X = 10, LAMPA_V = 8;
  const L0 = P(LAMPA_X, 0, LAMPY_Z[0]), V0 = F * LAMPA_V / LAMPY_Z[0];
  const HLAVA = { x: L0.x - 269 * V0 / 668, y: L0.y - V0 };
  const naObrazovku = (cam, x, y) => ({ x: (x - cam.fx) * cam.z + 960, y: (y - cam.fy) * cam.z + 540 });
  const KRUH = P(3.5, 0, 6);

  /* skřítek záře (rychlejší než gradient pro každou tečku) */
  function skritek(barva) {
    const k = document.createElement('canvas'); k.width = k.height = 64; const q = k.getContext('2d');
    const gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, Svetlo.rgba([255, 255, 255], 1)); gr.addColorStop(0.15, Svetlo.rgba(barva, 0.7)); gr.addColorStop(0.5, Svetlo.rgba(barva, 0.12)); gr.addColorStop(1, Svetlo.rgba(barva, 0));
    q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k;
  }
  const BILA = [245, 245, 247], CERVENA = [255, 92, 72];
  const SK_B = skritek(BILA), SK_C = skritek(CERVENA), SK_T = skritek(Svetlo.TEPLA);
  const bod = (sk, x, y, r, a) => { if (a <= 0.003 || r <= 0.3) return; g.globalAlpha = Math.min(1, a); g.drawImage(sk, x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; };

  /* pevná náhoda */
  const nah = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const OKNA = []; for (let p = 0; p < 6; p++) for (let j = 3; j < 46; j++) if (nah(p * 97 + j) < 0.13) OKNA.push([p, j, 0.35 + 0.65 * nah(j * 7 + p)]);
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixB = (a, b, u) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',') + ')';
  const NOC_N = hex('#060a14'), NOC_O = hex('#152036'), DEN_N = hex('#4d5a76'), DEN_O = hex('#7f90b2');
  const BUD_N = hex('#04070d'), BUD_D = hex('#2a3345'), SIL_N = hex('#070b14'), SIL_D = hex('#1b2230'), CHOD_N = hex('#0b101b'), CHOD_D = hex('#2a3345');

  function quad(a, b, cc, d) { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(cc.x, cc.y); g.lineTo(d.x, d.y); g.closePath(); g.fill(); }

  function ulice(k, t, cas, d, lj, aut) {
    /* obloha */
    const ob = g.createLinearGradient(0, -900, 0, VY);
    ob.addColorStop(0, mixB(NOC_N, DEN_N, d)); ob.addColorStop(1, mixB(NOC_O, DEN_O, d));
    g.fillStyle = ob; g.fillRect(-2000, -2400, 6000, VY + 2400);
    /* zem: silnice, chodníky */
    g.fillStyle = mixB(CHOD_N, CHOD_D, d); g.fillRect(-2000, VY, 6000, 3000);
    g.fillStyle = mixB(SIL_N, SIL_D, d); quad(P(1, 0, 400), P(9, 0, 400), P(9, 0, 0.9), P(1, 0, 0.9));
    /* fakulta vlevo: dlouhý šestipatrový kvádr */
    g.fillStyle = mixB(BUD_N, BUD_D, d * 0.8); quad(P(-6, 0, 2.2), P(-6, 0, 150), P(-6, 20, 150), P(-6, 20, 2.2));
    /* okna fakulty: řídká mřížka slabě svítících oken (ve dne bez světla) */
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = Svetlo.rgba(Svetlo.TEPLA, 0.22 * (1 - d));
    OKNA.forEach(([p, j, a]) => { const z0 = 5 + j * 3.2, y0 = 1.4 + p * 3.3; g.globalAlpha = a; quad(P(-6, y0, z0), P(-6, y0, z0 + 1.6), P(-6, y0 + 1.5, z0 + 1.6), P(-6, y0 + 1.5, z0)); });
    g.globalAlpha = 1;
    /* lampy podél pravého okraje silnice: odlesk na mokrém asfaltu, pak lampa (stožár, kužel, kaluž, záře) */
    for (let i = LAMPY_Z.length - 1; i >= 0; i--) {
      const z = LAMPY_Z[i], pata = P(LAMPA_X, 0, z), vy = F * LAMPA_V / z, hx = pata.x - 269 * vy / 668;
      if (lj > 0.002) {
        g.globalCompositeOperation = 'lighter';
        g.save(); g.translate(hx, pata.y + 30 * vy / 571); g.scale(0.22, 1.5);
        const r = 0.5 * vy; const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
        gr.addColorStop(0, Svetlo.rgba(Svetlo.TEPLA, 0.30 * lj)); gr.addColorStop(1, Svetlo.rgba(Svetlo.TEPLA, 0));
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill(); g.restore();
      }
      Svetlo.lampa(g, pata.x, pata.y, vy, lj, { sirka: 1.1 * vy });
    }
    /* mlha pod nejbližší lampou se pomalu převaluje (aby ticho v kroku 2 nebylo zamrzlé) */
    if (lj > 0.002) {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const fx = HLAVA.x + Math.sin(cas * 0.23 + i * 1.7) * 60 + (i - 2) * 40, fy = HLAVA.y + 160 + i * 70 + Math.sin(cas * 0.17 + i) * 25;
        bod(SK_T, fx, fy, 170 + 30 * i, 0.06 * lj);
      }
    }
    if (aut) aut();
    g.globalCompositeOperation = 'source-over';
  }

  /* krok 3: jedno auto, jen jeho světla; kreslí se v souřadnicích ulice */
  function auto(t) {
    const A = T.auto, z = A.z0 - A.v * (t - A.start);
    if (t < A.start) return;
    g.globalCompositeOperation = 'lighter';
    if (z > 0.6) {
      const jas = Math.min(1, Math.max(0.3, 1.25 - z / 60)) * Math.min(1, (t - A.start) / 0.6);
      [2.75, 4.25].forEach(X => {
        const p = P(X, 0.65, z), zem = P(X, 0, z), r = Math.min(600, 70 / z);
        g.save(); g.translate(zem.x, zem.y); g.scale(0.35, 2.2); bod(SK_B, 0, 0, r * 9, 0.35 * jas); g.restore();   /* odlesk na mokré silnici */
        bod(SK_B, p.x, p.y, r * 10, 0.9 * jas);
        bod(SK_B, p.x, p.y, r * 2.4, jas);
      });
      /* světlo na silnici před autem */
      const pr = P(3.5, 0, Math.max(0.8, z - 8)); g.save(); g.translate(pr.x, pr.y); g.scale(2.2, 0.35); bod(SK_B, 0, 0, Math.min(900, 420 / Math.max(1, z - 6)), 0.25 * Math.min(1, (t - A.start) / 0.8)); g.restore();
    }
    /* zaplavení obrazu, asi 1 s */
    const tp = A.start + (A.z0 - 1.2) / A.v;
    const osl = z > 1.2 ? 0.55 * Math.pow(cl((14 - z) / 14), 2) : 0.55 * Math.pow(12.8 / 14, 2) * Math.exp(-(t - tp) / 0.28);
    if (osl > 0.003) { const zz = Math.max(z, 1.2), x = Math.min(W + 400, P(3.5, 0.65, zz).x); bod(SK_B, x, VY + 300, 2600, osl * 1.4); }
    /* slabá zadní světla odcházejí vpravo */
    if (t > tp) { const a = 0.5 * Math.exp(-(t - tp) / 0.5) * cl((t - tp) / 0.15); [0, 1].forEach(i => bod(SK_C, 1780 + 60 * i + 120 * (t - tp), 760 + 6 * i, 46, a)); }
    g.globalCompositeOperation = 'source-over';
  }

  /* kroky 5 a 6: proud světel, počet v každé chvíli úměrný skutečnému hodinovému provozu */
  const PROUD = 140;
  function proud(h, tc) {
    const podil = autV(h) / MAX;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < PROUD; i++) {
      if (nah(i + 500) > podil) continue;
      const tam = i % 2 === 0, u = (nah(i) + tc * (0.28 + 0.1 * nah(i + 9))) % 1;
      const z = tam ? M(120, 3, u) : M(3, 120, u), X = tam ? 3.4 : 6.6;
      const a = cl(Math.min(u, 1 - u) * 8) * Math.min(1, 1.6 - z / 120);
      [-0.7, 0.7].forEach(dx => { const p = P(X + dx, 0.65, z); bod(tam ? SK_B : SK_C, p.x, p.y, Math.min(110, 420 / z), (tam ? 0.9 : 0.6) * a); });
    }
    g.globalCompositeOperation = 'source-over';
  }

  /* krok 4: bílý kruh na asfaltu (data, ne lampa) */
  function kruh(t) {
    const u = cl((t - T.kles) / 1.5); if (u <= 0) return;
    const r = 60 + 380 * H(u), a = M(0.55, 0.16, H(u)) * cl(u * 6);
    g.save(); g.translate(KRUH.x, KRUH.y); g.scale(1, 0.24);
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = Svetlo.rgba(BILA, a); g.lineWidth = 22; g.shadowColor = Svetlo.rgba(BILA, a); g.shadowBlur = 40;
    g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.stroke();
    g.shadowBlur = 0; g.globalCompositeOperation = 'source-over'; g.restore();
  }

  /* krok 7: mapa města, 80 skutečných ulic podle lat/lon, každá tlumí podle svého vykon_podle_provozu */
  const MAPA = (function () {
    const la = DATA.ulice.map(u => u.lat), lo = DATA.ulice.map(u => u.lon);
    const lat0 = (Math.min(...la) + Math.max(...la)) / 2, lon0 = (Math.min(...lo) + Math.max(...lo)) / 2, kx = Math.cos(lat0 * Math.PI / 180) * 111320, ky = 110540;
    const sir = (Math.max(...lo) - Math.min(...lo)) * kx, vys = (Math.max(...la) - Math.min(...la)) * ky, m = Math.min(1300 / sir, 760 / vys);
    const xy = (lat, lon) => ({ x: 900 + (lon - lon0) * kx * m, y: 560 - (lat - lat0) * ky * m });
    const body = DATA.ulice.map(u => Object.assign(xy(u.lat, u.lon), { vp: u.vykon_podle_provozu, uhel: nah(u.profil_id) * Math.PI }));
    const textura = []; body.forEach((b, i) => { for (let j = 0; j < 14; j++) textura.push([b.x + (nah(i * 31 + j) - 0.5) * 220, b.y + (nah(i * 17 + j + 3) - 0.5) * 160, nah(i + j * 5)]); });
    return { body, textura };
  })();
  function mapa(k, t, vid) {
    if (vid <= 0.002) return;
    const h = hodina(7, t), z = M(1.25, 1.0, H((t - 1.6) / 6)), zap = H((t - ROZ7) / 1.0);
    g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-960, -540);
    g.globalCompositeOperation = 'lighter';
    MAPA.textura.forEach(([x, y, a]) => { g.fillStyle = Svetlo.rgba(Svetlo.TEPLA, 0.14 * a * vid); g.fillRect(x, y, 3, 3); });
    const hc = ((h % 24) + 24) % 24, a = Math.floor(hc), f = hc - a;
    MAPA.body.forEach(b => {
      const v = M(b.vp[a], b.vp[(a + 1) % 24], H(f)) / 100, sila = Math.pow(v, 2.4) * zap * vid;   /* 100 % jasně, 75 % znatelně méně, 50 % tlumeně, nikdy tma */
      bod(SK_T, b.x, b.y, 16 + 30 * v * v, 0.85 * sila);
    });
    g.globalCompositeOperation = 'source-over'; g.restore();
  }

  /* ---------- celý obraz kroku k v čase t (cas = plynulý čas pro mlhu) ---------- */
  function obraz(k, t, cas) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, HH);
    if (k <= 1) return;
    const cam = kamera(k, t), d = den(k, t), lj = lampy(k, t);
    let ulVid = 1, vid = 0;
    if (k === 7) { ulVid = 1 - H((t - 0.6) / 2.4); vid = H((t - 2.2) / 2.0); }
    if (ulVid > 0.002) {
      g.setTransform(cam.z, 0, 0, cam.z, 960 - cam.fx * cam.z, 540 - cam.fy * cam.z);
      ulice(k, t, cas, d, lj, () => {
        if (k === 3) auto(t);
        if (k >= 4 && k <= 6) kruhStopa(k, t);
        if (k === 5) proud(hodina(5, t), 5 + t);
        if (k === 6) proud(hodina(6, t), 5 + TRVANI[5] + t);
      });
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (ulVid < 1) { g.fillStyle = Svetlo.rgba(hex('#04070d'), 1 - ulVid); g.fillRect(0, 0, W, HH); }
    }
    if (k === 7) { g.fillStyle = Svetlo.rgba(hex('#04070d'), 1 - ulVid); g.fillRect(0, 0, W, HH); mapa(k, t, vid); }
    if (k === 2) { const u = H(t / T.vynoreni); if (u < 1) { g.fillStyle = 'rgba(0,0,0,' + (1 - u).toFixed(3) + ')'; g.fillRect(0, 0, W, HH); } }
  }
  function kruhStopa(k, t) { if (k === 4) kruh(t); else kruh(99); }

  /* ---------- video (stupeň B a A): úsek kroku s dojezdem, zastavení na posledním snímku, bez černé a bez poskočení ---------- */
  const v = s.querySelector('.uv-video');
  let videoK = -1;
  /* prolnutí: když řečník stiskne klávesu dřív, než úsek doběhne, poslední viděný snímek se podrží v plátně nad videem
     a po rozběhu dalšího úseku během 0,4 s vybledne; stejně tak při kroku zpět a při skoku */
  const pr = document.createElement('canvas'); pr.width = 1920; pr.height = 1080; pr.className = 'uv-prolnuti';
  pr.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;opacity:0;pointer-events:none;';
  v.parentNode.insertBefore(pr, v.nextSibling);
  const pg = pr.getContext('2d');
  function podrz() { if (v.readyState < 2) return; try { pg.drawImage(v, 0, 0, 1920, 1080); pr.style.transition = 'none'; pr.style.opacity = '1'; } catch (e) { /* video ještě nemá snímek */ } }
  function pust() { void pr.offsetWidth; pr.style.transition = 'opacity 400ms linear'; pr.style.opacity = '0'; }
  function poSnimku(f) { if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(() => f()); else { const h = () => { v.removeEventListener('seeked', h); f(); }; v.addEventListener('seeked', h); } }
  if (VIDEO.src) { v.src = VIDEO.src; v.hidden = false; c.style.visibility = 'hidden'; v.load(); }
  const drzeni = k => k <= 0 ? 0.5 / FPS : VIDEO.kroky[k - 1][1] - 0.5 / FPS;     /* stav kroku při skoku a kroku zpět: konec děje */
  function videoKrok(k, hned) {
    if (!VIDEO.src) return;
    videoK = k;
    if (hned || k <= 1 || REDUKCE) { v.pause(); podrz(); v.currentTime = drzeni(k); poSnimku(pust); return; }
    const a = VIDEO.kroky[k - 1][0];
    if (Math.abs(v.currentTime - a) > 1.5 / FPS) { podrz(); v.currentTime = a; poSnimku(pust); }      /* stisk před koncem dojezdu: prolnout */
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  }
  const konecUseku = k => VIDEO.kroky[k - 1][2] - 1.5 / FPS;
  function videoHlidej() { if (VIDEO.src && videoK >= 1 && !v.paused && v.currentTime >= konecUseku(videoK)) v.pause(); }
  if (VIDEO.src && v.requestVideoFrameCallback) { const rv = (now, meta) => { if (videoK >= 1 && !v.paused && meta.mediaTime >= konecUseku(videoK)) v.pause(); v.requestVideoFrameCallback(rv); }; v.requestVideoFrameCallback(rv); }

  /* ---------- zvuk průjezdu: převzato z návrhu 00-prujezd (Ondra), časy podle kroku 3 ---------- */
  /* Skutečná nahrávka průjezdu (Honza): soubor dát do media/ a jméno napsat do src. vrchol = kolikátá sekunda nahrávky je nejhlasitější
     (auto míjí mikrofon). Nahrávka se pustí tak, aby tenhle okamžik vyšel na chvíli, kdy auto ve videu míjí kameru.
     Prázdné src = umělý zvuk níže. Obojí vypíná ?zvuk=0. */
  const NAHRAVKA = { src: '', vrchol: 4.0, hlasitost: 1 };
  let zvuk = null, nahr = null, nahrT = 0;
  function hrajNahravku() {
    const mine = T.auto.start + T.auto.z0 / T.auto.v, posun = NAHRAVKA.vrchol - mine;     /* mine = kdy auto míjí kameru, v sekundách od stisku */
    const a = new Audio(NAHRAVKA.src); a.volume = NAHRAVKA.hlasitost; nahr = a;
    const pust = () => { if (nahr !== a) return; const p = a.play(); if (p && p.catch) p.catch(() => {}); };
    if (posun >= 0) { a.currentTime = posun; pust(); } else nahrT = setTimeout(pust, -posun * 1000);
  }
  function hraj() {
    if (!ZVUK) return;
    if (NAHRAVKA.src) { hrajNahravku(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const A = T.auto, KONEC = TRVANI[3], Z0 = A.z0, V = A.v, T0 = A.start;
    const a = new AC(), t = a.currentTime + 0.02, N = 90, DT = KONEC / (N - 1);
    const hlas = new Float32Array(N), vyska = new Float32Array(N), strana = new Float32Array(N), filtr = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const cas = i * DT, z = Z0 - V * (cas - T0), d = Math.sqrt(z * z + 3.5 * 3.5);
      const nabeh = Math.min(1, cas / 0.5), dozvuk = Math.min(1, Math.max(0, (KONEC - cas) / 0.5));
      hlas[i] = Math.min(1, 9 / (d * d + 9)) * nabeh * dozvuk + 0.012 * nabeh * dozvuk;
      vyska[i] = 343 / (343 - V * (z / d));
      strana[i] = Math.max(-1, Math.min(1, cas < T0 ? -0.25 : z > 0 ? -0.25 + 1.1 * (1 - z / Z0) ** 3 : 0.85));
      filtr[i] = 500 + 2600 * Math.min(1, 9 / (d * d + 9));
    }
    const ven = a.createGain(); ven.gain.value = 0.9;
    const pan = a.createStereoPanner ? a.createStereoPanner() : null;
    if (pan) { pan.pan.setValueCurveAtTime(strana, t, KONEC); ven.connect(pan); pan.connect(a.destination); } else ven.connect(a.destination);
    const obal = a.createGain(); obal.gain.setValueCurveAtTime(hlas, t, KONEC); obal.connect(ven);
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * (KONEC + 0.2)), a.sampleRate), data = buf.getChannelData(0);
    let hneda = 0;
    for (let i = 0; i < data.length; i++) { const bily = Math.random() * 2 - 1; hneda = (hneda + 0.03 * bily) / 1.03; data[i] = bily * 0.45 + hneda * 2.6; }
    const sum = a.createBufferSource(); sum.buffer = buf;
    const pasmo = a.createBiquadFilter(); pasmo.type = 'lowpass'; pasmo.Q.value = 0.6; pasmo.frequency.setValueCurveAtTime(filtr, t, KONEC);
    const gs = a.createGain(); gs.gain.value = 0.8;
    sum.connect(pasmo); pasmo.connect(gs); gs.connect(obal);
    [[88, 0.16], [132.5, 0.07]].forEach(([f, sila]) => {
      const o = a.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueCurveAtTime(vyska.map(q => q * f), t, KONEC);
      const dolni = a.createBiquadFilter(); dolni.type = 'lowpass'; dolni.frequency.value = 420;
      const go = a.createGain(); go.gain.value = sila;
      o.connect(dolni); dolni.connect(go); go.connect(obal); o.start(t); o.stop(t + KONEC + 0.1);
    });
    sum.start(t); sum.stop(t + KONEC + 0.1);
    zvuk = a; setTimeout(() => { if (zvuk === a) { a.close(); zvuk = null; } }, (KONEC + 0.6) * 1000);
  }
  function ticho() {
    if (zvuk) { try { zvuk.close(); } catch (e) { /* už zavřený */ } zvuk = null; }
    if (nahr) { clearTimeout(nahrT); try { nahr.pause(); } catch (e) { /* nic nehraje */ } nahr = null; }
  }

  /* ---------- řízení kroků ---------- */
  const REDUKCE = Svetlo.REDUKCE;
  let LK = Svetlo.ladeni('uvod'), LT = Svetlo.ladeni('uvodt');
  let k = 0, t0 = performance.now(), konec = true;
  const ted = () => (LK !== null && LT !== null) ? LT : (konec ? 1e6 : (performance.now() - t0) / 1000);
  function snimek() {
    const tt = ted(), cas = (LK !== null && LT !== null) ? LT + 10 : performance.now() / 1000;
    const tk = Math.min(tt, TRVANI[k] || 0);
    if (!VIDEO.src) obraz(k, tk, cas);
    videoHlidej();
    texty(k, Math.min(tt, 1e5), kamera(k, tk));
  }
  s.addEventListener('krok', e => {
    const nove = LK !== null ? Math.round(LK) : e.detail.k, dopredu = nove === k + 1 && !e.detail.hned;
    k = nove; konec = !dopredu || REDUKCE || LK !== null; t0 = performance.now();
    ticho();
    if (k === 3 && dopredu && !REDUKCE) hraj();
    videoKrok(k, konec);
    snimek();
  });
  s.addEventListener('odchod', ticho);
  Svetlo.smycka(s, snimek);
  /* jen pro nástroje (záložní video, náhledy): nastaví krok a čas bez klávesnice; při běžném promítání se nevolá */
  if (LK !== null) window.uvodNastav = (kk, tt) => { LK = kk; LT = tt; k = kk; konec = false; snimek(); };
  snimek();
})();
