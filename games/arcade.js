// The arcade: one loop, one set of controls, sound, pause and best scores for all games. site.js gives $, root and calm.
const Arcade = { add(id, make) { this.made[id] = make; }, made: {}, now: null };
{
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  const GAMES = {
    race: { name: 'Hill Circuit', three: true, less: true, unit: 's',
      how: [['← →', 'Steer'], ['↑ ↓', 'Drive, brake'], ['Space', 'Drift'], ['Shift', 'Boost']],
      pads: [['left', '←', 'l'], ['right', '→', 'l'], ['a', 'Drift', 'r'], ['b', 'Boost', 'r']], tip: 'Drifting and driving close behind a rival fill the boost.' },
    jet: { name: 'Sky Patrol', three: true, unit: 'points',
      how: [['← →', 'Turn'], ['↑ ↓', 'Climb, dive'], ['Space', 'Guns'], ['Shift', 'Missile']],
      pads: [['stick', '', 'l'], ['a', 'Guns', 'r'], ['b', 'Missile', 'r']], tip: 'Keep a target near the middle until the ring closes, then fire a missile.' },
    ride: { name: 'Ridge Rider', unit: 'points',
      how: [['→ ←', 'Pedal, brake'], ['↑ ↓', 'Lean back, forward'], ['Space', 'Hop']],
      pads: [['up', '↺', 'l'], ['down', '↻', 'l'], ['left', 'Brake', 'r'], ['a', 'Hop', 'r'], ['right', 'Pedal', 'r']], tip: 'Pedalling costs energy. Coast downhill, pick up bottles, and land flips to win some back.' },
    chase: { name: 'Last Over', three: true, unit: 'runs',
      how: [['Space', 'Swing'], ['← →', 'Choose the side'], ['↑', 'Hit it in the air']],
      pads: [['left', '←', 'l'], ['right', '→', 'l'], ['up', 'Lift', 'r'], ['a', 'Swing', 'r']], tip: 'Hit towards the side the ball comes to, just as it reaches you.' },
  };
  const el = (tag, props = {}, ...kids) => { const [n, ...c] = tag.split('.'), e = Object.assign(document.createElement(n), props); if (c.length) e.className = c.join(' '); e.append(...kids.flat().filter(x => x != null)); return e; };
  const store = { get: k => { try { return localStorage[k]; } catch { return undefined; } }, set: (k, v) => { try { localStorage[k] = v; } catch {} } };
  const scripts = {};
  const load = src => scripts[src] ??= new Promise((ok, no) => { const s = el('script', { src, async: false }); s.onload = ok; s.onerror = () => { delete scripts[src]; no(); }; document.head.append(s); });

  // Sound is made on the spot, there are no audio files
  const sound = (() => {
    let ac, out, hiss, on = store.get('sound') !== 'off';
    const wake = () => { if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination); hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state === 'suspended') ac.resume(); };
    const env = (v, t) => { const g = ac.createGain(); g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + t); g.connect(out); return g; };
    return {
      wake, sleep() { ac?.suspend(); }, get on() { return on; },
      flip() { on = !on; store.set('sound', on ? 'on' : 'off'); if (out) out.gain.value = on ? .5 : 0; },
      tone(f, t = .15, v = .2, type = 'square', to = f) { if (!ac) return; const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), ac.currentTime + t); o.connect(env(v, t)); o.start(); o.stop(ac.currentTime + t); },
      noise(t = .2, v = .2, f = 1200, to = f) { if (!ac) return; const s = ac.createBufferSource(), q = ac.createBiquadFilter(); s.buffer = hiss; s.loop = true; q.type = 'lowpass'; q.frequency.setValueAtTime(f, ac.currentTime); q.frequency.exponentialRampToValueAtTime(Math.max(30, to), ac.currentTime + t); s.connect(q); q.connect(env(v, t)); s.start(); s.stop(ac.currentTime + t); },
      // A sound that goes on: an engine, the wind, tyres
      hum(type, cut) { if (!ac) return { set() {}, stop() {} }; const g = ac.createGain(), q = ac.createBiquadFilter(); g.gain.value = 0; q.type = 'lowpass'; q.frequency.value = cut; let s; if (type === 'noise') { s = ac.createBufferSource(); s.buffer = hiss; s.loop = true; } else { s = ac.createOscillator(); s.type = type; } s.connect(q); q.connect(g); g.connect(out); s.start(); return { set(v, f) { g.gain.setTargetAtTime(v, ac.currentTime, .05); if (f) (s.frequency || q.frequency).setTargetAtTime(f, ac.currentTime, .05); }, stop() { try { s.stop(); } catch {} } }; },
    };
  })();

  const stage = $('.stage'), shelf = $('.shelf');
  let id, meta, game, kit, frame = 0, last = 0, state = 'off', slow = 0, seen = 0, q = 1;
  const key = { left: 0, right: 0, up: 0, down: 0, a: 0, b: 0, x: 0, y: 0 }, hits = new Set();
  const MAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', Space: 'a', ShiftLeft: 'b', ShiftRight: 'b', KeyX: 'b' };
  const press = k => { if (!key[k]) hits.add(k); key[k] = 1; };
  const clear = () => { for (const k in key) key[k] = 0; hits.clear(); };

  const name = el('h2.name'), screen = el('div.screen'), cover = el('div.cover'), pads = el('div.pads'), hint = el('p.hint');
  const back = el('button.shut', { type: 'button', title: 'All games' }); back.setAttribute('aria-label', 'Back to all games');
  back.onclick = () => { location.hash = ''; };
  const small = (t, fn) => el('button.small', { type: 'button', textContent: t, onclick: fn });
  const pauseBtn = small('Pause', () => state === 'on' ? pause() : state === 'paused' && play());
  const soundBtn = small('', () => { sound.flip(); label(); }), label = () => { soundBtn.textContent = sound.on ? 'Sound on' : 'Sound off'; }; label();
  const fullBtn = small('Full screen', () => document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.().then(() => screen0()?.lock?.('landscape').catch(() => {})).catch(() => {}));
  const screen0 = () => window.screen.orientation;
  fullBtn.hidden = !document.fullscreenEnabled;
  stage.append(el('div.tb', {}, back, name), screen, el('div.sb.desk-row', {}, hint, el('span.keys', {}, pauseBtn, soundBtn, fullBtn)));

  const showCover = (head, text, acts, extra) => { cover.replaceChildren(el('div.card', {}, el('h3', { textContent: head }), ...(Array.isArray(text) ? text : [text]).filter(Boolean).map(t => el('p', { textContent: t })), extra, el('div.acts', {}, acts.map(([t, fn, main]) => el('button.btn' + (main ? '.main' : ''), { type: 'button', textContent: t, onclick: fn }))))); cover.hidden = false; cover.querySelector('button').focus({ preventScroll: true }); };
  const controls = () => el('dl.how', {}, meta.how.map(([k, t]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: t }))));

  const fit = () => {
    if (!kit) return;
    const w = screen.clientWidth, h = screen.clientHeight, r = Math.min(devicePixelRatio || 1, meta.three ? 1.75 : 2) * q;
    kit.w = w; kit.h = h; kit.ratio = r;
    kit.over2d.width = Math.round(w * Math.min(2, devicePixelRatio || 1)); kit.over2d.height = Math.round(h * Math.min(2, devicePixelRatio || 1));
    if (!meta.three) { kit.view.width = Math.round(w * r); kit.view.height = Math.round(h * r); }
    game?.resize?.(w, h, r);
  };
  const tick = t => {
    frame = 0;
    if (state !== 'on') return;
    const dt = Math.min(.1, (t - last) / 1000 || .016); last = t;
    // A slow computer gets a softer picture in place of a jumpy one
    if (++seen > 30) { slow += dt; if (seen === 90) { if (slow / 60 > .0235 && q > .5) { q *= .8; fit(); } seen = 30; slow = 0; } }
    const n = Math.max(1, Math.ceil(dt / .019));
    for (let i = 0; i < n && state === 'on'; i++) { game.step(dt / n); hits.clear(); }
    paint();
    if (state === 'on') frame = requestAnimationFrame(tick);
  };
  const paint = () => { const g = kit.g, r = kit.over2d.width / kit.w; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, kit.w, kit.h); game.draw(); };
  const play = () => { state = 'on'; cover.hidden = true; pauseBtn.textContent = 'Pause'; pauseBtn.disabled = false; sound.wake(); last = performance.now(); seen = 0; slow = 0; clear(); screen.focus({ preventScroll: true }); cancelAnimationFrame(frame); frame = requestAnimationFrame(tick); };
  const pause = () => { if (state !== 'on') return; state = 'paused'; sound.sleep(); pauseBtn.textContent = 'Play on'; showCover('Paused', '', [['Play on', play, true], ['Start again', begin]], controls()); };
  const stop = () => { state = 'off'; cancelAnimationFrame(frame); game?.end?.(); game = Arcade.now = null; sound.sleep(); clear(); };

  const best = i => { const v = +store.get('best-' + i); return Number.isFinite(v) && v ? v : 0; };
  const bestText = i => { const v = best(i), u = GAMES[i].unit; return !v ? '' : `Your best: ${u === 's' ? clockText(v) : `${v.toLocaleString('en-IN')} ${u}`}.`; };
  const clockText = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  const over = (head, text, score) => {
    state = 'over'; pauseBtn.disabled = true;
    const old = best(id), won = score && (!old || (meta.less ? score < old : score > old));
    if (won) store.set('best-' + id, score);
    setTimeout(() => { if (state !== 'over') return; sound.sleep(); showCover(head, [text, won ? 'That is your best so far.' : bestText(id)], [['Play again', begin, true], ['All games', () => { location.hash = ''; }]]); }, 700);
    paintBests();
  };
  const paintBests = () => document.querySelectorAll('[data-best]').forEach(b => { b.textContent = bestText(b.dataset.best) && '. ' + bestText(b.dataset.best); });

  const begin = () => {
    stop(); sound.wake();
    const view = el('canvas.view'), over2d = el('canvas.hud');
    screen.replaceChildren(view, over2d, pads, cover);
    kit = { view, over2d, g: over2d.getContext('2d'), key, hit: k => hits.has(k), sound, over, touch: TOUCH, clockText, w: 0, h: 0, best: best(id) };
    fit();
    try { game = Arcade.now = Arcade.made[id](kit); } catch (e) { console.error(e); showCover('This game cannot start here', 'It needs 3D graphics (WebGL), which this browser has turned off.', [['All games', () => { location.hash = ''; }, true]]); return; }
    fit(); play();
  };
  const paintPads = () => {
    const l = el('div.l'), r = el('div.r');
    for (const [k, t, side] of meta.pads) {
      const b = el('div.pad' + (k === 'stick' ? '.stick' : ''), { textContent: t });
      if (k === 'stick') { // slides under the thumb, both ways at once
        const knob = el('i'); b.append(knob);
        const at = e => { const c = b.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (e.clientX - c.left - c.width / 2) / (c.width * .4))), y = Math.max(-1, Math.min(1, (e.clientY - c.top - c.height / 2) / (c.height * .4))); key.x = x; key.y = y; knob.style.translate = `${x * 34}px ${y * 34}px`; };
        b.onpointerdown = e => { b.setPointerCapture(e.pointerId); at(e); }; b.onpointermove = e => { if (b.hasPointerCapture(e.pointerId)) at(e); };
        b.onpointerup = b.onpointercancel = () => { key.x = key.y = 0; knob.style.translate = ''; };
      } else { b.onpointerdown = e => { b.setPointerCapture(e.pointerId); press(k); b.classList.add('down'); }; b.onpointerup = b.onpointercancel = () => { key[k] = 0; b.classList.remove('down'); }; }
      (side === 'l' ? l : r).append(b);
    }
    pads.replaceChildren(l, r); pads.hidden = !TOUCH;
  };
  pads.oncontextmenu = e => e.preventDefault();

  const route = async () => {
    const next = GAMES[location.hash.slice(1)] ? location.hash.slice(1) : null;
    stop();
    if (document.fullscreenElement && !next) document.exitFullscreen();
    shelf.hidden = !!next; stage.hidden = !next; document.body.classList.toggle('playing', !!next);
    if (!next) { const was = id; id = null; if (was) document.querySelector(`[data-game=${was}]`).focus(); paintBests(); return; }
    id = next; meta = GAMES[id]; q = 1; name.textContent = meta.name; pauseBtn.disabled = true;
    hint.textContent = meta.tip; paintPads();
    screen.replaceChildren(cover); cover.replaceChildren(el('div.card', {}, el('p', { textContent: 'Loading…' }))); cover.hidden = false;
    stage.scrollIntoView({ block: 'start', behavior: 'instant' });
    try { if (meta.three) { await load('lib/three.js'); await load('games/world.js'); } await load(`games/${id}.js`); } catch { showCover('The game did not load', 'Check your connection and try again.', [['Try again', route, true]]); return; }
    if (id !== next) return;
    showCover(meta.name, [meta.tip, bestText(id)], [['Start', begin, true]], TOUCH ? null : controls());
  };

  screen.tabIndex = -1;
  addEventListener('keydown', e => {
    if (!id || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyP' || e.code === 'Escape') { if (state === 'on') { e.preventDefault(); pause(); } else if (state === 'paused' && e.code === 'KeyP') play(); return; }
    const k = MAP[e.code];
    if (!k || state !== 'on') return;
    e.preventDefault(); if (!e.repeat) press(k);
  });
  addEventListener('keyup', e => { const k = MAP[e.code]; if (k) { key[k] = 0; if (state === 'on') e.preventDefault(); } });
  addEventListener('blur', () => { clear(); pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  new ResizeObserver(() => { if (!kit || !game) return; fit(); if (state !== 'on') paint(); }).observe(screen);
  addEventListener('hashchange', route);
  route();
}
