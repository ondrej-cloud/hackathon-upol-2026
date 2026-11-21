/* Ikony okna aplikace: drobná vložená SVG (viewBox 0 0 24 24, jedna tloušťka čáry, barvu a tah dává css/10-prvky.css).
   Pomůcka el() staví prvky bez innerHTML z cizích dat. */
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;

export const IKONY = {
  lupa: svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/>'),
  krizek: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  hraj: svg('<path class="ap-plna" d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/>'),
  stuj: svg('<rect class="ap-plna" x="6.5" y="5" width="4" height="14" rx="1.2"/><rect class="ap-plna" x="13.5" y="5" width="4" height="14" rx="1.2"/>'),
  plus: svg('<path d="M12 5.5v13M5.5 12h13"/>'),
  minus: svg('<path d="M5.5 12h13"/>'),
  mesto: svg('<path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/>'),
  vrstvy: svg('<path d="M12 3.5 3 8.5l9 5 9-5-9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 16.5 9 5 9-5" opacity=".55"/>'),
  sipka: svg('<path d="m7 10 5 5 5-5"/>'),
  mapa: svg('<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5l-6-2z"/><path d="M9 4.5v13M15 6.5v13"/>'),
  rozpis: svg('<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h15"/>'),
  model: svg('<path d="M4 19.5V5M4 19.5h16"/><circle class="ap-plna" cx="8.5" cy="14.5" r="1.3"/><circle class="ap-plna" cx="12" cy="11" r="1.3"/><circle class="ap-plna" cx="16.5" cy="7.5" r="1.3"/>'),
  mestoPohled: svg('<path d="M4 20V9.5l5-2.5v13M9 20V4.5l6 3V20M15 20v-8.5l5 2V20M3 20h18"/>'),
  sever: svg('<path class="ap-plna" d="M12 3.5 16 12H8l4-8.5z"/><path d="M8 12l4 8.5 4-8.5"/>'),
};

/* el('button', { class: 'ap-ikona', 'aria-label': 'Zavřít', html: IKONY.krizek, text, onclick }, ...děti) */
export function el(znacka, vlastnosti, ...deti) {
  const e = document.createElement(znacka);
  for (const [k, v] of Object.entries(vlastnosti || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'html') e.innerHTML = v;                     /* jen pro vlastní ikony výše, nikdy pro data */
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  deti.forEach(d => { if (d !== null && d !== undefined && d !== false) e.append(d); });
  return e;
}
