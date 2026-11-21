// Pouliční lampy – HLAVNÍ OBJEKT FILMU. 12 455 lamp z data/lamps.json, vše instancované.
//  draw calls: 1) stožáry typ 0 (ocelový stožár + oblouková výložník + ploché LED svítidlo)
//              2) historické litinové lucerny (kind 1, 4,6 m)
//              2b) skutečné vysoké lampy třídy 17. listopadu (kind 1, 10,5 m, obloukový výložník) – interní typ 2
//              2c) nízké chodníkové lampy s plochou LED hlavou (kind 2, 5,5 m) – interní typ 3
//                  (typy 2/3: detailní geometrie, měkká čočka, unášená mlha v kuželu pod lampou)
//              3) halo/sprite svítidla (min. ~1.6 px → i z 3 km čitelný bod)   renderOrder 10
//              4) světelné louže na zemi y = 0.12                               renderOrder 5
//              5) objemový kužel v oparu (jen zblízka)                          renderOrder 10
//              6) odlesk na mokrém asfaltu směrem ke kameře                     renderOrder 5
// Jas všeho = lampBrightness(cls, seed) * revealMask(xz) (× krátké probliknutí při zapálení).
// Hardware se kreslí jen do ~950 m od kamery: instance se každý snímek deterministicky zkompaktují na CPU
// (čistá funkce pozice kamery) → trojúhelníky stojí jen blízké lampy.

const HREF0 = 10.0;   // referenční výška stožáru typu 0, ke které je postavená geometrie
const REACH = 1.95;   // vyložení svítidla od osy stožáru [m]
const HW_DIST = 950;  // dosah hardwaru [m]
// skutečné lampy třídy 17. listopadu (fotky 20261121_1549–1551): světle šedý pozinkovaný kuželový stožár 10,5 m,
// dlouhý oblouk výložníku nad vozovku, ploché svítidlo mírně skloněné nahoru; nízké chodníkové lampy 5,5 m s plochou LED hlavou
const H_TALL = 10.5, H_PATH = 5.5;
// fotky 154855/154947: štíhlý stožár, těsně pod vrcholem plynulý oblouk (malý poloměr), pak dlouhý rovný
// výložník mírně stoupající nad vozovku, na konci malé ploché obdélníkové LED svítidlo
// oblouk: začíná svisle ve výšce ARC_Y0, kruh o poloměru ARC_R, končí po ARC_A rad (výložník 0.28 rad nad vodorovnou)
const ARC_Y0 = 9.05, ARC_R = 0.70, ARC_A = Math.PI / 2 - 0.28, BOOM = 1.55, HEAD_TILT = 0.10;
const ARC_X1 = ARC_R * (1 - Math.cos(ARC_A)), ARC_Y1 = ARC_Y0 + ARC_R * Math.sin(ARC_A);
const BOOM_X = ARC_X1 + BOOM * Math.sin(ARC_A), BOOM_Y = ARC_Y1 + BOOM * Math.cos(ARC_A);
// lokální souřadnice hlavy (x podél hlavy od konce výložníku, y nahoru) → stožárové souřadnice
const headXf = (x, y) => [BOOM_X + x * Math.cos(HEAD_TILT) - y * Math.sin(HEAD_TILT), BOOM_Y + x * Math.sin(HEAD_TILT) + y * Math.cos(HEAD_TILT)];
const TALL_E = headXf(0.29, -0.075);          // střed čočky = zářič (reach, y)
const PATH_E = [0.20, H_PATH - 0.012];         // střed LED panelu nízké lampy (pod plochou hlavou)

