// Shared by the 3D games: a renderer with flat, matte colours, shapes joined into single meshes, puffs and noise
const World = (kit, o) => {
  const gl = new T3.WebGLRenderer({ canvas: kit.view, antialias: true, powerPreference: 'high-performance' });
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(o.fov || 62, 16 / 9, .1, o.far || 1500), V = (x, y, z) => new T3.Vector3(x, y, z);
  scene.background = new T3.Color(o.sky); scene.fog = new T3.Fog(o.haze || o.sky, o.near || 100, (o.far || 1500) * .92);
  scene.add(new T3.HemisphereLight(o.light || '#ffffff', o.ground || '#7d8a78', o.soft ?? 1.9));
  const sun = new T3.DirectionalLight(o.sunny || '#fff1d8', o.sun ?? 2.2); sun.position.set(...(o.from || [60, 90, 40])); scene.add(sun);
  const matte = new T3.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: o.both ? T3.DoubleSide : 0 });

  // Colours a shape, moves it, and gives it back without shared corners, ready to be joined
  const m4 = new T3.Matrix4(), qt = new T3.Quaternion(), eu = new T3.Euler();
  const part = (geo, colour, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(m4.compose(V(x, y, z), qt.setFromEuler(eu.set(rx, ry, rz)), V(sx, sy, sz)));
    const c = new T3.Color(colour), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T3.Float32BufferAttribute(a, 3)); return g;
  };
  const join = parts => { const g = new T3.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const n = parts.reduce((s, p) => s + p.attributes[k].array.length, 0), a = new Float32Array(n); let i = 0; for (const p of parts) { a.set(p.attributes[k].array, i); i += p.attributes[k].array.length; } g.setAttribute(k, new T3.Float32BufferAttribute(a, 3)); } return g; };
  const box = (w, h, d, c, ...at) => part(new T3.BoxGeometry(w, h, d), c, ...at);
  const tube = (r1, r2, h, c, sides = 8, ...at) => part(new T3.CylinderGeometry(r1, r2, h, sides), c, ...at);
  const ball = (r, c, ...at) => part(new T3.IcosahedronGeometry(r, 1), c, ...at);
  const solid = (parts, add = scene) => { const m = new T3.Mesh(join(parts), matte); add?.add(m); return m; };
  // The same shape many times: list of [x, y, z, size, turn]
  const many = (parts, list) => { const m = new T3.InstancedMesh(join(parts), matte, list.length), d = new T3.Object3D(); list.forEach(([x, y, z, s = 1, r = 0], i) => { d.position.set(x, y, z); d.scale.setScalar(s); d.rotation.set(0, r, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.frustumCulled = false; scene.add(m); return m; };
  // A surface from rows of points, each with its own colour
  const sheet = (rows, colours) => { const p = [], c = [], t = new T3.Color(); const put = (i, j) => { p.push(...rows[i][j]); t.set(colours(i, j)); c.push(t.r, t.g, t.b); }; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[i].length - 1; j++) { const n = p.length / 3; put(i, j); put(i + 1, j); put(i, j + 1); put(i, j + 1); put(i + 1, j); put(i + 1, j + 1); for (let k = 1; k < 6; k++) for (let q = 0; q < 3; q++) c[(n + k) * 3 + q] = c[n * 3 + q]; } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T3.Mesh(g, matte); m.frustumCulled = false; scene.add(m); return m; };
  const shadowMat = new T3.MeshBasicMaterial({ color: '#10181c', transparent: true, opacity: .3, depthWrite: false });
  const shadow = (w, d) => { const m = new T3.Mesh(new T3.CircleGeometry(.5, 14), shadowMat); m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); const g = new T3.Group(); g.add(m); scene.add(g); return g; };

  // Smoke, dust, sparks: small shapes that shrink away
  const MAX = 260, pm = new T3.InstancedMesh(new T3.IcosahedronGeometry(1, 0), new T3.MeshBasicMaterial({ fog: true }), MAX), ps = [], pd = new T3.Object3D(), pc = new T3.Color(); let pn = 0;
  pm.frustumCulled = false; for (let i = 0; i < MAX; i++) { ps.push({ t: 0, life: 1 }); pd.scale.setScalar(0); pd.updateMatrix(); pm.setMatrixAt(i, pd.matrix); pm.setColorAt(i, pc.set('#fff')); } scene.add(pm);
  const puff = (x, y, z, vx, vy, vz, size, life, colour, grow = 0) => { const p = ps[pn]; Object.assign(p, { x, y, z, vx, vy, vz, size, life, t: life, grow }); pm.setColorAt(pn, pc.set(colour)); pm.instanceColor.needsUpdate = true; pn = (pn + 1) % MAX; };
  const puffs = dt => { ps.forEach((p, i) => { if (p.t <= 0 && p.gone) return; p.t -= dt; p.gone = p.t <= 0; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = Math.max(0, p.t / p.life); pd.position.set(p.x, p.y, p.z); pd.rotation.set(p.t * 3, i, 0); pd.scale.setScalar(p.gone ? 0 : p.size * (p.grow ? (1 + (1 - k) * p.grow) * Math.min(1, k * 2) : k)); pd.updateMatrix(); pm.setMatrixAt(i, pd.matrix); }); pm.instanceMatrix.needsUpdate = true; };

  return { gl, scene, cam, V, part, join, box, tube, ball, solid, many, sheet, shadow, puff, puffs, matte,
    draw() { gl.render(scene, cam); },
    resize(w, h, r) { gl.setPixelRatio(r); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
    end() { scene.traverse(x => { x.geometry?.dispose(); }); gl.dispose(); gl.forceContextLoss(); } };
};
World.random = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
World.noise = (() => { const h = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }; return (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }; })();
World.fbm = (x, y) => World.noise(x, y) * .55 + World.noise(x * 2.1, y * 2.1) * .28 + World.noise(x * 4.3, y * 4.3) * .17;
