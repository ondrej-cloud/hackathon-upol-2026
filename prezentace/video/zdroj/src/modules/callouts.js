// KROK 3 · ROZPIS: prosté popisky u skutečných ulic (ctx.project.streets) – styl prezentace týmu:
// žádné rámečky, karty ani kroužky. Jen tečka na ulici, tenká vodicí čára a dva řádky textu (název + „tlumit od …“).
// Overlay prostor 1920×1080 (y nahoru). Rozmístění je čistá funkce aktuální kamery a p (žádný uložený stav):
// text 110–170 px nad kotvou, posun vlevo/vpravo do bezpečné plochy, překryvy řeší deterministicky priorita (první = největší).
// Čísla: jen hodiny rozpisu (ztlumitOd).

const MAX_Q = 32;                                          // quady dynamického meshe (čáry + tečky)
const SAFE = { x0: 150, x1: 1770, y0: 360, y1: 940 };     // bezpečná plocha pro textové bloky
const GAP = 14;                                            // minimální mezera mezi bloky

// Pořadí = priorita. Jméno v popisku je čisté (bez čísel profilů).
const PICKS = [
  { test: (s) => /17\.?\s*listopadu/.test(s.profil || ''), label: 'Třída 17. listopadu', note: 'tady jsme', big: true },
  { test: (s) => s.name === 'Lazecká', label: 'Lazecká' },
  { test: (s) => s.name === 'Havlíčkova', label: 'Havlíčkova' },
  { test: (s) => s.name === 'Polská' && s.profil === 'Polská', label: 'Polská' },
  { test: (s) => /Míru/.test(s.profil || ''), label: 'Třída Míru' },
];

