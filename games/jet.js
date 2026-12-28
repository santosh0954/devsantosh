// Sky Patrol: a fighter jet over endless islands, against waves of jets and airships
Arcade.add('jet', kit => {
  const { key, sound } = kit, { sin, cos, abs, min, max, PI, hypot, atan2, exp, random } = Math, clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const W = World(kit, { sky: '#f0c9a0', haze: '#ecc7a4', near: 500, far: 2700, fov: 62, ground: '#4a6f78', light: '#ffe9d0', sunny: '#ffd9a8', sun: 2.6, soft: 1.8, from: [-80, 50, -60], both: true }), { box, tube, ball, V } = W, rnd = random;
  const turn = d => { d %= 2 * PI; return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };

  // Endless islands: the same grid follows the jet and takes its heights from noise
  const height = (x, z) => { const n = World.fbm(x / 760 + 50, z / 760 + 20), r = World.noise(x / 210, z / 210); return max(-14, (n - .47) * 620 + (n > .5 ? (n - .5) * r * 760 : 0)); };
  const G = 92, C = 52, geo = new T3.BufferGeometry(), pos = new Float32Array(G * G * 18), col = new Float32Array(G * G * 18), nor = new Float32Array(G * G * 18), H = new Float32Array((G + 1) ** 2); let gx = 1e9, gz = 1e9;
  geo.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T3.Float32BufferAttribute(col, 3)); geo.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3));
  const P = geo.attributes.position.array, K = geo.attributes.color.array, shades = ['#e3cf9a', '#8da262', '#7a9258', '#8c8672', '#a59d8a', '#f3efe6'].map(c => new T3.Color(c));
  const land = (x, z) => { const a = Math.round(x / C / 4) * 4, b = Math.round(z / C / 4) * 4; if (a === gx && b === gz) return; gx = a; gz = b; let i, j, n = 0;
    for (i = 0; i <= G; i++) for (j = 0; j <= G; j++) H[i * (G + 1) + j] = height((a + j - G / 2) * C, (b + i - G / 2) * C);
    const put = (i, j) => { P[n++] = (a + j - G / 2) * C; P[n++] = H[i * (G + 1) + j]; P[n++] = (b + i - G / 2) * C; };
    for (i = 0; i < G; i++) for (j = 0; j < G; j++) { const s = n; put(i, j); put(i + 1, j); put(i, j + 1); put(i, j + 1); put(i + 1, j); put(i + 1, j + 1); for (let t = 0; t < 2; t++) { const h = (P[s + t * 9 + 1] + P[s + t * 9 + 4] + P[s + t * 9 + 7]) / 3, c = shades[h < 7 ? 0 : h < 46 ? 1 : h < 100 ? 2 : h < 150 ? 3 : h < 195 ? 4 : 5]; for (let v = 0; v < 3; v++) { K[s + t * 9 + v * 3] = c.r; K[s + t * 9 + v * 3 + 1] = c.g; K[s + t * 9 + v * 3 + 2] = c.b; } } }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; };
  const ground = new T3.Mesh(geo, W.matte); ground.frustumCulled = false; W.scene.add(ground);
  const sea = new T3.Mesh(new T3.PlaneGeometry(7000, 7000), new T3.MeshBasicMaterial({ color: '#3f8c93' })); sea.rotation.x = -PI / 2; W.scene.add(sea);
  const fluffy = new T3.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: '#a88f80', emissiveIntensity: .75 });
  const clouds = Array.from({ length: 34 }, () => { const s = 18 + rnd() * 26, m = W.solid([ball(s, '#fff3e4', 0, 0, 0, 0, 0, 0, 1.6, .55, 1), ball(s * .7, '#ffecd8', s * 1.2, -2, 4, 0, 0, 0, 1.4, .5, 1), ball(s * .6, '#fff7ec', -s, 2, -6, 0, 0, 0, 1.4, .55, 1)]); m.material = fluffy; m.position.set((rnd() - .5) * 3600, 230 + rnd() * 260, (rnd() - .5) * 3600); return m; });

  const jetShape = (a, b, trim) => [W.part(new T3.ConeGeometry(.75, 3.4, 8), a, 0, 0, -5.6, -PI / 2), tube(.75, .95, 6.6, a, 8, 0, 0, -.6, PI / 2), W.part(new T3.SphereGeometry(.62, 8, 6), '#1f3440', 0, .62, -2.4, 0, 0, 0, .8, .9, 2.1), tri([[-.6, 0, -1.6], [-6, -.1, 2.6], [-.6, 0, 3]], b), tri([[.6, 0, -1.6], [6, -.1, 2.6], [.6, 0, 3]], b), tri([[-5, -.08, 1.8], [-6, -.1, 2.6], [-4, -.08, 2.72]], trim, .03), tri([[5, -.08, 1.8], [6, -.1, 2.6], [4, -.08, 2.72]], trim, .03), tri([[-.6, 0, 2.6], [-2.7, 0, 4.4], [-.6, 0, 4.3]], b), tri([[.6, 0, 2.6], [2.7, 0, 4.4], [.6, 0, 4.3]], b), tri([[-.6, .4, 1.6], [-1.1, 2.7, 4.3], [-.6, .4, 4]], trim), tri([[.6, .4, 1.6], [1.1, 2.7, 4.3], [.6, .4, 4]], trim), tube(.55, .7, .9, '#262f35', 8, 0, 0, 3.1, PI / 2)];
  const tri = (p, c, up = 0) => { const g = new T3.BufferGeometry(), t = .09, v = [...p.map(q => [q[0], q[1] + t + up, q[2]]), ...p.map(q => [q[0], q[1] - t, q[2]])]; g.setAttribute('position', new T3.Float32BufferAttribute([0, 1, 2, 5, 4, 3].flatMap(i => v[i]), 3)); g.computeVertexNormals(); return W.part(g, c); };
  const me = W.solid(jetShape('#e9e5d8', '#0e6e73', '#e2903a')); me.rotation.order = 'YXZ';
  const foeShape = jetShape('#4b3a44', '#7d3b32', '#e0b45a');
  const airShape = [ball(1, '#a3483a', 0, 0, 0, 0, 0, 0, 13, 13, 44), ball(1, '#c9bfa8', 0, 1, 0, 0, 0, 0, 13.3, 3, 44.4), box(7, 5, 22, '#39313a', 0, -15, -4), box(1.4, 16, 12, '#39313a', 0, 9, 38), box(1.4, 16, 12, '#39313a', 0, -9, 38), box(26, 1.4, 12, '#39313a', 0, 0, 38)];
  const st = { x: 0, y: 260, z: 0, yaw: 0, pitch: 0, bank: 0, hp: 100, score: 0, wave: 0, ammo: 4, reload: 0, gun: 0, lock: 0, target: null, down: 0, kills: 0 };
  let foes = [], shots = [], rockets = [], note = '', noteT = 0, shake = 0, pause = 1.2, hurt = 0, time = 0, fov = 62;
  const say = (t, s = 2) => { note = t; noteT = s; }, dir = (yaw, pitch) => V(-sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
  const engine = sound.hum('noise', 420), whine = sound.hum('sawtooth', 500);
  const wave = () => { st.wave++; const n = min(7, 1 + st.wave); st.hp = min(100, st.hp + 25); st.ammo = 4;
    for (let i = 0; i < n; i++) { const a = st.yaw + (rnd() - .5) * 1.4, d = 900 + rnd() * 500, x = st.x - sin(a) * d, z = st.z - cos(a) * d, m = W.solid(foeShape); m.rotation.order = 'YXZ'; foes.push({ m, x, z, y: max(height(x, z), 0) + 140 + rnd() * 160, yaw: a + PI, pitch: 0, bank: 0, hp: 30, max: 30, r: 9, t: 0, away: 0, gun: 2 + rnd() * 2, skill: min(1, .5 + st.wave * .07) }); }
    if (st.wave % 2 === 0) { const a = st.yaw + (rnd() - .5) * .8, x = st.x - sin(a) * 1500, z = st.z - cos(a) * 1500, m = W.solid(airShape); m.rotation.order = 'YXZ'; foes.push({ m, x, z, y: 330, yaw: a + PI / 2, pitch: 0, bank: 0, hp: 170 + st.wave * 15, max: 170 + st.wave * 15, r: 26, air: true, gun: 2 }); say(`Wave ${st.wave}, with an airship`, 2.6); } else say(`Wave ${st.wave}`, 2.2);
    sound.tone(520, .2, .14, 'triangle', 780); };
  // Tracers are thin boxes, kept and used again
  const pool = (n, shape) => { const all = Array.from({ length: n }, () => { const m = W.solid(shape); m.visible = false; return m; }); return () => all.find(m => !m.visible); };
  const tracer = pool(70, [box(.28, .28, 9, '#ffe08a')]), flak = pool(40, [ball(1, '#ff7a4a')]), dart = pool(8, [tube(.28, .28, 3.4, '#f4f1e8', 6, 0, 0, 0, PI / 2), W.part(new T3.ConeGeometry(.28, .9, 6), '#d8402a', 0, 0, -2.1, -PI / 2)]);
  const boom = (x, y, z, k = 1) => { for (let i = 0; i < 26 * k; i++) W.puff(x, y, z, (rnd() - .5) * 46 * k, (rnd() - .3) * 40 * k, (rnd() - .5) * 46 * k, 2.4 + rnd() * 3 * k, .7 + rnd() * .8, ['#ffd27a', '#f08a3c', '#c9502c', '#5a5052'][rnd() * 4 | 0], .6); sound.noise(.7, .45, 900, 60); };
  const kill = f => { f.dead = true; f.m.visible = false; W.scene.remove(f.m); f.m.geometry.dispose(); boom(f.x, f.y, f.z, f.air ? 2.6 : 1); if (f.air) for (let i = 0; i < 3; i++) setTimeout(() => sound.noise(.6, .4, 700, 50), i * 180); st.score += f.air ? 500 : 100; st.kills++; say(f.air ? 'Airship down, 500' : 'Hit, 100', 1.2); };
  const damage = (n, why) => { if (st.down) return; st.hp -= n; hurt = 1; shake = min(1.2, shake + n / 18); sound.noise(.2, .3, 500, 100); if (st.hp <= 0) { st.hp = 0; st.down = .01; boom(st.x, st.y, st.z, 1.5); me.visible = false; engine.set(0); whine.set(0); kit.over('Shot down', `${st.kills} ${st.kills === 1 ? 'target' : 'targets'}, ${st.score.toLocaleString('en-IN')} points, wave ${Math.max(1, st.wave)}.`, st.score); } };

  const step = dt => {
    time += dt; noteT -= dt; hurt = max(0, hurt - dt * 2.4); shake = max(0, shake - dt * 2);
    if (st.down) { st.down += dt; W.puffs(dt); return; }
    const ix = clamp((key.right || 0) - (key.left || 0) + key.x, -1, 1), iy = clamp((key.up || 0) - (key.down || 0) - key.y, -1, 1), fast = 118;
    st.bank = mix(st.bank, -ix * 1.12, 1 - exp(-dt * 4.2)); st.yaw += sin(st.bank) * 1.12 * dt; st.pitch = mix(st.pitch, iy * .8, 1 - exp(-dt * 2.6));
    const d = dir(st.yaw, st.pitch); st.x += d.x * fast * dt; st.y += d.y * fast * dt; st.z += d.z * fast * dt; if (st.y > 620) st.y = mix(st.y, 620, dt * 3);
    const floor = max(0, height(st.x, st.z)); if (st.y < floor + 7) { st.y = floor + 8; st.pitch = .55; damage(24); for (let i = 0; i < 12; i++) W.puff(st.x, st.y - 5, st.z, (rnd() - .5) * 40, rnd() * 25, (rnd() - .5) * 40, 2.5, .8, floor > 1 ? '#a99a6c' : '#dff0ee'); if (!st.down) say('Pull up', 1.4); }
    me.position.set(st.x, st.y, st.z); me.rotation.set(st.pitch, st.yaw, st.bank);
    land(st.x, st.z); sea.position.set(st.x, 0, st.z);
    clouds.forEach(c => { for (const k of ['x', 'z']) { const q = c.position[k] - st[k]; if (q > 1800) c.position[k] -= 3600; if (q < -1800) c.position[k] += 3600; } });
    if (rnd() < dt * 50) for (const s of [-1, 1]) W.puff(st.x + cos(st.yaw) * cos(st.bank) * 5.8 * s, st.y + sin(st.bank) * 5.8 * s, st.z - sin(st.yaw) * cos(st.bank) * 5.8 * s, 0, 0, 0, abs(st.bank) > .5 ? .32 : .16, .8, '#fff6e8');
    W.puff(st.x - d.x * 5, st.y - d.y * 5, st.z - d.z * 5, d.x * 70, d.y * 70, d.z * 70, .7, .1, '#ffb45a');

    // The target nearest to the middle of the view, and the lock on it
    let best = null, bs = .34; for (const f of foes) { const q = V(f.x - st.x, f.y - st.y, f.z - st.z), l = q.length(); f.dist = l; const a = Math.acos(clamp(q.dot(d) / l, -1, 1)); f.angle = a; if (l < 1300 && a < bs) { bs = a; best = f; } }
    if (best !== st.target) { st.target = best; st.lock = 0; } if (best) { const was = st.lock; st.lock = min(1, st.lock + dt * 1.15); if (was < 1 && st.lock === 1) sound.tone(1250, .18, .1, 'square'); }
    // Guns bend slightly towards the target, aimed where it will be
    st.gun -= dt; if (key.a && st.gun <= 0) { st.gun = .075; let a = d.clone(); if (best && best.angle < .17) { const t = best.dist / 720, v = dir(best.yaw, best.pitch).multiplyScalar(best.air ? 14 : 84); a = V(best.x + v.x * t - st.x, best.y + v.y * t - st.y, best.z + v.z * t - st.z).normalize(); } const s = (shots.n = -(shots.n || 1)); a.x += (rnd() - .5) * .012; a.y += (rnd() - .5) * .012; a.z += (rnd() - .5) * .012; fire(tracer(), st.x + cos(st.yaw) * s * 1.6, st.y, st.z - sin(st.yaw) * s * 1.6, a, 720, 1.5, true); sound.noise(.06, .16, 2600, 500); }
    if (st.ammo < 4) { st.reload += dt; if (st.reload > 4) { st.reload = 0; st.ammo++; } }
    if (kit.hit('b')) { if (st.ammo > 0 && st.lock === 1) { const m = dart(); if (m) { m.visible = true; st.ammo--; st.lock = 0; rockets.push({ m, x: st.x, y: st.y - 2, z: st.z, d: d.clone(), f: best, t: 5, v: 150 }); sound.noise(.9, .32, 1800, 200); } } else { sound.tone(150, .12, .14, 'square'); say(st.ammo ? 'No lock yet' : 'Reloading', .9); } }
    rockets = rockets.filter(r => { r.t -= dt; r.v = min(330, r.v + 260 * dt); if (!r.f.dead) { const q = V(r.f.x - r.x, r.f.y - r.y, r.f.z - r.z), l = q.length(); r.d.lerp(q.divideScalar(l), 1 - exp(-dt * 5.5)).normalize(); if (l < r.f.r + 6) { r.f.hp -= 60; boom(r.x, r.y, r.z, .5); if (r.f.hp <= 0) kill(r.f); r.t = 0; } }
      r.x += r.d.x * r.v * dt; r.y += r.d.y * r.v * dt; r.z += r.d.z * r.v * dt; r.m.position.set(r.x, r.y, r.z); r.m.lookAt(r.x - r.d.x, r.y - r.d.y, r.z - r.d.z); W.puff(r.x, r.y, r.z, (rnd() - .5) * 4, (rnd() - .5) * 4, (rnd() - .5) * 4, 1.1, .7, '#efe6d8', 1.4); if (r.t <= 0) r.m.visible = false; return r.t > 0; });

    for (const f of foes) { const q = V(st.x - f.x, st.y - f.y, st.z - f.z), l = q.length(), hx = atan2(-q.x, -q.z);
      f.gun -= dt;
      if (f.air) { f.yaw += .03 * dt; const v = dir(f.yaw, 0); f.x += v.x * 14 * dt; f.z += v.z * 14 * dt; f.y = max(f.y, height(f.x, f.z) + 150); if (f.gun <= 0 && l < 1000) { f.gun = max(.5, 1.5 - st.wave * .08); const t = l / 230, a = V(q.x + d.x * fast * t + (rnd() - .5) * 60, q.y + 14 + d.y * fast * t + (rnd() - .5) * 60, q.z + d.z * fast * t + (rnd() - .5) * 60).normalize(); fire(flak(), f.x, f.y - 14, f.z, a, 230, 5, false, 9); sound.noise(.15, .1, 400, 100); } }
      else { f.away -= dt; if (l < 130 && f.away <= 0) { f.away = 2.6 + rnd() * 2; f.goal = f.yaw + (rnd() < .5 ? -1 : 1) * (1 + rnd()); }
        const w = f.away > 0 ? turn(f.goal - f.yaw) : turn(hx - f.yaw), rate = .62 + f.skill * .3; f.bank = mix(f.bank, clamp(w * 1.6, -1.1, 1.1), 1 - exp(-dt * 3)); f.yaw += clamp(w, -1, 1) * rate * dt;
        const fl = max(0, height(f.x, f.z)), up = f.y < fl + 60 ? .6 : f.away > 0 ? .15 : clamp(q.y / max(80, l), -.5, .5); f.pitch = mix(f.pitch, up, 1 - exp(-dt * 1.8)); const v = dir(f.yaw, f.pitch); f.x += v.x * 84 * dt; f.y += v.y * 84 * dt; f.z += v.z * 84 * dt;
        if (f.gun <= 0 && f.away <= 0 && l < 560 && abs(w) < .16) { f.burst = 5; f.gun = 2.6 - f.skill + rnd(); }
        if (f.burst > 0) { f.bt = (f.bt || 0) - dt; if (f.bt <= 0) { f.bt = .11; f.burst--; const t = l / 420, s = 34 * (1.25 - f.skill); fire(flak(), f.x, f.y, f.z, V(q.x + d.x * fast * t + (rnd() - .5) * s, q.y + d.y * fast * t + (rnd() - .5) * s, q.z + d.z * fast * t + (rnd() - .5) * s).normalize(), 420, 2, false, 5); } }
        if (f.hp < f.max * .6 && rnd() < dt * 30) W.puff(f.x, f.y, f.z, 0, 3, 0, 1.6, 1, '#6a6062', 1); }
      f.m.position.set(f.x, f.y, f.z); f.m.rotation.set(f.pitch, f.yaw, f.bank); if (l > 3200) { f.x = st.x + d.x * 1500; f.z = st.z + d.z * 1500; } }
    shots = shots.filter(s => { s.t -= dt; const ax = s.x, ay = s.y, az = s.z; s.x += s.d.x * s.v * dt; s.y += s.d.y * s.v * dt; s.z += s.d.z * s.v * dt; s.m.position.set(s.x, s.y, s.z);
      const near = (px, py, pz) => { const ex = s.x - ax, ey = s.y - ay, ez = s.z - az, u = clamp(((px - ax) * ex + (py - ay) * ey + (pz - az) * ez) / (ex * ex + ey * ey + ez * ez), 0, 1); return hypot(ax + ex * u - px, ay + ey * u - py, az + ez * u - pz); };
      if (s.mine) { for (const f of foes) if (!f.dead && near(f.x, f.y, f.z) < f.r) { f.hp -= 4; W.puff(s.x, s.y, s.z, 0, 0, 0, 1.4, .2, '#fff0b8'); sound.noise(.05, .1, 1800, 600); s.t = 0; if (f.hp <= 0) kill(f); break; } }
      else if (near(st.x, st.y, st.z) < 5.5) { damage(s.dmg); s.t = 0; }
      if (s.t <= 0) s.m.visible = false; return s.t > 0; });
    foes = foes.filter(f => !f.dead);
    if (!foes.length) { pause -= dt; if (pause <= 0) { pause = 2.4; wave(); } }

    engine.set(.16, 420 + abs(st.pitch) * 300); whine.set(.012, 180 + st.pitch * 60);
    const back = 17, cy = st.yaw + st.bank * .12, cd = dir(cy, st.pitch * .75), j = shake * 1.2; W.cam.position.set(st.x - cd.x * back + (rnd() - .5) * j, max(st.y - cd.y * back + 4.6, max(0, height(st.x - cd.x * back, st.z - cd.z * back)) + 3) + (rnd() - .5) * j, st.z - cd.z * back);
    W.cam.up.set(sin(st.yaw) * 0 - cos(st.yaw) * sin(st.bank * .32), cos(st.bank * .32), sin(st.yaw) * sin(st.bank * .32)); W.cam.lookAt(st.x + d.x * 60, st.y + d.y * 60 + 2, st.z + d.z * 60); W.puffs(dt);
  };
  const fire = (m, x, y, z, d, v, t, mine, dmg) => { if (!m) return; m.visible = true; m.position.set(x, y, z); m.lookAt(x + d.x, y + d.y, z + d.z); shots.push({ m, x, y, z, d, v, t, mine, dmg }); };

  const p3 = V(0, 0, 0), spot = (x, y, z) => { p3.set(x, y, z).project(W.cam); return { x: (p3.x + 1) / 2 * kit.w, y: (1 - p3.y) / 2 * kit.h, behind: p3.z > 1 }; };
  const draw = () => { W.draw(); const g = kit.g, { w, h } = kit, u = clamp(w / 900, .62, 1.25), top = kit.touch ? 0 : 0;
    const text = (t, x, y, s, al = 'left', c = '#fff') => { g.font = `${s * u}px "Jersey 20"`; g.textAlign = al; g.lineWidth = 4 * u; g.lineJoin = 'round'; g.strokeStyle = 'rgb(20 28 32/.75)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
    if (hurt > 0) { const v = g.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, w * .62); v.addColorStop(0, 'rgb(190 50 30/0)'); v.addColorStop(1, `rgb(190 50 30/${hurt * .6})`); g.fillStyle = v; g.fillRect(0, 0, w, h); }
    if (!st.down) { const d = dir(st.yaw, st.pitch), a = spot(st.x + d.x * 500, st.y + d.y * 500, st.z + d.z * 500); g.strokeStyle = '#fff'; g.lineWidth = 2 * u; g.beginPath(); g.arc(a.x, a.y, 13 * u, 0, 7); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(a.x + x * 13 * u, a.y + y * 13 * u); g.lineTo(a.x + x * 21 * u, a.y + y * 21 * u); } g.stroke();
      for (const f of foes) { const s = spot(f.x, f.y, f.z), on = f === st.target, k = clamp(f.r * 620 / f.dist, 13, 90) * u;
        if (s.behind || s.x < 12 || s.x > w - 12 || s.y < 12 || s.y > h - 12) { let dx = s.x - w / 2, dy = s.y - h / 2; if (s.behind) { dx = -dx; dy = -dy; } const m = min((w / 2 - 34 * u) / max(1, abs(dx)), (h / 2 - 34 * u) / max(1, abs(dy))), t = atan2(dy, dx); g.save(); g.translate(w / 2 + dx * m, h / 2 + dy * m); g.rotate(t); g.fillStyle = f.air ? '#e0b45a' : '#ff7a4a'; g.strokeStyle = 'rgb(20 28 32/.75)'; g.beginPath(); g.moveTo(13 * u, 0); g.lineTo(-7 * u, -9 * u); g.lineTo(-7 * u, 9 * u); g.closePath(); g.stroke(); g.fill(); g.restore(); continue; }
        g.strokeStyle = on ? (st.lock === 1 ? '#ff5a3a' : '#ffe08a') : 'rgb(255 255 255/.8)'; g.lineWidth = (on ? 2.5 : 1.5) * u; const c = k * .4; g.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(s.x + a * k, s.y + b * (k - c)); g.lineTo(s.x + a * k, s.y + b * k); g.lineTo(s.x + a * (k - c), s.y + b * k); } g.stroke();
        if (on) { g.beginPath(); g.arc(s.x, s.y, k * 1.45, -PI / 2, -PI / 2 + st.lock * 2 * PI); g.stroke(); if (st.lock === 1) text('Locked', s.x, s.y - k * 1.7, 22, 'center', '#ff8a6a'); }
        g.fillStyle = 'rgb(20 28 32/.7)'; g.fillRect(s.x - k, s.y + k + 6, k * 2, 4 * u); g.fillStyle = '#ff7a4a'; g.fillRect(s.x - k, s.y + k + 6, k * 2 * f.hp / f.max, 4 * u); } }
    text(st.score.toLocaleString('en-IN'), 20 * u, 52 * u, 54); text(`Wave ${st.wave}, ${foes.length} left`, 20 * u, 82 * u, 24);
    const bx = 20 * u, by = kit.touch ? 98 * u : h - 34 * u; g.fillStyle = 'rgb(20 28 32/.7)'; g.fillRect(bx, by, 190 * u, 13 * u); g.fillStyle = st.hp > 35 ? '#5fb7a6' : '#e2603a'; g.fillRect(bx + 2, by + 2, (190 * u - 4) * st.hp / 100, 13 * u - 4); if (!kit.touch) text('Armour', bx, by - 8 * u, 22);
    for (let i = 0; i < 4; i++) { const x = w - 26 * u - i * 20 * u, y = kit.touch ? 150 * u : h - 22 * u; g.fillStyle = i < st.ammo ? '#f4f1e8' : 'rgb(20 28 32/.5)'; g.strokeStyle = 'rgb(20 28 32/.75)'; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(x, y - 30 * u); g.lineTo(x + 5 * u, y - 20 * u); g.lineTo(x + 5 * u, y); g.lineTo(x - 5 * u, y); g.lineTo(x - 5 * u, y - 20 * u); g.closePath(); g.stroke(); g.fill(); }
    const R = 52 * u, rx = w - R - 18 * u, ry = R + 18 * u; g.fillStyle = 'rgb(20 28 32/.55)'; g.strokeStyle = '#f4f1e8'; g.lineWidth = 2; g.beginPath(); g.arc(rx, ry, R, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(rx, ry - 6 * u); g.lineTo(rx + 4 * u, ry + 5 * u); g.lineTo(rx - 4 * u, ry + 5 * u); g.fill();
    for (const f of foes) { const dx = f.x - st.x, dz = f.z - st.z, c = cos(st.yaw), s = sin(st.yaw), x = dx * c - dz * s, y = dx * s + dz * c, k = min(1, hypot(x, y) / 1500), a = atan2(y, x); g.fillStyle = f.air ? '#e0b45a' : '#ff7a4a'; g.beginPath(); g.arc(rx + cos(a) * k * (R - 5), ry + sin(a) * k * (R - 5), (f.air ? 5 : 3.5) * u, 0, 7); g.fill(); }
    if (noteT > 0 && !st.down) text(note, w / 2, h * .24, 44, 'center'); };
  step(.001);
  return { step, draw, resize: W.resize, end() { engine.stop(); whine.stop(); W.end(); }, st, get foes() { return foes; } };
});
