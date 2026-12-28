// Last Over: a cricket run chase. Read the ball, choose the side, time the swing.
Arcade.add('chase', kit => {
  const { key, sound } = kit, { sin, cos, abs, min, max, PI, hypot, atan2, sqrt, random: rnd } = Math, clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const W = World(kit, { sky: '#16283a', haze: '#1c3346', near: 90, far: 420, fov: 50, ground: '#4d7a55', light: '#dfeaf2', sunny: '#fff4dc', sun: 2, soft: 1.9, from: [30, 70, 40], both: true }), { box, tube, ball, part, V } = W;
  const ROPE = 60, BOWL = -19, pick = a => a[rnd() * a.length | 0];
  // The ground: mown rings, the pitch, creases, rope
  const disc = (r, c, y) => { const m = new T3.Mesh(new T3.CircleGeometry(r, 56), new T3.MeshLambertMaterial({ color: c })); m.rotation.x = -PI / 2; m.position.set(0, y, -9); W.scene.add(m); };
  disc(82, '#3c6f47', -.05); for (let i = 0; i < 7; i++) disc(ROPE - i * 8.5, i % 2 ? '#4f8a55' : '#5a975e', -.04 + i * .006);
  W.solid([box(3.3, .02, 23, '#cdb585', 0, .01, -9), box(3.6, .024, .06, '#fff', 0, .012, 1.2), box(3.6, .024, .06, '#fff', 0, .012, -19.6), box(.06, .024, 2.4, '#fff', -1.32, .012, .9), box(.06, .024, 2.4, '#fff', 1.32, .012, .9), box(.06, .024, 2.4, '#fff', -1.32, .012, -19.2), box(.06, .024, 2.4, '#fff', 1.32, .012, -19.2)]);
  const rope = []; for (let i = 0; i < 90; i++) { const a = i / 90 * 2 * PI; rope.push(box(4.3, .28, .28, i % 6 < 3 ? '#f4f1e8' : '#0e8a8f', cos(a) * ROPE, .14, -9 + sin(a) * ROPE, 0, -a + PI / 2, 0)); } W.solid(rope);
  // Stands full of people, and four light towers
  const st = [], crowd = ['#c4512f', '#e0b45a', '#0e8a8f', '#e9e5d8', '#6a7f94', '#8a5a83']; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI + .08; for (let r = 0; r < 6; r++) { const R = 69 + r * 3.1, y = 1.4 + r * 1.9, x = cos(a) * R, z = -9 + sin(a) * R; st.push(box(R * .158, 1.9, 3.2, r % 2 ? '#33485a' : '#2c3f50', x, y - 1, z, 0, -a + PI / 2, 0)); } } W.solid(st);
  const seats = [[], [], [], [], [], []]; for (let r = 0; r < 6; r++) for (let i = 0; i < 190; i++) if (rnd() < .8) { const a = i / 190 * 2 * PI, R = 68.4 + r * 3.1; seats[rnd() * 6 | 0].push([cos(a) * R, .95 + r * 1.9 + .5, -9 + sin(a) * R, .85 + rnd() * .3, -a]); }
  const fans = seats.map((l, i) => W.many([box(.8, 1, .8, crowd[i], 0, .4, 0), ball(.34, pick(['#c99c7c', '#8d6248', '#b98562']), 0, 1.15, 0)], l));
  for (const [x, z] of [[-74, -78], [74, -78], [-74, 60], [74, 60]]) { const g = new T3.Group(); g.position.set(x, 0, z); g.lookAt(0, 0, -9); W.scene.add(g); const l = [tube(.6, 1, 44, '#40566a', 6, 0, 22, 0), box(13, 8, 1, '#2c3f50', 0, 46, 0)]; W.solid(l, g); const m = new T3.Mesh(W.join(Array.from({ length: 15 }, (_, i) => box(1.9, 1.9, .3, '#fffbe8', (i % 5 - 2) * 2.5, 46 + ((i / 5 | 0) - 1) * 2.5, .7))), new T3.MeshBasicMaterial({ vertexColors: true, fog: false })); g.add(m); }

  // People: legs and arms swing from groups
  const person = (shirt, legs, o = {}) => { const g = new T3.Group(), limb = (shape, x, y) => { const p = new T3.Group(); p.position.set(x, y, 0); W.solid(shape, p); g.add(p); return p; };
    const body = new T3.Group(); g.add(body); W.solid([box(.46, .64, .27, shirt, 0, 1.16, 0), box(.4, .2, .26, legs, 0, .82, 0), ball(.145, o.skin || '#a87552', 0, 1.65, 0), ...(o.helmet ? [part(new T3.SphereGeometry(.18, 8, 6, 0, 7, 0, 1.7), o.helmet, 0, 1.68, 0), box(.24, .03, .16, o.helmet, 0, 1.68, -.2)] : [part(new T3.SphereGeometry(.165, 8, 5, 0, 7, 0, 1.4), shirt, 0, 1.68, 0), box(.22, .02, .13, shirt, 0, 1.71, -.17)])], body);
    const leg = o.pads ? [box(.17, .8, .19, legs, 0, -.4, 0), box(.21, .56, .08, '#f4f1e8', 0, -.5, -.11), box(.17, .08, .3, '#f4f1e8', 0, -.8, -.05)] : [box(.16, .8, .18, legs, 0, -.4, 0), box(.16, .08, .28, '#f4f1e8', 0, -.8, -.05)], arm = [box(.12, .34, .13, shirt, 0, -.16, 0), box(.1, .3, .1, o.skin || '#a87552', 0, -.46, 0)];
    const m = { g, body, l1: limb(leg, -.12, .84), l2: limb(leg, .12, .84), a1: limb(arm, -.3, 1.42), a2: limb(arm, .3, 1.42) }; W.scene.add(g); m.shade = W.shadow(.9, .9); m.at = (x, z, r) => { g.position.set(x, 0, z); m.shade.position.set(x, .035, z); if (r !== undefined) g.rotation.y = r; }; m.run = t => { m.l1.rotation.x = sin(t) * .8; m.l2.rotation.x = -sin(t) * .8; m.a1.rotation.x = -sin(t) * .9; m.a2.rotation.x = sin(t) * .9; }; m.still = () => { for (const k of ['l1', 'l2', 'a1', 'a2']) m[k].rotation.set(0, 0, 0); }; return m; };
  const TEAM = '#c4512f', bat = person('#0e8a8f', '#12666a', { pads: true, helmet: '#0b5458', skin: '#a87552' }), mate = person('#0e8a8f', '#12666a', { pads: true, helmet: '#0b5458' }), bowler = person(TEAM, '#8d3820', { skin: '#8d6248' }), keeper = person(TEAM, '#8d3820', { pads: true, helmet: '#8d3820' });
  const club = new T3.Group(); W.solid([box(.115, .56, .05, '#dcb77c', 0, -.52, 0), box(.115, .3, .07, '#d2a968', 0, -.62, 0), box(.05, .3, .05, '#20252a', 0, -.12, 0)], club); bat.g.add(club); club.position.set(.02, .98, -.3);
  mate.at(1.6, -18.3, PI); keeper.at(.25, 11.5, 0);
  const stumps = z => { const g = new T3.Group(); g.position.z = z; W.scene.add(g); const all = [-.115, 0, .115].map(x => { const p = new T3.Group(); p.position.x = x; W.solid([tube(.02, .022, .72, '#ecd9a8', 6, 0, .36, 0)], p); g.add(p); return p; }); const bails = W.solid([box(.24, .03, .03, '#ecd9a8', 0, .735, 0)], g); return { all, bails, up() { all.forEach(p => p.rotation.set(0, 0, 0)); bails.visible = true; } }; };
  const wicket = stumps(1.5); stumps(-20.2);
  const SPOTS = [[-26, -34], [27, -33], [-34, -8], [35, -9], [-8, -56], [18, -58], [-52, -26], [50, -32], [-40, 24], [40, 22]];
  const field = SPOTS.map(([x, z], i) => ({ p: person(TEAM, '#8d3820', { skin: ['#a87552', '#8d6248', '#c99c7c'][i % 3] }), x, z, hx: x, hz: z }));
  const orb = W.solid([ball(.085, '#f7f3e6')]); orb.scale.setScalar(1.35); const orbShade = W.shadow(.26, .26), mark = new T3.Mesh(new T3.TorusGeometry(.26, .035, 4, 20), new T3.MeshBasicMaterial({ color: '#ffd27a' })); mark.rotation.x = PI / 2; mark.position.y = .05; W.scene.add(mark);

  // The match
  const s = { level: 1, runs: 0, total: 0, balls: 12, out: 0, need: 0, phase: 'wait', t: 0, log: [], note: '', noteT: 0, sub: '' };
  let b = {}, swing = null, cheer = 0, time = 0, look = V(0, 1, -14), eye = V(0, 2.35, 7.4), fov = 50, done = false, result = null, armed = 'mid';
  const say = (t, sub = '', d = 1.9) => { s.note = t; s.sub = sub; s.noteT = d; }, crowdHum = sound.hum('noise', 600);
  const begin = () => { s.need = 14 + s.level * 5; s.runs = 0; s.balls = 12; s.out = 0; s.log = []; say(`Match ${s.level}`, `Make ${s.need} from 12 balls`, 2.6); wait(2.4); };
  const wait = t => { s.phase = 'wait'; s.t = t; swing = null; mark.visible = false; wicket.up(); field.forEach(f => { f.goal = null; }); };
  const TYPES = [{ n: 'Fast', v: 31, z: -5.5, up: .62 }, { n: 'Yorker', v: 30, z: -1.1, up: .32 }, { n: 'Short ball', v: 30, z: -9.5, up: .74 }, { n: 'Slower ball', v: 22, z: -5, up: .6 }, { n: 'Off cutter', v: 25, z: -5.6, up: .6, turn: -1 }, { n: 'Leg cutter', v: 25, z: -5.6, up: .6, turn: 1 }];
  const release = () => { const k = TYPES[rnd() * min(6, 3 + s.level) | 0], fast = 1 + min(.22, s.level * .035), x0 = .45, y0 = 2.15, z0 = -17.9, v = k.v * fast * .82, aim = pick([-.42, -.25, 0, .2, .4, .55]), t1 = (k.z - z0) / v, G = 9.8, turn = (k.turn || 0) * (.9 + rnd() * .8);
    // The line is chosen for the moment the ball reaches the bat, so a turning ball starts elsewhere
    const v2 = v * .9, t2 = (.35 - k.z) / v2, px = aim - turn * t2; b = { x: x0, y: y0, z: z0, vx: (px - x0) / t1, vy: (.09 - y0 + .5 * G * t1 * t1) / t1, vz: v, k, turn, aim, px, live: true, hit: false, bounces: 0, tb: t1 + (-.8 - k.z) / v2, // the bat meets it just in front of the batter, so a late swing still has time before the stumps
      age: 0, trail: [] }; mark.position.set(px, .05, k.z); mark.visible = true; s.phase = 'ball'; s.t = 0; sound.noise(.12, .12, 1400, 500); };
  const strike = () => { // How the bat met the ball
    const e = swing.err, side = armed === 'left' ? -1 : armed === 'right' ? 1 : 0, lift = swing.up, q = abs(e); if (q > .165) return false;
    const fits = side === 0 ? 1 - abs(b.x) * .45 : side * b.x > -.1 ? 1 : .62 - abs(b.x) * .35, good = q < .042 ? 1 : q < .085 ? .8 : q < .125 ? .5 : .24, edge = q > .125 || fits * good < .24;
    let a = side * (.92 + rnd() * .34) + e * 5.5 + (rnd() - .5) * .22, p = lift ? 17 + 20 * good * fits : 18 + 30 * good * fits, el = lift ? .56 + (1 - good) * .4 + (rnd() - .5) * .1 : -.03 + (1 - good) * .3;
    if (edge) { a = pick([1, 1, -1]) * (1.9 + rnd() * .7); p = 13 + rnd() * 9; el = rnd() < .45 ? .75 + rnd() * .35 : .12; }
    Object.assign(b, { hit: true, vx: sin(a) * cos(el) * p, vy: sin(el) * p, vz: -cos(a) * cos(el) * p, y: max(.35, b.y), bounces: 0, age: 0, grade: edge ? 'Edge' : good === 1 && fits > .9 ? 'Perfect' : good >= .8 ? 'Good timing' : e < 0 ? 'Early' : 'Late' }); s.phase = 'play'; s.t = 0; mark.visible = false;
    sound.tone(edge ? 900 : 300, .07, .3, 'square', edge ? 500 : 140); sound.noise(.08, edge ? .15 : .45, 3200, 700); for (let i = 0; i < (good === 1 ? 12 : 4); i++) W.puff(b.x, b.y, b.z, (rnd() - .5) * 6, rnd() * 4, (rnd() - .5) * 6, .05, .35, '#ffe7a8'); plan(); return true; };
  // Runs the ball ahead of time and sends the two best placed fielders to meet it
  const fly = (o, dt) => { o.vy -= 9.8 * dt; const drag = 1 - .0075 * hypot(o.vx, o.vy, o.vz) * dt * 1.4; o.vx *= drag; o.vy *= drag; o.vz *= drag; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < .09) { o.y = .09; if (o.vy < -1.4) { o.vy *= -.46; o.vx *= .88; o.vz *= .88; } else { o.vy = 0; const r = max(0, 1 - .34 * dt); o.vx *= r; o.vz *= r; } o.bounces++; } };
  const far = (x, z) => hypot(x, z + 9);
  const plan = () => { const o = { ...b }, best = []; field.forEach(f => { f.goal = null; }); for (let t = 0; t < 9; t += .05) { fly(o, .05); if (far(o.x, o.z) > ROPE) break; if (o.y < 2.3) for (const f of field) if (!best.some(q => q.f === f)) { const d = hypot(o.x - f.x, o.z - f.z); if (d < max(0, t - .28) * 6.2 + .7) best.push({ f, x: o.x, z: o.z, t }); } if (best.length > 1) break; } if (!best.length) { const f = field.reduce((a, c) => hypot(c.x - o.x, c.z - o.z) < hypot(a.x - o.x, a.z - o.z) ? c : a); best.push({ f, x: o.x * .96, z: o.z * .96 }); } best.forEach(q => { q.f.goal = [q.x, q.z]; }); };
  const after = (runs, out, text, sub) => { s.phase = 'dead'; s.t = 0; s.balls--; s.runs += runs; s.total += runs; if (out) s.out++; s.log.push(out ? 'W' : runs); say(text, sub, 1.8); if (runs >= 4 || out) cheer = out ? .5 : 1.6; if (out) sound.tone(300, .6, .18, 'sawtooth', 110); else if (runs >= 4) { [523, 659, 784, runs === 6 ? 1046 : 784].forEach((f, i) => setTimeout(() => sound.tone(f, .2, .15, 'triangle'), i * 90)); sound.noise(1.6, .25, 1600, 500); } };
  const over = () => { if (s.runs >= s.need) { say('You won the chase', `${s.balls} ${s.balls === 1 ? 'ball' : 'balls'} left`, 2.6); s.level++; s.phase = 'won'; s.t = 0; cheer = 3; } else if (s.balls === 0 || s.out >= 3) { done = true; kit.over(s.out >= 3 ? 'All out' : 'Out of balls', `${s.runs} of the ${s.need} you needed in match ${s.level}. ${s.total} runs in all.`, s.total); } else wait(1.15); };

  const step = dt => {
    time += dt; s.noteT -= dt; s.t += s.phase === 'wait' ? -dt : dt; cheer = max(0, cheer - dt);
    crowdHum.set(.02 + cheer * .05, 500 + cheer * 500); fans.forEach((m, i) => { m.position.y = cheer > 0 ? abs(sin(time * 9 + i)) * .5 * min(1, cheer) : 0; });
    if (kit.key.left && !kit.key.right) armed = 'left'; else if (kit.key.right && !kit.key.left) armed = 'right'; else if (s.phase !== 'play') { armed = armed && s.phase === 'ball' && kit.touch ? armed : 'mid'; if (s.phase === 'wait') armed = 'mid'; }
    if (done) { W.puffs(dt); return; }
    // Bowler: runs in, turns the arm over, lets go
    if (s.phase === 'wait') { const run = clamp(s.t / 1.15, 0, 1); bowler.still(); bowler.at(mix(.55, 1.6, run), mix(-18.6, -28, run), PI); if (run < 1 && run > 0) bowler.run(time * 15); if (s.t < .28 && s.t > 0) { bowler.a1.rotation.x = -(1 - s.t / .28) * 5.4 + 1.8; } if (s.t <= 0) release(); }
    else { bowler.at(.55, mix(bowler.g.position.z, -16.6, dt * 3), PI); bowler.still(); }
    if (s.phase === 'ball') { const pz = b.z; b.age += dt; b.vy -= 9.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .09 && !b.bounces) { b.y = .09; b.bounces = 1; b.vy = sqrt(2 * 9.8 * (b.k.up * (b.k.z < -8 ? 1.75 : 1.05))) * (b.k.z > -2 ? .5 : 1); b.vz *= .9; const left = (.35 - b.z) / b.vz; b.vx = (b.aim - b.x) / left; for (let i = 0; i < 5; i++) W.puff(b.x, .1, b.z, (rnd() - .5) * 2, rnd() * 1.6, (rnd() - .5) * 2, .09, .4, '#cdb585'); sound.noise(.06, .12, 500, 150); } else if (b.y < .09) { b.y = .09; b.vy = abs(b.vy) * .4; }
      if (kit.hit('a') && !swing) { swing = { t: 0, err: b.age - b.tb + .015, up: !!key.up }; sound.noise(.16, .12, 1100, 300); }
      if (swing && !b.hit && !swing.tried && b.z >= -.9) { swing.tried = true; if (abs(b.x) < 1.05 && b.y < 2 && strike()) return; }
      if (!b.hit && pz < 1.5 && b.z >= 1.5 && abs(b.x) < .17 && b.y < .76) { b.vz *= .3; b.vx = (rnd() - .5) * 3; wicket.all.forEach((p, i) => { p.rotation.x = .5 + rnd() * .8; p.rotation.z = (i - 1) * -.4; }); wicket.bails.visible = false; mark.visible = false; for (let i = 0; i < 8; i++) W.puff(b.x, .7, 1.5, (rnd() - .5) * 5, rnd() * 5, rnd() * 4, .06, .5, '#ecd9a8'); after(0, true, 'Bowled', swing ? missed() : 'You did not swing'); }
      else if (b.z > 11) { mark.visible = false; after(0, false, 'No run', swing ? missed() : 'Left alone'); } }
    if (s.phase === 'play') { b.age += dt; const n = 2; for (let i = 0; i < n; i++) fly(b, dt / n); if (rnd() < dt * 40 && hypot(b.vx, b.vy, b.vz) > 14) W.puff(b.x, b.y, b.z, 0, 0, 0, .1, .45, '#fff3d0');
      for (const f of field) if (f.goal) { const d = hypot(b.x - f.x, b.z - f.z); if (d < 1.15 && b.y < 2.4 && b.age > .2) { if (!b.bounces) { b.vx = b.vy = b.vz = 0; after(0, true, 'Caught', b.grade); break; } b.vx = b.vy = b.vz = 0; const back = hypot(f.x, f.z) / 29 + .7, r = clamp(Math.floor((b.age + back) / 2.25), 0, 3); after(r, false, r ? `${r} ${r === 1 ? 'run' : 'runs'}` : 'No run', b.grade); break; } }
      if (s.phase === 'play' && far(b.x, b.z) > ROPE) { const six = !b.bounces; after(six ? 6 : 4, false, six ? 'Six' : 'Four', b.grade); }
      if (s.phase === 'play' && b.age > 9) after(1, false, '1 run', b.grade); }
    if (s.phase === 'dead') { if (b.vz || b.vx) fly(b, dt); if (s.t > 1.9) over(); }
    if (s.phase === 'won' && s.t > 2.8) begin();
    // Fielders run to the ball and walk home
    for (const f of field) { const g = f.goal && s.phase === 'play' ? f.goal : s.phase === 'wait' ? [f.hx, f.hz] : null, dx = g ? g[0] - f.x : 0, dz = g ? g[1] - f.z : 0, d = hypot(dx, dz); if (g && d > .3 && !(f.goal && b.age < .28)) { const v = min(d, (f.goal ? 6.2 : 9) * dt); f.x += dx / d * v; f.z += dz / d * v; f.p.at(f.x, f.z, atan2(-dx, -dz)); f.p.run(time * 13); } else { f.p.at(f.x, f.z, atan2(f.x - b.x || 0, f.z - (b.z || 0))); f.p.still(); if (f.goal) f.p.a1.rotation.x = f.p.a2.rotation.x = 1.2; } }
    if (s.phase === 'play' || (s.phase === 'dead' && b.hit)) { mate.run(time * 13); const k = (s.phase === 'play' ? b.age : 0) / 2.25; const u = abs((k % 2) - 1); if (s.phase === 'play') mate.at(1.6, mix(.2, -18.3, u), k % 2 < 1 ? PI : 0); } else { mate.still(); mate.at(1.6, -18.3, PI); }
    // The batter stands side on, lifts the bat, and swings through
    bat.at(-.62, .55, -PI / 2 + .25); const w = swing ? (swing.t += dt) : 0, k = swing ? clamp(w / .2, 0, 1) : 0, e = 1 - (1 - k) ** 3, side = armed === 'left' ? -1 : armed === 'right' ? 1 : 0, ready = s.phase === 'ball' ? 1 : .4 + sin(time * 5) * .06;
    club.position.set(.06, mix(1.08, 1.4, e), mix(-.46, -.52, e)); club.rotation.order = 'YXZ'; if (!swing) club.rotation.set(-.35, 0, 1.15 * ready + .2); else club.rotation.set(-.35 - e * .5, side * e * .7, 1.35 - e * (swing.up ? 4.1 : 3.1)); const hands = swing ? 1.05 + e * .7 : 1; bat.a1.rotation.set(hands, 0, .35 + e * .5); bat.a2.rotation.set(hands, 0, -.35 + e * .5); bat.body.rotation.y = e * .5; bat.l2.rotation.x = -e * .35;
    keeper.a1.rotation.x = keeper.a2.rotation.x = 1; keeper.l1.rotation.x = -.3; keeper.l2.rotation.x = -.3;
    const vis = s.phase !== 'wait'; orb.visible = vis; if (vis) { orb.position.set(b.x, b.y, b.z); orb.rotation.x += dt * 12; orb.scale.setScalar(max(1.35, eye.distanceTo(orb.position) / 17)); orbShade.position.set(b.x, .04, b.z); } orbShade.visible = vis; if (!vis) { b.x = b.z = 0; }
    mark.scale.setScalar(1 + sin(time * 12) * .12);
    // Camera: behind the batter, then it follows the ball
    const follow = (s.phase === 'play' || s.phase === 'dead') && b.hit, tx = follow ? b.x : 0, ty = follow ? max(.6, b.y * .62) : 1.05, tz = follow ? b.z : -12, sp = 1 - Math.exp(-dt * (follow ? 5 : 4)); look.x = mix(look.x, tx, sp); look.y = mix(look.y, ty, sp); look.z = mix(look.z, tz, sp);
    const ex = follow ? clamp(b.x * .22, -9, 9) : .35, ey = follow ? 5 + min(7, b.age * 2.4) : 2.15, ez = follow ? 9 + (b.z > 0 ? b.z * .7 : 0) : 5.6, q = 1 - Math.exp(-dt * 2.2); eye.x = mix(eye.x, ex, q); eye.y = mix(eye.y, ey, q); eye.z = mix(eye.z, ez, q); W.cam.position.copy(eye); W.cam.lookAt(look); fov = mix(fov, follow ? clamp(1500 / max(24, eye.distanceTo(look)), 20, 50) : 46, q); W.cam.fov = fov * (W.cam.aspect < 1 ? 1.35 : 1); W.cam.updateProjectionMatrix(); W.puffs(dt);
  };
  const missed = () => abs(swing.err) > .165 ? (swing.err < 0 ? 'You swung too early' : 'You swung too late') : 'The bat missed it';
  const draw = () => { W.draw(); const g = kit.g, { w, h } = kit, u = clamp(w / 900, .62, 1.25), text = (t, x, y, z, al = 'left', c = '#fff') => { g.font = `${z * u}px "Jersey 20"`; g.textAlign = al; g.lineWidth = 4 * u; g.lineJoin = 'round'; g.strokeStyle = 'rgb(12 20 28/.8)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
    const left = max(0, s.need - s.runs); text(`${s.runs}/${s.out}`, 20 * u, 54 * u, 58); text(left ? `Need ${left} from ${s.balls}` : 'Chase won', 20 * u, 84 * u, 26);
    s.log.slice(-6).forEach((v, i) => { const x = 32 * u + i * 32 * u, y = 110 * u; g.fillStyle = v === 'W' ? '#c4512f' : v >= 4 ? '#0e8a8f' : 'rgb(12 20 28/.7)'; g.beginPath(); g.arc(x, y, 13 * u, 0, 7); g.fill(); g.font = `${20 * u}px "Jersey 20"`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(v === 0 ? '·' : v, x, y + 6 * u); });
    text(`Match ${s.level}`, w - 20 * u, 40 * u, 26, 'right');
    if (s.phase === 'ball' && !b.bounces) text(b.k.n, w / 2, 46 * u, 30, 'center', '#ffd27a');
    if (s.phase === 'ball' || s.phase === 'wait') { const y = h - (kit.touch ? 100 : 26 * u); for (const [i, k] of ['left', 'mid', 'right'].entries()) { const x = w / 2 + (i - 1) * 46 * u, on = armed === k; g.save(); g.translate(x, y); g.rotate((i - 1) * .95); g.fillStyle = on ? '#ffd27a' : 'rgb(255 255 255/.4)'; g.strokeStyle = 'rgb(12 20 28/.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -17 * u); g.lineTo(11 * u, 1 * u); g.lineTo(4 * u, 1 * u); g.lineTo(4 * u, 13 * u); g.lineTo(-4 * u, 13 * u); g.lineTo(-4 * u, 1 * u); g.lineTo(-11 * u, 1 * u); g.closePath(); g.stroke(); g.fill(); g.restore(); } if (key.up) text('In the air', w / 2, y - 30 * u, 24, 'center', '#ffd27a'); }
    if (s.noteT > 0) { text(s.note, w / 2, h * .34, 66, 'center'); if (s.sub) text(s.sub, w / 2, h * .34 + 34 * u, 28, 'center', '#ffe7b8'); } };
  begin(); step(.001);
  return { step, draw, resize: W.resize, end() { crowdHum.stop(); W.end(); }, s, get b() { return b; } };
});
