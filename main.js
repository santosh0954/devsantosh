// The home page. site.js has run before this and gives $, root and calm.
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Full years of work, counted from the first month
const since = $('[data-since]'), [y, m] = since.dataset.since.split('-').map(Number), now = new Date();
since.textContent = Math.floor(((now.getFullYear() - y) * 12 + now.getMonth() + 1 - m) / 12) + '+';

// Copy address
const copy = $('.copy'), say = $('[role=status]');
if (navigator.clipboard) {
  copy.hidden = false;
  copy.onclick = async () => {
    let done = true;
    try { await navigator.clipboard.writeText('santoshjhavns@gmail.com'); } catch { done = false; }
    copy.textContent = done ? 'Copied' : 'Select it above';
    say.textContent = done ? 'Address copied' : 'Copying did not work. Select the address above.';
    setTimeout(() => { copy.textContent = 'Copy address'; say.textContent = ''; }, 2500);
  };
}

// Loops run only while their section is on screen
const watch = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
document.querySelectorAll('[data-live]').forEach(s => watch.observe(s));

// Pause button for the report loop
const print = $('.print'), stop = $('.stop');
if (!calm) {
  stop.hidden = false;
  stop.onclick = () => { stop.textContent = print.classList.toggle('still') ? 'Play' : 'Pause'; };
}

// Hero windows: drag the title bar, click the box (or double-click the bar) to roll up, click to bring to the front
const hero = $('.hero'), pupils = $('.pupils'), mac = $('.mac'), desk = $('.desk');
const wins = [...desk.querySelectorAll('.win')].map(el => ({ el, drift: +el.dataset.drift, x: 0, y: 0 }));
const at = { x: 0, y: 0, ex: 0, ey: 0 }, to = { x: 0, y: 0, ex: 0, ey: 0 };
const place = w => { w.el.style.translate = `${(w.x + at.x * w.drift).toFixed(1)}px ${(w.y + at.y * w.drift).toFixed(1)}px`; };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
let front = 3;
wins.forEach(w => {
  const bar = $('.tb', w.el), roll = () => w.el.classList.toggle('up');
  let from = null;
  w.el.addEventListener('pointerdown', () => { w.el.style.zIndex = ++front; });
  $('i', bar).addEventListener('click', roll);
  bar.addEventListener('dblclick', e => { if (e.target.tagName !== 'I') roll(); });
  if (!mouse) return;
  bar.addEventListener('pointerdown', e => {
    if (e.button || e.target.tagName === 'I') return;
    from = [e.clientX - w.x, e.clientY - w.y];
    bar.setPointerCapture(e.pointerId);
    w.el.classList.add('drag');
  });
  bar.addEventListener('pointermove', e => {
    if (!from) return;
    // A piece of the title bar always stays within reach
    const { offsetLeft: l, offsetTop: t, offsetWidth: width } = w.el;
    w.x = clamp(e.clientX - from[0], 100 - width - l, desk.offsetWidth - 100 - l);
    w.y = clamp(e.clientY - from[1], 4 - t, desk.offsetHeight - 40 - t);
    place(w);
  });
  bar.addEventListener('lostpointercapture', () => { from = null; w.el.classList.remove('drag'); });
});

// The eyes follow the pointer and the windows drift a little. The loop ends by itself when everything has caught up.
if (mouse && !calm) {
  let running = false, eye;
  const locate = () => { const r = mac.getBoundingClientRect(); eye = [r.left + r.width / 2, r.top + scrollY + r.height / 3]; };
  const step = () => {
    let left = 0;
    for (const k in to) { const d = to[k] - at[k]; at[k] += d * (k[0] === 'e' ? .3 : .1); left = Math.max(left, Math.abs(d)); }
    pupils.setAttribute('transform', `translate(${at.ex.toFixed(2)} ${at.ey.toFixed(2)})`);
    wins.forEach(place);
    running = left > .01 && !hero.classList.contains('off');
    if (running) requestAnimationFrame(step);
    else wins.forEach(w => { w.el.style.translate = `${Math.round(w.x + at.x * w.drift)}px ${Math.round(w.y + at.y * w.drift)}px`; }); // whole pixels keep the text sharp
  };
  locate();
  addEventListener('resize', locate);
  addEventListener('pointermove', e => {
    if (hero.classList.contains('off')) return;
    const dx = e.clientX - eye[0], dy = e.clientY + scrollY - eye[1], far = Math.hypot(dx, dy) || 1, reach = Math.min(4.5, far / 14);
    to.ex = dx / far * reach; to.ey = dy / far * reach;
    to.x = e.clientX / innerWidth * 2 - 1; to.y = e.clientY / innerHeight * 2 - 1;
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: true });
}
