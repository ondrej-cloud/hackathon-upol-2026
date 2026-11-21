/* 00 · průjezd: auto jede tmou proti kameře a mine ji zprava. Vidět jsou jen světlomety (perspektiva: kamera 1,2 m nad zemí u kraje silnice).
   Zvuk se skládá v prohlížeči: šum pneumatik a vzduchu + tón motoru, hlasitost podle vzdálenosti, při míjení klesne výška (Doppler)
   a zvuk přejede zleva doprava. Bez souborů; prohlížeč zvuk povolí, protože ho spouští stisk klávesy. */
(function () {
  const s = document.getElementById('s-prujezd');
  if (!s) return;
  const c = s.querySelector('.pr-platno'), g = c.getContext('2d');
  const W = 1920, H = 1080, CX = 760, CY = 560, F = 1100;          /* úběžník a ohnisko */
  const Z0 = 62, V = 22, T0 = 0.35;                                  /* start 62 m daleko, 22 m/s (80 km/h), zpoždění po stisku */
  const TMIN = T0 + Z0 / V;                                          /* okamžik míjení, asi 3,2 s */
  const KONEC = TMIN + 1.9;                                          /* dozvuk světla a zvuku */
  const SVETLA = [1.75, 3.05], VYSKA = 0.55, ZEM = 1.2;              /* světlomety: metry vpravo od kamery, pod úrovní očí; zem */
  let raf = 0, t0 = 0, zvuk = null;

  function kruh(x, y, r, zastavky, sx, sy) {
    if (r <= 0) return;
    g.save(); g.translate(x, y); g.scale(sx || 1, sy || 1);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
    zastavky.forEach(([p, b]) => gr.addColorStop(p, b));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill(); g.restore();
  }

  function kresli(t) {
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const z = Z0 - V * (t - T0);
    if (t < T0) return;
    g.globalCompositeOperation = 'lighter';
    if (z > 0.35) {
      const jas = Math.min(1, Math.max(0.3, 1.25 - z / 70)) * Math.min(1, (t - T0) / 0.5);   /* v dálce slabší, na začátku se vynoří */
      const r = Math.min(520, 90 / z);
      SVETLA.forEach(X => {
        const x = CX + F * X / z, y = CY + F * VYSKA / z, yz = CY + F * ZEM / z;
        kruh(x, yz, r * 11, [[0, `rgba(255,214,160,${0.22 * jas})`], [1, 'rgba(255,214,160,0)']], 1.5, 0.2);              /* odlesk na silnici */
        kruh(x, y, r * 10, [[0, `rgba(255,240,214,${0.85 * jas})`], [0.1, `rgba(255,228,190,${0.42 * jas})`], [0.4, `rgba(255,206,150,${0.11 * jas})`], [1, 'rgba(255,200,140,0)']]);
        kruh(x, y, r * 44, [[0, `rgba(255,236,206,${0.5 * jas})`], [0.25, `rgba(255,220,180,${0.14 * jas})`], [1, 'rgba(255,214,170,0)']], 1, 0.03);   /* vodorovný odlesk v objektivu */
        kruh(x, y, r * 1.5, [[0, `rgba(255,255,250,${jas})`], [0.6, `rgba(255,248,232,${0.9 * jas})`], [1, 'rgba(255,240,214,0)']]);
      });
    }
    /* oslnění: světla zasáhnou kameru, po minutí rychle zhasne */
    const osl = z > 1.6 ? 0.5 * Math.pow(Math.max(0, (14 - z) / 14), 2) : 0.5 * Math.pow(12.4 / 14, 2) * Math.exp(-(t - (T0 + (Z0 - 1.6) / V)) / 0.16);
    if (osl > 0.003) {                               /* záře se rozlévá od světel, není to plochý závoj */
      const zz = Math.max(z, 1.6), ox = Math.min(W + 300, CX + F * 2.4 / zz), oy = CY + F * VYSKA / zz;
      kruh(ox, oy, 2300, [[0, `rgba(255,236,204,${osl * 1.5})`], [0.35, `rgba(255,226,186,${osl * 0.6})`], [1, 'rgba(255,214,170,0)']]);
    }
  }

  /* ---- zvuk ---- */
  function hraj() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const a = new AC(), t = a.currentTime + 0.02, N = 90, DT = KONEC / (N - 1);
    const hlas = new Float32Array(N), vyska = new Float32Array(N), strana = new Float32Array(N), filtr = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const cas = i * DT, z = Z0 - V * (cas - T0), d = Math.sqrt(z * z + 2.4 * 2.4);
      const nabeh = Math.min(1, cas / 0.5), dozvuk = Math.min(1, Math.max(0, (KONEC - cas) / 0.5));
      hlas[i] = Math.min(1, 9 / (d * d + 9)) * nabeh * dozvuk + 0.012 * nabeh * dozvuk;                 /* blízko hlasitě, v dálce šepot */
      vyska[i] = 343 / (343 - V * (z / d));                                                          /* Dopplerův posun */
      strana[i] = Math.max(-1, Math.min(1, cas < T0 ? -0.25 : z > 0 ? -0.25 + 1.1 * (1 - z / Z0) ** 3 : 0.85));
      filtr[i] = 500 + 2600 * Math.min(1, 9 / (d * d + 9));                                           /* blíž = ostřejší šum */
    }
    const ven = a.createGain(); ven.gain.value = 0.9;
    const pan = a.createStereoPanner ? a.createStereoPanner() : null;
    if (pan) { pan.pan.setValueCurveAtTime(strana, t, KONEC); ven.connect(pan); pan.connect(a.destination); } else ven.connect(a.destination);
    const obal = a.createGain(); obal.gain.setValueCurveAtTime(hlas, t, KONEC); obal.connect(ven);
    /* šum pneumatik a vzduchu */
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * (KONEC + 0.2)), a.sampleRate), data = buf.getChannelData(0);
    let hneda = 0;
    for (let i = 0; i < data.length; i++) { const bily = Math.random() * 2 - 1; hneda = (hneda + 0.03 * bily) / 1.03; data[i] = bily * 0.45 + hneda * 2.6; }
    const sum = a.createBufferSource(); sum.buffer = buf;
    const pasmo = a.createBiquadFilter(); pasmo.type = 'lowpass'; pasmo.Q.value = 0.6; pasmo.frequency.setValueCurveAtTime(filtr, t, KONEC);
    const gs = a.createGain(); gs.gain.value = 0.8;
    sum.connect(pasmo); pasmo.connect(gs); gs.connect(obal);
    /* motor: dva pilové tóny, výška podle Dopplera */
    [[88, 0.16], [132.5, 0.07]].forEach(([f, sila]) => {
      const o = a.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueCurveAtTime(vyska.map(k => k * f), t, KONEC);
      const dolni = a.createBiquadFilter(); dolni.type = 'lowpass'; dolni.frequency.value = 420;
      const go = a.createGain(); go.gain.value = sila;
      o.connect(dolni); dolni.connect(go); go.connect(obal); o.start(t); o.stop(t + KONEC + 0.1);
    });
    sum.start(t); sum.stop(t + KONEC + 0.1);
    zvuk = a; setTimeout(() => { if (zvuk === a) { a.close(); zvuk = null; } }, (KONEC + 0.6) * 1000);
  }
  function ticho() { if (zvuk) { zvuk.close(); zvuk = null; } }

  function spust() {
    cancelAnimationFrame(raf); s.classList.remove('po'); t0 = performance.now(); hraj();
    const tik = now => {
      const t = (now - t0) / 1000;
      kresli(t);
      if (t > TMIN + 0.9) s.classList.add('po');
      if (t < KONEC) raf = requestAnimationFrame(tik); else kresli(99);
    };
    raf = requestAnimationFrame(tik);
  }
  function stav(k, hned) {
    if (k === 0) { cancelAnimationFrame(raf); ticho(); s.classList.remove('po'); kresli(0); }
    else if (k === 1 && !hned && !s.classList.contains('po')) spust();
    else { cancelAnimationFrame(raf); kresli(99); s.classList.add('po'); }
  }
  s.addEventListener('krok', e => stav(e.detail.k, e.detail.hned));
  s.addEventListener('odchod', () => { cancelAnimationFrame(raf); ticho(); });
  const zk = new URLSearchParams(location.search).get('prujezd');
  if (zk === 'hraj') setTimeout(spust, 300);          /* zkouška celého průjezdu bez klávesnice (zvuk prohlížeč bez stisku nepustí) */
  else if (zk !== null) setTimeout(() => { cancelAnimationFrame(raf); kresli(parseFloat(zk)); }, 300);
  kresli(0);
})();
