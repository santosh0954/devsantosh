// Shared by every page: theme, gears, clock and Bit
const $ = (s, el = document) => el.querySelector(s);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Theme: follows the device until the visitor picks light or dark. The script in <head> sets it before the first paint.
const theme = $('.theme'), device = matchMedia('(prefers-color-scheme: dark)');
const next = { system: 'light', light: 'dark', dark: 'system' };
const showTheme = mode => {
  const dark = mode === 'system' ? device.matches : mode === 'dark';
  root.dataset.mode = mode;
  root.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name=theme-color]').content = dark ? '#30353b' : '#f7f8f8';
  theme.title = `Theme: ${mode}`;
  theme.setAttribute('aria-label', `Theme: ${mode}. Switch to ${next[mode]}`);
};
theme.onclick = () => {
  const mode = next[root.dataset.mode];
  try { mode === 'system' ? localStorage.removeItem('theme') : localStorage.theme = mode; } catch {}
  showTheme(mode);
};
device.addEventListener('change', () => { if (root.dataset.mode === 'system') showTheme('system'); });
showTheme(root.dataset.mode);
theme.hidden = false;

// Browsers without scroll-driven animations: turn the gears from here
if (!calm && !CSS.supports('animation-timeline: scroll()')) {
  const gears = document.querySelectorAll('.g');
  let due = false;
  const turn = () => {
    due = false;
    const p = scrollY / Math.max(1, root.scrollHeight - innerHeight);
    gears.forEach(g => { g.style.animation = 'none'; g.style.rotate = p * (g.classList.contains('g2') ? 1080 : -1620) + 'deg'; });
  };
  addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(turn); } }, { passive: true });
  turn();
}

// Bit, the little walking computer on the footer line. He rises when the line comes into view and walks only while it is.
// Pointing at him makes him wave; a click puts him to sleep or wakes him.
const way = $('.walkway'), bit = $('.bit');
let bitX = 0, stroll = null, restTimer = 0, here = false, nap = false;
const room = () => Math.max(0, way.clientWidth - bit.offsetWidth);
const halt = () => {
  clearTimeout(restTimer);
  if (stroll) { bitX = parseFloat(getComputedStyle(bit).translate) || 0; stroll.cancel(); stroll = null; }
  bitX = Math.min(bitX, room());
  bit.style.translate = `${Math.round(bitX)}px`;
  bit.classList.remove('walk');
};
const rest = ms => { clearTimeout(restTimer); if (here && !nap && !calm) restTimer = setTimeout(walk, ms); };
const walk = () => {
  const end = room();
  if (end < 60) return;
  let goal = Math.random() * end;
  if (Math.abs(goal - bitX) < end / 4) goal = bitX > end / 2 ? 0 : end;
  bit.classList.toggle('left', goal < bitX);
  bit.classList.add('walk');
  stroll = bit.animate({ translate: [`${bitX}px`, `${goal}px`] }, { duration: Math.abs(goal - bitX) / 36 * 1000, fill: 'forwards' });
  stroll.onfinish = () => { halt(); rest(1500 + Math.random() * 2500); };
};
const sleep = on => {
  nap = on;
  halt();
  bit.classList.remove('hey', 'left');
  bit.classList.toggle('nap', on);
  bit.title = on ? 'Wake Bit' : 'Let Bit sleep';
  bit.setAttribute('aria-label', on ? 'Wake Bit, the little walking computer' : 'Let Bit, the little walking computer, sleep');
  rest(500);
};
bit.onpointerenter = () => { if (nap) return; halt(); bit.classList.remove('hey'); void bit.offsetWidth; bit.classList.add('hey'); };
bit.onpointerleave = () => { bit.classList.remove('hey'); rest(500); };
bit.onclick = () => sleep(!nap);
addEventListener('resize', () => { halt(); rest(800); });
bit.hidden = false;
bitX = room() * .75;
sleep(false);
new IntersectionObserver(([e]) => { here = e.isIntersecting; halt(); bit.classList.toggle('in', here); rest(900); }).observe(way);

// Clock in Noida
const clock = $('.clock'), fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const tick = () => { $('time', clock).textContent = fmt.format(new Date()); setTimeout(tick, 60000 - Date.now() % 60000); };
tick();
clock.hidden = false;

