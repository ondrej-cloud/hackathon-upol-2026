/* Zkušební stránka části o-projektu: okno kolem ní staví nastroje/zkouska.js (stejný kontejner jako v hotové aplikaci).
   QR kód se bere ze složky hotové aplikace (v aplikaci samotné je cesta 'qr-appka.svg'). */
import { zkusebniOkno } from '../nastroje/zkouska.js';
import { pripojOProjektu } from '../src/o-projektu.js';

const { app, kontejner } = zkusebniOkno('oprojektu');
pripojOProjektu(kontejner, app, { qr: '../../appka/qr-appka.svg' });
