// Hill Circuit: three laps against five rivals on a closed road through the hills
Arcade.add('race', kit => {
  const { key, sound } = kit, { sin, cos, abs, min, max, PI, hypot } = Math, clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const W = World(kit, { sky: '#c9dfe0', haze: '#d5e3df', near: 120, far: 760, fov: 60, ground: '#8f9a6d', sun: 2.4, soft: 1.7, from: [-70, 80, 30], both: true }), { box, tube, ball } = W, rnd = World.random(7);
  const HALF = 7, WALL = 13.4, LAPS = 3;

  // The road: evenly spaced samples along a closed curve
  const curve = new T3.CatmullRomCurve3([[0, 0, 60], [0, 0, -20], [2, 1, -130], [38, 7, -225], [128, 16, -262], [214, 20, -214], [222, 15, -122], [165, 8, -72], [172, 3, 8], [262, 2, 46], [312, 6, 128], [252, 9, 214], [150, 5, 212], [112, 2, 140], [52, 0, 168], [8, 0, 138]].map(p => W.V(...p)), true, 'centripetal');
  const LEN = curve.getLength(), N = Math.round(LEN / 2), STEP = LEN / N, pts = curve.getSpacedPoints(N).slice(0, N);
  const road = pts.map((p, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], l = hypot(b.x - a.x, b.z - a.z), tx = (b.x - a.x) / l, tz = (b.z - a.z) / l; return { x: p.x, y: p.y, z: p.z, tx, tz, rx: -tz, rz: tx, yaw: Math.atan2(-tx, -tz), up: (b.y - a.y) / l }; });
  const turn = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
  road.forEach((r, i) => { r.bend = turn(road[(i + N - 4) % N].yaw, road[(i + 4) % N].yaw) / (8 * STEP); });
  const at = d => { const f = ((d / STEP) % N + N) % N, i = f | 0, t = f - i, a = road[i], b = road[(i + 1) % N]; return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: mix(a.z, b.z, t), rx: a.rx, rz: a.rz, yaw: a.yaw + turn(a.yaw, b.yaw) * t, up: mix(a.up, b.up, t), bend: a.bend }; };

  // Road, kerbs and verge in one ribbon
  const cols = [-21, -14.5, -HALF - 1.1, -HALF, -.12, .12, HALF, HALF + 1.1, 14.5, 21], drop = [-2.6, -.12, .02, .04, .04, .04, .04, .02, -.12, -2.6], ring = [...road, road[0]];
  W.sheet(ring.map(r => cols.map((c, j) => [r.x + r.rx * c, r.y + drop[j], r.z + r.rz * c])), (i, j) => { const r = road[i % N], hard = abs(r.bend) > .009; return j === 0 || j === 8 ? '#93a368' : j === 1 || j === 7 ? (i % 6 < 3 ? '#9dac6e' : '#a5b376') : j === 2 || j === 6 ? (hard ? (i >> 1) % 2 ? '#f2eee4' : '#b5532f' : '#c9c7bb') : j === 4 ? i % 8 < 4 ? '#e9e5d8' : '#596066' : i % 2 ? '#575e64' : '#596066'; });
  for (const s of [-1, 1]) W.sheet(ring.map(r => [[r.x + r.rx * s * 14.2, r.y + .35, r.z + r.rz * s * 14.2], [r.x + r.rx * s * 14.2, r.y + 1.05, r.z + r.rz * s * 14.2]]), i => i % 12 < 6 ? '#e9e5d8' : '#0e6e73');
  // Hills around it, flat where the road runs
  const G = 76, CELL = 11, cx = 150, cz = -25, land = (x, z) => { let d = 1e9, y = 0; for (let i = 0; i < N; i += 5) { const q = (road[i].x - x) ** 2 + (road[i].z - z) ** 2; if (q < d) { d = q; y = road[i].y; } } d = Math.sqrt(d); const t = clamp((d - 24) / 95, 0, 1); return { d, h: y - 3.1 + (World.fbm(x / 95 + 9, z / 95 + 4) * 74 - 16 + max(0, d - 190) * .28) * t * t }; };
  const rows = []; for (let i = 0; i <= G; i++) rows.push(Array.from({ length: G + 1 }, (_, j) => { const x = cx + (j - G / 2) * CELL, z = cz + (i - G / 2) * CELL; return [x, land(x, z).h, z]; }));
  W.sheet(rows, (i, j) => { const h = rows[i][j][1], k = (i * 7 + j * 13) % 3; return h > 46 ? '#c9c6b4' : h > 30 ? ['#8b9470', '#939b77', '#858f6b'][k] : ['#8fa066', '#98a86c', '#87995f'][k]; });
  const spots = (n, a, b) => { const o = []; while (o.length < n) { const x = cx + (rnd() - .5) * 700, z = cz + (rnd() - .5) * 700, l = land(x, z); if (l.d > a && l.d < b) o.push([x, l.h - .2, z, .7 + rnd() * .9, rnd() * 6]); } return o; };
  W.many([tube(.3, .45, 2.2, '#6d5140', 5, 0, 1, 0), W.part(new T3.ConeGeometry(2.6, 5, 6), '#3f6e58', 0, 4.4, 0), W.part(new T3.ConeGeometry(1.9, 4, 6), '#4a7d63', 0, 6.8, 0)], spots(330, 25, 170));
  W.many([tube(.3, .4, 2.4, '#6d5140', 5, 0, 1.1, 0), ball(2.4, '#c98b3c', 0, 4, 0), ball(1.6, '#d59a48', 1.2, 5, .6)], spots(120, 25, 120));
  W.many([ball(1.3, '#a9a698', 0, .3, 0, 0, 0, 0, 1.3, .8, 1)], spots(90, 23, 140));
  // Start line, gate and stands
  const s0 = at(0);
  { const g = new T3.Group(); g.position.set(s0.x, s0.y, s0.z); g.rotation.y = s0.yaw; W.scene.add(g); const p = [];
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) p.push(box(1, .02, 1, (i + j) % 2 ? '#20252a' : '#f4f1e8', i - 6.5, .07, j - .5));
    for (const s of [-1, 1]) p.push(box(.7, 8, .7, '#20252a', s * 9.4, 4, 0));
    p.push(box(20, 1.9, .9, '#0e6e73', 0, 7.6, 0), box(20.2, .25, 1, '#f4f1e8', 0, 6.55, 0));
    for (let r = 0; r < 5; r++) { p.push(box(3, .8, 46, '#cfcabb', 20 + r * 2.4, .6 + r * 1.3, -8)); for (let i = 0; i < 30; i++) if (rnd() < .8) p.push(box(.7, 1, .7, ['#b5532f', '#0e6e73', '#e0b45a', '#f4f1e8', '#39454f'][rnd() * 5 | 0], 20 + r * 2.4, 1.5 + r * 1.3, -30 + i * 1.5)); }
    p.push(box(15, .3, 48, '#39454f', 25, 11, -8, 0, 0, .1), box(.3, 11, .3, '#39454f', 31, 5, -31), box(.3, 11, .3, '#39454f', 31, 5, 15));
    W.solid(p, g); }
  const balloons = [[60, 74, -90, '#b5532f'], [250, 92, -20, '#0e6e73'], [140, 84, 90, '#e0b45a']].map(([x, y, z, c]) => { const m = W.solid([ball(9, c, 0, 0, 0, 0, 0, 0, 1, 1.12, 1), tube(5.4, 1.6, 7, '#f4f1e8', 8, 0, -10, 0), box(2.4, 2, 2.4, '#6d5140', 0, -16, 0)]); m.position.set(x, y, z); return m; });

  const carShape = c => [box(1.9, .5, 4.2, c, 0, .62, 0), box(1.5, .5, 1.9, '#263038', 0, 1.08, .25), box(1.36, .1, 1.5, c, 0, 1.36, .3), box(1.86, .12, .5, '#20252a', 0, 1.25, 1.95), box(.1, .35, .3, '#20252a', .7, 1.05, 1.95), box(.1, .35, .3, '#20252a', -.7, 1.05, 1.95), box(1.92, .16, .9, '#f4f1e8', 0, .8, -1.55), box(.4, .16, .06, '#fff3c4', .62, .66, -2.12), box(.4, .16, .06, '#fff3c4', -.62, .66, -2.12), box(1.5, .14, .06, '#d8402a', 0, .74, 2.12)];
  const wheelShape = [tube(.42, .42, .36, '#1b1f24', 10, 0, 0, 0, 0, 0, PI / 2), tube(.2, .2, .38, '#cfcabb', 6, 0, 0, 0, 0, 0, PI / 2)];
  const makeCar = c => { const g = new T3.Group(), body = new T3.Group(); W.solid(carShape(c), body); g.add(body); const wheels = [[-.92, -1.35], [.92, -1.35], [-.92, 1.35], [.92, 1.35]].map(([x, z]) => { const p = new T3.Group(); p.rotation.order = 'YXZ'; p.position.set(x, .42, z); W.solid(wheelShape, p); g.add(p); return p; }); g.rotation.order = 'YXZ'; W.scene.add(g); return { g, body, wheels, shade: W.shadow(2.8, 5) }; };
  const pose = (c, x, y, z, yaw, up, roll, spin, steer) => { c.g.position.set(x, y + .05, z); c.g.rotation.set(Math.atan(up), yaw, 0); c.body.rotation.set(0, 0, roll); c.wheels.forEach((w, i) => { w.rotation.x -= spin; w.rotation.y = i < 2 ? steer : 0; }); c.shade.position.set(x, y + .09, z); c.shade.rotation.y = yaw; };

  const names = ['#b5532f', '#e0b45a', '#39454f', '#8a5a83', '#5e8a4c'];
  const rivals = names.map((c, i) => ({ car: makeCar(c), d: 9 + i * 8.5, off: i % 2 ? 3 : -3, want: i % 2 ? 3 : -3, v: 0, skill: .885 + i * .026, roll: 0 }));
  const me = { car: makeCar('#0e6e73'), x: at(0).x + at(0).rx * 3, z: at(0).z + at(0).rz * 3, yaw: at(0).yaw, vx: 0, vz: 0, i: 0, d: 0, steer: 0, boost: .35, lap: 1, roll: 0, drift: 0, tow: 0 };
  { const p = at(-1); me.x = p.x + p.rx * 3; me.z = p.z + p.rz * 3; me.i = N - 1; me.d = -1; }
  let time = 0, count = 3.4, lapStart = 0, bestLap = 0, shake = 0, camYaw = me.yaw, camY = 0, fov = 60, note = '', noteT = 0, done = false, place = 6;
  const engine = sound.hum('sawtooth', 700), tyres = sound.hum('noise', 1500);
  const speedOn = d => { let v = 60; for (let k = 0; k < 9; k++) v = min(v, Math.sqrt(27 / max(.0045, abs(at(d + k * 7).bend))) + k * 1.4); return v; };
  const say = (t, s = 1.6) => { note = t; noteT = s; };

  const step = dt => {
    balloons.forEach((b, i) => { b.position.y += sin(time * .5 + i) * dt * .6; });
    const before = count; count -= dt;
    if (Math.ceil(before - .4) !== Math.ceil(count - .4) && count > -.6) sound.tone(count > .4 ? 440 : 880, count > .4 ? .16 : .5, .18);
    const go = count <= .4;
    if (go) time += dt;
    noteT -= dt; shake = max(0, shake - dt * 2.5);

    // Player
    const fx = -sin(me.yaw), fz = -cos(me.yaw), sx = cos(me.yaw), sz = -sin(me.yaw); // forward, and to the right
    let vf = me.vx * fx + me.vz * fz, vs = me.vx * sx + me.vz * sz;
    const want = (key.right || 0) - (key.left || 0); me.steer += clamp(want - me.steer, -dt * 5.5, dt * 5.5);
    const gas = go && !done && (key.up || kit.touch), brake = go && key.down, slide = key.a && vf > 13, boosting = go && !done && key.b && me.boost > 0 && vf > 5;
    let b = 0, bd = 1e9; for (let k = -6; k <= 10; k++) { const r = road[(me.i + k + N) % N], q = (r.x - me.x) ** 2 + (r.z - me.z) ** 2; if (q < bd) { bd = q; b = k; } }
    me.i = (me.i + b + N) % N;
    const r = road[me.i], along = (me.x - r.x) * r.tx + (me.z - r.z) * r.tz, lat = (me.x - r.x) * r.rx + (me.z - r.z) * r.rz, dNew = me.i * STEP + along;
    let dd = dNew - ((me.d % LEN) + LEN) % LEN; if (dd > LEN / 2) dd -= LEN; if (dd < -LEN / 2) dd += LEN; me.d += dd;
    const off = abs(lat) > HALF + 1, top = (boosting ? 69 : 52) * (off ? .55 : 1) * (1 + me.tow * .07);
    if (gas || boosting) vf += (boosting ? 26 : 16.5) * max(-1.4, 1 - vf / top) * dt; else vf -= clamp(vf, -1, 1) * 3.2 * dt;
    if (off && vf > top) vf -= 22 * dt;
    if (brake) vf -= (vf > 0 ? 34 : 8 * (1 + vf / 9)) * dt;
    if (done) vf *= 1 - dt * .7;
    vf -= r.up * 7 * dt * sign(fx * r.tx + fz * r.tz);
    vs *= Math.exp(-(slide ? 1.7 : off ? 4.5 : 8.5) * dt);
    if (slide) vf -= abs(vs) * .22 * dt;
    me.yaw -= me.steer * clamp(vf / 11, -1, 1) * (slide ? 2.05 : 1.5) * (1 - .3 * clamp(vf / 60, 0, 1)) * dt;
    me.drift = slide && abs(vs) > 4 ? min(1, me.drift + dt * 3) : max(0, me.drift - dt * 4);
    me.boost = clamp(me.boost + (me.drift > .5 ? abs(vs) * .021 * dt : 0) + me.tow * .07 * dt - (boosting ? .36 * dt : 0), 0, 1);
    me.vx = fx * vf + sx * vs; me.vz = fz * vf + sz * vs;
    me.x += me.vx * dt; me.z += me.vz * dt;
    if (abs(lat) > WALL - .6) { const s = Math.sign(lat), out = (me.vx * r.rx + me.vz * r.rz) * s; me.x -= r.rx * s * (abs(lat) - WALL + .6); me.z -= r.rz * s * (abs(lat) - WALL + .6); if (out > 0) { me.vx -= r.rx * s * out * 1.35; me.vz -= r.rz * s * out * 1.35; me.vx *= .985; me.vz *= .985; me.yaw += turn(me.yaw, r.yaw) * min(1, out * .02); if (out > 5) { shake = min(1, out / 16); sound.noise(.25, .3, 900, 120); for (let k = 0; k < 8; k++) W.puff(me.x + r.rx * s, r.y + .7, me.z + r.rz * s, (rnd() - .5) * 9, rnd() * 5, (rnd() - .5) * 9, .14, .5, '#f3c45c'); } } }
    const y = r.y + r.up * along;
    me.roll = mix(me.roll, me.steer * clamp(vf / 45, 0, 1) * -.07, min(1, dt * 7));
    pose(me.car, me.x, y, me.z, me.yaw, r.up * (fx * r.tx + fz * r.tz), me.roll, vf * dt / .42, -me.steer * .42);
    if (vf > 9 && (me.drift > .3 || off) && rnd() < dt * 60) for (const s of [-.9, .9]) W.puff(me.x - fx * 1.7 + sx * s, y + .3, me.z - fz * 1.7 + sz * s, me.vx * .25 + (rnd() - .5) * 2, 1.2 + rnd(), me.vz * .25 + (rnd() - .5) * 2, .35, .75, off ? '#a99a6c' : '#eceae2', 2.4);
    if (boosting) for (const s of [-.45, .45]) W.puff(me.x - fx * 2.3 + sx * s, y + .55, me.z - fz * 2.3 + sz * s, me.vx * .6, .3, me.vz * .6, .24, .16, rnd() < .5 ? '#f3c45c' : '#e2703a');

    // Rivals drive by the bends ahead, change lanes to pass, and never get too far away
    me.tow = 0; place = 1;
    rivals.forEach((c, n) => {
      const gap = c.d - me.d, pull = clamp(1 - gap / 260, .93, 1.07), seen = speedOn(c.d);
      let goal = go ? min(seen, 50.5) * c.skill * pull : 0;
      if (rnd() < dt * .35) c.want = clamp(-Math.sign(at(c.d + 40).bend) * -3.4 + (rnd() - .5) * 5, -4.6, 4.6);
      for (const o of [...rivals, { d: me.d, off: lat, v: vf }]) if (o !== c && o.d > c.d && o.d - c.d < 11 && abs(o.off - c.off) < 2.5) { c.want = o.off > 0 ? o.off - 3.6 : o.off + 3.6; if (o.d - c.d < 6) goal = min(goal, o.v); }
      c.v += clamp(goal - c.v, -30 * dt, 13.5 * dt); c.off += clamp(c.want - c.off, -3 * dt, 3 * dt) * min(1, c.v / 12); c.d += c.v * dt;
      const p = at(c.d), x = p.x + p.rx * c.off, z = p.z + p.rz * c.off; c.x = x; c.z = z;
      c.roll = mix(c.roll, clamp(p.bend * c.v * .05, -.07, .07), dt * 6); pose(c.car, x, p.y, z, p.yaw - clamp((c.want - c.off) * .04, -.12, .12), p.up, c.roll, c.v * dt / .42, p.bend * 6);
      if (c.d > me.d) place++;
      // Close behind a rival the air is thinner
      if (gap > 4 && gap < 17 && abs(c.off - lat) < 2.4) me.tow = 1;
      const px = me.x - x, pz = me.z - z, a = px * p.rx + pz * p.rz, l = gap;
      if (abs(a) < 2 && abs(l) < 4.2) {
        if (2 - abs(a) < (4.2 - abs(l)) * .8) { const s = Math.sign(a) || 1, push = 2 - abs(a); me.x += p.rx * s * push * .6; me.z += p.rz * s * push * .6; c.off -= s * push * .4; me.vx += p.rx * s * 2; me.vz += p.rz * s * 2; }
        else if (l > 0) { const e = max(0, vf - c.v); me.vx -= fx * e * .75; me.vz -= fz * e * .75; c.v += e * .5; c.d += 4.2 - l; } else { c.d -= 4.2 + l; c.v *= .9; me.vx += fx * 1.5; me.vz += fz * 1.5; }
        if (!c.hit) { sound.noise(.12, .2, 700, 200); shake = max(shake, .25); } c.hit = 1;
      } else c.hit = 0;
    });

    const lap = Math.floor(me.d / LEN) + 1;
    if (lap > me.lap && !done) { const t = time - lapStart; lapStart = time; bestLap = bestLap ? min(bestLap, t) : t; me.lap = lap;
      if (lap > LAPS) { done = true; sound.tone(660, .5, .2, 'triangle', 990); const won = place === 1; kit.over(won ? 'You won' : `You came ${['', '', '2nd', '3rd', '4th', '5th', '6th'][place]}`, `${LAPS} laps in ${kit.clockText(time)}. Best lap ${kit.clockText(bestLap)}.`, +time.toFixed(2)); }
      else { say(lap === LAPS ? 'Last lap' : `Lap ${lap}`); sound.tone(660, .25, .15, 'triangle', 880); } }
    if (abs(turn(me.yaw, r.yaw)) > 2.2 && vf > 6) say('Wrong way', .3);

    engine.set(done ? .02 : .055 + .03 * !!gas, 48 + (abs(vf) % 17.5) * 5 + abs(vf) * 1.5); tyres.set(me.drift * .1 + (off && vf > 8 ? .05 : 0));
    // Camera
    camYaw += turn(camYaw, me.yaw + (slide ? me.steer * .12 : 0)) * min(1, dt * 5.5); camY = camY ? mix(camY, y, min(1, dt * 9)) : y;
    const back = 7.6 + vf * .022, j = shake * .35; W.cam.position.set(me.x + sin(camYaw) * back + (rnd() - .5) * j, camY + 3.1 + (rnd() - .5) * j, me.z + cos(camYaw) * back);
    W.cam.lookAt(me.x - sin(camYaw) * 7, camY + 1.35 + r.up * 5, me.z - cos(camYaw) * 7);
    const f = 58 + clamp(vf, 0, 70) * .2 + (boosting ? 7 : 0); fov = mix(fov, f, min(1, dt * 4)); W.cam.fov = fov; W.cam.updateProjectionMatrix();
    W.puffs(dt); me.speed = vf; me.lat = lat;
  };
  const sign = v => v < 0 ? -1 : 1;

  let map; const mapOf = () => { const xs = road.map(p => p.x), zs = road.map(p => p.z), x0 = min(...xs), z0 = min(...zs), k = 1 / max(max(...xs) - x0, max(...zs) - z0); return { x: v => (v - x0) * k, z: v => (v - z0) * k }; }; map = mapOf();
  const draw = () => {
    W.draw(); const g = kit.g, { w, h } = kit, u = clamp(w / 900, .62, 1.25);
    const text = (t, x, y, s, al = 'left', c = '#fff') => { g.font = `${s * u}px "Jersey 20"`; g.textAlign = al; g.lineWidth = 4 * u; g.lineJoin = 'round'; g.strokeStyle = 'rgb(20 28 32/.75)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
    text(`${place}`, 20 * u, 58 * u, 64); text('/ 6', 52 * u, 58 * u, 28); text(`Lap ${min(LAPS, me.lap)} of ${LAPS}`, 20 * u, 88 * u, 24); text(kit.clockText(time), 20 * u, 114 * u, 24);
    text(`${Math.round(abs(me.speed) * 3.6)}`, w - 74 * u, h - 40 * u - (kit.touch ? 78 : 0), 54, 'right'); text('km/h', w - 20 * u, h - 40 * u - (kit.touch ? 78 : 0), 22, 'right');
    const by = h - 26 * u - (kit.touch ? 78 : 0), bw = 190 * u; g.fillStyle = 'rgb(20 28 32/.7)'; g.fillRect(w - 20 * u - bw, by, bw, 11 * u); g.fillStyle = me.boost > .05 ? '#e2903a' : '#8a6a4a'; g.fillRect(w - 20 * u - bw + 2, by + 2, (bw - 4) * me.boost, 11 * u - 4);
    const s = 118 * u, mx = w - s - 24 * u, my = 20 * u; g.lineWidth = 6 * u; g.strokeStyle = 'rgb(20 28 32/.75)'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < N; i += 6) g.lineTo(mx + map.x(road[i].x) * s, my + map.z(road[i].z) * s); g.closePath(); g.stroke(); g.lineWidth = 2.5 * u; g.strokeStyle = '#f4f1e8'; g.stroke();
    const dot = (x, z, c, r) => { g.beginPath(); g.arc(mx + map.x(x) * s, my + map.z(z) * s, r * u, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke(); }; rivals.forEach((c, i) => dot(c.x ?? 0, c.z ?? 0, names[i], 3.5)); dot(me.x, me.z, '#0e9aa0', 5.5);
    if (count > -.5) text(count > .4 ? Math.ceil(count - .4) : 'Go', w / 2, h * .4, 110, 'center'); else if (noteT > 0) text(note, w / 2, h * .3, 52, 'center');
    if (me.tow && me.speed > 25) text('Slipstream', w / 2, h - 28 * u, 24, 'center', '#f3c45c');
  };
  step(.001);
  return { step, draw, resize: W.resize, end() { engine.stop(); tyres.stop(); W.end(); }, me, road, rivals, STEP, N, LEN, get place() { return place; }, get time() { return time; } };
});
