/* Komponenta „číslo jako světlo“ (tým 7C) pro krok 7.1 varianty prinos:b. Číslo se rozžhaví jako řada lamp:
   každý znak je jedna lampa; zapalují se zleva doprava, každá nejdřív slabě ztlumeným teplým světlem (--svetlo-tlumene, zážeh),
   pak sílí přes teplé světlo (--svetlo) do teplého jádra (--svetlo-jadro). Jen barvy palety. Žádné rozmazání, zvětšení ani částice.
   Ostrost dělá skutečný text (HTML), světlo kolem něj kreslí WebGL do plátna POD textem: záře znaků ve čtyřech šířkách
   (jako titul po zaostření), filmová křivka na jasu, plátno průhledné s předem násobenou alfou, takže město pod ním zůstane
   vidět (svítí do něj, nezakryje ho). Bez WebGL (nebo ?cs_gl=0) zůstane prostý text bez nástupu (při odchodu jen
   zprůhlední). ?cs_gl=1 vynutí zálohu WebGL1 s 8bitovými cíli (ladění).
   Rozhraní:
     const c = CisloSvetlo.vytvor(kontejner, { cislo: '2,5', jednotka: 'milionu korun ročně.', podtitul: 'odhad úspory…' });
     c.vstup()     rozsvícení od začátku (CisloSvetlo.TRVANI s), pak stojí a nic nekreslí
     c.odchod()    rychlé zhasnutí (0,32 s), barva při tom sklouzne zpátky k teplému světlu; další volání během zhasínání nic nedělá
     c.priprav()   rozvrh a maska předem (volat, když už je sekce vidět, např. při vstupu na snímek v kroku 0)
     c.nastav(u)   pevný stav průběhu rozsvícení, u = 0 až 1 (zastaví běžící pohyb)
     c.znic()      odstraní obsah z kontejneru, uvolní WebGL
     c.el          kořen komponenty (div.cs-koren) pro umístění
   Nepovinné v nastavení: gl: false (vynutit prostý text), zare: síla záře (výchozí 1), tma: ztmavení města za číslem (0,3). */
