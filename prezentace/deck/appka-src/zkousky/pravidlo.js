/* Zkušební stránka části pravidlo: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci).
   Na telefonu má v aplikaci každý pohled nad sebou řádek času a hledání (120 px); zkušební okno je dává jen detailu,
   proto je tu přidáme stejně (kulisy stejné výšky), ať je vidět, kolik místa pohledu na telefonu opravdu zbude. */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojPravidlo, pripojProuzek } from '../src/pravidlo.js';

const { app, kontejner, prouzek, list, telefon } = zkusebniOkno('pravidlo');
if (telefon && list) {
  const kulisa = (text, vyska) => { const k = Object.assign(document.createElement('div'), { className: 'zk-kulisa', textContent: text }); k.style.height = vyska + 'px'; return k; };
  list.insertBefore(kulisa('přehrát · čas · posuvník noci', 52), kontejner);
  list.insertBefore(kulisa('Hledat ulici', 44), kontejner);
}
pripojPravidlo(kontejner, app);
pripojProuzek(prouzek, app);
