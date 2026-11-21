// Zástupné město pro testy a režii: jednoduché kvádry budov, zem, silnice jako čáry, lampy jako body.
// Každá část se sama vypne, pokud už existuje skutečný modul (buildings / ground / streetlights).
export default {
  name: '_proxy',
  async create(ctx) {
    const { THREE, G, glsl } = ctx;
    const group = new THREE.Group(); group.name = '_proxy'; ctx.scene.add(group);
    const head = `${glsl.GLSL_GLOBALS}${glsl.GLSL_COMMON}${glsl.GLSL_MODEL}`;

    if (!ctx.has('buildings')) {
      const B = await ctx.load('buildings');
      let nv = 0, ni = 0; const tris = [];
      for (const b of B) { const n = b.p.length / 2; const pts = []; for (let i = 0; i < n; i++) pts.push(new THREE.Vector2(b.p[2 * i], b.p[2 * i + 1])); const t = THREE.ShapeUtils.triangulateShape(pts, []); tris.push(t); nv += n * 4 + n; ni += n * 6 + t.length * 3; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), sd = new Float32Array(nv), idx = new Uint32Array(ni);
      let v = 0, k = 0;
      B.forEach((b, bi) => {
        const n = b.p.length / 2, y0 = b.mh || 0, y1 = b.h;
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, x0 = b.p[2 * i], z0 = b.p[2 * i + 1], x1 = b.p[2 * j], z1 = b.p[2 * j + 1]; let nx = (z1 - z0), nz = -(x1 - x0); const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
          const q = [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]]; for (const c of q) { pos[v * 3] = c[0]; pos[v * 3 + 1] = c[1]; pos[v * 3 + 2] = c[2]; nor[v * 3] = nx; nor[v * 3 + 2] = nz; sd[v] = b.s; v++; }
          idx[k++] = v - 4; idx[k++] = v - 2; idx[k++] = v - 3; idx[k++] = v - 4; idx[k++] = v - 1; idx[k++] = v - 2; }
        const base = v; for (let i = 0; i < n; i++) { pos[v * 3] = b.p[2 * i]; pos[v * 3 + 1] = y1; pos[v * 3 + 2] = b.p[2 * i + 1]; nor[v * 3 + 1] = 1; sd[v] = b.s; v++; }
        for (const t of tris[bi]) { idx[k++] = base + t[0]; idx[k++] = base + t[2]; idx[k++] = base + t[1]; }
      });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
      const mat = new THREE.ShaderMaterial({ uniforms: { ...G }, side: THREE.DoubleSide,
        vertexShader: `${head} attribute float aSeed; varying vec3 vW; varying vec3 vN; varying float vS; void main(){ vec3 p = position; float m = revealMask(p.xz); p.y *= m; vW = p; vN = normal; vS = aSeed; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
        fragmentShader: `${head} varying vec3 vW; varying vec3 vN; varying float vS; void main(){ float m = revealMask(vW.xz); if (m < 0.01) discard; vec3 n = normalize(vN); float up = max(n.y, 0.0);
          vec3 col = vec3(0.016, 0.02, 0.03) * (0.6 + 0.6 * up) + vec3(0.05, 0.07, 0.12) * uDaylight * (0.4 + 0.6 * max(dot(n, normalize(vec3(0.3, 0.8, 0.2))), 0.0));
          if (n.y < 0.5) { vec2 g = vec2(dot(vW.xz, vec2(-n.z, n.x)) / 3.2, vW.y / 3.1); vec2 id = floor(g), f = fract(g); float lit = step(1.0 - windowLitProb(uSimHour) * 0.8, hash12(id + vS * 91.0)); float win = step(0.25, f.x) * step(f.x, 0.75) * step(0.3, f.y) * step(f.y, 0.8); col += win * lit * vec3(1.0, 0.7, 0.4) * 1.3; }
          col += revealFront(vW.xz) * vec3(0.1, 0.78, 1.0) * 2.0; gl_FragColor = vec4(applyFog(col, vW), 1.0); }` });
      const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; group.add(mesh);
    }

    if (!ctx.has('ground')) {
      const R = await ctx.load('roads');
      const g = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...G },
        vertexShader: `varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `${head} varying vec3 vW; void main(){ float m = revealMask(vW.xz); vec3 col = vec3(0.006, 0.008, 0.012) * m; gl_FragColor = vec4(applyFog(col, vW), 1.0); }` }));
      g.frustumCulled = false; group.add(g);
      let n = 0; for (const r of R.roads) if (r.c <= 6) n += r.p.length / 2 - 1;
      const pos = new Float32Array(n * 6), cl = new Float32Array(n * 4); let v = 0, c = 0;
      for (const r of R.roads) { if (r.c > 6) continue; for (let i = 0; i + 3 < r.p.length; i += 2) { pos[v++] = r.p[i]; pos[v++] = 0.3; pos[v++] = r.p[i + 1]; pos[v++] = r.p[i + 2]; pos[v++] = 0.3; pos[v++] = r.p[i + 3]; cl[c++] = r.c; cl[c++] = r.s; cl[c++] = r.c; cl[c++] = r.s; } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aRoad', new THREE.BufferAttribute(cl, 2));
      const lines = new THREE.LineSegments(geo, new THREE.ShaderMaterial({ uniforms: { ...G }, transparent: true, depthWrite: false,
        vertexShader: `${head} attribute vec2 aRoad; varying vec3 vW; varying vec2 vR; void main(){ vW = position; vR = aRoad; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `${head} varying vec3 vW; varying vec2 vR; void main(){ float m = revealMask(vW.xz); if (m < 0.01) discard; float b = 0.03 + 0.10 * classFactor(vR.x); gl_FragColor = vec4(vec3(0.5, 0.6, 0.8) * b * fogTransmit(vW), 1.0); }` }));
      lines.frustumCulled = false; group.add(lines);
    }

    if (!ctx.has('streetlights')) {
      const L = await ctx.load('lamps');
      const pos = new Float32Array(L.length * 3), rd = new Float32Array(L.length * 2);
      L.forEach((l, i) => { pos[i * 3] = l[0]; pos[i * 3 + 1] = l[2]; pos[i * 3 + 2] = l[1]; rd[i * 2] = l[5]; rd[i * 2 + 1] = l[6]; });
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aRoad', new THREE.BufferAttribute(rd, 2));
      const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: { ...G }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `${head} attribute vec2 aRoad; varying float vB; varying vec3 vW; void main(){ vW = position; vB = lampBrightness(aRoad.x, aRoad.y) * revealMask(position.xz); vec4 mv = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(uResolution.y * 9.0 / -mv.z, 1.5, 28.0); }`,
        fragmentShader: `${head} varying float vB; varying vec3 vW; void main(){ vec2 d = gl_PointCoord - 0.5; float a = exp(-dot(d, d) * 18.0); gl_FragColor = vec4(vec3(1.0, 0.62, 0.22) * 3.5 * vB * a * fogTransmit(vW), 1.0); }` }));
      pts.frustumCulled = false; group.add(pts);
    }
    return { group, update() {} };
  },
};
