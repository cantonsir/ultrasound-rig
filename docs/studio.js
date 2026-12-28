/* Draws the parts: soft light, thin outlines and a true-to-scale view (no perspective), so a scale bar is always right.
   Needs three.js r147 and WebGL 2. World axes in mm: x toward the crown, y toward the patient's right, z up. */
class Studio {
  constructor(canvas, records, parts) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("This browser cannot show WebGL 2");
    const R = this.R = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false });
    R.setPixelRatio(1); R.autoClear = false; R.setClearColor(0x000000, 0);
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("This graphics card cannot draw the model");
    this.fine = gl.getExtension("EXT_float_blend") && gl.getExtension("EXT_color_buffer_float") ? THREE.FloatType : THREE.HalfFloatType;
    this.maxSize = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    this.rec = new Map(records.map(r => [r.id, r])); this.part = new Map(parts.map(p => [p.id, p]));
    this.geo = new Map(); this.box = new Map(); this.meshes = new Map(); this.list = [];
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000); this.cam.layers.enable(1);
    this.sun = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
    this.ball = { c: new THREE.Vector3(), r: 100 };
    this.light = { key: .62, sky: .56, base: .13 };
    this.setupShaders();
  }

  /* ---------- shapes ---------- */
  geometry(name) {
    const r = this.rec.get(name), key = r.ref || name;
    if (!this.geo.has(key)) this.geo.set(key, Studio.solid(this.rec.get(key)));
    return this.geo.get(key);
  }
  /* Whole numbers (1/50 mm) to triangles with normals that stay sharp at edges above 30 degrees */
  static solid({ v, f }) {
    const n = f.length, nv = v.length / 3, nt = n / 3, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), fn = new Float32Array(n), an = new Float32Array(n);   // fn: face normals, an: weight of a face at each corner
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = v[f[i] * 3 + k] / 50;
    for (let t = 0; t < nt; t++) {
      const o = t * 9, e = [];
      for (let c = 0; c < 3; c++) { const a = o + c * 3, b = o + (c + 1) % 3 * 3; e.push([pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]]); }
      const [p, q, s] = e, x = p[1] * q[2] - p[2] * q[1], y = p[2] * q[0] - p[0] * q[2], z = p[0] * q[1] - p[1] * q[0], l = Math.hypot(x, y, z) || 1;
      fn[t * 3] = x / l; fn[t * 3 + 1] = y / l; fn[t * 3 + 2] = z / l;
      const len = e.map(a => Math.hypot(...a) || 1);
      for (let c = 0; c < 3; c++) { const a = e[c], b = e[(c + 2) % 3]; an[t * 3 + c] = l * Math.acos(Math.max(-1, Math.min(1, -(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (len[c] * len[(c + 2) % 3])))); }
    }
    const first = new Uint32Array(nv + 1); for (const i of f) first[i + 1]++; for (let i = 0; i < nv; i++) first[i + 1] += first[i];
    const at = first.slice(), who = new Uint32Array(n); for (let i = 0; i < n; i++) who[at[f[i]]++] = i;
    for (let i = 0; i < n; i++) {
      const t = (i / 3 | 0) * 3, a = fn[t], b = fn[t + 1], c = fn[t + 2]; let x = 0, y = 0, z = 0;
      for (let j = first[f[i]]; j < first[f[i] + 1]; j++) { const w = who[j], u = (w / 3 | 0) * 3; if (a * fn[u] + b * fn[u + 1] + c * fn[u + 2] > .866) { x += fn[u] * an[w]; y += fn[u + 1] * an[w]; z += fn[u + 2] * an[w]; } }
      const l = Math.hypot(x, y, z) || 1; nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
  mesh(p, name) {
    const key = p.id + "/" + name; if (this.meshes.has(key)) return this.meshes.get(key);
    const cap = name.endsWith("_sec"), plain = name.replace(/_(cut|sec)$/, ""), i = Math.max(0, p.m.indexOf(plain)), a = p.o || 1, side = p.m.includes(plain) && plain !== (p.main || p.m[0]);   // side: a lesser mesh of the part, such as a cable or a stand
    const lin = h => new THREE.Color(h).convertSRGBToLinear();
    const u = { uC: { value: new THREE.Color() }, uId: { value: p.i }, uFade: { value: 0 }, uA: { value: a } };
    const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...this.U, ...u }, vertexShader: this.vs, fragmentShader: this.fs, side: a < 1 ? THREE.FrontSide : THREE.DoubleSide, transparent: a < 1, depthWrite: a === 1 });
    const id = new THREE.ShaderMaterial({ uniforms: { uId: { value: p.i + (side ? 100 : 0) }, uFar: this.U.uFar }, vertexShader: this.idv, fragmentShader: this.idf, side: THREE.DoubleSide });
    const m = new THREE.Mesh(this.geometry(name), mat), r = this.rec.get(name);
    m.userData = { name, mat, id, job: lin(cap && i === 0 && p.s ? p.s : p.c[i] || p.c[0]), real: lin(p.r[i] || p.r[0]), base: new THREE.Matrix4() };
    if (r.ref) m.userData.base.set(...r.m, 0, 0, 0, 1);
    m.matrixAutoUpdate = false; if (a < 1) { m.layers.set(1); m.renderOrder = 5; }
    this.scene.add(m); this.meshes.set(key, m); return m;
  }
  names(p, o) { return o.solo && p.solo ? p.solo : o.cut && p.cut ? p.cut : p.m; }

  /* Choose what is visible. list: [{ id, cut, solo, at: [x, y, z], fade, real }]. fade: above 0 = paler, below 0 = stays bright in the shadow of other parts */
  compose(list) {
    this.list = list; for (const m of this.meshes.values()) m.visible = false;
    const B = new THREE.Box3(), b = new THREE.Box3();
    for (const o of list) { const p = this.part.get(o.id);
      for (const n of this.names(p, o)) { const m = this.mesh(p, n), d = m.userData; m.visible = true;
        m.matrix.makeTranslation(...(o.at || [0, 0, 0])).multiply(d.base); m.matrixWorld.copy(m.matrix);
        d.mat.uniforms.uC.value.copy(o.real ? d.real : d.job); d.mat.uniforms.uFade.value = o.fade || 0;
        B.union(b.copy(m.geometry.boundingBox).applyMatrix4(m.matrix)); } }
    if (B.isEmpty()) B.set(new THREE.Vector3(-50, -50, -50), new THREE.Vector3(50, 50, 50));
    B.getCenter(this.ball.c); this.ball.r = B.getSize(new THREE.Vector3()).length() / 2 + 2;
  }

  /* ---------- view: { az, el, c: [x, y, z], vh: height of the picture in mm } ---------- */
  static axes(az, el) {
    const a = az * Math.PI / 180, e = el * Math.PI / 180, d = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)], r = [-Math.sin(a), Math.cos(a), 0];
    return { d, r, u: [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]] };
  }
  aim(V, W, H, x = 0, y = 0, w = W, h = H, jx = 0, jy = 0) {
    const c = this.cam, A = Studio.axes(V.az, V.el), b = this.ball, off = Math.hypot(b.c.x - V.c[0], b.c.y - V.c[1], b.c.z - V.c[2]), D = off + b.r + 60;
    c.top = V.vh / 2; c.bottom = -c.top; c.right = c.top * W / H; c.left = -c.right; c.near = 1; c.far = 2 * D;
    c.position.set(V.c[0] + A.d[0] * D, V.c[1] + A.d[1] * D, V.c[2] + A.d[2] * D);
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...A.r), new THREE.Vector3(...A.u), new THREE.Vector3(...A.d)); c.quaternion.setFromRotationMatrix(m); c.updateMatrixWorld();
    c.setViewOffset(W, H, x + jx, y + jy, w, h);
    const U = this.U; U.uH.value = V.vh; U.uD0.value = D; U.uFar.value = c.far; U.uView.value.set(...A.d);
    U.uAxis.value.set(A.d[0] * .85, A.d[1] * .85, A.d[2] * .85 + (V.el < 0 ? Math.max(0, 1 + V.el / 30) : 1)).normalize();   // from below, the light follows the viewer
    this.A = A; this.D = D;
  }
  toScreen(V, W, H, p) { const A = Studio.axes(V.az, V.el), q = [p[0] - V.c[0], p[1] - V.c[1], p[2] - V.c[2]], s = H / V.vh, dot = a => a[0] * q[0] + a[1] * q[1] + a[2] * q[2]; return [W / 2 + dot(A.r) * s, H / 2 - dot(A.u) * s]; }
  /* Size and centre of the visible parts as seen from an angle. skip: meshes that may run off the edge */
  extent(az, el, skip = []) {
    const A = Studio.axes(az, el), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], v = new THREE.Vector3(), ax = [A.r, A.u, A.d];
    for (const m of this.meshes.values()) { if (!m.visible || skip.includes(m.userData.name)) continue; const P = m.geometry.attributes.position, st = P.count > 9000 ? 5 : 1;
      for (let i = 0; i < P.count; i += st) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrix); for (let k = 0; k < 3; k++) { const s = v.x * ax[k][0] + v.y * ax[k][1] + v.z * ax[k][2]; if (s < lo[k]) lo[k] = s; if (s > hi[k]) hi[k] = s; } } }
    const mid = lo.map((a, i) => (a + hi[i]) / 2); return { w: hi[0] - lo[0], h: hi[1] - lo[1], c: [0, 1, 2].map(k => A.r[k] * mid[0] + A.u[k] * mid[1] + A.d[k] * mid[2]) };
  }

  /* ---------- drawing ---------- */
  targets(w, h) {
    const near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, half = { ...near, type: THREE.HalfFloatType }, sum = { ...near, type: this.fine, depthBuffer: false };
    return { w, h, g: new THREE.WebGLMultipleRenderTargets(w, h, 2, half), a: new THREE.WebGLRenderTarget(w, h, sum), b: new THREE.WebGLRenderTarget(w, h, sum) };
  }
  static drop(t) { if (t) { t.g.dispose(); t.a.dispose(); t.b.dispose(); } }
  static halton(i, b) { let f = 1, r = 0; for (i++; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; }

  /* One sample of the picture. k = 0, 1, 2 … averages to soft light and smooth edges; k < 0 is the quick version used while moving. */
  sample(T, into, k, V, W, H, x, y, line) {
    const R = this.R, U = this.U, L = this.light, h = Studio.halton, quick = k < 0, b = this.ball, dir = new THREE.Vector3();
    const jx = quick ? 0 : h(k, 2) - .5, jy = quick ? 0 : h(k, 3) - .5;
    this.aim(V, W, H, x, y, T.w, T.h, jx, jy);
    const up = Studio.axes(V.az - 38, V.el < 0 ? Math.max(-60, 52 + V.el * 2.4) : 52).d, key = new THREE.Vector3(...up);
    if (quick) { dir.copy(key); U.uKey.value = L.key; U.uSky.value = L.sky; }
    else if (k % 2 === 0) { const a = h(k / 2, 5) * 6.283, s = Math.sqrt(h(k / 2, 7)) * .13, p = new THREE.Vector3(-key.y, key.x, 0).normalize(), q = key.clone().cross(p); dir.copy(key).addScaledVector(p, Math.cos(a) * s).addScaledVector(q, Math.sin(a) * s).normalize(); U.uKey.value = 2 * L.key; U.uSky.value = 0; }
    else { const z = h((k - 1) / 2, 5), a = h((k - 1) / 2, 7) * 6.283, s = Math.sqrt(1 - z * z), n = U.uAxis.value, p = (Math.abs(n.z) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1)).cross(n).normalize(), q = n.clone().cross(p); dir.copy(n).multiplyScalar(z).addScaledVector(p, Math.cos(a) * s).addScaledVector(q, Math.sin(a) * s); U.uKey.value = 4 * L.sky; U.uSky.value = 0; }
    U.uBase.value = L.base; U.uDir.value.copy(dir); U.uSoft.value = quick ? 1 : 0; U.uGloss.value = quick || k % 2 === 0 ? 1 : 0;
    // shadows
    const s = this.sun; s.left = s.bottom = -b.r; s.right = s.top = b.r; s.near = 1; s.far = 2 * b.r + 20; s.position.copy(b.c).addScaledVector(dir, b.r + 10); s.up.set(Math.abs(dir.z) > .95 ? 1 : 0, 0, Math.abs(dir.z) > .95 ? 0 : 1); s.lookAt(b.c); s.updateMatrixWorld(); s.updateProjectionMatrix();
    U.uL.value.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse); U.uPush.value = b.r / 1024 * 1.6;
    U.tS.value = null; this.scene.overrideMaterial = this.depth; R.setRenderTarget(this.S); R.clear(); R.render(this.scene, s); this.scene.overrideMaterial = null; U.tS.value = this.S.depthTexture;
    // colour, part number, direction and depth
    R.setRenderTarget(T.g); R.clear(); R.render(this.scene, this.cam);
    // outlines, then add to the sum
    const e = this.add.uniforms, a = quick ? 0 : h(k, 11) * 3.1416, r = line / 2; e.tC.value = T.g.texture[0]; e.tG.value = T.g.texture[1];
    e.uO.value.set(Math.cos(a) * r / T.w, Math.sin(a) * r / T.h, -Math.sin(a) * r / T.w, Math.cos(a) * r / T.h); this.pass(this.add, into, k <= 0);
  }
  pass(mat, target, clear) { const R = this.R; this.quad.material = mat; R.setRenderTarget(target); if (clear) R.clear(); R.render(this.flat, this.cam0); }
  show(target, T, na, nb, mix, bg, clear) { const u = this.out.uniforms; u.tA.value = T.a.texture; u.tB.value = T.b.texture; u.uN.value.set(na, nb, mix); u.uBg.value.copy(bg); u.uClear.value = clear ? 1 : 0; this.pass(this.out, target, false); }

  /* A finished picture as a canvas. V.vh is the height of the whole picture in mm. */
  async picture(V, W, H, { n = 48, bg = "#ffffff", clear = false, line = 1.6, step = null } = {}) {
    const out = document.createElement("canvas"); out.width = W; out.height = H; const ctx = out.getContext("2d"), pad = Math.ceil(line) + 2, size = this.maxSize - 2 * pad, tiles = [], ground = new THREE.Color(bg).convertSRGBToLinear();
    for (let y = 0; y < H; y += size) for (let x = 0; x < W; x += size) tiles.push([x, y, Math.min(size, W - x), Math.min(size, H - y)]);
    this.U.uBg.value.copy(ground); let T = null, P = null, done = 0;
    for (const [x, y, w, h] of tiles) {
      const w2 = w + 2 * pad, h2 = h + 2 * pad;
      if (!T || T.w !== w2 || T.h !== h2) { Studio.drop(T); P?.dispose(); T = this.targets(w2, h2); P = new THREE.WebGLRenderTarget(w2, h2, { depthBuffer: false }); }
      for (let k = 0; k < n; k++) { this.sample(T, T.b, k, V, W, H, x - pad, y - pad, line); if (step && k % 8 === 7) { step((done + (k + 1) / n) / tiles.length); await new Promise(r => setTimeout(r)); } }
      this.show(P, { a: T.b, b: T.b }, n, 0, 0, ground, clear);
      const px = new Uint8Array(w2 * h2 * 4), im = ctx.createImageData(w, h); this.R.readRenderTargetPixels(P, 0, 0, w2, h2, px);
      for (let j = 0; j < h; j++) { const s = ((h2 - 1 - pad - j) * w2 + pad) * 4; im.data.set(px.subarray(s, s + w * 4), j * w * 4); }
      ctx.putImageData(im, x, y); done++;
    }
    Studio.drop(T); P?.dispose(); return out;
  }

  /* Where each visible part can be pointed at: Map id -> { p: [x, y, z], n: size } plus a small map of part numbers */
  spots(V, W, H) {
    const w = 480, h = Math.max(60, Math.round(480 * H / W)), R = this.R; if (!this.I || this.I.height !== h) { this.I?.dispose(); this.I = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); }
    this.aim(V, W, H); this.cam.setViewOffset(W, H, 0, 0, W, H); const all = [...this.meshes.values()].filter(m => m.visible);
    for (const m of all) m.material = m.userData.id; this.cam.layers.disable(1); R.setRenderTarget(this.I); R.clear(); R.render(this.scene, this.cam); this.cam.layers.enable(1); for (const m of all) m.material = m.userData.mat;
    const px = new Uint8Array(w * h * 4); R.readRenderTargetPixels(this.I, 0, 0, w, h, px);
    const id = new Uint8Array(w * h), main = new Uint8Array(w * h), far = new Uint16Array(w * h); for (let i = 0; i < w * h; i++) { id[i] = px[i * 4] % 100; main[i] = px[i * 4] < 100; }
    // distance to the nearest pixel of another part
    const get = (x, y, i, v) => x < 0 || y < 0 || x >= w || y >= h ? 0 : id[y * w + x] === v ? far[y * w + x] : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; far[i] = id[i] ? 1 + Math.min(get(x - 1, y, i, id[i]), get(x, y - 1, i, id[i])) : 0; }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (id[i]) far[i] = Math.min(far[i], 1 + Math.min(get(x + 1, y, i, id[i]), get(x, y + 1, i, id[i]))); }
    // point at the main mesh of a part; at the rest of it only if the main mesh is hidden
    const sum = {}; for (let i = 0; i < w * h; i++) if (id[i]) { const s = sum[id[i]] ||= { n: 0, all: [0, 0, 0], main: [0, 0, 0], b: -1e9 }; s.n++; for (const t of main[i] ? [s.all, s.main] : [s.all]) { t[0]++; t[1] += i % w; t[2] += i / w | 0; } }
    for (let i = 0; i < w * h; i++) if (id[i]) { const s = sum[id[i]], t = s.main[0] >= 5 ? s.main : s.all; if (t === s.main && !main[i]) continue; const q = far[i] * 3 - Math.hypot(i % w - t[1] / t[0], (i / w | 0) - t[2] / t[0]) * .35; if (q > s.b) { s.b = q; s.i = i; } }
    const A = this.A, spots = new Map(); this.map = { w, h, id, px, A, D: this.D, far: this.cam.far, c: V.c, vw: V.vh * W / H, vh: V.vh };
    for (const p of this.part.values()) { const s = sum[p.i]; if (!s || s.n < 6) continue; const i = s.i * 4, z = (px[i + 1] / 255 + px[i + 2] / 65025 + px[i + 3] / 16581375) * this.cam.far, a = ((s.i % w + .5) / w - .5) * V.vh * W / H, b = (((s.i / w | 0) + .5) / h - .5) * V.vh, d = this.D - z; spots.set(p.id, { n: s.n, main: s.main[0] >= 5, p: [0, 1, 2].map(k => V.c[k] + A.r[k] * a + A.u[k] * b + A.d[k] * d) }); }
    return spots;
  }
  /* Is a point in space in plain view, with no solid part in front of it? */
  open(p) {
    const m = this.map; if (!m) return true; const q = p.map((x, i) => x - m.c[i]), dot = a => a[0] * q[0] + a[1] * q[1] + a[2] * q[2], x = Math.floor((dot(m.A.r) / m.vw + .5) * m.w), y = Math.floor((dot(m.A.u) / m.vh + .5) * m.h);
    if (x < 0 || y < 0 || x >= m.w || y >= m.h || !m.id[y * m.w + x]) return true; const i = (y * m.w + x) * 4; return (m.px[i + 1] / 255 + m.px[i + 2] / 65025 + m.px[i + 3] / 16581375) * m.far > m.D - dot(m.A.d) - 1;
  }
  /* Part under a point, from the small map (0…1 across and down) */
  under(fx, fy) { const m = this.map; if (!m) return null; const i = m.id[Math.min(m.h - 1, Math.floor((1 - fy) * m.h)) * m.w + Math.min(m.w - 1, Math.floor(fx * m.w))]; if (!i) return null; for (const p of this.part.values()) if (p.i === i) return p.id; return null; }

  setupShaders() {
    const v3 = () => ({ value: new THREE.Vector3() }), f = x => ({ value: x });
    this.U = { uDir: v3(), uView: v3(), uAxis: v3(), uBg: { value: new THREE.Color(1, 1, 1) }, uL: { value: new THREE.Matrix4() }, tS: f(null), uKey: f(1), uSky: f(0), uBase: f(0), uSoft: f(0), uGloss: f(1), uPush: f(.2), uH: f(100), uD0: f(500), uFar: f(1000) };
    const n = 2048; this.S = new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.S.depthTexture = new THREE.DepthTexture(n, n); this.S.depthTexture.type = THREE.UnsignedIntType;
    this.depth = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "void main(){gl_FragColor=vec4(1.);}" });
    this.vs = `uniform mat4 uL; uniform float uPush; out vec3 vN, vS; out float vD;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vec4 s = uL * vec4(w.xyz + vN * uPush, 1.); vS = s.xyz * .5 + .5; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`;
    this.fs = `precision highp float; precision highp sampler2D;
      uniform sampler2D tS; uniform vec3 uC, uDir, uView, uAxis, uBg; uniform float uId, uFade, uA, uKey, uSky, uBase, uSoft, uGloss, uH, uD0;
      in vec3 vN, vS; in float vD; layout(location = 0) out vec4 oC; layout(location = 1) out vec4 oG;
      float lit(vec3 s){ if (min(s.x, s.y) < 0. || max(s.x, s.y) > 1.) return 1.; float z = s.z - .0006;
        if (uSoft < .5) return step(z, texture(tS, s.xy).r);
        float a = 0.; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) a += step(z, texture(tS, s.xy + vec2(i, j) * .0009).r); return a / 9.; }
      void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        float d = max(dot(n, uDir), 0.), s = d > 0. ? max(lit(vS), -uFade) : 0., up = .5 + .5 * dot(n, uAxis);
        vec3 c = uC * (uBase + uSky * up + uKey * d * s);
        c += uGloss * s * .10 * pow(max(dot(n, normalize(uDir + uView)), 0.), 40.);
        float a = uA < 1. ? uA + (1. - uA) * .5 * pow(1. - abs(dot(n, uView)), 3.) : 1.;
        c = mix(c, uBg, max(uFade, 0.)); oC = vec4(c, a);
        vec3 q = mat3(viewMatrix) * n; oG = uA < 1. ? vec4(0.) : vec4(uId + (uFade > 0. ? .25 : 0.), q.xy, (vD - uD0) / uH); }`;
    this.idv = "varying float vD; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); vD = -v.z; gl_Position = projectionMatrix * v; }";
    this.idf = "uniform float uId, uFar; varying float vD; void main(){ float d = clamp(vD / uFar, 0., .99999); vec3 e = fract(d * vec3(1., 255., 65025.)); e -= e.yzz * vec3(1. / 255., 1. / 255., 0.); gl_FragColor = vec4(uId / 255., e); }";
    const flat = "out vec2 vU; void main(){ vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }", full = o => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: flat, depthTest: false, depthWrite: false, ...o });
    this.add = full({ blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true,
      uniforms: { tC: f(null), tG: f(null), uO: { value: new THREE.Vector4() }, uInk: { value: new THREE.Color("#13202a").convertSRGBToLinear() } },
      fragmentShader: `precision highp float; precision highp sampler2D; uniform sampler2D tC, tG; uniform vec4 uO; uniform vec3 uInk; in vec2 vU; out vec4 o;
        vec3 nn(vec4 g){ return vec3(g.yz, sqrt(max(0., 1. - dot(g.yz, g.yz)))); }
        vec2 edge(vec4 g, vec4 a, vec4 b){ float i = floor(g.x + .01), ia = floor(a.x + .01), ib = floor(b.x + .01), da = ia < .5 ? 1e3 : a.w, db = ib < .5 ? 1e3 : b.w, t = .0006 + abs(g.w) * .001, e = 0., c = 0.;
          if (ia != i && (da > g.w + t || (abs(da - g.w) <= t && i > ia))) e = 1.;
          if (ib != i && (db > g.w + t || (abs(db - g.w) <= t && i > ib))) e = 1.;
          if (ia == i && ib == i) { float q = .0035 + abs(g.w) * .004; e = max(e, smoothstep(q, 2.2 * q, da + db - 2. * g.w)); }
          if (ia == i) c = 1. - dot(nn(g), nn(a)); if (ib == i) c = max(c, 1. - dot(nn(g), nn(b))); return vec2(e, smoothstep(.16, .5, c)); }
        void main(){ vec4 c = texture(tC, vU), g = texture(tG, vU); if (g.x > .5) {
            vec2 e = max(edge(g, texture(tG, vU + uO.xy), texture(tG, vU - uO.xy)), edge(g, texture(tG, vU + uO.zw), texture(tG, vU - uO.zw)));
            float l = dot(c.rgb, vec3(.25, .65, .1)), k = max(e.x * .82, e.y * .38) * (fract(g.x) > .1 ? .3 : 1.);
            c.rgb = mix(c.rgb, mix(c.rgb + .09, uInk, smoothstep(.012, .06, l)), k); }
          o = c; }` });
    this.out = full({ uniforms: { tA: f(null), tB: f(null), uN: v3(), uBg: { value: new THREE.Color() }, uClear: f(0) },
      fragmentShader: `precision highp float; precision highp sampler2D; uniform sampler2D tA, tB; uniform vec3 uN, uBg; uniform float uClear; in vec2 vU; out vec4 o;
        vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(12.92 * c, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
        void main(){ vec4 c = texture(tA, vU) / uN.x; if (uN.y > 0.) c = mix(c, texture(tB, vU) / uN.y, uN.z); c.a = clamp(c.a, 0., 1.);
          float r = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
          o = uClear > .5 ? vec4(srgb(c.a > 0. ? c.rgb / c.a : vec3(0.)), c.a) : vec4(srgb(c.rgb + uBg * (1. - c.a)) + r, 1.); }` });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new THREE.Mesh(g, this.add); this.quad.frustumCulled = false; this.flat = new THREE.Scene(); this.flat.add(this.quad); this.cam0 = new THREE.Camera();
  }
}
