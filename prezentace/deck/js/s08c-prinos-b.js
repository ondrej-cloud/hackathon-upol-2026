/* 08c · přínos, varianta B (prinos:b): obraz kreslí 3D kulisa (scéna mapa3d-src/src/sceny/09-prinos-b.js, sestavená do js/s05-mapa.js).
   Tady jen HTML: ověřená částka z DATA.fakta.uspora.rocne_mil_kc_overeno (česky s desetinnou čárkou). Je-li v prezentaci komponenta
   „číslo jako světlo“ (window.CisloSvetlo, js/s08c-cislo-svetlo.js), číslo kroku 1 se rozsvítí jí; jinak zůstane ostré teplé písmo. */
(function () {
  'use strict';
  const s = document.getElementById('s-prinos-b'); if (!s) return;
  const u = window.DATA && window.DATA.fakta && window.DATA.fakta.uspora;
  const el = s.querySelector('.pb-hodnota');
  if (el && u && typeof u.rocne_mil_kc_overeno === 'number') {
    const x = u.rocne_mil_kc_overeno;
    el.textContent = Number.isInteger(x) ? String(x) : x.toFixed(1).replace('.', ',');
  }
  const CS = window.CisloSvetlo, box = s.querySelector('.pb-castka');
  if (!CS || typeof CS.vytvor !== 'function' || !box || new URLSearchParams(location.search).get('pb_cislo') === '0') return;
  let c = null;
  try {
    const jednotka = s.querySelector('.pb-jednotka'), popis = s.querySelector('.pb-popis');
    const hostitel = document.createElement('div'); hostitel.className = 'pb-cs';
    c = CS.vytvor(hostitel, { cislo: el.textContent, jednotka: jednotka ? jednotka.textContent : '', podtitul: popis ? popis.textContent : '' });
    box.classList.add('pb-s-cs'); box.appendChild(hostitel);
  } catch (e) { console.warn('přínos b: komponenta čísla nejde použít, zůstává prosté číslo', e); return; }
  /* krok 1: rozsvítit (skok adresou: hned hotový stav), mimo krok 1 zhasnout */
  let byl = false;
  const ukaz = (k, hned) => {
    if (k === 1 && !byl) { byl = true; if (hned) c.nastav(1); else c.vstup(); }
    else if (k !== 1 && byl) { byl = false; c.odchod(); }
  };
  s.addEventListener('krok', e => ukaz(e.detail && e.detail.k, !!(e.detail && e.detail.hned)));
  s.addEventListener('odchod', () => ukaz(-1));
  s.addEventListener('tisk', () => { try { c.nastav(1); } catch (e) { /* nic */ } });
})();
