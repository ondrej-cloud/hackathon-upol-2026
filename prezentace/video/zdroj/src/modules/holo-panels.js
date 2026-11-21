// HOLO-PANELS: plovoucí skleněné holografické panely kolem plochy predikce (world space).
//  1) MODEL PROVOZU: 2 rovnice (typický den = medián, odhad = průměr několika modelů), sázené zleva doprava s kurzorem
//  2) SKUTEČNOST × PŘEDPOVĚĎ: změřený týden na křižovatce × předpověď (čára se kreslí s jasnou hlavou), pak výhled
// Čísla: jen rovnice; osy bez číselných popisků (jen dny). Barvy výhradně z ctx.C (data = chladně bílá, předpověď = jantar).
// Každý panel je plně vykreslen do lp ≈ 0.7 (~1 s od objevení).
// Rozvržení (1920×1080): levá a pravá třetina nahoře; volný střed (indikátor kroků, střed plochy predikce) a titulek vlevo dole.
// Obsah se kreslí jednou do 2D canvasu (sRGB CanvasTexture, mipmapy, anizotropie); odhalení řeší shader
// pomocí obdélníkových "prvků" (uniform pole) s vlastním časováním. 2 panely + vodicí linky = 3 draw cally.
// Parametry: p.panels 0 → 1 (panely nastupují postupně, zpět odcházejí v opačném pořadí).
// window.__holoRects = obdélníky panelů v overlay px (y nahoru) pro kontrolu kompozice.

const NEL = 12; // max. počet animovaných prvků na panel