(function () {
  'use strict';
  if (window.CisloSvetlo) return;
  const REDUKCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BEZ_GL = /[?&]cs_gl=0(&|$)/.test(location.search);
  const JEN_GL1 = /[?&]cs_gl=1(&|$)/.test(location.search);           /* ladění: vynutí zálohu WebGL1 s 8bitovými cíli */
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const sm = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };

  /* ---------- časování (s od vstupu) a světlo jednoho znaku ---------- */
  const ZACATEK = 0.12, PRUCHOD = 1.1, ZHAVENI = 1.25;               /* první zážeh, rozestup zleva doprava, žhavení jednoho znaku */
  const TRVANI = ZACATEK + PRUCHOD + ZHAVENI, ZHASNUTI = 0.32;
  /* barva lampy podle fáze žhavení, jen z palety (css/00-tema.css, ZADANI pravidla 3 a 5): ztlumené teplé světlo (--svetlo-tlumene)
     → teplé světlo (--svetlo) → teplé jádro (--svetlo-jadro). Kolo 5: dřív natvrdo tmavě a sodíkově oranžová (214,88,28 a 255,150,62),
     tedy třetí, cihlový tón. Hodnoty se čtou z proměnných při prvním kreslení; záloha Svetlo.TEPLA a Svetlo.JADRO (ztlumené = TEPLA
     × 0,627, stejný poměr jako v tématu). */
  let BARVY = null;
  function paleta() {
    const S = window.Svetlo || {};
    let cs = null; try { cs = getComputedStyle(document.documentElement); } catch (e) { cs = null; }
    const hex = jm => { const m = cs && String(cs.getPropertyValue(jm)).trim().match(/^#([0-9a-f]{6})$/i); return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : null; };
    const tepla = hex('--svetlo') || S.TEPLA, jadro = hex('--svetlo-jadro') || S.JADRO || tepla;
    const tlumene = hex('--svetlo-tlumene') || tepla.map(c => Math.round(c * 0.627));
    return [[0].concat(tlumene), [0.55].concat(tepla), [1].concat(jadro)];
  }
  function barva(tau, ven) {
    if (!BARVY) BARVY = paleta();
    let i = 1; while (i < BARVY.length - 1 && tau > BARVY[i][0]) i++;
    const a = BARVY[i - 1], b = BARVY[i], u = cl((tau - a[0]) / (b[0] - a[0]));
    ven[0] = a[1] + (b[1] - a[1]) * u; ven[1] = a[2] + (b[2] - a[2]) * u; ven[2] = a[3] + (b[3] - a[3]) * u;
    return ven;
  }
  /* p = fáze žhavení znaku (0 zážeh, 1 hotovo), f = 1 svítí, 0 zhasnuto. Vrací [průhlednost textu, síla záře, tau barvy]. */
  function znak(p, f) {
    if (p <= 0 || f <= 0) return [0, 0, 0];
    const zaz = sm(0, 0.04, p);                                       /* zážeh: rychle na slabý svit */
    const o = zaz * (0.3 + 0.7 * sm(0.02, 0.45, p));                  /* čitelné brzy, barva dozrává déle */
    const q = (p - 0.8) / 0.12;
    const z = zaz * (0.16 + 0.84 * sm(0.04, 0.82, p)) * (1 + 0.28 * Math.exp(-q * q));   /* záře na konci žhavení krátce přidá */
    const tau = sm(0.02, 1, p) * (0.45 + 0.55 * f);                    /* při zhasínání zpátky k teplému světlu */
    return [o * f, z * f * f, tau];
  }

  /* ---------- WebGL: emise znaků → čtyři šířky záře → složení ---------- */
  const VS = 'attribute vec2 aP; varying vec2 vU; void main() { vU = aP * 0.5 + 0.5; gl_Position = vec4(aP, 0.0, 1.0); }';
  const FS_EMISE = `precision mediump float; varying vec2 vU; uniform sampler2D uM; uniform sampler2D uL;
void main() { float m = texture2D(uM, vec2(vU.x, 1.0 - vU.y)).a; vec4 l = texture2D(uL, vec2(vU.x, 0.5)); gl_FragColor = vec4(l.rgb * m, l.a * m); }`;
  const FS_BLUR = `precision mediump float; varying vec2 vU; uniform sampler2D uT; uniform vec2 uD;
void main() {
  vec4 c = texture2D(uT, vU) * 0.227027;
  c += (texture2D(uT, vU + uD * 1.3846154) + texture2D(uT, vU - uD * 1.3846154)) * 0.3162162;
  c += (texture2D(uT, vU + uD * 3.2307692) + texture2D(uT, vU - uD * 3.2307692)) * 0.0702703;
  gl_FragColor = c;
}`;
  const FS_SLOZ = `precision mediump float; varying vec2 vU;
uniform sampler2D uA; uniform sampler2D uB1; uniform sampler2D uB2; uniform sampler2D uB3; uniform sampler2D uB4;
uniform float uZar; uniform float uTma; uniform float uK; uniform vec3 uJ;
void main() {
  vec4 a = texture2D(uA, vU), b1 = texture2D(uB1, vU), b2 = texture2D(uB2, vU), b3 = texture2D(uB3, vU), b4 = texture2D(uB4, vU);
  vec3 c = uK * (0.15 * a.rgb + uZar * (0.4 * b1.rgb + 0.7 * b2.rgb + 0.75 * b3.rgb + 0.6 * b4.rgb));   /* blízká záře slabší: písmo zůstane ostré */
  float L = max(max(c.r, c.g), c.b);
  float Lm = 1.0 - exp(-1.3 * L);                                              /* filmová křivka na jasu: odstín zůstane teplý */
  vec3 m = L > 1e-5 ? c / L * Lm : vec3(0.0);
  m = mix(m, uJ * Lm, 0.75 * smoothstep(1.0, 3.5, L));                         /* jen nejjasnější místa se blíží teplému jádru (--svetlo-jadro) */
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  m = max(m + n / 255.0, 0.0);                                                 /* rozptyl proti schodům v měkké záři */
  float al = max(max(m.r, max(m.g, m.b)), uTma * clamp(b4.a * 2.2 + b3.a * 0.6, 0.0, 1.0));   /* jemné ztmavení města těsně za číslem */
  gl_FragColor = vec4(min(m, vec3(al)), al);
}`;

  function zalozGL(platno) {
    const o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false };
    let g = null, v2 = false;
    try { g = JEN_GL1 ? null : platno.getContext('webgl2', o); v2 = !!g; if (!g) g = platno.getContext('webgl', o) || platno.getContext('experimental-webgl', o); } catch (e) { g = null; }
    if (!g) return null;
    const sh = (typ, src) => { const s = g.createShader(typ); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); return s; };
    const prog = fs => {
      const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, fs));
      g.bindAttribLocation(p, 0, 'aP'); g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
      const u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); }
      return { p, u };
    };
    const P = { emise: prog(FS_EMISE), blur: prog(FS_BLUR), sloz: prog(FS_SLOZ) };
    const quad = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, quad); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const pulf = v2 && g.getExtension('EXT_color_buffer_float') ? 'f16' : 'u8';
    return { g, v2, P, quad, typ: pulf, cile: null, maska: null, lut: null };
  }
  function textura(G, w, h, filtr) {
    const g = G.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, filtr); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, filtr);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    return t;
  }
  function cil(G, w, h) {
    const g = G.g, t = textura(G, w, h, g.LINEAR);
    if (G.typ === 'f16') g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null);
    else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
    const ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE;
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    return ok ? { t, f, w, h } : null;
  }
  function uvolniCile(G) {
    if (!G.cile) return;
    Object.values(G.cile).forEach(c => { G.g.deleteTexture(c.t); G.g.deleteFramebuffer(c.f); });
    G.cile = null;
  }
  function pripravCile(G, w, h) {
    uvolniCile(G);
    const zkus = () => {
      const r = { a: cil(G, w, h) };
      let sw = w, shh = h;
      for (let i = 1; i <= 4; i++) { sw = Math.max(2, Math.round(sw / 2)); shh = Math.max(2, Math.round(shh / 2)); r['b' + i] = cil(G, sw, shh); r['c' + i] = cil(G, sw, shh); }
      return Object.values(r).every(Boolean) ? r : (Object.values(r).forEach(c => { if (c) { G.g.deleteTexture(c.t); G.g.deleteFramebuffer(c.f); } }), null);
    };
    let r = zkus();
    if (!r && G.typ === 'f16') { G.typ = 'u8'; r = zkus(); }
    G.cile = r;
    return !!r;
  }

  /* ---------- jedna komponenta ---------- */
  function vytvor(kontejner, nast) {
    nast = nast || {};
    const ZAR = typeof nast.zare === 'number' ? nast.zare : 1, TMA = typeof nast.tma === 'number' ? nast.tma : 0.3;
    const koren = document.createElement('div'); koren.className = 'cs-koren';
    const platno = document.createElement('canvas'); platno.className = 'cs-gl'; platno.setAttribute('aria-hidden', 'true');
    const radek = document.createElement('p'); radek.className = 'cs-radek';
    const cislo = document.createElement('span'); cislo.className = 'cs-cislo';
    const jednotka = document.createElement('span'); jednotka.className = 'cs-jednotka';
    const zaklad = document.createElement('i'); zaklad.className = 'cs-zaklad';
    const znaky = [];
    const napln = (el, text) => {
      for (const ch of String(text || '')) {
        if (!ch.trim()) { el.appendChild(document.createTextNode(ch)); continue; }
        const sp = document.createElement('span'); sp.className = 'cs-z'; sp.textContent = ch; el.appendChild(sp); znaky.push(sp);
      }
    };
    napln(cislo, nast.cislo); napln(jednotka, nast.jednotka);
    radek.appendChild(cislo);
    if (nast.jednotka) { radek.appendChild(document.createTextNode(' ')); radek.appendChild(jednotka); }
    radek.appendChild(zaklad);
    koren.appendChild(platno); koren.appendChild(radek);
    let pod = null;
    if (nast.podtitul) { pod = document.createElement('p'); pod.className = 'cs-podtitul'; pod.textContent = nast.podtitul; koren.appendChild(pod); }
    kontejner.appendChild(koren);

    let G = null;
    if (nast.gl !== false && !BEZ_GL) { try { G = zalozGL(platno); } catch (e) { console.warn('CisloSvetlo: WebGL nejde, zůstane text', e); G = null; } }
    if (!G) koren.classList.add('cs-bez-gl');

    /* rozvrh: polohy znaků z DOM (v px plochy), maska písma na skryté plátno stejným písmem na stejná místa */
    let R = null;                                                    /* { w, h, k, x[], stred[], idx Int16Array, lutData } */
    const pozadano = new Set();                                      /* písma, o jejichž načtení už rozvrh požádal */
    function rozvrh() {
      const fsC = parseFloat(getComputedStyle(cislo).fontSize) || 360;
      const pad = Math.round(0.55 * fsC);
      const rw = radek.offsetWidth, rh = radek.offsetHeight;
      if (!rw || !rh) { R = null; return; }
      const lx = radek.offsetLeft - pad, ly = radek.offsetTop - pad, cw = rw + 2 * pad, ch = rh + 2 * pad;
      const r = koren.getBoundingClientRect(), meritko = koren.offsetWidth ? r.width / koren.offsetWidth : 1;
      const k = Math.max(0.25, Math.min(1, 0.5 * meritko * (window.devicePixelRatio || 1)));   /* záře je měkká: stačí polovina rozlišení */
      const w = Math.max(8, Math.round(cw * k)), h = Math.max(8, Math.round(ch * k));
      platno.style.left = lx + 'px'; platno.style.top = ly + 'px'; platno.style.width = cw + 'px'; platno.style.height = ch + 'px';
      const base = zaklad.offsetTop;
      const zn = znaky.map(sp => {
        const cs = getComputedStyle(sp.parentNode);
        const ls = parseFloat(cs.letterSpacing) || 0;                     /* prostrkání stojí v DOM za znakem */
        return { x0: sp.offsetLeft, x1: sp.offsetLeft + sp.offsetWidth, adv: sp.offsetWidth - ls, ch: sp.textContent, font: `${cs.fontStyle} ${cs.fontWeight} ${(parseFloat(cs.fontSize) * k).toFixed(2)}px ${cs.fontFamily}` };
      });
      const x0 = zn.length ? zn[0].x0 : 0, x1 = zn.length ? zn[zn.length - 1].x1 : 1;
      const poloha = zn.map(z => cl(((z.x0 + z.x1) / 2 - x0) / Math.max(1, x1 - x0)));   /* 0 vlevo, 1 vpravo: pořadí zážehu */
      const idx = new Int16Array(w);
      for (let px = 0; px < w; px++) {
        const x = px / k - pad;                                          /* px plochy v řádku */
        let i = 0; while (i < zn.length - 1 && x > (zn[i].x1 + zn[i + 1].x0) / 2) i++;
        idx[px] = i;
      }
      R = { w, h, k, pad, poloha, idx, lut: new Uint8Array(w * 4) };
      /* plátno na písmo nečeká: když písmo ještě není načtené (komponenta vznikla ve skryté sekci), maska by byla ze
         záložního písma a kolem čísla by zůstali duchové. Požádat o načtení a po něm rozvrh a masku přepočítat. */
      if (G && document.fonts && document.fonts.check && document.fonts.load) {
        const podle = new Map();
        zn.forEach(z => podle.set(z.font, (podle.get(z.font) || '') + z.ch));
        podle.forEach((text, f) => {
          let ok = true; try { ok = document.fonts.check(f, text); } catch (e) {}
          if (!ok && !pozadano.has(f)) { pozadano.add(f); document.fonts.load(f, text).then(poPismu, () => {}); }
        });
      }
      if (G) {
        const m = document.createElement('canvas'); m.width = w; m.height = h;
        const g2 = m.getContext('2d'); g2.fillStyle = '#fff'; g2.textBaseline = 'alphabetic';
        /* číslice v DOM mají stejnou šířku (tabular-nums), plátno kreslí proporční: znak se vystředí do své šířky v DOM */
        zn.forEach(z => { g2.font = z.font; const d = (z.adv * k - g2.measureText(z.ch).width) / 2; g2.fillText(z.ch, (z.x0 + pad) * k + d, (base + pad) * k); });
        if (platno.width !== w) platno.width = w;
        if (platno.height !== h) platno.height = h;
        const g = G.g;
        const stejne = G.cile && G.cile.a.w === w && G.cile.a.h === h;   /* stejná velikost: cíle znovu nealokovat */
        if (!stejne && !pripravCile(G, w, h)) { vypniGL(); return; }
        if (G.maska) g.deleteTexture(G.maska);
        G.maska = textura(G, w, h, g.LINEAR);
        g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, m);
        if (G.lut) g.deleteTexture(G.lut);
        G.lut = textura(G, w, 1, g.NEAREST);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, 1, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      }
    }
    function vypniGL() {
      if (G) { try { uvolniCile(G); const lc = G.g.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); } catch (e) {} }
      G = null; koren.classList.add('cs-bez-gl');
    }
    platno.addEventListener('webglcontextlost', e => { e.preventDefault(); G = null; koren.classList.add('cs-bez-gl'); }, false);

    function quad(prog) { const g = G.g; g.useProgram(prog.p); g.bindBuffer(g.ARRAY_BUFFER, G.quad); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); }
    function blur(z, mezi, ven) {
      const g = G.g; quad(G.P.blur); g.activeTexture(g.TEXTURE0); g.uniform1i(G.P.blur.u.uT, 0);
      g.bindFramebuffer(g.FRAMEBUFFER, mezi.f); g.viewport(0, 0, mezi.w, mezi.h);
      g.bindTexture(g.TEXTURE_2D, z.t); g.uniform2f(G.P.blur.u.uD, 1 / mezi.w, 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      g.bindFramebuffer(g.FRAMEBUFFER, ven.f); g.viewport(0, 0, ven.w, ven.h);
      g.bindTexture(g.TEXTURE_2D, mezi.t); g.uniform2f(G.P.blur.u.uD, 0, 1 / mezi.h); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }

    /* jeden obraz: stav v čase t od vstupu, f = svit (1 svítí, při odchodu klesá k 0) */
    const minule = new Array(znaky.length).fill(''), rgb = [0, 0, 0];
    let minulePod = -1, prazdno = true;
    function kresli(t, f) {
      if (!R) rozvrh();
      if (pod) { const o = Math.round(sm(TRVANI - 1.0, TRVANI - 0.2, t) * f * 1000) / 1000; if (o !== minulePod) { pod.style.opacity = o; minulePod = o; } }
      if (!G) {                                                       /* bez WebGL prostý text: žádné žhavení, barva z CSS */
        const o = (t > 0 ? cl(f) : 0).toFixed(3);                    /* objeví se hned, při odchodu jen zprůhlední */
        znaky.forEach((sp, i) => { if (minule[i] !== o) { sp.style.opacity = o; sp.style.color = ''; minule[i] = o; } });
        return;
      }
      const svetla = znaky.map((sp, i) => {
        const p = R ? (t - (ZACATEK + PRUCHOD * R.poloha[i])) / ZHAVENI : t / TRVANI;
        const [o, z, tau] = znak(p, f);
        barva(tau, rgb);
        const klic = o.toFixed(3) + (o > 0 ? ',' + rgb.map(Math.round).join(',') : '');
        if (klic !== minule[i]) { sp.style.opacity = o.toFixed(3); if (o > 0) sp.style.color = `rgb(${Math.round(rgb[0])},${Math.round(rgb[1])},${Math.round(rgb[2])})`; minule[i] = klic; }
        return [rgb[0] / 255 * z / 1.4, rgb[1] / 255 * z / 1.4, rgb[2] / 255 * z / 1.4, Math.min(1, z)];
      });
      if (!G || !R || !G.cile) return;
      const g = G.g, C = G.cile, L = R.lut;
      let nic = true;
      for (let px = 0; px < R.w; px++) {
        const s = svetla[R.idx[px]] || [0, 0, 0, 0];
        L[px * 4] = Math.min(255, s[0] * 255); L[px * 4 + 1] = Math.min(255, s[1] * 255); L[px * 4 + 2] = Math.min(255, s[2] * 255); L[px * 4 + 3] = Math.min(255, s[3] * 255);
        if (s[0] > 0) nic = false;
      }
      if (nic) {                                                      /* tma: jen vyčistit, a jen jednou */
        if (!prazdno) { g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, R.w, R.h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); prazdno = true; }
        return;
      }
      prazdno = false;
      g.disable(g.BLEND);
      g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, G.lut); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, R.w, 1, g.RGBA, g.UNSIGNED_BYTE, L);
      quad(G.P.emise);
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, G.maska);
      g.uniform1i(G.P.emise.u.uM, 0); g.uniform1i(G.P.emise.u.uL, 1);
      g.bindFramebuffer(g.FRAMEBUFFER, C.a.f); g.viewport(0, 0, C.a.w, C.a.h); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      blur(C.a, C.c1, C.b1); blur(C.b1, C.c2, C.b2); blur(C.b2, C.c3, C.b3); blur(C.b3, C.c4, C.b4);
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, R.w, R.h);
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      quad(G.P.sloz);
      [C.a, C.b1, C.b2, C.b3, C.b4].forEach((c, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, c.t); });
      const u = G.P.sloz.u;
      g.uniform1i(u.uA, 0); g.uniform1i(u.uB1, 1); g.uniform1i(u.uB2, 2); g.uniform1i(u.uB3, 3); g.uniform1i(u.uB4, 4);
      g.uniform1f(u.uZar, ZAR); g.uniform1f(u.uTma, TMA * f); g.uniform1f(u.uK, 1.4 * 1.15);
      if (!BARVY) BARVY = paleta();
      const J = BARVY[BARVY.length - 1]; g.uniform3f(u.uJ, J[1] / 255, J[2] / 255, J[3] / 255);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      g.activeTexture(g.TEXTURE0);
    }

    /* ---------- pohyb ---------- */
    let raf = 0, t0 = 0, tStav = 0, rezim = 'stoji', odchodT = 0, fOdchod = 1;
    const ted = () => performance.now() / 1000;
    function smycka() {
      raf = 0;
      const n = ted();
      if (rezim === 'vstup') {
        tStav = n - t0;
        kresli(tStav, 1);
        if (tStav >= TRVANI + 0.05) { rezim = 'stoji'; return; }
      } else if (rezim === 'odchod') {
        const f = fOdchod * (1 - sm(0, ZHASNUTI, n - odchodT));
        kresli(tStav, f);
        if (n - odchodT >= ZHASNUTI) { rezim = 'zhasnuto'; kresli(tStav, 0); return; }
      } else return;
      raf = requestAnimationFrame(smycka);
    }
    const zastav = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
    function vstup() {
      zastav(); if (!R) rozvrh();                                     /* rozvrh platí, dokud se nezmění velikost nebo písmo */
      if (REDUKCE) { rezim = 'stoji'; tStav = TRVANI; kresli(TRVANI, 1); return; }
      rezim = 'vstup'; t0 = ted(); tStav = 0; kresli(0, 1); raf = requestAnimationFrame(smycka);
    }
    function odchod() {
      if (rezim === 'odchod') return;                                 /* už zhasíná: druhé volání (dvojstisk zpět) nesmí rozsvítit */
      const f = rezim === 'zhasnuto' ? 0 : 1;
      zastav();
      if (REDUKCE || f === 0) { rezim = 'zhasnuto'; kresli(tStav, 0); return; }
      rezim = 'odchod'; odchodT = ted(); fOdchod = f; raf = requestAnimationFrame(smycka);
    }
    function nastav(u) { zastav(); rezim = 'stoji'; tStav = cl(+u || 0) * TRVANI; kresli(tStav, 1); }

    /* písmo se načetlo nebo se změnila velikost okna: rozvrh a masku znovu (jen když svítí) */
    let casovac = 0;
    const znovu = () => { clearTimeout(casovac); casovac = setTimeout(() => { R = null; if (rezim === 'stoji') kresli(tStav, 1); }, 120); };
    window.addEventListener('resize', znovu);
    let zivy = true;
    /* maska ze záložního písma neplatí. ready se ve skryté sekci vyřídí hned (nic se nenačítá), proto i loadingdone
       a žádost o načtení v rozvrh() */
    function poPismu() { if (zivy) { R = null; znovu(); } }
    if (document.fonts) {
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', poPismu);
      if (document.fonts.ready) document.fonts.ready.then(poPismu);
    }

    function znic() {
      zivy = false; zastav(); clearTimeout(casovac); window.removeEventListener('resize', znovu);
      if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener('loadingdone', poPismu);
      vypniGL();
      if (koren.parentNode) koren.parentNode.removeChild(koren);
    }
    kresli(0, 0); rezim = 'zhasnuto';
    const priprav = () => { if (!R) rozvrh(); };                      /* rozvrh předem (sekce už viditelná), ať vstup() nezasekne */
    return { vstup, odchod, nastav, znic, priprav, el: koren, gl: () => (G ? (G.v2 ? 'webgl2 ' : 'webgl1 ') + G.typ : 'zadne') };
  }

  window.CisloSvetlo = { vytvor, TRVANI };
})();
