// Ridge Rider: a mountain bike seen from the side. The bike is three points held together by springs, so it leans, jumps and flips by itself.
Arcade.add('ride', kit => {
  const { key, sound } = kit, c = kit.view.getContext('2d'), { sin, cos, abs, min, max, PI, hypot, atan2, floor, exp } = Math, clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  let seed = (Math.random() * 1e9) | 0; const rand = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const S = .25, Y = [], things = [], flags = [], log = [], R = .36, phase = [0, 1, 2, 3].map(() => rand() * 6);
  // The trail, made as you go: slow waves, plus one feature at a time, harder with distance
  let feat = { type: 'flat', from: 0, len: 26 }, baseY = 0;
  const wave = x => { const k = min(1, x / 1400); return sin(x * .031 + phase[0]) * (2.6 + 4.2 * k) + sin(x * .083 + phase[1]) * (.7 + 1.1 * k) + sin(x * .23 + phase[2]) * (.06 + .12 * k); };
  const bump = (t, f) => f.type === 'ramp' ? (t < .72 ? (t / .72) ** 2 * f.h : max(0, 1 - (t - .72) / .06) * f.h) : f.type === 'table' ? (t < .3 ? sin(t / .3 * PI / 2) ** 2 * f.h : t < .62 ? f.h : cos((t - .62) / .38 * PI / 2) ** 2 * f.h) : f.type === 'dip' ? -(sin(t * PI) ** 2) * f.h : f.type === 'rocks' ? abs(sin(t * PI * f.n)) * f.h * sin(t * PI) : f.type === 'steps' ? -floor(t * f.n + clamp((t * f.n % 1 - .86) / .14, 0, 1)) * f.h : 0;
  const grow = to => { while (Y.length * S < to) { const x = Y.length * S;
    if (x > feat.from + feat.len) { if (feat.type === 'steps') baseY -= feat.n * feat.h; const k = min(1, x / 1200), last = feat.type, from = x; if (last !== 'flat') feat = { type: 'flat', from, len: 14 + rand() * 16 - k * 6 }; else { const type = ['ramp', 'table', 'dip', 'rocks', 'ramp', 'steps'][rand() * (x < 120 ? 3 : 6) | 0]; feat = { type, from, ...{ ramp: { len: 9 + rand() * 4, h: 1.5 + rand() * 1.1 + k }, table: { len: 16 + rand() * 8, h: 1.6 + rand() * 1.2 + k * .8 }, dip: { len: 14 + rand() * 9, h: 1.8 + rand() * 1.5 + k * 1.4 }, rocks: { len: 9 + rand() * 4, h: .24 + k * .2, n: 5 + (rand() * 3 | 0) }, steps: { len: 13, h: .55 + k * .3, n: 4 } }[type] }; if (x < 160) feat.h *= .6; log.push([x, feat.len, feat.type, feat.h]); }
      if (feat.type === 'flat' && x > 30 && rand() < .5) things.push({ kind: 'bottle', x: x + 7 }); if (feat.type === 'ramp' || feat.type === 'table') for (let i = 0; i < 4; i++) things.push({ kind: 'coin', x: x + feat.len * (feat.type === 'ramp' ? .8 : .1) + i * 1.8, up: 1.9 + sin((i + .5) / 4 * PI) * 1.5 + (feat.type === 'ramp' ? feat.h * .8 : 0) }); else if (rand() < .6) for (let i = 0; i < 4; i++) things.push({ kind: 'coin', x: x + 3 + i * 1.7, up: .95 }); }
    Y.push(baseY + wave(x) + bump(clamp((x - feat.from) / feat.len, 0, 1), feat)); } };
  grow(140);
  const at = x => { const f = max(0, x) / S, i = min(Y.length - 2, f | 0); return mix(Y[i], Y[i + 1], f - i); }, slope = x => (at(x + .14) - at(x - .14)) / .28;
  for (let i = 1; i < 60; i++) flags.push({ x: i * 200 });

  const pt = (x, y) => ({ x, y, px: x, py: y }), L = 1.12, HL = 1.02;
  let r, f, h, fell = 0, energy = 1, dist = 0, bonus = 0, lives = 3, crash = 0, safe = 8, spin = 0, air = 0, pedal = 0, wheel = 0, stuck = 0, note = '', noteT = 0, time = 0, cam = { x: 6, y: 0, z: 1 }, bits = [], landed = 0, lastA = 0, done = false, flips = 0, hop = 0;
  const reset = x => { const y = max(at(x), at(x + L)) + R + .15; r = pt(x, y); f = pt(x + L, y); h = pt(x + L * .42, y + .92); crash = 0; spin = 0; air = 0; stuck = 0; lastA = 0; };
  reset(8); cam.y = r.y;
  const say = (t, s = 1.5) => { note = t; noteT = s; }, wind = sound.hum('noise', 500), chain = sound.hum('noise', 2400);
  const dust = (x, y, n, col) => { for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - .6) * 3, vy: Math.random() * 2.4, t: .5 + Math.random() * .4, s: .05 + Math.random() * .1, col }); };
  const hold = (a, b, len, k) => { const dx = b.x - a.x, dy = b.y - a.y, d = hypot(dx, dy) || 1, q = (d - len) / d * .5 * k; a.x += dx * q; a.y += dy * q; b.x -= dx * q; b.y -= dy * q; };
  const touchWheel = p => { const y = at(p.x), m = slope(p.x), n = 1 / hypot(1, m), pen = (y - (p.y - R / n * 1)) * n; if (pen <= 0) return 0; // Moving a point out of the ground must not also push it: its speed into the ground goes, its speed along the ground stays
    const nx = -m * n, ny = n, vn = (p.x - p.px) * nx + (p.y - p.py) * ny, take = pen + min(0, vn) * .97; p.x += nx * pen; p.y += ny * pen; p.px += nx * take; p.py += ny * take; return 1; };
  const lose = why => { if (crash || done) return; crash = .01; fell = r.x; lives--; sound.noise(.4, .45, 700, 80); dust(h.x, h.y - .5, 16, '#d9c9a4'); say(why, 1.6); };

  const sub = dt => {
    const gas = !crash && !done && key.right, brake = !crash && key.left, lean = crash ? 0 : (key.up || 0) - (key.down || 0), G = 11.5 * dt * dt;
    const pace = hypot(r.x - r.px, r.y - r.py) / dt, thick = 1 - (.00005 + max(0, pace - 13) * .035 * dt); // the air gets thick at speed
    for (const p of [r, f, h]) { const vx = (p.x - p.px) * thick, vy = (p.y - p.py) * thick; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy - G; }
    const sp0 = pace, dx = (f.x - r.x), dy = (f.y - r.y), d = hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, sp = ((r.x - r.px) * ux + (r.y - r.py) * uy) / dt;
    // Leaning turns the bike around its middle: stronger in the air than on the ground
    const now = ((f.x - f.px - r.x + r.px) * -uy + (f.y - f.py - r.y + r.py) * ux) / d / dt, below = Math.atan(slope(r.x + pace * .3)); let away = below - atan2(uy, ux); if (away > PI) away -= 2 * PI; if (away < -PI) away += 2 * PI;
    // In the air you choose how fast the bike turns. Hands off, it settles to the ground below. On the ground it resists tipping over.
    let turn = 0; if (!crash) turn = air > .06 ? clamp(((lean ? lean * 7.4 : clamp(away * 4.5, -3.4, 3.4)) - now) * 7, -22, 22) : lean * 6.5 + (!lean && abs(away) > .4 ? clamp(away * 9 - now * 1.2, -9, 9) : 0);
    const t = turn * dt * dt; f.x -= uy * t; f.y += ux * t; r.x += uy * t; r.y -= ux * t;
    const a = touchWheel(r), b = touchWheel(f);
    if (a) { const m = slope(r.x), n = 1 / hypot(1, m), tx = n, ty = m * n, v = ((r.x - r.px) * tx + (r.y - r.py) * ty) / dt; if (gas) { const push = (energy > 0 ? 9.6 : 3.4) * clamp(1.15 - v / 16.5, 0, 1) + (energy > 0 ? clamp(m, 0, 1) * 5.2 : 0); r.x += tx * push * dt * dt; r.y += ty * push * dt * dt; h.x += tx * push * .8 * dt * dt; h.y += ty * push * .8 * dt * dt; f.x += tx * push * .8 * dt * dt; f.y += ty * push * .8 * dt * dt; } if (brake) { const q = min(.05, dt * 3.4); r.px += (r.x - r.px) * q; r.py += (r.y - r.py) * q; } }
    if (b && brake) { const q = min(.03, dt * 1.9); f.px += (f.x - f.px) * q; f.py += (f.y - f.py) * q; }
    if (!crash) for (let i = 0; i < 4; i++) { hold(r, f, L, 1); hold(r, h, HL, .38); hold(f, h, HL + .02, .38); } else { hold(r, f, L, 1); if (h.y < at(h.x) + .3) { h.y = at(h.x) + .3; h.px = mix(h.px, h.x, .04); h.py = h.y; } }
    // The rider's place is above the wheels, never folded through them
    if (!crash) { const cr = (f.x - r.x) * (h.y - r.y) - (f.y - r.y) * (h.x - r.x); if (cr < .35) { h.x += -uy * .02; h.y += ux * .02; } }
    return [a, b, sp];
  };
  const step = dt => {
    time += dt; noteT -= dt; const n = 6, q = dt / n; let ga = 0, gb = 0, v = 0; for (let i = 0; i < n; i++) { const o = sub(q); ga |= o[0]; gb |= o[1]; v = o[2]; }
    grow(r.x + 160);
    const ang = atan2(f.y - r.y, f.x - r.x), down = ga || gb; wheel -= v * dt / R;
    let da = ang - lastA; if (da > PI) da -= 2 * PI; if (da < -PI) da += 2 * PI; lastA = ang;
    if (hop > 0) hop -= dt;
    if (!crash && !done) {
      if (kit.hit('a') && down && hop <= 0) { hop = .35; const j = 4.9 * q; for (const p of [r, f, h]) { p.py -= j * cos(ang); p.px += j * sin(ang); } sound.tone(240, .14, .12, 'triangle', 420); }
      if (!down) { air += dt; spin += da; } else { if (air > .35) { const t = Math.round(spin / (2 * PI) * 1.12), good = abs(ang - atan2(slope(r.x), 1)) < .8; if (t && good) { const e = 250 * abs(t); bonus += e; flips += abs(t); energy = min(1, energy + .3 * abs(t)); say(`${abs(t) > 1 ? abs(t) + ' × ' : ''}${t > 0 ? 'Backflip' : 'Front flip'}, +${e}`, 1.8); sound.tone(520, .35, .2, 'triangle', 1040); } else if (air > 1.1) { bonus += 50; say('Long jump, +50', 1.1); } dust(r.x, at(r.x), 8, '#d9c9a4'); sound.noise(.12, min(.3, air * .2), 500, 120); landed = .25; } air = 0; spin = 0; }
      landed = max(0, landed - dt);
      if (key.right) { energy = max(0, energy - dt * (.036 + clamp(slope(r.x), 0, 1) * .05)); pedal += dt * clamp(4 + v * .7, 4, 12); if (ga && Math.random() < dt * 14) dust(r.x - .1, r.y - R, 1, '#d9c9a4'); } else energy = min(1, energy + dt * (v > 6 ? .012 : .004));
      const ux = cos(ang), uy = sin(ang), hx = h.x - uy * .5, hy = h.y + ux * .5; if (hy - .16 < at(hx)) lose('Off the bike');
      for (const t of things) if (!t.got && abs(t.x - h.x) < 1) { const y = at(t.x) + (t.up || .7); if (hypot(t.x - h.x, y - h.y + .3) < 1.15) { t.got = 1; if (t.kind === 'coin') { bonus += 10; sound.tone(880, .1, .1, 'square', 1320); } else { energy = min(1, energy + .4); say('Water', .8); sound.tone(420, .25, .14, 'sine', 700); } } }
      dist = max(dist, r.x - 8);
      for (const g of flags) if (!g.on && f.x > g.x) { g.on = 1; safe = g.x + 1; bonus += 100; say(`${g.x} m, +100`, 1.4); sound.tone(660, .3, .16, 'triangle', 990); }
      stuck = abs(v) < .5 && (energy <= 0 || !down) ? stuck + dt : 0; if (stuck > 2.6) { if (energy <= 0) finish('Out of energy'); else lose('Stuck'); }
      if (down && abs(ang) > 2) { crash || (stuck += dt * 3); }
    } else if (crash) { crash += dt; if (crash > 1.7 && !done) { if (lives > 0) { let x = max(safe, fell + 1.5); grow(x + 60); while (abs(slope(x)) > .22 || abs(slope(x + L)) > .22 || abs(slope(x + 3)) > .3) x += .5; reset(x); energy = max(energy, .5); } else finish('The ride is over'); } }
    if (r.x < 3) { for (const p of [r, f, h]) { p.x += .05; p.px = p.x; } }
    bits = bits.filter(b => { b.t -= dt; b.vy -= 6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.t > 0; });
    const mx = (r.x + f.x) / 2; cam.x = mix(cam.x, mx + clamp(v * .28, -1, 4.6), 1 - exp(-dt * 4)); const high = max(0, r.y - at(r.x) - 1.5); cam.y = mix(cam.y, (r.y + f.y) / 2 + .8 - high * .45, 1 - exp(-dt * 5)); cam.z = mix(cam.z, 1 - clamp((v - 5) * .018 + high * .055, 0, .45), 1 - exp(-dt * 1.6));
    wind.set(clamp(v / 60, 0, .16) + (air > .2 ? .04 : 0), 300 + min(60, abs(v)) * 45); chain.set(key.right && ga && !crash ? .018 : 0);
    st.v = v; st.ang = ang; st.air = air; st.down = down;
  };
  const st = { v: 0 }, total = () => floor(dist) + bonus, finish = t => { done = true; kit.over(t, `${floor(dist)} metres, ${flips} ${flips === 1 ? 'flip' : 'flips'}, ${total().toLocaleString('en-IN')} points.`, total()); };

  // Four looks along the way, each melting into the next
  const LOOK = [['#bfe0dd', '#f6ead0', '#9cc3bd', '#7dab9f', '#588a78', '#4b7a55', '#6b5a45', '#a7bf6d'], ['#f3c98e', '#fbe9c8', '#d9a077', '#c17f5a', '#a2603f', '#8a5a34', '#7a4a30', '#d8a45c'], ['#a9c6de', '#eef4f7', '#b4c8d8', '#93aec3', '#6f8ca4', '#5d7488', '#5a6470', '#f1f5f6'], ['#4d4a78', '#ee9a76', '#7c5f86', '#5f4c74', '#443a5e', '#37314f', '#332c42', '#6f7a58']].map(l => l.map(s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16))));
  const col = i => { const p = max(0, dist) / 420, a = floor(p) % 4, b = (a + 1) % 4, t = clamp((p % 1 - .8) / .2, 0, 1), A = LOOK[a][i], B = LOOK[b][i]; return `rgb(${A.map((v, j) => Math.round(mix(v, B[j], t))).join(' ')})`; };
  const hash = n => { const s = sin(n * 127.1) * 43758.5453; return s - floor(s); }, ridge = (x, k) => { const i = floor(x), t = x - i, s = t * t * (3 - 2 * t); return mix(hash(i + k * 91), hash(i + 1 + k * 91), s); };
  const draw = () => {
    const { w, h: H, g } = kit, rt = kit.ratio, u = clamp(w / 900, .62, 1.25), px = 56 * clamp(H / 560, .72, 1.3) * cam.z; c.setTransform(rt, 0, 0, rt, 0, 0);
    const sky = c.createLinearGradient(0, 0, 0, H * .85); sky.addColorStop(0, col(0)); sky.addColorStop(1, col(1)); c.fillStyle = sky; c.fillRect(0, 0, w, H);
    c.fillStyle = 'rgb(255 250 232/.85)'; c.beginPath(); c.arc(w * .76, H * .22, 34 * u, 0, 7); c.fill();
    for (let l = 0; l < 3; l++) { const k = [.06, .14, .3][l], amp = [150, 120, 84][l] * u, y0 = H * [.6, .72, .86][l] + cam.y * [1.2, 2.4, 5][l], o = cam.x * px * k; c.fillStyle = col(2 + l); c.beginPath(); c.moveTo(0, H); const stp = 16; for (let x = 0; x <= w + stp * 2; x += stp) { const q = (floor(o / stp) * stp + x) / (150 - l * 25) / u; c.lineTo(x - (o % stp + stp) % stp, y0 - (ridge(q, l) * .75 + ridge(q * 2.7, l + 5) * .25) * amp); } c.lineTo(w, H); c.fill();
      if (l === 2) { c.fillStyle = col(5); const gap = 46 * u, first = floor(o / gap); for (let i = first - 1; i < first + w / gap + 2; i++) { const r1 = hash(i * 3.7), x = i * gap + r1 * 30 * u - o, s = (26 + hash(i * 1.9) * 30) * u, q = (i * gap + r1 * 30 * u) / 100 / u, y = y0 - (ridge(q, 2) * .75 + ridge(q * 2.7, 7) * .25) * amp + 5; if (r1 < .25) continue; for (let t = 0; t < 3; t++) { c.beginPath(); c.moveTo(x, y - s * (1 - t * .1) - t * -s * .22); c.lineTo(x - s * (.17 + t * .07), y - s * (.52 - t * .2)); c.lineTo(x + s * (.17 + t * .07), y - s * (.52 - t * .2)); c.fill(); } } } }
    const X = x => (x - cam.x) * px + w * .42, Yy = y => H * .6 - (y - cam.y) * px, x0 = max(0, cam.x - w * .42 / px - 1), x1 = cam.x + w * .58 / px + 1;
    // Things behind the trail
    for (let i = floor(x0 / 3.4); i < x1 / 3.4; i++) { const a = hash(i * 5.3 + 2), x = i * 3.4 + a * 2; if (a < .42) { const s = (1.5 + hash(i * 2.2) * 2.3) * px, X0 = X(x), y = Yy(at(x)) + 4; c.fillStyle = col(6); c.fillRect(X0 - s * .03, y - s * .3, s * .06, s * .3); c.fillStyle = col(5); for (let t = 0; t < 3; t++) { c.beginPath(); c.moveTo(X0, y - s * (1.02 - t * .2)); c.lineTo(X0 - s * (.17 + t * .06), y - s * (.6 - t * .2)); c.lineTo(X0 + s * (.17 + t * .06), y - s * (.6 - t * .2)); c.fill(); } } }
    const path = off => { c.beginPath(); c.moveTo(X(x0), H + 9); for (let x = floor(x0 / S) * S; x <= x1; x += S) c.lineTo(X(x), Yy(at(x)) + off); c.lineTo(X(x1), H + 9); c.closePath(); };
    path(0); c.fillStyle = col(7); c.fill(); path(.24 * px); c.fillStyle = col(6); c.fill(); c.save(); path(.24 * px); c.clip(); c.fillStyle = 'rgb(0 0 0/.12)'; for (let i = floor(x0 / 1.3); i < x1 / 1.3; i++) { const a = hash(i * 9.1), x = i * 1.3 + a, y = at(x) - .6 - hash(i * 4.4) * 4; c.beginPath(); c.ellipse(X(x), Yy(y), (.1 + a * .22) * px, (.06 + a * .1) * px, a, 0, 7); c.fill(); } c.restore();
    for (let i = floor(x0 / .55); i < x1 / .55; i++) { const a = hash(i * 7.7); if (a < .5) { const x = i * .55 + a, y = Yy(at(x)); c.strokeStyle = col(5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(X(x), y); c.lineTo(X(x) - 3, y - (.1 + a * .2) * px); c.moveTo(X(x), y); c.lineTo(X(x) + 3, y - (.08 + a * .18) * px); c.stroke(); } }
    for (const q of flags) if (q.x > x0 && q.x < x1) { const a = X(q.x), b = Yy(at(q.x)); c.strokeStyle = '#20252a'; c.lineWidth = .07 * px; c.beginPath(); c.moveTo(a, b); c.lineTo(a, b - 2.7 * px); c.stroke(); c.fillStyle = q.on ? '#0e8a8f' : '#c4512f'; const s = sin(time * 5) * .07 * px; c.beginPath(); c.moveTo(a, b - 2.7 * px); c.quadraticCurveTo(a + .5 * px, b - 2.75 * px + s, a + 1.05 * px, b - 2.35 * px + s); c.quadraticCurveTo(a + .5 * px, b - 2.15 * px - s, a, b - 2.05 * px); c.fill(); }
    for (const t of things) if (!t.got && t.x > x0 && t.x < x1) { const a = X(t.x), b = Yy(at(t.x) + (t.up || .7)); c.lineWidth = 2; c.strokeStyle = '#20252a'; if (t.kind === 'coin') { c.fillStyle = '#f0bc4a'; c.beginPath(); c.ellipse(a, b, abs(cos(time * 3 + t.x)) * .17 * px + 2, .19 * px, 0, 0, 7); c.fill(); c.stroke(); } else { const y = b + sin(time * 3) * 3; c.fillStyle = '#6cc4d8'; c.beginPath(); c.roundRect(a - .14 * px, y - .22 * px, .28 * px, .48 * px, 4); c.fill(); c.stroke(); c.fillStyle = '#f4f1e8'; c.fillRect(a - .08 * px, y - .34 * px, .16 * px, .12 * px); c.strokeRect(a - .08 * px, y - .34 * px, .16 * px, .12 * px); } }
    rider(X, Yy, px);
    for (const b of bits) { c.globalAlpha = min(1, b.t * 2.4); c.fillStyle = b.col; c.beginPath(); c.arc(X(b.x), Yy(b.y), b.s * px * 1.3, 0, 7); c.fill(); } c.globalAlpha = 1;
    const text = (t, x, y, s, al = 'left', k = '#fff') => { g.font = `${s * u}px "Jersey 20"`; g.textAlign = al; g.lineWidth = 4 * u; g.lineJoin = 'round'; g.strokeStyle = 'rgb(20 28 32/.75)'; g.strokeText(t, x, y); g.fillStyle = k; g.fillText(t, x, y); };
    text(total().toLocaleString('en-IN'), 20 * u, 52 * u, 54); text(`${floor(dist)} m`, 20 * u, 82 * u, 24);
    const bw = 210 * u; text('Energy', w - 20 * u - bw - 12 * u, 36 * u, 24, 'right'); g.fillStyle = 'rgb(20 28 32/.7)'; g.fillRect(w - 20 * u - bw, 20 * u, bw, 18 * u); g.fillStyle = energy > .25 ? '#7cc46a' : '#e2603a'; g.fillRect(w - 20 * u - bw + 3, 20 * u + 3, (bw - 6) * energy, 18 * u - 6);
    for (let i = 0; i < 3; i++) { const x = w - 34 * u - i * 34 * u, y = 62 * u; g.globalAlpha = i < lives ? 1 : .3; g.fillStyle = '#c4512f'; g.strokeStyle = 'rgb(20 28 32/.85)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 11 * u, PI, 0); g.lineTo(x + 13 * u, y + 3 * u); g.lineTo(x - 11 * u, y + 3 * u); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = 1; }
    if (noteT > 0 && !done) text(note, w / 2, H * .25, 46, 'center');
    if (time < 5) text(kit.touch ? 'Hold Pedal' : 'Hold → to pedal', w / 2, H * .38, 34, 'center');
  };
  const limb = (a, b, l1, l2, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(hypot(dx, dy), .05, l1 + l2 - .004), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), t = atan2(dy, dx) + k * side; return [a[0] + cos(t) * l1, a[1] + sin(t) * l1]; };
  const rider = (X, Yy, px) => {
    const a = atan2(f.y - r.y, f.x - r.x), ca = cos(a), sa = sin(a), O = (x, y) => [r.x + ca * x - sa * y, r.y + sa * x + ca * y], line = (pts, wd, k) => { c.strokeStyle = k; c.lineWidth = wd * px; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(p[0]), Yy(p[1]))); c.stroke(); };
    const wheelAt = p => { const x = X(p.x), y = Yy(p.y), q = R * px; c.lineWidth = .085 * px; c.strokeStyle = '#1b1f24'; c.beginPath(); c.arc(x, y, q - .04 * px, 0, 7); c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#d8d4c6'; c.beginPath(); for (let i = 0; i < 9; i++) { const t = -wheel + i * PI / 4.5; c.moveTo(x, y); c.lineTo(x + cos(t) * (q - .08 * px), y + sin(t) * (q - .08 * px)); } c.stroke(); };
    const crank = [.44, -.03], leg = i => { const t = -pedal + i * PI; return O(crank[0] + cos(t) * .17, crank[1] + sin(t) * .17); };
    let hip, sho, head, bar = O(.98, .66);
    if (!crash) { const lx = (h.x - r.x) * ca + (h.y - r.y) * sa, ly = -(h.x - r.x) * sa + (h.y - r.y) * ca, up = key.right ? .05 : 0; hip = O(lx - .16, clamp(ly - .1, .62, 1.05) + up * .6); sho = O(lx + .2, clamp(ly - .1, .62, 1.05) + .47 + up * .3); head = O(lx + .33, clamp(ly - .1, .62, 1.05) + .72 + up * .3); }
    else { const t = crash * 5; hip = [h.x, h.y]; sho = [h.x + cos(t) * .5, max(at(h.x) + .15, h.y + sin(t) * .5)]; head = [h.x + cos(t) * .76, max(at(h.x) + .2, h.y + sin(t) * .76)]; }
    const legs = (i, k, shoe) => { const foot = crash ? [hip[0] - .5 + i * .3, max(at(hip[0]) + .1, hip[1] - .5)] : leg(i), kn = limb(hip, foot, .47, .46, 1); line([hip, kn], .14, k); line([kn, foot], .11, shoe); line([foot, [foot[0] + ca * .14, foot[1] + sa * .14]], .1, '#1b1f24'); };
    legs(1, '#26323a', '#c99c7c'); wheelAt(r); wheelAt(f);
    const seat = O(.3, .6), bb = O(...crank), hub = O(0, 0), front = O(L, 0), hd = O(.9, .56);
    line([hub, bb, seat, hub], .05, '#0b5458'); line([seat, hd, bb], .07, '#0e8a8f'); line([hd, O(.92, .5), front], .065, '#e9e5d8'); line([hd, O(.88, .68), bar], .05, '#1b1f24'); line([O(.18, .66), O(.4, .67)], .07, '#1b1f24'); line([seat, O(.29, .66)], .05, '#1b1f24');
    line([O(crank[0] - cos(-pedal) * .17, crank[1] - sin(-pedal) * .17), leg(0)], .045, '#1b1f24'); c.fillStyle = '#d8d4c6'; c.beginPath(); c.arc(X(bb[0]), Yy(bb[1]), .1 * px, 0, 7); c.fill();
    legs(0, '#34444e', '#dcae8c'); line([hip, sho], .25, '#c4512f'); line([sho, [mix(hip[0], sho[0], .5), mix(hip[1], sho[1], .5)]], .27, '#d8663f');
    const hand = crash ? [sho[0] + .4, max(at(sho[0]) + .1, sho[1] - .3)] : bar, el = limb(sho, hand, .33, .33, -1); line([sho, el], .1, '#c4512f'); line([el, hand], .085, '#dcae8c');
    const hx = X(head[0]), hy = Yy(head[1]), q = .155 * px; c.fillStyle = '#dcae8c'; c.beginPath(); c.arc(hx, hy, q, 0, 7); c.fill(); c.save(); c.translate(hx, hy); c.rotate(-a); c.fillStyle = '#e9e5d8'; c.beginPath(); c.arc(0, -.02 * px, q * 1.22, PI * .98, PI * 1.98); c.lineTo(q * 1.65, -.03 * px); c.lineTo(q * 1.15, .03 * px); c.lineTo(-q * 1.22, .04 * px); c.fill(); c.fillStyle = '#0e8a8f'; c.fillRect(-q * 1.1, -.07 * px, q * 2.2, .045 * px); c.restore();
  };
  step(.001);
  return { step, draw, end() { wind.stop(); chain.stop(); }, st, at, slope, get dist() { return dist; }, get x() { return r.x; }, get note() { return note; }, featureAt: x => log.find(q => x >= q[0] && x < q[0] + q[1]) || [0, 0, 'flat'], get energy() { return energy; }, get lives() { return lives; }, get flips() { return flips; }, total };
});