export default {
  name: 'holo-panels',
  async create(ctx) {
    const { THREE, G, glsl, C, util, project } = ctx;
    const group = new THREE.Group(); group.name = 'holo-panels'; group.visible = false; ctx.scene.add(group);
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}`;
    const maxAniso = ctx.renderer.capabilities.getMaxAnisotropy ? ctx.renderer.capabilities.getMaxAnisotropy() : 8;
    // Paleta výhradně z ctx.C: data/rámy = chladně bílá, předpověď = jantar lamp
    const CSS = C.CSS;
    const DATA = CSS.data, AMBER = CSS.light, WHITE = CSS.white, DIM = CSS.dim;
    const rgb = (hex) => [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16));
    const rgba = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };

    // ---------------- pomocné kreslení ----------------
    const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); return { c, g }; };
    const font = (g, w, s, fam) => { g.font = `${w} ${s}px "${fam}"`; };
    const spaced = (g, ls) => { if ('letterSpacing' in g) g.letterSpacing = ls + 'px'; };
    const addEl = (list, x, y, w, h, t0, t1, mode) => list.push({ r: [x, y, w, h], t: [t0, t1], mode });
    const roundRect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    // titulkový pruh panelu (velké verzálky, čitelné z kamery režie)
    const TB = 128; // výška pruhu v canvas px
    function titleBar(g, W, text, icon) {
      g.save();
      g.textBaseline = 'middle'; g.textAlign = 'left';
      font(g, 600, 50, 'JetBrains Mono'); spaced(g, 0);
      g.fillStyle = AMBER; g.fillText(icon, 56, 66);
      const nw = g.measureText(icon).width;
      font(g, 700, 50, 'JetBrains Mono'); spaced(g, 5);
      g.fillStyle = WHITE; g.fillText(text, 56 + nw + 26, 66);
      g.restore();
      g.fillStyle = rgba(DATA, 0.5); g.fillRect(56, 116, W - 112, 2);
      g.fillStyle = DATA; g.fillRect(56, 113, 110, 8);
      for (let i = 0; i < 4; i++) g.fillRect(W - 56 - 12 - i * 22, 54, 10, 22 - (i % 3) * 6);
    }

    // ---------------- 1) MODEL PROVOZU: 3 nejvýmluvnější rovnice, velké ----------------
    // poznámky vlastní (bez čísel mimo titulky scénáře), TeX z assets/eq (tools/build-equations.mjs)
    const EQS = [
      { id: 'typical', note: 'typický den = medián minulých týdnů' },
      { id: 'ensemble', note: 'odhad = průměr několika modelů' },
    ];
    const loadImg = (id) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = '/assets/eq/' + id + '.svg'; });
    const imgs = await Promise.all(EQS.map(async (e) => (await loadImg(e.id)) || (e.fallback ? await loadImg(e.fallback) : null)));
    const EW = 1150, EQX = 132;
    const maxNat = Math.max(...imgs.map(im => (im ? im.naturalWidth : 1)));
    const S = Math.min(3.7, (EW - EQX - 60) / maxNat);
    let EH = TB + 34;
    const rows = EQS.map((e, i) => { const im = imgs[i]; const h = im ? im.naturalHeight * S : 60; const r = { y: EH, h }; EH += h + 26 + 40 + 40; return r; });
    EH += 6;
    const eqC = mkCanvas(EW, Math.ceil(EH)); const eqEls = [];
    {
      const g = eqC.g;
      titleBar(g, EW, 'MODEL PROVOZU', '∑');
      addEl(eqEls, 30, 16, EW - 60, TB - 4, 0.16, 0.26, 0);
      EQS.forEach((e, i) => {
        const r = rows[i], im = imgs[i];
        const t0 = 0.26 + i * 0.2, t1 = t0 + 0.16; // vše hotovo do lp ≈ 0.69 (~1 s od objevení)
        spaced(g, 0); g.textBaseline = 'middle'; g.textAlign = 'left';
        g.fillStyle = AMBER; g.fillRect(64, r.y + Math.min(r.h / 2, 40) - 7, 14, 14);
        if (im) {
          const w = im.naturalWidth * S;
          g.drawImage(im, EQX, r.y, w, r.h);
          addEl(eqEls, EQX - 12, r.y - 12, w + 30, r.h + 24, t0, t1, 1);
        }
        const ny = r.y + r.h + 30 + 20;
        let fs = 46; font(g, 500, fs, 'Inter');
        while (fs > 30 && g.measureText(e.note).width > EW - EQX - 50) { fs -= 1; font(g, 500, fs, 'Inter'); }
        g.fillStyle = rgba(DATA, 0.78); g.fillText(e.note, EQX, ny);
        addEl(eqEls, EQX - 10, ny - 28, EW - EQX - 30, 56, t1 - 0.03, t1 + 0.07, 0);
        if (i < EQS.length - 1) { g.fillStyle = rgba(DATA, 0.14); g.fillRect(EQX, ny + 44, EW - EQX - 56, 1.5); }
      });
    }

    // ---------------- 2) SKUTEČNOST × PŘEDPOVĚĎ (skutečná data senzoru) ----------------
    const sm = project.sample;
    const GW = 1240, GH = 860;
    const grC = mkCanvas(GW, GH); const grEls = [];
    {
      const g = grC.g;
      titleBar(g, GW, 'SKUTEČNOST × PŘEDPOVĚĎ', '◉');
      addEl(grEls, 30, 16, GW - 60, TB - 4, 0.14, 0.24, 0);
      const X0 = 64, X1 = GW - 56, Y0 = 300, Y1 = 680;
      // podtitulek: místo + jednotka (bez dalších čísel)
      font(g, 500, 40, 'Inter'); spaced(g, 0); g.textBaseline = 'middle'; g.textAlign = 'left';
      g.fillStyle = rgba(DATA, 0.72); g.fillText('křižovatka ' + sm.name.replace(' x ', ' × ') + '  ·  auta za hodinu', 56, 176);
      const all = sm.actual.concat(sm.predicted); const vmax = Math.max(...all);
      const yStep = 500, yMax = Math.ceil(vmax * 1.08 / yStep) * yStep;
      const NH = 336, xs = (h) => X0 + (X1 - X0) * h / NH, ys = (v) => Y1 - (Y1 - Y0) * v / yMax;
      // mřížka + osy (bez číselných popisků — pravidlo čísel)
      for (let v = 0; v <= yMax; v += yStep) { g.fillStyle = v === 0 ? rgba(DATA, 0.6) : rgba(DATA, 0.13); g.fillRect(X0, Math.round(ys(v)) - 0.5, X1 - X0, v === 0 ? 2 : 1.4); }
      g.textAlign = 'center';
      for (let d = 0; d < 14; d++) {
        const xa = xs(d * 24);
        g.fillStyle = d % 7 === 0 ? rgba(DATA, 0.0) : rgba(DATA, 0.09); g.fillRect(Math.round(xa), Y0, 1.2, Y1 - Y0);
        g.fillStyle = rgba(DATA, 0.5); g.fillRect(Math.round(xa), Y1, 2, 12);
        font(g, 500, 30, 'JetBrains Mono');
        g.fillStyle = (d % 7) >= 5 ? rgba(DIM, 0.7) : DIM; g.fillText(ctx.model.DAY_NAMES[d % 7], xs(d * 24 + 12), Y1 + 36);
      }
      // popisky týdnů (bez dat)
      font(g, 700, 40, 'JetBrains Mono'); spaced(g, 3); g.textAlign = 'left';
      g.fillStyle = DATA; g.fillText('MINULÝ TÝDEN', X0 + 14, Y0 - 40);
      g.fillStyle = AMBER; g.fillText('PŘÍŠTÍ TÝDEN', xs(168) + 22, Y0 - 40);
      spaced(g, 0);
      // dělicí čára "teď"
      g.fillStyle = rgba(WHITE, 0.55); for (let y = Y0 - 64; y < Y1; y += 16) g.fillRect(Math.round(xs(168)) - 1, y, 2, 9);
      // skutečnost: tenké sloupce + tečky
      for (let h = 0; h < 168; h++) {
        const x = xs(h + 0.5), y = ys(sm.actual[h]);
        g.fillStyle = rgba(DATA, 0.24); g.fillRect(x - 1.2, y, 2.4, Y1 - y);
        g.fillStyle = DATA; g.beginPath(); g.arc(x, y, 3.8, 0, Math.PI * 2); g.fill();
      }
      // předpověď (minulý týden): plná jantarová čára
      const line = (from, to, vals, off) => { g.beginPath(); for (let h = from; h < to; h++) { const x = xs(h + off + 0.5), y = ys(vals[h]); h === from ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); };
      g.lineJoin = 'round'; g.lineCap = 'round';
      g.strokeStyle = rgba(AMBER, 0.25); g.lineWidth = 11; line(0, 168, sm.predicted, 0);
      g.strokeStyle = AMBER; g.lineWidth = 4.2; line(0, 168, sm.predicted, 0);
      // příští týden: pásmo (rozptyl skutečných týdnů) + čárkovaná předpověď
      const hist = (sm.history || []).concat([sm.actual]);
      g.beginPath();
      for (let h = 0; h < 168; h++) { const v = Math.max(sm.predicted[h], ...hist.map(w => w[h])); const x = xs(168 + h + 0.5); h ? g.lineTo(x, ys(v)) : g.moveTo(x, ys(v)); }
      for (let h = 167; h >= 0; h--) { const v = Math.min(sm.predicted[h], ...hist.map(w => w[h])); g.lineTo(xs(168 + h + 0.5), ys(v)); }
      g.closePath(); g.fillStyle = rgba(AMBER, 0.15); g.fill();
      g.setLineDash([13, 9]); g.strokeStyle = AMBER; g.lineWidth = 3.8; line(0, 168, sm.predicted, 168); g.setLineDash([]);
      // animované prvky
      addEl(grEls, 40, 144, GW - 80, 64, 0.20, 0.28, 0);                                // podtitulek
      addEl(grEls, X0 - 4, Y0 - 70, X1 - X0 + 8, 60, 0.24, 0.32, 0);                    // popisky týdnů
      addEl(grEls, X0 - 4, Y0 - 12, xs(168) - X0 + 2, Y1 - Y0 + 13, 0.28, 0.52, 2);     // měřený týden + předpověď (hlava čáry)
      addEl(grEls, xs(168) - 2, Y0 - 12, X1 - xs(168) + 10, Y1 - Y0 + 13, 0.53, 0.66, 2); // výhled vpřed
      // legenda (velká: ≥ 18 px na obrazovce)
      const LY = 790;
      let fsL = 50; font(g, 500, fsL, 'Inter'); g.textAlign = 'left'; g.textBaseline = 'middle';
      const legW = () => 24 + g.measureText('měření senzoru').width + 40 + 62 + g.measureText('předpověď').width + 40 + 62 + g.measureText('výhled').width;
      while (fsL > 40 && legW() > X1 - X0) { fsL -= 1; font(g, 500, fsL, 'Inter'); }
      g.fillStyle = DATA; g.beginPath(); g.arc(X0 + 8, LY, 9, 0, 7); g.fill();
      g.fillStyle = WHITE; g.fillText('měření senzoru', X0 + 24, LY);
      let lx = X0 + 24 + g.measureText('měření senzoru').width + 40;
      g.fillStyle = AMBER; g.fillRect(lx, LY - 3, 48, 6);
      g.fillStyle = WHITE; g.fillText('předpověď', lx + 62, LY);
      lx += 62 + g.measureText('předpověď').width + 40;
      g.fillStyle = AMBER; for (let k = 0; k < 3; k++) g.fillRect(lx + k * 17, LY - 2.5, 11, 5);
      g.fillStyle = WHITE; g.fillText('výhled', lx + 62, LY);
      addEl(grEls, X0 - 12, LY - 36, X1 - X0 + 20, 72, 0.34, 0.44, 0);
    }

    // ---------------- shader ----------------
    const vert = /* glsl */`${head}
      varying vec2 vUv; varying vec3 vW;
      void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
    const frag = /* glsl */`${head}
      uniform sampler2D uTex; uniform vec2 uSize; uniform float uLP; uniform float uInt; uniform float uSeed;
      uniform vec4 uR[${NEL}]; uniform vec4 uT[${NEL}];
      varying vec2 vUv; varying vec3 vW;
      // vzdálenost k obdélníkovému rámu (v canvas px)
      float boxLine(vec2 p, vec2 lo, vec2 hi, float w){ vec2 d = min(p - lo, hi - p); float e = min(d.x, d.y); if (e < -w) return 0.0; float aa = fwidth(e) * 0.8 + 1e-3; return 1.0 - smoothstep(w * 0.5 - aa, w * 0.5 + aa, abs(e)); }
      float rectF(vec2 p, vec2 lo, vec2 hi){ vec2 aa = fwidth(p) * 0.8 + 1e-3; vec2 a = smoothstep(lo - aa, lo + aa, p) * (1.0 - smoothstep(hi - aa, hi + aa, p)); return a.x * a.y; }
      void main(){
        float lp = uLP;
        vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uSize;              // canvas px, y dolů
        vec2 c = abs(vUv - 0.5) * 2.0;
        // otevření panelu: nejdřív vodorovná linka, pak se rozevře do výšky
        float ox = smoothstep(0.0, 0.20, lp), oy = smoothstep(0.08, 0.30, lp) * 0.995 + 0.005 * ox;
        vec2 aa2 = fwidth(c) * 0.8 + 1e-4;
        float inside = (1.0 - smoothstep(ox - aa2.x, ox + aa2.x, c.x)) * (1.0 - smoothstep(oy - aa2.y, oy + aa2.y, c.y));
        if (inside < 0.002) discard;
        float opening = 1.0 - smoothstep(0.26, 0.34, lp);
        // obsah s odhalováním po prvcích
        vec3 tex = texture2D(uTex, vUv, -0.6).rgb;
        float vis = smoothstep(0.22, 0.34, lp); // výchozí: statické prvky (mřížka) s rámem
        float cursor = 0.0, flow = 0.0, boost = 0.0;
        for (int i = 0; i < ${NEL}; i++) {
          vec4 r = uR[i]; vec4 t = uT[i];
          if (t.z < -0.5) continue;
          if (px.x < r.x || px.y < r.y || px.x > r.z || px.y > r.w) continue;
          float e = clamp((lp - t.x) / max(t.y - t.x, 1e-4), 0.0, 1.0);
          if (t.z < 0.5) { // rozsvícení: krátké zablikání + přesvit (čip/uzel "naskočí")
            float fl = mix(step(0.35, hash11(floor(uTime * 24.0) + float(i) * 7.0 + uSeed)), 1.0, smoothstep(0.35, 0.8, e));
            vis = smoothstep(0.0, 1.0, e) * fl;
            boost = 1.3 * pow(sin(3.14159 * e), 2.0);
          } else { // psaní zleva doprava
            float xf = r.x + (r.z - r.x) * e;
            float wrOn = step(0.0005, e) * (1.0 - step(0.9995, e));
            vis = 1.0 - smoothstep(xf - 5.0, xf, px.x);
            float behind = step(px.x, xf);
            if (t.z < 1.5) { // sazba rovnice: kurzor + čerstvý "inkoust" těsně za ním
              cursor = wrOn * (exp(-pow((px.x - xf) / 2.6, 2.0)) + 0.08 * exp(-abs(px.x - xf) / 22.0) * behind);
              boost = wrOn * 1.6 * exp(-(xf - px.x) / 40.0) * behind;
            } else if (t.z < 2.5) { // kreslení čáry grafu: jasná hlava + slabá svislá ryska
              boost = wrOn * (5.0 * exp(-(xf - px.x) / 9.0) + 1.0 * exp(-(xf - px.x) / 60.0)) * behind;
              cursor = wrOn * 0.35 * exp(-pow((px.x - xf) / 1.8, 2.0));
            } else { // tok (bézierovy linky, šipka)
              flow = vis * (0.5 + 0.5 * sin((px.x * 0.03 - uTime * 5.0)));
              boost = wrOn * 3.0 * exp(-(xf - px.x) / 16.0) * behind;
            }
          }
          break;
        }
        vec3 content = tex * vis * (1.0 + 0.9 * flow + boost);
        // rám: tenká azurová linka + výrazné rohové značky
        float fr = boxLine(px, vec2(10.0), uSize - 10.0, 2.4) * 0.6;
        vec2 q = min(px, uSize - px); // vzdálenost k nejbližším okrajům
        float tick = 0.0;
        float L = 70.0;
        tick += step(q.x, 0.0 + 999.0) * rectF(q, vec2(2.0, 2.0), vec2(L, 8.5)) + rectF(q, vec2(2.0, 2.0), vec2(8.5, L));
        // drobné značky na hranách (stupnice)
        float sc = step(fract(px.x / 40.0), 0.06) * rectF(vec2(px.x, q.y), vec2(120.0, 16.0), vec2(uSize.x - 120.0, 24.0)) * 0.35;
        vec3 cy = vec3(${C.COL.data.join(',')});
        // sklo: velmi jemná výplň, vertikální gradient, řádkování, pomalý světelný pás
        float scan = 0.5 + 0.5 * sin(px.y * (TAU / 7.0));
        float sweep = exp(-pow((vUv.y - fract(uTime * 0.11 + uSeed) * 1.6 + 0.3) * 7.0, 2.0));
        vec3 glass = vec3(${C.COL.dataDeep.join(',')}) * 0.22 * (0.7 + 0.6 * vUv.y) * (0.85 + 0.15 * scan) + cy * 0.02 * sweep;
        vec3 col = glass + content * uInt * 1.2 + cy * (fr * 1.4 + tick * 2.4 + sc) * smoothstep(0.0, 0.18, lp);
        col += cy * cursor * 3.2;
        // světelná hrana otevírání
        float edgeY = exp(-pow((c.y - oy) / max(fwidth(c.y) * 2.5, 1e-4), 2.0)) * opening;
        float edgeX = exp(-pow((c.x - ox) / max(fwidth(c.x) * 2.5, 1e-4), 2.0)) * (1.0 - smoothstep(0.14, 0.22, lp));
        col += cy * (edgeY + edgeX) * 3.0;
        col *= inside * fogTransmit(vW);
        // předmultiplikovaná alfa: sklo lehce ztmaví pozadí → text zůstane čitelný nad zářícím hologramem
        float a = inside; // kouřové sklo: plně překryje jasné HDR za sebou (průsvitnost kazila čitelnost: popisky plochy a lampy prosvítaly přes text)
        gl_FragColor = vec4(col, a);
      }`;

    function mkTex(canvas) {
      const t = new THREE.CanvasTexture(canvas);
      t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
      t.anisotropy = Math.min(16, maxAniso); t.needsUpdate = true; return t;
    }

    // rozmístění: navrženo v obrazovce hlavní kamery (1920×1080) → pevné world pozice
    const refCam = new THREE.PerspectiveCamera(35, 16 / 9, 2, 60000);
    refCam.position.set(-1700, 700, 1500); refCam.lookAt(150, 420, -80); refCam.updateMatrixWorld(true);
    const fwd = new THREE.Vector3(); refCam.getWorldDirection(fwd);
    const D = 1500, mPerPx = 2 * D * Math.tan(THREE.MathUtils.degToRad(35 / 2)) / 1080;
    // [canvas, prvky, střed obrazovky px (y shora), šířka px, náklon (rad), seed]
    // dva menší panely: levý x 64–589, pravý x 1341–1836 → střední třetina (640–1280) zůstává volná pro plochu predikce
    const LX = 64, LW = 525, LTOP = 128, RW = 495, RX = 1836 - RW, RTOP = 130;
    const defs = [
      // levá třetina nahoře (nad titulkem vlevo dole), pravá třetina nahoře; střed (indikátor kroků + plocha predikce) volný
      [eqC.c, eqEls, [LX + LW / 2, LTOP + LW / 2 * EH / EW], LW, 0.14, 1.3],
      [grC.c, grEls, [RX + RW / 2, RTOP + RW / 2 * GH / GW], RW, -0.14, 2.7],
    ];
    const panels = defs.map(([cv, list, [sx, sy], wpx, yaw, seed], i) => {
      const ndc = new THREE.Vector3(sx / 1920 * 2 - 1, 1 - sy / 1080 * 2, 0.5).unproject(refCam);
      const dir = ndc.sub(refCam.position).normalize();
      const pos = refCam.position.clone().addScaledVector(dir, D / dir.dot(fwd));
      const wm = wpx * mPerPx, hm = wm * cv.height / cv.width;
      const R = [], T = [];
      for (let k = 0; k < NEL; k++) {
        const e = list[k];
        if (e) { R.push(new THREE.Vector4(e.r[0], e.r[1], e.r[0] + e.r[2], e.r[1] + e.r[3])); T.push(new THREE.Vector4(e.t[0], e.t[1], e.mode, 0)); }
        else { R.push(new THREE.Vector4(0, 0, 0, 0)); T.push(new THREE.Vector4(0, 1, -1, 0)); }
      }
      if (list.length > NEL) console.log('[holo-panels] příliš mnoho prvků', list.length);
      const mat = new THREE.ShaderMaterial({
        uniforms: { ...G, uTex: { value: mkTex(cv) }, uSize: { value: new THREE.Vector2(cv.width, cv.height) }, uLP: { value: 0 }, uInt: { value: 1 }, uSeed: { value: seed }, uR: { value: R }, uT: { value: T } },
        vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide,
        blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      });
      mat.extensions = { derivatives: true };
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wm, hm), mat);
      mesh.position.copy(pos); mesh.renderOrder = 18.5; // až po ploše hologramu (16–18): sklo leží před ní mesh.frustumCulled = false;
      group.add(mesh);
      return { mesh, mat, pos, yaw, hm, wm, nx: sx / 1920 * 2 - 1, ny: 1 - sy / 1080 * 2 };
    });

    // Panely jsou ve world space, ale část polohy (FOLLOW) se odvozuje od aktuální kamery, aby zůstaly
    // v kompozici i při jiné kameře režie; zbytek (1 − FOLLOW) dává skutečnou paralaxu vůči městu.
    const FOLLOW = 0.9, tanRef = Math.tan(THREE.MathUtils.degToRad(35 / 2));
    const _up = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _f = new THREE.Vector3(), _p = new THREE.Vector3();
    // vodicí linky panel → hologram (1 draw call, aditivní, běžící čárky = tok informací)
    const HC = C.HOLO_CENTER, HS = C.HOLO_SIZE;
    const targets = [[HC[0] - HS[0] * 0.12, HC[1] + 20, HC[2] + 120], [HC[0] + HS[0] * 0.36, HC[1] + 80, HC[2] - 60], [HC[0] + HS[0] * 0.30, HC[1] - 30, HC[2] + 80]].map(a => new THREE.Vector3(...a));
    const lpos = new Float32Array(panels.length * 6), lt = new Float32Array(panels.length * 2);
    for (let i = 0; i < panels.length; i++) { lt[i * 2] = 0; lt[i * 2 + 1] = 1; }
    const lgeo = new THREE.BufferGeometry();
    lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3)); lgeo.setAttribute('aT', new THREE.BufferAttribute(lt, 1));
    const lmat = new THREE.ShaderMaterial({
      uniforms: { ...G, uLen: { value: new THREE.Vector3(1, 1, 1) } }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: `${head} attribute float aT; varying float vT; varying vec3 vW; void main(){ vT = aT; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `${head} varying float vT; varying vec3 vW; void main(){
        float dash = smoothstep(0.35, 0.5, fract(vT * 26.0 - uTime * 1.2)) * (1.0 - smoothstep(0.75, 0.9, fract(vT * 26.0 - uTime * 1.2)));
        vec3 cy = vec3(${C.COL.data.join(',')});
        gl_FragColor = vec4(cy * (0.25 + 1.1 * dash) * (1.0 - 0.55 * vT) * fogTransmit(vW), 1.0); }`,
    });
    const lines = new THREE.LineSegments(lgeo, lmat); lines.renderOrder = 16; lines.frustumCulled = false; group.add(lines);
    const _a = new THREE.Vector3();
    const rects = panels.map(() => null);
    return {
      group,
      update(p, ctx) {
        const P = p.panels ?? 0;
        group.visible = P > 0.0005;
        if (!group.visible) return;
        const cam = ctx.camera.position;
        ctx.camera.getWorldDirection(_f);
        const sc = util.lerp(1, Math.tan(THREE.MathUtils.degToRad(ctx.camera.fov / 2)) / tanRef, FOLLOW);
        panels.forEach((pn, i) => {
          const lp = util.stagger(P, i, panels.length, 0.55);
          pn.mesh.visible = lp > 0.0005;
          if (!pn.mesh.visible) { rects[i] = null; return; }
          pn.mat.uniforms.uLP.value = lp;
          // jemné vznášení + natočení ke kameře s náklonem (paralaxa)
          const bob = Math.sin(p.t * 0.6 + i * 2.1) * 4.0;
          _v.set(pn.nx, pn.ny, 0.5).unproject(ctx.camera).sub(cam).normalize();
          _p.copy(cam).addScaledVector(_v, D / Math.max(0.2, _v.dot(_f)));
          pn.mesh.position.copy(pn.pos).lerp(_p, FOLLOW);
          pn.mesh.position.y += bob - (1 - util.ease.outCubic(Math.min(1, lp * 2.5))) * 40;
          pn.mesh.scale.setScalar(sc);
          // rovnoběžně s rovinou kamery (hrany zůstanou vodorovné) + mírný náklon dovnitř
          pn.mesh.quaternion.copy(ctx.camera.quaternion);
          pn.mesh.rotateY(pn.yaw);
          pn.mesh.rotateX(Math.sin(p.t * 0.4 + i) * 0.01);
          // vodicí linka z vnitřní hrany panelu k hologramu
          pn.mesh.updateMatrixWorld(true);
          // obdélník panelu v overlay px (1920×1080, y nahoru) pro kontrolu kompozice (tools: window.__holoRects)
          let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          for (let k = 0; k < 4; k++) {
            _a.set((k & 1 ? 0.5 : -0.5) * pn.wm, (k & 2 ? 0.5 : -0.5) * pn.hm, 0).applyMatrix4(pn.mesh.matrixWorld).project(ctx.camera);
            const ox = (_a.x + 1) * 960, oy = (_a.y + 1) * 540;
            x0 = Math.min(x0, ox); x1 = Math.max(x1, ox); y0 = Math.min(y0, oy); y1 = Math.max(y1, oy);
          }
          rects[i] = [Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1)];
          _a.set((i === 0 ? 0.5 : -0.5) * pn.wm, (i === 0 ? -0.1 : 0) * pn.hm, 0).applyMatrix4(pn.mesh.matrixWorld);
          const grow = util.ease.inOutCubic(util.clamp((lp - 0.3) / 0.35));
          _p.copy(_a).lerp(targets[i], grow);
          lpos.set([_a.x, _a.y, _a.z, _p.x, _p.y, _p.z], i * 6);
        });
        if (typeof window !== 'undefined') window.__holoRects = { t: p.t, rects: rects.slice() };
        for (let i = 0; i < panels.length; i++) if (!panels[i].mesh.visible) lpos.fill(0, i * 6, i * 6 + 6);
        lgeo.attributes.position.needsUpdate = true;
      },
    };
  },
};