export default {
  name: 'callouts',
  async create(ctx) {
    const { THREE, C, util } = ctx;
    const { clamp, smooth, stagger, seg, lerp } = util;
    const FONT = ctx.text.FONTS.ui;
    const streets = (ctx.project && ctx.project.streets) || [];

    // ---------- výběr ulic ----------
    const chosen = [];
    for (const pk of PICKS) {
      let best = null;
      for (const s of streets) if (s.ztlumitOd != null && s.ztlumitOd >= 18 && pk.test(s) && (!best || (s.autDen || 0) > (best.autDen || 0))) best = s;
      if (best) chosen.push({ ...best, label: pk.label, note: pk.note || '', big: !!pk.big });
    }
    const N = chosen.length;

    const group = new THREE.Group(); group.name = 'callouts'; group.visible = false; ctx.overlay.scene.add(group);

    // ---------- textový blok (1 canvas = název + „tlumit od“ [+ „tady jsme“]) ----------
    const S = 2;
    function blockTexture(s) {
      const k = s.big ? 1.25 : 1;
      const rows = [
        { t: s.label, w: 700, px: 40 * k, ls: -0.02, col: C.CSS.white, gapB: 6 * k },
        { t: 'tlumit od ' + s.ztlumitOd + ':00', w: 600, px: 32 * k, ls: -0.012, col: C.CSS.light, gapB: 4 * k },
      ];
      if (s.note) rows.push({ t: s.note, w: 500, px: 26 * k, ls: -0.012, col: C.CSS.white, alpha: 0.8, gapB: 0 });
      const pad = 18;                                      // místo pro stín písma
      const c = document.createElement('canvas'), g = c.getContext('2d');
      const setF = (r) => { g.font = `${r.w} ${r.px * S}px "${FONT}"`; if ('letterSpacing' in g) g.letterSpacing = (r.ls * r.px * S) + 'px'; };
      let wMax = 0, hTot = 0;
      for (const r of rows) { setF(r); wMax = Math.max(wMax, g.measureText(r.t).width / S); r.lh = r.px * 1.12; hTot += r.lh + r.gapB; }
      const W = Math.ceil(wMax + pad * 2), H = Math.ceil(hTot + pad * 2);
      c.width = W * S; c.height = H * S;
      g.textBaseline = 'middle'; g.textAlign = 'left';
      let y = pad;
      for (const r of rows) {
        setF(r);
        const yy = (y + r.lh * 0.52) * S;
        // měkký stín písma (čitelnost nad jasným městem), pak čistý glyf
        g.save(); g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 14 * S; g.shadowOffsetY = 1 * S;
        g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillText(r.t, pad * S, yy); g.restore();
        g.globalAlpha = r.alpha ?? 1; g.fillStyle = r.col; g.fillText(r.t, pad * S, yy); g.globalAlpha = 1;
        y += r.lh + r.gapB;
      }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
      return { tex, W, H, pad, tw: Math.ceil(wMax), th: Math.ceil(hTot) };
    }

    // měkká tmavá clona za textem: bez hrany (široké pírko), nečte se jako panel
    const scrimFS = `uniform vec2 uSize; uniform float uA; uniform vec3 uCol; varying vec2 vUv;
      void main(){
        vec2 q = (vUv - 0.5) * uSize;                    // px od středu
        vec2 hb = uSize * 0.5 - vec2(70.0, 58.0);        // vnitřní jádro
        vec2 d = max(abs(q) - hb, 0.0);
        float r = length(d) / 64.0;                       // 0 v jádru → 1 na okraji quadu
        float a = exp(-r * r * 3.2) * (1.0 - smoothstep(0.75, 1.0, r));
        gl_FragColor = vec4(uCol * a * uA, a * uA);
      }`;
    const pageCol = new THREE.Color(C.CSS.page);
    const labels = chosen.map((s) => {
      const b = blockTexture(s);
      const tgeo = new THREE.PlaneGeometry(b.W, b.H); tgeo.translate(b.W / 2, b.H / 2, 0);   // původ = levý dolní roh canvasu
      const tmat = new THREE.MeshBasicMaterial({ map: b.tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 });
      const text = new THREE.Mesh(tgeo, tmat); text.frustumCulled = false; text.renderOrder = 62; text.visible = false; group.add(text);
      const SW = b.tw + 150, SH = b.th + 130;
      const sgeo = new THREE.PlaneGeometry(SW, SH);
      const smat = new THREE.ShaderMaterial({
        uniforms: { uSize: { value: new THREE.Vector2(SW, SH) }, uA: { value: 0 }, uCol: { value: pageCol } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: scrimFS, transparent: true, premultipliedAlpha: true, blending: THREE.NormalBlending, depthTest: false, depthWrite: false,
      });
      const scrim = new THREE.Mesh(sgeo, smat); scrim.frustumCulled = false; scrim.renderOrder = 58; scrim.visible = false; group.add(scrim);
      return { s, b, text, scrim, w: b.tw, h: b.th };
    });

    // ---------- tečky + vodicí čáry (jeden dynamický mesh) ----------
    const qPos = new Float32Array(MAX_Q * 12), qUv = new Float32Array(MAX_Q * 8), qD = new Float32Array(MAX_Q * 16), qC = new Float32Array(MAX_Q * 12);
    const qIdx = new Uint16Array(MAX_Q * 6);
    for (let q = 0; q < MAX_Q; q++) { const b = q * 4; qIdx.set([b, b + 1, b + 2, b, b + 2, b + 3], q * 6); }
    const lgeo = new THREE.BufferGeometry();
    const mk = (arr, n) => new THREE.BufferAttribute(arr, n).setUsage(THREE.DynamicDrawUsage);
    const aPos = mk(qPos, 3), aUv = mk(qUv, 2), aD = mk(qD, 4), aC = mk(qC, 3);
    lgeo.setAttribute('position', aPos); lgeo.setAttribute('uv', aUv); lgeo.setAttribute('aD', aD); lgeo.setAttribute('aC', aC); lgeo.setIndex(new THREE.BufferAttribute(qIdx, 1));
    // aD = (mode, p1, p2, alpha): mode 0 úsečka (uv.y = px napříč, p1..p2 AA přechod), 2 plná tečka (p1 = poloměr, p2 = poloměr quadu)
    const lmat = new THREE.ShaderMaterial({
      vertexShader: `attribute vec4 aD; attribute vec3 aC; varying vec2 vUv; varying vec4 vD; varying vec3 vC;
        void main(){ vUv = uv; vD = aD; vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vUv; varying vec4 vD; varying vec3 vC;
        void main(){
          float a;
          if (vD.x < 0.5) a = 1.0 - smoothstep(vD.y, vD.z, abs(vUv.y));
          else { float r = length(vUv) * vD.z; a = 1.0 - smoothstep(vD.y - 0.7, vD.y + 0.7, r); }
          a *= vD.w;
          gl_FragColor = vec4(vC * a, a);
        }`,
      transparent: true, premultipliedAlpha: true, blending: THREE.NormalBlending, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    });
    const marks = new THREE.Mesh(lgeo, lmat); marks.frustumCulled = false; marks.renderOrder = 60; marks.visible = false; group.add(marks);
    const cWhite = new THREE.Color(C.CSS.white), cLight = new THREE.Color(C.CSS.light);
    const colW = [cWhite.r, cWhite.g, cWhite.b], colL = [cLight.r, cLight.g, cLight.b], colK = [0, 0, 0];

    let nq = 0;
    const put = (b, x, y, u, v, d, c) => { qPos[b * 3] = x; qPos[b * 3 + 1] = y; qPos[b * 3 + 2] = 0; qUv[b * 2] = u; qUv[b * 2 + 1] = v; qD.set(d, b * 4); qC.set(c, b * 3); };
    function quadLine(x0, y0, x1, y1, wpx, alpha, col) {
      if (nq >= MAX_Q || alpha <= 0.002) return; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return;
      const hw = wpx * 0.5 + 1.0, nx = -dy / L * hw, ny = dx / L * hw, b = nq * 4, d = [0, wpx * 0.5 - 0.5, wpx * 0.5 + 0.5, alpha];
      put(b, x0 + nx, y0 + ny, 0, hw, d, col); put(b + 1, x1 + nx, y1 + ny, 1, hw, d, col); put(b + 2, x1 - nx, y1 - ny, 1, -hw, d, col); put(b + 3, x0 - nx, y0 - ny, 0, -hw, d, col);
      nq++;
    }
    function quadDot(x, y, r, alpha, col) {
      if (nq >= MAX_Q || alpha <= 0.002 || r <= 0.05) return; const R = r + 2, b = nq * 4, d = [2, r, R, alpha];
      put(b, x - R, y - R, -1, -1, d, col); put(b + 1, x + R, y - R, 1, -1, d, col); put(b + 2, x + R, y + R, 1, 1, d, col); put(b + 3, x - R, y + R, -1, 1, d, col);
      nq++;
    }

    // ---------- rozmístění (čistá funkce kotev) ----------
    const overlap = (a, b) => a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP;
    function place(ax, ay, w, h, rise, placed, dots) {
      // kandidáti: vpravo / vlevo od kotvy, výška rise nad kotvou a dál nahoru (pak níž); první bez překryvu vyhrává.
      // 1. průchod: nepřekrýt jiné bloky ani tečky kotev; 2. průchod: jen bloky.
      const right = ax + 26, left = ax - 26 - w;
      const sides = ax < 960 ? [right, left] : [left, right];
      const cands = [];
      for (const dy of [0, 1, 2, 3, 4, 5]) for (const sx of sides) cands.push({ x: sx, y: ay + rise + dy * 56 });
      for (const dy of [-1, -2, -3]) for (const sx of sides) cands.push({ x: sx, y: ay + rise + dy * 56 });
      let best = null;
      for (let pass = 0; pass < 2 && !best; pass++) for (const c of cands) {
        const r = { x: clamp(c.x, SAFE.x0, SAFE.x1 - w), y: clamp(c.y, SAFE.y0, SAFE.y1 - h), w, h };
        if (placed.some((q) => overlap(r, q))) continue;
        if (pass === 0 && dots.some((d) => d.x > r.x - 18 && d.x < r.x + w + 18 && d.y > r.y - 18 && d.y < r.y + h + 18)) continue;
        best = r; break;
      }
      if (!best) best = { x: clamp(sides[0], SAFE.x0, SAFE.x1 - w), y: clamp(ay + rise, SAFE.y0, SAFE.y1 - h), w, h, clash: true };
      return best;
    }

    const tmp = new THREE.Vector3();

    function update(p, ctx2) {
      const P = clamp(p.callouts ?? 0);
      if (P <= 0.0005 || N === 0) { group.visible = false; return; }
      group.visible = true;
      const cam = ctx2.camera; cam.updateMatrixWorld();
      const exitFade = smooth(P / 0.35);          // odchod: krátké společné zeslabení (spolu s kaskádou)
      nq = 0;
      const placed = [];
      // 1) promítnutí všech kotev (x, 6, z); na obrazovce plynule mizí u okrajů (60 px pásmo), za kamerou zmizí
      const anc = labels.map((Lb) => {
        tmp.set(Lb.s.x, 6, Lb.s.z).applyMatrix4(cam.matrixWorldInverse);
        const front = smooth((-tmp.z - 4) / 60);
        tmp.applyMatrix4(cam.projectionMatrix);
        const x = (tmp.x * 0.5 + 0.5) * 1920, y = (tmp.y * 0.5 + 0.5) * 1080;
        const inX = Math.min(x - 20, 1900 - x), inY = Math.min(y - 20, 1060 - y);
        return { x, y, on: front > 0 ? front * smooth(inX / 60) * smooth(inY / 60) : 0 };
      });
      const dots = anc.filter((a) => a.on > 0.002);
      // 2) bloky v pořadí priority
      for (let i = 0; i < N; i++) {
        const Lb = labels[i], s = Lb.s;
        const ax = anc[i].x, ay = anc[i].y, onScr = anc[i].on;
        const L = stagger(P, i, N, 0.45);
        const dot = smooth(seg(L, 0.0, 0.22)), lead = smooth(seg(L, 0.15, 0.52)), txt = smooth(seg(L, 0.45, 0.9));
        const vis = onScr * exitFade;
        if (vis <= 0.002 || dot <= 0) { Lb.text.visible = false; Lb.scrim.visible = false; continue; }
        // textový blok: 110–170 px nad kotvou (velký o něco výš)
        const rise = s.big ? 150 : 120;
        const r = place(ax, ay, Lb.w, Lb.h, rise, placed, dots);
        placed.push(r);
        // konec vodicí čáry: blok nad kotvou → pod jeho dolní roh; pod kotvou → nad horní roh; vedle → k boční hraně
        const textLeft = r.x + Lb.w / 2 > ax;      // blok vpravo od kotvy → čára vede k jeho levé hraně
        let ex = textLeft ? r.x + 2 : r.x + Lb.w - 2, ey;
        if (r.y >= ay + 16) ey = r.y - 8;
        else if (r.y + Lb.h <= ay - 16) ey = r.y + Lb.h + 8;
        else { ex = textLeft ? r.x - 12 : r.x + Lb.w + 12; ey = clamp(ay, r.y + 12, r.y + Lb.h - 12); }
        // tečka
        const big = s.big ? 1.25 : 1;
        quadDot(ax, ay, 5 * big * (0.4 + 0.6 * dot), vis * dot, colL);
        // vodicí čára (kreslí se od tečky)
        if (lead > 0) {
          const dx = ex - ax, dy = ey - ay, l = Math.hypot(dx, dy) || 1, o = Math.min(10 * big, l * 0.4);
          const x0 = ax + dx / l * o, y0 = ay + dy / l * o;
          const x1 = lerp(x0, ex, lead), y1 = lerp(y0, ey, lead);
          quadLine(x0, y0, x1, y1, 4.5, vis * 0.3, colK);     // měkký tmavý podklad (čitelnost nad jasným hologramem)
          quadLine(x0, y0, x1, y1, 1.5, vis * 0.6, colW);
        }
        // text: zarovnání podle strany, zvedá se o 10 px
        const tvis = vis * txt;
        Lb.text.visible = Lb.scrim.visible = tvis > 0.002;
        const pad = Lb.b.pad, rise2 = (1 - txt) * -10;
        Lb.text.position.set(r.x - pad, r.y - pad + rise2, 0);
        Lb.text.material.opacity = tvis;
        Lb.scrim.position.set(r.x + Lb.w / 2, r.y + Lb.h / 2 + rise2, 0);
        Lb.scrim.material.uniforms.uA.value = 0.7 * tvis;
      }
      for (let q = nq; q < MAX_Q; q++) for (let k = 0; k < 4; k++) { const b = q * 4 + k; qPos[b * 3] = qPos[b * 3 + 1] = 0; }
      aPos.needsUpdate = aUv.needsUpdate = aD.needsUpdate = aC.needsUpdate = true;
      lgeo.setDrawRange(0, nq * 6);
      marks.visible = nq > 0;
    }

    return { group, streets: chosen, update };
  },
};
