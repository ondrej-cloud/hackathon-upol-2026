// Voda: Morava, Mlynsky potok, rybniky. Jedna slouceny mesh (polygony + stuhy car + brehovy prouzek), jeden draw call.
// Cista funkce parametru: zadny stav, vse z uTime / globalnich uniformu.
export default {
  name: 'water',
  async create(ctx) {
    const { THREE, G, glsl, C } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const W = (await ctx.load('nature')).water;
    const Y = 0.03;
    const pos = [], flow = [], bank = [], idx = [];

    // proudeni: nejblizsi segment reky/potoka/kanalu (smer po proudu = poradi bodu)
    const segs = [];
    for (const l of W.lines) for (let i = 0; i + 3 < l.p.length; i += 2) {
      const ax = l.p[i], az = l.p[i + 1], bx = l.p[i + 2], bz = l.p[i + 3], L = Math.hypot(bx - ax, bz - az) || 1;
      segs.push([ax, az, bx, bz, (bx - ax) / L, (bz - az) / L, l.k === 'canal' ? 0.7 : l.k === 'river' ? 1 : 0.8]);
    }
    const flowAt = (x, z) => {
      let best = 1e12, f = [0, 0, 0];
      for (const s of segs) {
        const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1)));
        const d = (x - s[0] - dx * t) ** 2 + (z - s[1] - dz * t) ** 2;
        if (d < best) { best = d; f = [s[4], s[5], s[6]]; }
      }
      return best < 260 * 260 ? f : [0, 0, 0];
    };
    const flowCache = new Map();
    const getFlow = (x, z) => { const k = Math.round(x / 8) + ',' + Math.round(z / 8); let f = flowCache.get(k); if (!f) { f = flowAt(x, z); flowCache.set(k, f); } return f; };
    const addV = (x, z, b) => { const f = getFlow(x, z); pos.push(x, Y, z); flow.push(f[0] * f[2], f[1] * f[2]); bank.push(b); return pos.length / 3 - 1; };
    const area = (r) => { let s = 0; for (let i = 0, n = r.length / 2; i < n; i++) { const j = (i + 1) % n; s += r[2 * i] * r[2 * j + 1] - r[2 * j] * r[2 * i + 1]; } return s / 2; };
    const clean = (r) => { const o = []; const n = r.length / 2; for (let i = 0; i < n; i++) { const x = r[2 * i], z = r[2 * i + 1]; if (n > 1 && i === n - 1 && x === r[0] && z === r[1]) continue; o.push(x, z); } return o; };

    // brehovy prouzek podel kruhu (smerem dovnitr vody); sgn = +1 vnejsi kruh, -1 diry
    const ribbonRing = (r, sgn) => {
      const n = r.length / 2; if (n < 3) return;
      const a = Math.sign(area(r)) * sgn;
      const base = pos.length / 3;
      for (let i = 0; i < n; i++) {
        const p = (i + n - 1) % n, q = (i + 1) % n;
        let tx = r[2 * q] - r[2 * p], tz = r[2 * q + 1] - r[2 * p + 1]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
        const nx = -tz * a, nz = tx * a, w = 2.2;
        addV(r[2 * i], r[2 * i + 1], 0); addV(r[2 * i] + nx * w, r[2 * i + 1] + nz * w, 1);
      }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, a0 = base + 2 * i, b0 = base + 2 * j; idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); }
    };

    for (const poly of W.polys) {
      const outer = clean(poly.p); if (outer.length < 6) continue;
      const holes = (poly.holes || []).map(clean).filter((h) => h.length >= 6);
      const toV = (r) => { const v = []; for (let i = 0; i < r.length; i += 2) v.push(new THREE.Vector2(r[i], r[i + 1])); return v; };
      const oc = toV(outer), hc = holes.map(toV);
      const tris = THREE.ShapeUtils.triangulateShape(oc, hc);
      const all = oc.concat(...hc), base = pos.length / 3;
      for (const v of all) addV(v.x, v.y, 1);
      for (const t of tris) idx.push(base + t[0], base + t[2], base + t[1]);
      ribbonRing(outer, 1); for (const h of holes) ribbonRing(h, -1);
    }
    // cary bez polygonu: stuhy sirky w, okraje = breh
    for (const l of W.lines) {
      const n = l.p.length / 2; if (n < 2) continue;
      const base = pos.length / 3, hw = Math.max(l.w, 1.5) / 2;
      for (let i = 0; i < n; i++) {
        const p = Math.max(i - 1, 0), q = Math.min(i + 1, n - 1);
        let tx = l.p[2 * q] - l.p[2 * p], tz = l.p[2 * q + 1] - l.p[2 * p + 1]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
        const x = l.p[2 * i], z = l.p[2 * i + 1];
        addV(x - tz * hw, z + tx * hw, 0.0); addV(x, z, 1); addV(x + tz * hw, z - tx * hw, 0.0);
      }
      for (let i = 0; i < n - 1; i++) { const a = base + 3 * i, b = a + 3; idx.push(a, a + 1, b, b, a + 1, b + 1, a + 1, a + 2, b + 1, b + 1, a + 2, b + 2); }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aFlow', new THREE.Float32BufferAttribute(flow, 2));
    geo.setAttribute('aBank', new THREE.Float32BufferAttribute(bank, 1));
    geo.setIndex(new THREE.Uint32BufferAttribute(idx, 1));
    geo.computeBoundingSphere();

    const mat = new THREE.ShaderMaterial({
      uniforms: { ...G, uLight: { value: new THREE.Vector3(...C.COL.light) }, uData: { value: new THREE.Vector3(...C.COL.data) } },
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
      vertexShader: `${head}
        attribute vec2 aFlow; attribute float aBank; varying vec3 vW; varying vec2 vF; varying float vB;
        void main(){ vW = position; vF = aFlow; vB = aBank; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `${head}
        uniform vec3 uLight; uniform vec3 uData;
        varying vec3 vW; varying vec2 vF; varying float vB;
        // vyska vlnek: filtrovane (fwidth) vrstvy sumu nataazene po smeru proudu
        float ripple(vec2 p, vec2 f, float fw, float t){
          float fl = length(f); vec2 d = fl > 0.02 ? f / fl : vec2(0.7, 0.7); vec2 q = vec2(-d.y, d.x);
          float sp = fl > 0.02 ? 1.0 : 0.12;
          vec2 c = vec2(dot(p, d) - t * 1.1 * sp, dot(p, q));
          float h = 0.0, amp = 1.0, sc = 0.18;
          for (int i = 0; i < 4; i++) {
            float lam = 1.0 / sc;
            float k = 1.0 - smoothstep(0.35 * lam, 0.9 * lam, fw);
            vec2 cc = vec2(c.x * 0.55, c.y) * sc + vec2(float(i) * 7.3, float(i) * 3.1);
            cc.x -= t * 0.05 * sp * float(i);
            h += amp * k * (vnoise(cc) - 0.5);
            sc *= 2.15; amp *= 0.52; c = vec2(c.x * 0.97 + c.y * 0.24, c.y * 0.97 - c.x * 0.24);
          }
          return h;
        }
        void main(){
          float m = revealMask(vW.xz); if (m < 0.003) discard;
          vec3 V = normalize(uCamPos - vW); vec2 p = vW.xz;
          float fw = length(fwidth(p));
          float t = uTime;
          float e = max(0.15, fw * 0.8);
          float h0 = ripple(p, vF, fw, t), hx = ripple(p + vec2(e, 0.0), vF, fw, t), hz = ripple(p + vec2(0.0, e), vF, fw, t);
          float k = 0.55 * (1.0 - smoothstep(0.5, 6.0, fw));
          vec3 N = normalize(vec3(-(hx - h0) / e * k, 1.0, -(hz - h0) / e * k));
          float cosT = clamp(dot(N, V), 0.0, 1.0);
          float F = 0.02 + 0.98 * pow(1.0 - cosT, 5.0);
          // opticky "lesk": z velke vysky je Fresnel maly, proto si pridame siroky odraz horizontu/mesta
          float gl = pow(1.0 - cosT, 2.5);
          float Fe = clamp(F + 0.05 + 0.50 * gl + 0.25 * uDaylight, 0.0, 0.85);
          vec3 R = reflect(-V, N); R.y = abs(R.y);
          vec3 zen = uFogColor * vec3(0.18, 0.22, 0.35) + vec3(0.0006, 0.001, 0.002);
          vec3 hor = uFogColor * (1.0 + 1.6 * uDaylight) + vec3(0.012, 0.02, 0.036);
          vec3 sky = mix(hor, zen + vec3(0.003, 0.006, 0.012), pow(sat(R.y), 0.45));
          float night = uLampsOn * lampNight(uSimHour);
          float cityAmt = night * mix(1.0, 0.78, uDim);
          float lowF = 0.55 + 0.45 * vnoise(p * 0.02 + vec2(t * 0.01, 0.0));
          // mekky odraz osvetleneho mesta (teply, nizky jas), po cele hladine
          sky += uLight * 0.028 * cityAmt * pow(1.0 - sat(R.y), 2.0) * lowF;
          vec3 sd = normalize(vec3(uSunDir.x, abs(uSunDir.y) * 0.25 + 0.03, uSunDir.z));
          float sunA = pow(max(dot(R, sd), 0.0), 6.0);
          sky += uLight * sunA * 0.9 * smoothstep(0.02, 0.35, uDaylight);
          vec3 col = vec3(0.003, 0.0045, 0.0075) * (0.6 + 2.4 * uDaylight) + sky * Fe;
          // jiskry odrazu svetel mesta (bunecne; pri bunkach pod pixelem prechod na jemny lesk)
          float cs = 1.6; float fs = length(vF) > 0.02 ? 1.0 : 0.0;
          vec2 cp = (p - vF * t * 0.5 * fs) / cs;
          vec2 id = floor(cp), fr = fract(cp) - 0.5;
          float spark = 0.0;
          for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
            vec2 g = id + vec2(float(i), float(j));
            float h1 = hash12(g), h2 = hash12(g + 17.7);
            vec2 o = (hash22(g + 3.3) - 0.5) * 0.6 + vec2(float(i), float(j)) - fr;
            float tw = 0.5 + 0.5 * sin(t * (2.0 + h2 * 5.0) + h1 * TAU);
            float on = step(0.78, h1) * tw * tw * tw;
            float rad = 0.06 + 0.07 * h2;
            spark += on * exp(-dot(o, o) / (rad * rad));
          }
          float aa = smoothstep(0.35, 1.2, fw / cs);
          // z dalky: stabilni, pomalu se menici teply lesk misto jednotlivych jisker
          float far = 0.55 * (0.5 + vnoise(p * 0.09 + t * 0.15)) * (0.5 + vnoise(p * 0.031 - t * 0.07));
          spark = mix(spark, 0.045 * far, aa);
          float catchL = 0.35 + 0.65 * sat(length(vec2(hx - h0, hz - h0)) / e * 1.5);
          catchL = mix(catchL, 1.0, aa);
          float sparkLevel = cityAmt * (0.4 + 0.6 * pow(1.0 - cosT, 1.5));
          vec3 glint = uLight * spark * catchL * sparkLevel * 4.0 + vec3(1.0, 0.85, 0.6) * spark * spark * 0.3 * sparkLevel * (1.0 - aa);
          col += min(glint, vec3(1.8));
          // svetlejsi breh: odraz lamp podel nabrezi
          float edge = 1.0 - smoothstep(0.0, 0.75, vB);
          col += mix(vec3(0.01, 0.015, 0.02), uLight * 0.06, cityAmt) * edge * edge * (0.5 + 0.5 * lowF);
          col += uData * revealFront(vW.xz) * 2.0;
          col *= m;
          gl_FragColor = vec4(applyFog(col, vW), 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.name = 'water';
    ctx.scene.add(mesh);
    return { mesh, tris: idx.length / 3, update(p) { mesh.visible = !(p.reveal < 0); } };
  },
};
