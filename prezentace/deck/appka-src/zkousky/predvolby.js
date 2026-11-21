/* Zkušební stránka části predvolby: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci).
   Navíc jen pro zkoušku: na zkušební stránce není lišta času, takže běžící noc (stav.hraje) tu posouvá čas tenhle kousek,
   stejným tempem jako lišta (celá noc 15:00–9:00 za 20 s při 1×). V aplikaci to dělá lišta času, ne část predvolby.
   Pro nástroj prohlizec.mjs: __predvolby.spust(), __predvolby.zastav(), __predvolby.stav() (stav jako text),
   __predvolby.zaznam (co se ve stavu měnilo, s časem od spuštění ukázky v sekundách). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojPredvolby, PREDVOLBY, spustUkazku, zastavUkazku, ukazkaBezi } from '../src/predvolby.js';

const { app, kontejner } = zkusebniOkno('predvolby');
pripojPredvolby(kontejner, app);

/* náhrada lišty času: plynulý vnitřní čas, do stavu po čtvrthodinách */
const HODIN_ZA_VTERINU = 18 / 20, ctvrt = c => Math.round(c * 4) / 4;
let presny = app.stav.cas, minule = 0, raf = 0, sam = false;
function tik(t) {
  raf = 0;
  if (!app.stav.hraje) return;
  const dt = Math.min(0.1, (t - minule) / 1000); minule = t;
  presny += dt * HODIN_ZA_VTERINU * app.stav.rychlost;
  sam = true;
  if (presny >= 33) app.nastav({ cas: 33, hraje: false }); else app.nastav({ cas: ctvrt(presny) });
  sam = false;
  if (app.stav.hraje) raf = requestAnimationFrame(tik);
}
let zacatek = 0, bezela = false;
const zaznam = [];
app.pri((s, z) => {
  const bezi = ukazkaBezi();
  if (bezi && !bezela) { zacatek = performance.now(); zaznam.length = 0; }
  bezela = bezi;
  if (z.has('cas') && !sam) presny = s.cas;
  if (z.has('hraje') && s.hraje && !raf) { minule = performance.now(); raf = requestAnimationFrame(tik); }
  const t = zacatek ? +((performance.now() - zacatek) / 1000).toFixed(1) : null;
  const klice = [...z].filter(k => k !== 'cas' || !s.hraje);
  if (klice.length) zaznam.push([t, klice.map(k => k + '=' + JSON.stringify(s[k])).join(' ')]);
});

/* zastavení, které ve stavu nic nezměnilo, se v pri neprojeví: příznak běhu se srovná i takhle */
setInterval(() => { if (!ukazkaBezi()) bezela = false; }, 50);

const kopie = () => JSON.stringify({ cas: app.stav.cas, hraje: app.stav.hraje, rychlost: app.stav.rychlost, den: app.stav.den, sport: app.stav.sport, zacatek: app.stav.zacatek,
  rezim: app.stav.rezim, pohled: app.stav.pohled, ulice: app.stav.ulice, usek: app.stav.usek, senzor: app.stav.senzor });
window.__predvolby = {
  PREDVOLBY, zaznam, bezi: ukazkaBezi, stav: kopie, pripoj: pripojPredvolby,
  spust: () => spustUkazku(app),
  zastav: () => zastavUkazku(),
};
