/* List zdola na telefonu (.ap-list z css/10-prvky.css): je pořád na obrazovce a má tři zarážky: malá (čas a hledání),
   střední (půl okna) a velká (celé okno). Klepnutí na úchyt zarážku přepne, tažení prstem list vede (třída je-tazeny,
   posun v --tah) a po puštění dojede na nejbližší zarážku; švih rychlejší než 0,5 px/ms skočí na další.
   Táhnout jde za úchyt, za řádek s časem i za obsah (na střední zarážce kamkoli, na velké dolů z vršku obsahu).
   Na telefonu na šířku je list panel vlevo (css/20-telefon.css) a tažení se vypíná: pevny(true).
   vytvorList(naZmenu) vrací { el, uchop, zarazka(), nastav(z), vyska(z), pevny(b) }. */
import { el } from './ikony.js';

const PORADI = ['mala', 'stredni', 'velka'];

export function vytvorList(naZmenu) {
  const uchop = el('button', { class: 'ap-uchop', type: 'button', 'aria-label': 'Zvětšit nebo zmenšit list' });
  const list = el('section', { class: 'ap-list je-otevreny ma-list', 'data-zarazka': 'mala', 'aria-label': 'Čas, hledání a podrobnosti' }, uchop);

  const dole = () => parseFloat(getComputedStyle(list).paddingBottom) || 0;
  /* viditelná výška listu na zarážce (px) */
  const vyska = z => (z === 'mala' ? (parseFloat(getComputedStyle(list).getPropertyValue('--ap-list-mala')) || 148) + dole()
    : z === 'stredni' ? Math.min(Math.max(0.52 * innerHeight, 430), 0.67 * innerHeight)            /* stejně jako css/20-telefon.css */
    : list.offsetHeight || innerHeight);
  const zarazka = () => list.dataset.zarazka || 'mala';
  function nastav(z) {
    if (!PORADI.includes(z) || z === zarazka()) return;
    list.dataset.zarazka = z;
    if (z !== 'velka') list.querySelectorAll('.ap-panel-telo').forEach(t => { t.scrollTop = 0; });
    if (naZmenu) naZmenu(z);
  }

  /* ---------- tažení ---------- */
  let tah = null, tahl = false, pevny = false;                     /* pevny: telefon na šířku, list je panel vlevo a netáhne se */
  function zacni(y) { tah = { y0: y, y, t: performance.now(), v: 0, zaklad: vyska(zarazka()), posun: 0 }; list.classList.add('je-tazeny'); }
  function tahni(y) {
    const ted = performance.now(), dt = Math.max(1, ted - tah.t);
    tah.v = 0.7 * tah.v + 0.3 * (y - tah.y) / dt; tah.y = y; tah.t = ted;
    const h = Math.max(vyska('mala') - 24, Math.min(vyska('velka'), tah.zaklad - (y - tah.y0)));
    tah.posun = tah.zaklad - h;
    list.style.setProperty('--tah', tah.posun.toFixed(1) + 'px');
    if (Math.abs(y - tah.y0) > 6) tahl = true;
  }
  function pust() {
    if (!tah) return;
    const h = tah.zaklad - tah.posun, v = tah.v, i = PORADI.indexOf(zarazka());
    let cil = PORADI.reduce((a, b) => (Math.abs(vyska(b) - h) < Math.abs(vyska(a) - h) ? b : a));
    if (Math.abs(v) > 0.5 && tahl) cil = PORADI[Math.max(0, Math.min(2, i + (v < 0 ? 1 : -1)))];   /* švih nahoru zvětší, dolů zmenší */
    tah = null; list.classList.remove('je-tazeny'); list.style.setProperty('--tah', '0px');
    nastav(cil);
  }
  /* myš a pero: jen za úchyt a řádek času */
  const zaUchop = e => e.target === uchop || (e.target.closest && e.target.closest('.ca-hodiny'));
  list.addEventListener('pointerdown', e => {
    if (pevny || e.pointerType === 'touch' || e.button || !zaUchop(e)) return;
    tahl = false; zacni(e.clientY);
    const hyb = ev => tahni(ev.clientY), konec = () => { removeEventListener('pointermove', hyb); removeEventListener('pointerup', konec); removeEventListener('pointercancel', konec); pust(); };
    addEventListener('pointermove', hyb); addEventListener('pointerup', konec); addEventListener('pointercancel', konec);
  });
  /* prst: za úchyt a čas vždy; za obsah na střední zarážce kamkoli, na velké jen dolů z vršku (jinak obsah roluje) */
  let dotek = null;
  list.addEventListener('touchstart', e => {
    if (pevny || e.touches.length !== 1) { dotek = null; return; }
    const cil = e.target, telo = cil.closest && cil.closest('.ap-panel-telo');
    if (cil.closest && cil.closest('[role="slider"], input, .ap-prepinac, .ap-seznam')) { dotek = null; return; }
    dotek = { y: e.touches[0].clientY, x: e.touches[0].clientX, telo, hned: !!zaUchop(e), rozhodnuto: false };
    tahl = false;
  }, { passive: true });
  list.addEventListener('touchmove', e => {
    if (!dotek) return;
    const y = e.touches[0].clientY, dy = y - dotek.y, dx = e.touches[0].clientX - dotek.x;
    if (!dotek.rozhodnuto) {
      if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
      const z = zarazka(), svisle = Math.abs(dy) > Math.abs(dx);
      const smi = svisle && (dotek.hned || z !== 'velka' || (dy > 0 && (!dotek.telo || dotek.telo.scrollTop <= 0)));
      if (!smi) { dotek = null; return; }
      dotek.rozhodnuto = true; zacni(dotek.y);
    }
    if (e.cancelable) e.preventDefault();
    tahni(y);
  }, { passive: false });
  const konecDoteku = () => { if (dotek && dotek.rozhodnuto) pust(); dotek = null; };
  list.addEventListener('touchend', konecDoteku); list.addEventListener('touchcancel', konecDoteku);
  /* klepnutí na úchyt: další zarážka (po tažení se klepnutí nepočítá) */
  uchop.addEventListener('click', () => { if (tahl) { tahl = false; return; } nastav(PORADI[(PORADI.indexOf(zarazka()) + 1) % 3]); });

  return { el: list, uchop, zarazka, nastav, vyska, pevny: b => { pevny = !!b; } };
}