export default {
  name: 'streetlights',
  async create(ctx) {
    const { THREE, G, C, glsl } = ctx;
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;
    const L = await ctx.load('lamps');
    const N = L.length;
    const group = new THREE.Group(); group.name = 'streetlights'; ctx.scene.add(group);
    const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

    // ---------- per-instance data: iA = (x, z, h, idHash), iB = (dirX, dirZ, cls, seed), iT = type ----------
    const A = new Float32Array(N * 4), B = new Float32Array(N * 4), T = new Float32Array(N);
    const rnd = ctx.util.rng(7331);
    for (let i = 0; i < N; i++) {
      const l = L[i];
      // internal hardware type: 0 generic road luminaire · 1 historic lantern (kind 1, < 8 m)
      // 2 real tall lamp of třída 17. listopadu (kind 1, 10.5 m, arched arm) · 3 low path lamp with flat LED head (kind 2)
      const k = l[7] | 0;
      const t = k === 2 ? 3 : k === 1 ? (l[2] >= 8 ? 2 : 1) : 0;
      A[i * 4] = l[0]; A[i * 4 + 1] = l[1]; A[i * 4 + 2] = t === 1 ? 4.6 : t === 2 ? H_TALL : t === 3 ? H_PATH : l[2]; A[i * 4 + 3] = rnd();
      B[i * 4] = l[3]; B[i * 4 + 1] = l[4]; B[i * 4 + 2] = l[5]; B[i * 4 + 3] = l[6];
      T[i] = t;
    }

    // ---------- shared GLSL: lamp geometry helpers ----------
    const LAMP_GLSL = /* glsl */`
      // emitter position (world) for an instance
      vec3 lampEmitter(vec4 a, vec4 b, float type){
        if (type > 2.5) return vec3(a.x + b.x * ${PATH_E[0].toFixed(3)}, ${PATH_E[1].toFixed(3)}, a.y + b.y * ${PATH_E[0].toFixed(3)});
        if (type > 1.5) return vec3(a.x + b.x * ${TALL_E[0].toFixed(3)}, ${TALL_E[1].toFixed(3)}, a.y + b.y * ${TALL_E[0].toFixed(3)});
        if (type > 0.5) return vec3(a.x, 3.98, a.y);
        return vec3(a.x + b.x * ${REACH.toFixed(2)}, a.z - 0.02, a.y + b.y * ${REACH.toFixed(2)});
      }
      // 1 only for the historic lantern (round, symmetric light)
      float isLantern(float t){ return step(0.5, t) * step(t, 1.5); }
      // 1 for the real lamps of the film street (high detail, fog cone)
      float isHero(float t){ return step(1.5, t); }
      // ignition (pure function of the wave radius): once the mast has grown, a short warm-up stutter,
      // then a crisp strike with a brief overshoot flash that settles to steady light.
      // s = metres the front is already past this lamp's own strike point; L scales with the wave speed.
      float lampIgnite(vec2 xz, float id){
        if (uReveal > 2.0e4) return 1.0;
        if (uReveal < 0.0) return 0.0;
        float s = uReveal - distance(xz, uRevealOrigin) - uRevealWidth * 0.55 - id * 8.0;
        if (s <= 0.0) return 0.0;
        float u = s / (12.0 + 0.05 * uReveal);
        if (u >= 3.0) return 1.0;
        if (u < 1.0) {
          float on = step(mix(0.8, 0.3, u), hash12(vec2(id * 91.7, floor(u * 8.0))));
          return on * mix(0.25, 0.8, u);
        }
        return 1.0 + 0.9 * exp(-(u - 1.0) * 3.2);
      }
      // light colour from the current norm level: 100 % warm white (lightHot) → 75 % amber (light) → 50 % deep amber
      vec3 lampTone(float lv){
        vec3 hot = vec3(${C.COL.lightHot.join(',')}), amb = vec3(${C.COL.light.join(',')});
        vec3 deep = amb * vec3(0.95, 0.52, 0.22);
        return lv >= 0.75 ? mix(amb, hot, smoothstep(0.78, 1.0, lv)) : mix(deep, amb, smoothstep(0.5, 0.75, lv));
      }
      vec3 lampColor(float cls, float seed){ return lampTone(lampLevelNow(cls, seed)); }
      // extra perceptual contrast for dimmed lamps (only ever < 1 when uDim > 0, i.e. never in the 03:00 / 17:00 street scenes):
      // 100 % → 1, 75 % → 0.5, 50 % → 0.4 on top of lampBrightness, so a dimmed street reads instantly from the air
      float lampContrast(float lv){ return lv >= 0.75 ? mix(0.5, 1.0, smoothstep(0.75, 1.0, lv)) : mix(0.4, 0.5, smoothstep(0.5, 0.75, lv)); }
    `;

    // =====================================================================================
    // 1+2) HARDWARE GEOMETRY
    // =====================================================================================
    // vertex attribute aF = (part, emit): part 0 = shaft (y scaled with pole height), 1 = top parts (shifted)
    // emit 0 metal, 1 LED panel, 2 lantern glass
    function Builder() {
      const P = [], Nn = [], F = [], I = [];
      const vtx = (p, n, part, emit) => { P.push(p[0], p[1], p[2]); Nn.push(n[0], n[1], n[2]); F.push(part, emit); return P.length / 3 - 1; };
      return {
        // tube along a polyline path (points [x,y,z]), radii per point, n sides; frame: axis tangent
        tube(path, radii, sides, part, emit = 0, phase = 0, sx = 1) {
          const rings = [];
          for (let k = 0; k < path.length; k++) {
            const p = v3(path[k]);
            const tPrev = v3(path[Math.max(0, k - 1)]), tNext = v3(path[Math.min(path.length - 1, k + 1)]);
            const tan = tNext.sub(tPrev).normalize();
            let ref = Math.abs(tan.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
            const u = new THREE.Vector3().crossVectors(tan, ref).normalize();
            const w = new THREE.Vector3().crossVectors(u, tan).normalize();
            const ring = [];
            for (let s = 0; s <= sides; s++) {
              const a = phase + s / sides * Math.PI * 2;
              const d = u.clone().multiplyScalar(Math.cos(a) * sx).add(w.clone().multiplyScalar(Math.sin(a)));
              const nn = u.clone().multiplyScalar(Math.cos(a) / sx).add(w.clone().multiplyScalar(Math.sin(a))).normalize();
              ring.push(vtx([p.x + d.x * radii[k], p.y + d.y * radii[k], p.z + d.z * radii[k]], [nn.x, nn.y, nn.z], typeof part === 'function' ? part(k) : part, emit));
            }
            rings.push(ring);
          }
          for (let k = 0; k + 1 < rings.length; k++) for (let s = 0; s < sides; s++) {
            const a = rings[k][s], b = rings[k][s + 1], c = rings[k + 1][s], d = rings[k + 1][s + 1];
            I.push(a, c, b, b, c, d);
          }
        },
        // vertical lathe (profile [[r, y], ...]) with flat-ish normals derived from the profile slope
        lathe(prof, sides, part, emit = 0, phase = 0) {
          const rings = [];
          for (let k = 0; k < prof.length; k++) {
            const [r, y] = prof[k];
            const pa = prof[Math.max(0, k - 1)], pb = prof[Math.min(prof.length - 1, k + 1)];
            const dr = pb[0] - pa[0], dy = pb[1] - pa[1]; const ln = Math.hypot(dr, dy) || 1;
            const nr = dy / ln, ny = -dr / ln;
            const ring = [];
            for (let s = 0; s <= sides; s++) {
              const a = phase + s / sides * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
              ring.push(vtx([ca * r, y, sa * r], [ca * nr, ny, sa * nr], typeof part === 'function' ? part(y) : part, emit));
            }
            rings.push(ring);
          }
          for (let k = 0; k + 1 < rings.length; k++) for (let s = 0; s < sides; s++) {
            const a = rings[k][s], b = rings[k][s + 1], c = rings[k + 1][s], d = rings[k + 1][s + 1];
            I.push(a, b, c, b, d, c);
          }
        },
        // flat quad (4 corners CCW seen from normal)
        quad(c, n, part, emit) { const i = c.map(p => vtx(p, n, part, emit)); I.push(i[0], i[1], i[2], i[0], i[2], i[3]); },
        // box (axis aligned, centre, half size); bottom face optional emissive inset
        box(cx, cy, cz, hx, hy, hz, part, emit = 0) {
          const x0 = cx - hx, x1 = cx + hx, y0 = cy - hy, y1 = cy + hy, z0 = cz - hz, z1 = cz + hz;
          this.quad([[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [0, 1, 0], part, emit);
          this.quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], part, emit);
          this.quad([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0], part, emit);
          this.quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], part, emit);
          this.quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], part, emit);
          this.quad([[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], [0, 0, -1], part, emit);
        },
        mark() { return P.length / 3; },
        // transform vertices [from, end) in the x-y plane (pole plane): fn([x,y]) → [x,y]; normals rotated by angle
        xform(from, fn, ang) {
          const c = Math.cos(ang), s = Math.sin(ang);
          for (let i = from; i < P.length / 3; i++) {
            const q = fn(P[i * 3], P[i * 3 + 1]); P[i * 3] = q[0]; P[i * 3 + 1] = q[1];
            const nx = Nn[i * 3], ny = Nn[i * 3 + 1]; Nn[i * 3] = nx * c - ny * s; Nn[i * 3 + 1] = nx * s + ny * c;
          }
        },
        // rounded slab: outline in (x,z) as superellipse, bottom y0, side height, domed top; optional emissive lens inset underneath
        slab(cx, cz, hx, hz, y0, hgt, dome, seg, part, lens) {
          const ring = (sc, y) => { const r = []; for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
            const ex = Math.sign(ca) * Math.pow(Math.abs(ca), 0.45), ez = Math.sign(sa) * Math.pow(Math.abs(sa), 0.45);
            r.push([cx + ex * hx * sc, y, cz + ez * hz * sc, ca, sa]); } return r; };
          const rings = [ring(0.93, y0 - 0.006), ring(1.0, y0 + 0.012), ring(1.0, y0 + hgt), ring(0.86, y0 + hgt + dome * 0.7), ring(0.5, y0 + hgt + dome)];
          const ny = [-0.8, -0.1, 0.25, 0.75, 0.97];
          const ids = rings.map((r, j) => r.map(q => { const l = Math.hypot(q[3], q[4], ny[j]); return vtx([q[0], q[1], q[2]], [q[3] * (1 - Math.abs(ny[j])) / l, ny[j], q[4] * (1 - Math.abs(ny[j])) / l], part, 0); }));
          for (let j = 0; j + 1 < ids.length; j++) for (let k = 0; k < seg; k++) { const k1 = (k + 1) % seg;
            I.push(ids[j][k], ids[j + 1][k], ids[j][k1], ids[j][k1], ids[j + 1][k], ids[j + 1][k1]); }
          const top = vtx([cx, y0 + hgt + dome, cz], [0, 1, 0], part, 0);
          for (let k = 0; k < seg; k++) I.push(ids[4][k], top, ids[4][(k + 1) % seg]);
          // underside: lens (emissive, slightly bulging) inside a thin metal frame
          const inner = ring(0.78, y0 - 0.014);
          const li = inner.map(q => vtx([q[0], q[1], q[2]], [0, -1, 0], part, lens ? 3 : 0));
          const ctr = vtx([cx, y0 - 0.02, cz], [0, -1, 0], part, lens ? 3 : 0);
          const fi = rings[0].map(q => vtx([q[0], q[1], q[2]], [0, -1, 0], part, 0));
          const fo = inner.map(q => vtx([q[0], q[1] + 0.001, q[2]], [0, -1, 0], part, 0));
          for (let k = 0; k < seg; k++) { const k1 = (k + 1) % seg;
            I.push(li[k], li[k1], ctr); I.push(fi[k], fi[k1], fo[k], fo[k], fi[k1], fo[k1]);
            I.push(ids[0][k], ids[0][k1], fi[k], fi[k], ids[0][k1], fi[k1]); }
        },
        geo() {
          const g = new THREE.InstancedBufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
          g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 2));
          g.setIndex(I); g.tris = I.length / 3; return g;
        },
      };
    }

    // ---- type 0: tapered steel mast, curved arm toward the road (+x), flat LED head ----
    const b0 = Builder();
    // foot flange + door section + taper (shaft scaled with pole height)
    b0.lathe([[0.12, 0], [0.12, 0.04], [0.095, 0.08], [0.088, 0.55], [0.082, 0.6], [0.042, 9.25]], 8, 0);
    b0.lathe([[0.052, 9.02], [0.052, 9.22], [0.04, 9.3]], 8, 1); // collar under the arm
    {
      // arm: quarter bend from vertical to slightly rising horizontal, then straight to the head
      const path = [], rad = [];
      const R = 0.95;
      for (let k = 0; k <= 5; k++) { const a = k / 5 * Math.PI * 0.47; path.push([R * (1 - Math.cos(a)), 9.15 + R * Math.sin(a), 0]); rad.push(0.036 - 0.008 * k / 5); }
      path.push([1.55, 10.16, 0]); rad.push(0.028);
      path.push([1.70, 10.18, 0]); rad.push(0.027);
      b0.tube(path, rad, 6, 1);
    }
    {
      // LED luminaire: flat tapered body (top shell + slim body) with emissive panel underneath
      const y0 = 9.99, y1 = 10.11, y2 = 10.17;
      const sh = [[1.62, -0.13], [1.70, -0.17], [2.28, -0.15], [2.34, -0.10], [2.34, 0.10], [2.28, 0.15], [1.70, 0.17], [1.62, 0.13]];
      const n = sh.length;
      // sides (lower band vertical, upper band sloping)
      for (let k = 0; k < n; k++) {
        const a = sh[k], c = sh[(k + 1) % n];
        const ex = c[0] - a[0], ez = c[1] - a[1], ln = Math.hypot(ex, ez); const nx = ez / ln, nz = -ex / ln;
        b0.quad([[a[0], y0, a[1]], [a[0], y1, a[1]], [c[0], y1, c[1]], [c[0], y0, c[1]]].reverse(), [nx, 0, nz], 1, 0);
        const ai = [1.70 + (a[0] - 1.70) * 0.86 + 0.03, a[1] * 0.78], ci = [1.70 + (c[0] - 1.70) * 0.86 + 0.03, c[1] * 0.78];
        b0.quad([[a[0], y1, a[1]], [ai[0], y2, ai[1]], [ci[0], y2, ci[1]], [c[0], y1, c[1]]].reverse(), [nx * 0.6, 0.8, nz * 0.6], 1, 0);
      }
      // top
      const top = sh.map(a => [1.70 + (a[0] - 1.70) * 0.86 + 0.03, y2, a[1] * 0.78]);
      for (let k = 1; k + 1 < n; k++) b0.quad([top[0], top[k + 1], top[k + 1], top[k]], [0, 1, 0], 1, 0);
      // underside frame (metal) and recessed LED panel (emissive)
      const bot = sh.map(a => [a[0], y0, a[1]]);
      const inn = sh.map(a => [1.98 + (a[0] - 1.98) * 0.8, y0 + 0.012, a[1] * 0.72]);
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; b0.quad([bot[k], bot[j], inn[j], inn[k]], [0, -1, 0], 1, 0); }
      for (let k = 1; k + 1 < n; k++) b0.quad([inn[0], inn[k], inn[k + 1], inn[k + 1]], [0, -1, 0], 1, 1);
    }
    const geo0 = b0.geo();

    // ---- type 1: historic cast-iron lantern post 4.6 m with glazed lantern ----
    const b1 = Builder();
    b1.lathe([[0.26, 0], [0.26, 0.10], [0.21, 0.16], [0.20, 0.42], [0.13, 0.58], [0.10, 0.75],
      [0.085, 1.0], [0.075, 3.05], [0.10, 3.14], [0.075, 3.24], [0.07, 3.40], [0.17, 3.54], [0.17, 3.62]], 8, 1, 0, Math.PI / 8);
    // fluting impression: 8 thin ribs along the shaft
    {
      // lantern: 4 inclined glass panes between 4 corner posts, widening upward
      const ya = 3.64, yb = 4.24, ra = 0.16, rb = 0.27;
      const cs = (k, r, y) => { const a = Math.PI / 4 + k * Math.PI / 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
      for (let k = 0; k < 4; k++) {
        const a0 = cs(k, ra, ya), a1 = cs(k + 1, ra, ya), c1 = cs(k + 1, rb, yb), c0 = cs(k, rb, yb);
        const am = Math.PI / 4 + (k + 0.5) * Math.PI / 2; const nx = Math.cos(am), nz = Math.sin(am);
        b1.quad([a0, c0, c1, a1], [nx * 0.98, -0.2, nz * 0.98], 1, 2);
        b1.tube([cs(k, ra, ya - 0.02), cs(k, rb, yb + 0.02)], [0.018, 0.018], 4, 1);
      }
      // bottom bowl, cap and roof
      b1.lathe([[0.0, 3.60], [0.17, 3.62], [0.19, 3.66], [0.17, 3.66]], 4, 1, 0, Math.PI / 4);
      b1.lathe([[0.30, 4.22], [0.31, 4.28], [0.20, 4.40], [0.06, 4.52], [0.05, 4.60], [0.0, 4.74]], 8, 1, 0, Math.PI / 8);
      // decorative cross bars (arms for ladder) under the lantern
      b1.tube([[-0.34, 3.30, 0], [0.34, 3.30, 0]], [0.018, 0.018], 4, 1);
      b1.tube([[0, 3.30, -0.34], [0, 3.30, 0.34]], [0.018, 0.018], 4, 1);
    }
    const geo1 = b1.geo();

    // ---- type 2: real tall lamp of třída 17. listopadu (10.5 m): light-grey galvanised conical mast on a
    //      cylindrical foot, a long smooth arc over the carriageway, flat luminaire slightly tilted up ----
    const b2 = Builder();
    b2.lathe([[0.0, 0], [0.095, 0], [0.095, 0.03], [0.092, 0.45], [0.082, 0.5]], 14, 0);                                 // slim foot
    b2.lathe([[0.082, 0.5], [0.076, 2.5], [0.066, 5.0], [0.056, 7.5], [0.050, ARC_Y0 + 0.02]], 14, 0);                     // slim tapering shaft
    b2.lathe([[0.081, 1.0], [0.081, 1.06], [0.0, 1.06]], 14, 0);                                                           // inspection-door seam
    {
      // smooth bend just under the top, then a long, gently rising straight boom over the road
      const path = [], rad = [];
      const n = 14;
      for (let k = 0; k <= n; k++) { const a = k / n * ARC_A; path.push([ARC_R * (1 - Math.cos(a)), ARC_Y0 + ARC_R * Math.sin(a), 0]); rad.push(0.050 - 0.010 * k / n); }
      for (let k = 1; k <= 4; k++) { const s = k / 4 * BOOM; path.push([ARC_X1 + s * Math.sin(ARC_A), ARC_Y1 + s * Math.cos(ARC_A), 0]); rad.push(0.040 - 0.010 * k / 4); }
      const sp = headXf(0.04, -0.02); path.push([sp[0], sp[1], 0]); rad.push(0.028);
      b2.tube(path, rad, 10, 0);
    }
    {
      // small flat rectangular LED head (opaque, writes depth): body + slimmer top cover + recessed lens plate
      const m = b2.mark();
      b2.box(0.29, -0.045, 0, 0.30, 0.030, 0.115, 1, 0);
      b2.box(0.27, -0.006, 0, 0.26, 0.010, 0.095, 1, 0);
      b2.quad([[0.06, -0.077, -0.090], [0.52, -0.077, -0.090], [0.52, -0.077, 0.090], [0.06, -0.077, 0.090]], [0, -1, 0], 1, 3);
      b2.xform(m, (x, y) => headXf(x, y), HEAD_TILT);
    }
    const geo2 = b2.geo();

    // ---- type 3: low dark path lamp (5.5 m) with a flat rectangular LED head on top (photos 20261121_155117, 155121) ----
    const b3 = Builder();
    b3.lathe([[0.0, 0], [0.07, 0], [0.07, 0.04], [0.052, 0.08], [0.050, 0.8], [0.040, H_PATH - 0.01], [0.036, H_PATH + 0.02]], 10, 0);
    b3.box(0.17, H_PATH + 0.035, 0, 0.27, 0.035, 0.115, 1, 0);
    b3.box(0.15, H_PATH + 0.078, 0, 0.23, 0.008, 0.095, 1, 0);
    b3.quad([[-0.03, H_PATH - 0.004, -0.088], [0.42, H_PATH - 0.004, -0.088], [0.42, H_PATH - 0.004, 0.088], [-0.03, H_PATH - 0.004, 0.088]], [0, -1, 0], 1, 3);
    const geo3 = b3.geo();

    const hwVS = /* glsl */`${head}${LAMP_GLSL}
      attribute vec2 aF; attribute vec4 iA; attribute vec4 iB;
      uniform float uHref; uniform float uType;
      varying vec3 vW; varying vec3 vN; varying vec2 vF; varying vec4 vB; varying vec3 vE; varying float vHash; varying float vG;
      void main(){
        vec3 p = position;
        float h = iA.z;
        if (aF.x < 0.5) p.y *= h / uHref; else p.y += h - uHref;
        float m = revealMask(iA.xy);
        float g = smoothstep(0.0, 0.55, m);           // lamp grows out of the ground as the scan passes
        p *= g;
        vec2 d = iB.xy;
        vec3 w = vec3(iA.x + p.x * d.x - p.z * d.y, p.y, iA.y + p.x * d.y + p.z * d.x);
        vec3 n = normal; vN = normalize(vec3(n.x * d.x - n.z * d.y, n.y, n.x * d.y + n.z * d.x));
        vW = w; vF = aF; vB = iB; vHash = iA.w; vG = g;
        vE = lampEmitter(iA, iB, uType);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`;
    const hwFS = /* glsl */`${head}${LAMP_GLSL}
      uniform float uType; uniform float uFar;
      varying vec3 vW; varying vec3 vN; varying vec2 vF; varying vec4 vB; varying vec3 vE; varying float vHash; varying float vG;
      void main(){
        if (vG < 0.01) discard;
        vec2 base = vE.xz;
        float ig = lampIgnite(base, vHash);
        float Bv = lampBrightness(vB.z, vB.w) * revealMask(base) * ig;
        vec3 lc = lampColor(vB.z, vB.w);
        vec3 N = normalize(vN);
        vec3 V = normalize(uCamPos - vW);
        float camD = length(uCamPos - vW);
        vec3 col;
        if (vF.y > 2.5) {
          // soft frosted lens of the real lamps: hot centre fading to the rim, faint prismatic rows, a touch of glare
          vec2 rel = vW.xz - vE.xz; vec2 d = vB.xy;
          float along = dot(rel, d), across = dot(rel, vec2(-d.y, d.x));
          vec2 hs = vec2(0.23, 0.09);
          vec2 qq = vec2(along, across) / hs;
          float r2 = dot(qq, qq);
          // LED rows of the flat panel + a thin darker rim → the lens reads as a crisp lit rectangle, not a blob
          float rows = 0.86 + 0.14 * smoothstep(0.2, 0.8, abs(cos(along * 95.0)));
          float rim = smoothstep(1.0, 0.86, max(abs(qq.x), abs(qq.y)));
          float core = exp(-r2 * 1.2);
          vec3 warm = mix(lc, vec3(1.0, 0.92, 0.80), 0.45);
          col = warm * Bv * (2.5 + 9.0 * core) * rows * mix(0.35, 1.0, rim);
          col += vec3(0.012, 0.012, 0.014) * (1.0 - Bv) + vec3(0.18, 0.19, 0.2) * uDaylight * (1.0 - Bv);   // unlit lens by day: pale glass
          gl_FragColor = vec4(min(col * fogTransmit(vW), vec3(25.0)), 1.0); return;
        }
        if (vF.y > 1.5) {
          // lantern glass: emissive glow, brighter in the middle of the pane (mantle behind glass)
          float y = sat((vW.y - 3.64) / 0.6);
          col = lc * Bv * (3.0 + 6.0 * exp(-pow((y - 0.4) * 3.0, 2.0))) + vec3(0.02, 0.025, 0.03) * pow(1.0 - abs(dot(N, V)), 3.0);
          col *= mix(1.0, 0.25, smoothstep(uFar * 0.6, uFar * 0.97, camD));  // halo takes over far away
          gl_FragColor = vec4(col * fogTransmit(vW), 1.0); return;
        }
        if (vF.y > 0.5) {
          // LED panel: HDR core, slight lens texture (rows of LEDs)
          float rows = 0.85 + 0.15 * sin(vW.x * 160.0) * sin(vW.z * 160.0);
          col = mix(lc, vec3(1.0, 0.93, 0.82), 0.35) * Bv * 16.0 * rows;
          col *= mix(1.0, 0.0, smoothstep(uFar * 0.55, uFar * 0.97, camD));
          col += vec3(0.01) * (1.0 - Bv);
          gl_FragColor = vec4(min(col * fogTransmit(vW), vec3(25.0)), 1.0); return;
        }
        // dark painted metal (type 0: anthracite steel, type 1: black-green cast iron)
        // real lamps: light-grey galvanised steel (type 2), dark graphite (type 3)
        vec3 alb = uType > 2.5 ? vec3(0.035, 0.037, 0.04) : uType > 1.5 ? vec3(0.42, 0.43, 0.44) : uType > 0.5 ? vec3(0.030, 0.036, 0.032) : vec3(0.045, 0.047, 0.05);
        // own light: point at the emitter (lights the arm/roof underside), bounce from the light pool below
        vec3 Ld = vE - vW; float d2 = dot(Ld, Ld); vec3 l = Ld * inversesqrt(max(d2, 1e-4));
        float hEm = max(vE.y, 1.0);
        float own = max(dot(N, l), 0.0) * 3.0 / (1.0 + d2 * 6.0);
        float bounce = 0.35 * (0.55 - 0.45 * N.y) * exp(-vW.y / (hEm * 0.7));
        vec3 sky = mix(vec3(0.010, 0.014, 0.024), vec3(0.20, 0.22, 0.26), uDaylight) * (0.55 + 0.45 * N.y);
        if (uType > 1.5 && uType < 2.5) sky *= mix(2.2, 1.9, sat(uDaylight * 2.0));   // galvanised pole: light grey by day, a pale slim line at night (photos)
        col = alb * (lc * Bv * (own + bounce) + sky);
        // satin sheen: specular of the luminaire + grazing reflection of the hazy night sky
        vec3 H = normalize(l + V);
        col += lc * Bv * 0.25 * pow(max(dot(N, H), 0.0), 24.0) / (1.0 + d2 * 2.0);
        col += (uFogColor * 0.35 + lc * Bv * 0.01) * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        if (uType > 1.5) {
          // real lamps: the housing around the lens catches scattered light (reads as a body, not a floating line),
          // and the galvanised pole gets a soft vertical sheen of the hazy night sky
          col += lc * Bv * 0.35 * exp(-d2 * 9.0) * (0.4 + 0.6 * pow(1.0 - max(dot(N, V), 0.0), 2.0));
          col += alb * vec3(0.05, 0.06, 0.085) * pow(1.0 - abs(dot(N, V)), 2.0) * (1.0 - uDaylight);
        }
        col += alb * carLight(vW, N);   // světlomety scénovaného auta (lampy samy na auto nereagují, jen stožár je nasvícen)
        col += vec3(${C.COL.data.join(',')}) * revealFront(base) * 1.6;
        gl_FragColor = vec4(applyFog(col, vW), 1.0);
      }`;

    // dynamic compacted instance buffers (only lamps near the camera)
    function hwMesh(geo, type, href, cap) {
      const iA = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); iA.setUsage(THREE.DynamicDrawUsage);
      const iB = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); iB.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('iA', iA); geo.setAttribute('iB', iB); geo.instanceCount = 0;
      const mat = new THREE.ShaderMaterial({ uniforms: { ...G, uHref: { value: href }, uType: { value: type } }, vertexShader: hwVS, fragmentShader: hwFS });
      const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 0; group.add(mesh);
      return { mesh, geo, iA, iB, cap, type };
    }
    const nT = [0, 0, 0, 0]; for (let i = 0; i < N; i++) nT[T[i]]++;
    // caps keep the worst case (camera low over the dense core) inside the module budget of 900 k triangles
    const HW = [hwMesh(geo0, 0, HREF0, Math.min(nT[0], Math.floor(480000 / geo0.tris))), hwMesh(geo1, 1, 4.6, Math.min(nT[1], Math.floor(300000 / geo1.tris))),
      hwMesh(geo2, 2, H_TALL, Math.max(1, nT[2])), hwMesh(geo3, 3, H_PATH, Math.max(1, nT[3]))];
    HW[2].mesh.material.side = HW[3].mesh.material.side = THREE.DoubleSide;
    const uFar = { value: HW_DIST }; HW.forEach(h => { h.mesh.material.uniforms.uFar = uFar; });
    const NTYPE = 4, D2 = new Float32Array(N), HIST = new Uint32Array(NTYPE * 64);

    // =====================================================================================
    // 3..6) LIGHT LAYERS – one InstancedBufferGeometry each, static instance data
    // =====================================================================================
    function lightGeo(cornersXY) {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(cornersXY.flatMap(c => [c[0], c[1], 0]), 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4));
      g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4));
      g.setAttribute('iT', new THREE.InstancedBufferAttribute(T, 1));
      g.instanceCount = N;
      return g;
    }
    const quadC = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const add = (geo, vs, fs, order, extra = {}) => {
      const mat = new THREE.ShaderMaterial({ uniforms: { ...G, ...extra }, vertexShader: vs, fragmentShader: fs,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true });
      const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; group.add(m); return m;
    };
    const instHead = /* glsl */`${head}${LAMP_GLSL} attribute vec4 iA; attribute vec4 iB; attribute float iT;`;

    // ---- 3) halo sprite ----
    const halo = add(lightGeo(quadC), /* glsl */`${instHead}
      varying vec2 vUv; varying vec3 vCol; varying vec3 vW; varying vec3 vK; varying float vDs;
      void main(){
        vec3 E = lampEmitter(iA, iB, iT);
        float ig = lampIgnite(E.xz, iA.w);
        float Bv = lampBrightness(iB.z, iB.w) * revealMask(E.xz) * ig;
        vW = E; vDs = 1.0;
        if (Bv < 1e-4 && revealFront(E.xz) * revealMask(E.xz) < 1e-3) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vCol = vec3(0.0); vUv = vec2(0.0); vK = vec3(1.0, 1.0, 0.0); return; }
        vec4 mv = viewMatrix * vec4(E, 1.0);
        float dist = max(-mv.z, 0.5);
        mv.xyz += normalize(-mv.xyz) * min(0.9, dist * 0.2);   // pull toward the camera: never self-occluded by its own head
        float pxm = projectionMatrix[1][1] * uResolution.y * 0.5 / dist;    // pixels per metre
        float lv = lampLevelNow(iB.z, iB.w);
        float hot = smoothstep(0.8, 1.0, lv);                               // 1 at 100 %
        float Rw = (iT > 2.5 ? 0.75 : iT > 1.5 ? 1.15 : iT > 0.5 ? 0.95 : 1.5) * mix(0.55, 1.0, lampVis(lv));   // world radius of glow sprite; dimmed lamps glow smaller
        // real lamps close up: the opaque head (writes depth → stays sharp under DOF) is the hero, the glow only a tight rim
        Rw *= mix(1.0, 0.45, isHero(iT) * smoothstep(60.0, 12.0, dist));
        float Rpx = Rw * pxm;
        // from the air a lamp at 100 % keeps a wide screen-space glow; at 75/50 % it shrinks to a small amber point
        float aer = smoothstep(150.0, 600.0, dist);
        // camera altitude: soft halos only for low cameras (< 80 m); above ~300 m every lamp is a crisp 3-5 px point
        float alt = smoothstep(80.0, 300.0, uCamPos.y);
        float Rmin = mix(2.6, mix(1.9, 5.5, hot), aer);
        float Rc0 = max(Rpx, Rmin);                                         // clamp: core stays >= ~1.2 px wide
        float sig0 = max(0.06 * Rpx, mix(0.62, mix(0.5, 0.7, hot), aer)) / Rc0;   // core sigma in quad units
        float Rc1 = clamp(Rpx, 1.6, 2.4);                                   // aerial: quad radius in px (diameter <= ~5 px)
        float sig1 = mix(0.6, 0.8, hot) / Rc1;                              // aerial: crisp core, 100 % a touch fuller
        float Rc = mix(Rc0, Rc1, alt);
        float sig = mix(sig0, sig1, alt);
        vK = vec3(0.5 / (sig * sig), 7.0 * pow(Rc / Rpx, 2.0), 0.0);       // wide aerial glow removed
        // LED faces down: seen from above it is dimmer (but must still read)
        vec3 toCam = normalize(uCamPos - E);
        float dirF = isLantern(iT) > 0.5 ? 1.0 : mix(1.0, 0.55, smoothstep(0.1, 0.9, toCam.y));
        vec3 lc = lampTone(lv);
        float amp = mix(isLantern(iT) > 0.5 ? 1.2 : 3.5, 12.0, smoothstep(45.0, 5.0, Rpx)) * mix(1.0, 0.32, smoothstep(500.0, 2600.0, dist));
        amp *= lampContrast(lv) * mix(1.0, 0.6, (1.0 - hot) * aer) * mix(1.0, 0.72, aer * step(peakClass(iB.z, iB.w), 0.5));   // dimmed: clearly darker point from the air; local streets (never dimmed) a constant notch lower so main roads lead
        vDs = hot;
        // real lamps up close: the lens geometry is the core, the sprite only adds a soft, small halo (no giant ball)
        amp *= mix(1.0, 0.4, isHero(iT) * smoothstep(80.0, 20.0, dist)) * mix(1.0, 0.6, isHero(iT) * smoothstep(30.0, 10.0, dist));
        // grazing views from street level: thousands of distant lamps pile up on the horizon → thin them out
        amp *= mix(1.0, mix(0.3, 1.0, smoothstep(0.0, 0.09, abs(uCamPos.y - E.y) / dist)), smoothstep(300.0, 900.0, dist));
        vCol = min(lc * Bv * dirF * amp * fogTransmit(E), vec3(25.0));
        // ignition spark: a brief cyan data glint as the scan front reaches the lamp
        vCol += vec3(${C.COL.data.join(',')}) * revealFront(E.xz) * revealMask(E.xz) * 3.0 * uLampsOn * smoothstep(40.0, 4.0, Rpx) * fogTransmit(E);
        vUv = position.xy;
        mv.xy += position.xy * Rc / pxm;
        gl_Position = projectionMatrix * mv;
      }`, /* glsl */`${head}
      varying vec2 vUv; varying vec3 vCol; varying vec3 vW; varying vec3 vK; varying float vDs;
      void main(){
        float r2 = dot(vUv, vUv);
        float core = exp(-r2 * vK.x);
        float halo = exp(-r2 * vK.y) * 0.10 + exp(-sqrt(r2 * vK.y / 7.0) * 4.0) * 0.035;
        float glow = exp(-r2 * 5.0) * 0.55 * vK.z;                      // aerial halo of lamps kept at 100 %
        vec3 c = vCol * (core + halo * 0.12 + glow) * (1.0 - smoothstep(0.5, 1.0, r2));
        c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(1.0, 0.95, 0.88), core * 0.3 * vDs);   // only full-power cores burn to white
        gl_FragColor = vec4(min(c, vec3(25.0)), 1.0);
      }`, 10);

    // ---- 4) ground light pool (y = 0.12) ----
    const pool = add(lightGeo(quadC), /* glsl */`${instHead}
      varying vec2 vQ; varying vec3 vCol; varying vec3 vW; varying float vH; varying vec2 vR; varying float vSeed;
      void main(){
        vec3 E = lampEmitter(iA, iB, iT);
        float ig = lampIgnite(E.xz, iA.w);
        float Bv = lampBrightness(iB.z, iB.w) * revealMask(E.xz) * ig;
        if (iT > 1.5) Bv = 0.0;   // skutecne lampy tridy 17. listopadu: zem pod nimi sviti modul faculty-set (mokry asfalt s odlesky); plosna skvrna by ho prebila bezovou plochou s ostrou hranou
        float h = max(E.y, 2.0);
        vec2 R = iT > 2.5 ? vec2(1.7 * h * 1.15, 1.7 * h * 0.95) : iT > 0.5 && iT < 1.5 ? vec2(1.7 * h * 1.05, 1.7 * h * 1.05) : vec2(1.7 * h * 1.3, 1.7 * h * 0.85);   // along road, across road
        vec2 d = iB.xy; vec2 tng = vec2(-d.y, d.x);
        vec2 c = E.xz + d * (iT > 2.5 ? 0.0 : iT > 1.5 ? 0.04 * h : iT > 0.5 ? 0.0 : 0.12 * h);   // asymmetric optic throws light onto the carriageway
        vec2 q = position.xy * R;
        vec2 xz = c + tng * q.x + d * q.y;
        vW = vec3(xz.x, 0.12, xz.y); vQ = q; vH = h; vR = R; vSeed = iB.w;
        float plv = lampLevelNow(iB.z, iB.w);
        // from the air, pools of main streets kept at 100 % (e.g. around the stadium on a hockey evening) read as a bright island
        float pHot = smoothstep(150.0, 600.0, distance(uCamPos, E)) * smoothstep(0.8, 1.0, plv) * uDim * step(0.5, peakClass(iB.z, iB.w));
        vCol = lampTone(plv) * lampContrast(plv) * Bv * (1.0 + 0.3 * pHot);
        if (Bv < 1e-4) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
        gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
      }`, /* glsl */`${head}
      varying vec2 vQ; varying vec3 vCol; varying vec3 vW; varying float vH; varying vec2 vR; varying float vSeed;
      void main(){
        // point source at height h, batwing optic → elongated along the road: E ∝ (1 + (r/h)^2)^-1.5
        vec2 s = vQ * (vH * 1.7) / vR;                     // metres, ellipse squashed to a circle of radius 1.7 h
        float rr = dot(s, s) / (vH * vH);
        float E = pow(1.0 + rr * 3.6, -1.7) + 0.06 * exp(-rr * 0.8);   // distinct hot spot under the lamp + faint skirt
        float edge = length(vQ / vR);
        float win = 1.0 - smoothstep(0.35, 1.0, edge);
        float tex = 0.82 + 0.36 * vnoise(vW.xz * 1.7 + vSeed * 50.0) * (0.6 + 0.4 * vnoise(vW.xz * 0.23));
        vec3 c = vCol * vec3(1.0, 0.9, 0.78) * 0.6 * E * win * tex;
        gl_FragColor = vec4(c * fogTransmit(vW), 1.0);
      }`, 5);

    // ---- 5) volumetric cone (cylindrical billboard, cheap) ----
    // a subdivided grid (not one quad): the cone is a trapezoid, and per-triangle affine interpolation
    // of the lateral coordinate would draw a hard diagonal seam / a column with straight edges
    const coneG = lightGeo([[-1, 0], [1, 0], [1, 1], [-1, 1]]);
    {
      const GX = 8, GY = 16, pos = [], idx = [];
      for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) pos.push(i / GX * 2 - 1, Math.pow(j / GY, 1.35), 0);
      for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const a = j * (GX + 1) + i, b = a + 1, c = a + GX + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
      coneG.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); coneG.setIndex(idx);
    }
    const cone = add(coneG, /* glsl */`${instHead}
      varying vec3 vCol; varying vec3 vW; varying float vLat; varying float vV; varying float vWid; varying float vHero; varying float vSeed;
      void main(){
        vec3 E = lampEmitter(iA, iB, iT);
        float ig = lampIgnite(E.xz, iA.w);
        float Bv = lampBrightness(iB.z, iB.w) * revealMask(E.xz) * ig;
        float dist = distance(uCamPos, E);
        float fade = 1.0 - smoothstep(380.0, 700.0, dist);
        vec3 toCam = normalize(uCamPos - E);
        fade *= 1.0 - smoothstep(0.55, 0.95, abs(toCam.y));       // a vertical billboard does not work from above
        if (Bv * fade < 1e-4) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
        vec2 side = normalize(vec2(-toCam.z, toCam.x) + 1e-5);
        float v = position.y;                                        // 0 = luminaire, 1 = ground
        float h = E.y;
        float wid = mix(isHero(iT) > 0.5 ? 0.38 : 0.22, isLantern(iT) > 0.5 ? 0.75 * h : 0.62 * h, isHero(iT) > 0.5 ? pow(v, 0.85) : v);
        vec2 dir = iB.xy * (iT > 2.5 ? 0.0 : iT > 1.5 ? 0.03 * h : iT > 0.5 ? 0.0 : 0.10 * h) * v;
        vec3 w = vec3(E.x + dir.x + side.x * position.x * wid, mix(E.y - 0.05, 0.15, v), E.z + dir.y + side.y * position.x * wid);
        vW = w; vLat = position.x; vV = v; vWid = 1.0; vHero = isHero(iT); vSeed = iA.w;
        vCol = (lampColor(iB.z, iB.w) * lampContrast(lampLevelNow(iB.z, iB.w))) * Bv * fade * (uFogDensity / 0.00016) * (1.0 + 0.5 * isHero(iT) + 0.9 * step(2.5, iT));   // low path lamps: a short, denser cone
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`, /* glsl */`${head}
      varying vec3 vCol; varying vec3 vW; varying float vLat; varying float vV; varying float vWid; varying float vHero; varying float vSeed;
      void main(){
        float v = vV;
        float s = vLat / max(vWid, 1e-3);
        float lat = exp(-s * s * 3.2) * sat(1.0 - s * s);
        float vert = (0.25 + 1.6 * exp(-v * 5.0)) * smoothstep(1.0, 0.85, v);
        // slowly drifting mist: two octaves of 3D value noise advected by a light breeze and a slow sink
        // (pure function of uTime: ~0.1 m/s, so a 3-second hold visibly breathes but never flickers)
        vec3 q = vW + vec3(vSeed * 37.0, 0.0, vSeed * 53.0);
        float m1 = vnoise3(vec3(q.x, q.y * 1.4, q.z) * 0.55 + vec3(0.075, 0.03, 0.05) * uTime);
        float m2 = vnoise3(q * 1.5 + vec3(-0.11, 0.06, 0.13) * uTime);
        float mist = m1 * 0.7 + m2 * 0.3;
        float tex = mix(0.85 + 0.3 * vnoise(vW.xy * 0.6 + vec2(0.0, uTime * 0.15)), 0.35 + 1.3 * smoothstep(0.2, 0.8, mist), vHero);
        vec3 c = vCol * 0.10 * lat * vert * tex;
        gl_FragColor = vec4(c * fogTransmit(vW), 1.0);
      }`, 10);

    // ---- 6) wet-asphalt reflection streak toward the camera ----
    const streak = add(lightGeo([[-1, 0], [1, 0], [1, 1], [-1, 1]]), /* glsl */`${instHead}
      varying vec3 vCol; varying vec3 vW; varying vec2 vQ;
      void main(){
        vec3 E = lampEmitter(iA, iB, iT);
        float ig = lampIgnite(E.xz, iA.w);
        float Bv = lampBrightness(iB.z, iB.w) * revealMask(E.xz) * ig;
        vec3 tc = uCamPos - E; float dist = length(tc);
        // low grazing view only: the camera must be low and near
        float fade = (1.0 - smoothstep(250.0, 500.0, dist)) * (1.0 - smoothstep(0.12, 0.45, uCamPos.y / max(dist, 1.0)));
        if (Bv * fade < 1e-4 || iB.z > 5.5) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
        vec2 tow = normalize(tc.xz + 1e-4); vec2 sd = vec2(-tow.y, tow.x);
        // mirror image of the emitter lies at depth E.y below the ground; the rough streak runs from under the lamp toward the viewer
        float len = E.y * 2.6;
        vec2 xz = E.xz + iB.xy * (isLantern(iT) > 0.5 ? 0.6 : 0.2) + tow * position.y * len + sd * position.x * (0.55 + 0.3 * position.y);
        vW = vec3(xz.x, 0.125, xz.y); vQ = vec2(position.x, position.y);
        vCol = (lampColor(iB.z, iB.w) * lampContrast(lampLevelNow(iB.z, iB.w))) * Bv * fade;
        gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
      }`, /* glsl */`${head}
      varying vec3 vCol; varying vec3 vW; varying vec2 vQ;
      void main(){
        float a = exp(-vQ.x * vQ.x * 4.5) * sat(1.0 - vQ.x * vQ.x);
        float l = smoothstep(0.0, 0.08, vQ.y) * pow(sat(1.0 - vQ.y), 1.6);
        float broken = 0.55 + 0.45 * vnoise(vec2(vW.x * 0.9 + vW.z * 0.9, vQ.y * 14.0));
        gl_FragColor = vec4(vCol * 0.32 * a * l * broken * fogTransmit(vW), 1.0);
      }`, 5);

    const camP = new THREE.Vector3();
    const DBG = (new URLSearchParams(location.search).get('slhide') || '').split(',');  // test-only: hide layers
    return {
      group,
      update(p, ctx) {
        group.visible = p.reveal >= 0;
        const lightsOn = (p.lampsOn ?? 1) > 0 && ctx.model.lampNight(p.simHour) > 0.001;
        halo.visible = pool.visible = cone.visible = streak.visible = lightsOn;
        if (DBG.length > 1 || DBG[0]) { if (DBG.includes('halo')) halo.visible = false; if (DBG.includes('pool')) pool.visible = false; if (DBG.includes('cone')) cone.visible = false; if (DBG.includes('streak')) streak.visible = false; if (DBG.includes('hw')) HW.forEach(h => h.mesh.visible = false); }
        // deterministic per-frame compaction of near lamps for the hardware draws
        camP.copy(ctx.camera.position);
        const lim2 = HW_DIST * HW_DIST;
        const cnt = [0, 0, 0, 0];
        let far2 = lim2;
        if (camP.y < HW_DIST) {
          const dy2 = camP.y * camP.y;
          // histogram of distances per type → largest radius whose lamp count fits the caps (no random drop-outs)
          HIST.fill(0);
          for (let i = 0; i < N; i++) {
            const dx = A[i * 4] - camP.x, dz = A[i * 4 + 1] - camP.z, d2 = dx * dx + dz * dz + dy2; D2[i] = d2;
            if (d2 < lim2) HIST[T[i] * 64 + Math.min(63, Math.floor(Math.sqrt(d2) / HW_DIST * 64))]++;
          }
          const cc = [0, 0, 0, 0]; let kb = 64;
          for (let b = 0; b < 64 && kb === 64; b++) for (let t = 0; t < NTYPE; t++) { cc[t] += HIST[t * 64 + b]; if (cc[t] > HW[t].cap) { kb = b; break; } }
          far2 = Math.pow(kb / 64 * HW_DIST, 2);
          for (let i = 0; i < N; i++) {
            if (D2[i] >= far2) continue;
            const t = T[i], hw = HW[t]; const k = cnt[t]; if (k >= hw.cap) continue;
            hw.iA.array.set(A.subarray(i * 4, i * 4 + 4), k * 4); hw.iB.array.set(B.subarray(i * 4, i * 4 + 4), k * 4);
            cnt[t] = k + 1;
          }
        }
        uFar.value = Math.max(Math.sqrt(far2), 1);
        for (let t = 0; t < NTYPE; t++) {
          const hw = HW[t]; const n = cnt[t];
          hw.geo.instanceCount = n; hw.mesh.visible = n > 0 && !DBG.includes('hw');
          if (n > 0) {
            hw.iA.clearUpdateRanges(); hw.iA.addUpdateRange(0, n * 4); hw.iA.needsUpdate = true;
            hw.iB.clearUpdateRanges(); hw.iB.addUpdateRange(0, n * 4); hw.iB.needsUpdate = true;
          }
        }
      },
    };
  },
};
