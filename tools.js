// The four tools. Everything happens in this page: no file is sent anywhere. site.js gives $, root and calm.
{ // a block of its own, so names here never clash with site.js
const room = $('.room'), title = $('.tool .name'), live = $('[role=status]');
const tell = t => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 50); };

// el('button.btn', { onclick }, 'Save') makes one element
const el = (tag, props = {}, ...kids) => {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name);
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.flat().filter(x => x != null));
  return e;
};
const field = (label, control, hint) => el('label.field', {}, el('span', {}, label), control, hint ? el('small', {}, hint) : null);
const pick = (items, value, onchange) => {
  const s = el('select', { onchange: () => onchange(s.value) }, items.map(([v, t]) => el('option', { value: v }, t)));
  s.value = value;
  return s;
};
const range = (min, max, step, value, oninput) => { const r = el('input', { type: 'range', min, max, step, oninput: () => oninput(+r.value) }); r.value = value; return r; };
const button = (text, onclick, main) => el('button.btn' + (main ? '.main' : ''), { type: 'button', onclick }, text);
const size = n => n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB` : `${(n / 1048576).toFixed(1)} MB`;
const base = name => name.replace(/\.[^.]+$/, '') || 'file';
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

const save = (blob, name) => {
  const a = el('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  tell(`${name} saved`);
};
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const toBlob = (c, type, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('This picture is too large for the browser.')), type, q));
const openImage = async file => {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch {}
  // SVG files need an <img>
  try {
    const i = new Image(); i.src = URL.createObjectURL(file); await i.decode();
    const w = i.naturalWidth || 1024, c = canvasOf(w, i.naturalHeight || w);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src);
    return c;
  } catch { throw Error(/\.hei[cf]$/i.test(file.name) ? `${file.name}: only Safari can open HEIC photos. Set the iPhone camera to "Most compatible", or share the photo as JPG.` : `${file.name} could not be opened as a picture.`); }
};
// Shrinks in halves, which keeps small results sharp
const drawTo = (src, w, h, white) => {
  let s = src;
  while (s.width > w * 2 && s.height > h * 2) { const c = canvasOf(s.width / 2, s.height / 2); c.getContext('2d').drawImage(s, 0, 0, c.width, c.height); s = c; }
  const c = canvasOf(w, h), g = c.getContext('2d');
  if (white) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
  g.imageSmoothingQuality = 'high';
  g.drawImage(s, 0, 0, c.width, c.height);
  return c;
};
// The best quality that stays under the limit. Returns null when even the lowest quality is too large.
const underLimit = async (c, type, max, top = .95, floor = .05) => {
  let best = await toBlob(c, type, top);
  if (best.size <= max) return best;
  if (type === 'image/png') return null;
  best = null;
  for (let lo = floor, hi = top, i = 0; i < 7; i++) {
    const q = (lo + hi) / 2, b = await toBlob(c, type, q);
    if (b.size <= max) { best = b; lo = q; } else hi = q;
  }
  return best;
};

const dropZone = (text, accept, many, take) => {
  const input = el('input.sr', { type: 'file', accept, multiple: many, onchange: () => { take([...input.files]); input.value = ''; } });
  const zone = el('label.drop', {}, input, el('b', {}, text), el('span', {}, mouseText(many)));
  zone.ondragover = e => { e.preventDefault(); zone.classList.add('over'); };
  zone.ondragleave = () => zone.classList.remove('over');
  zone.ondrop = e => { e.preventDefault(); zone.classList.remove('over'); take([...e.dataTransfer.files]); };
  return zone;
};
const mouseText = many => matchMedia('(hover: hover)').matches ? `or drop ${many ? 'them' : 'it'} here` : 'from your phone';
const alertBox = () => { const b = el('p.oops', { hidden: true, role: 'alert' }); return Object.assign(b, { show(t) { b.textContent = t; b.hidden = !t; } }); };
const scripts = {};
const load = src => scripts[src] ??= new Promise((ok, no) => {
  const s = el('script', { src }); s.onload = ok;
  s.onerror = () => { delete scripts[src]; no(Error('A part of this tool could not be loaded. Check your connection and try again.')); };
  document.head.append(s);
});

// A zip file without compression: pictures are compressed already
const zip = async files => {
  const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const crc = d => { let c = ~0; for (const b of d) c = table[(c ^ b) & 255] ^ c >>> 8; return ~c >>> 0; };
  const nums = list => { const v = new DataView(new ArrayBuffer(list.reduce((s, [, n]) => s + n, 0))); let o = 0; for (const [x, n] of list) { n === 4 ? v.setUint32(o, x, true) : v.setUint16(o, x, true); o += n; } return v.buffer; };
  const used = new Set(), body = [], index = [];
  let at = 0, indexSize = 0;
  for (const { name, blob } of files) {
    let n = name, i = 2;
    while (used.has(n)) n = name.replace(/(\.[^.]+)?$/, `-${i++}$1`);
    used.add(n);
    const data = new Uint8Array(await blob.arrayBuffer()), label = new TextEncoder().encode(n);
    const common = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc(data), 4], [data.length, 4], [data.length, 4], [label.length, 2], [0, 2]];
    const head = nums([[0x04034b50, 4], ...common]), entry = nums([[0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]]);
    body.push(head, label, data); index.push(entry, label);
    at += head.byteLength + label.length + data.length; indexSize += entry.byteLength + label.length;
  }
  return new Blob([...body, ...index, nums([[0x06054b50, 4], [0, 2], [0, 2], [used.size, 2], [used.size, 2], [indexSize, 4], [at, 4], [0, 2]])], { type: 'application/zip' });
};

const tools = {};

// 1. Image converter -------------------------------------------------------------------------------------------------
tools.image = { name: 'Image converter', make() {
  let files = [], chosen = null, run = 0;
  const set = { type: 'image/jpeg', side: 0, quality: .82, limit: 0 };
  const oops = alertBox(), list = el('ul.files'), sum = el('p.meta');
  const before = el('canvas'), after = el('img', { alt: 'The result' }), split = el('input', { type: 'range', min: 0, max: 100, 'aria-label': 'Compare the original with the result' });
  const compare = el('div.compare', { hidden: true }, before, after, el('span.tag', {}, 'Before'), el('span.tag.r', {}, 'After'), split);
  split.oninput = () => compare.style.setProperty('--at', split.value + '%');
  const all = button('Save all as zip', async () => save(await zip(files.filter(f => f.out).map(f => ({ name: f.outName, blob: f.out }))), 'pictures.zip'), true);

  const convert = async f => {
    const { width: w, height: h } = f.img, type = set.type, white = type === 'image/jpeg';
    let k = set.side ? Math.min(1, set.side / Math.max(w, h)) : 1, blob = null, c;
    for (let i = 0; i < 12 && !blob; i++) {
      c = drawTo(f.img, w * k, h * k, white);
      blob = set.limit ? await underLimit(c, type, set.limit * 1024, .95, .45) : await toBlob(c, type, set.quality);
      if (blob && blob.type !== type) throw Error('This browser cannot write WebP files. Choose JPG or PNG.');
      if (!blob) k *= .8;
    }
    if (!blob) throw Error(`${f.file.name} cannot be made that small. Raise the limit.`);
    return { blob, w: c.width, h: c.height };
  };
  const show = f => {
    chosen = f;
    compare.hidden = !f?.out;
    [...list.children].forEach((li, i) => li.classList.toggle('on', files[i] === f));
    if (!f?.out) return;
    const k = Math.min(1, 1400 / Math.max(f.img.width, f.img.height)), c = drawTo(f.img, f.img.width * k, f.img.height * k, true);
    before.width = c.width; before.height = c.height; before.getContext('2d').drawImage(c, 0, 0);
    compare.style.aspectRatio = `${c.width}/${c.height}`;
    after.src = f.url;
  };
  const row = f => {
    const li = el('li', {},
      el('button.pic', { type: 'button', title: 'Compare', onclick: () => show(f) }, el('img', { src: f.thumb, alt: `Compare ${f.file.name}` })),
      el('div', {}, el('b', {}, f.file.name), el('span.meta', {}, f.error || (f.out ? `${size(f.file.size)} to ${size(f.out.size)}, ${f.w} × ${f.h} px` : 'Working…'))),
      f.out ? el('button.small', { type: 'button', onclick: () => save(f.out, f.outName) }, 'Save') : null,
      el('button.small', { type: 'button', 'aria-label': `Remove ${f.file.name}`, onclick: () => { files = files.filter(x => x !== f); if (chosen === f) chosen = files[0]; paint(); show(chosen); } }, '×'));
    return li;
  };
  const paint = () => {
    list.replaceChildren(...files.map(row));
    const done = files.filter(f => f.out), a = done.reduce((s, f) => s + f.file.size, 0), b = done.reduce((s, f) => s + f.out.size, 0);
    sum.textContent = done.length ? `${done.length} ${done.length === 1 ? 'picture' : 'pictures'}, ${size(a)} to ${size(b)}${b < a ? `, ${Math.round(100 - b / a * 100)}% smaller` : ''}.` : '';
    all.hidden = done.length < 2;
    [...list.children].forEach((li, i) => li.classList.toggle('on', files[i] === chosen));
  };
  const work = async () => {
    const mine = ++run;
    for (const f of [...files]) {
      try {
        const r = await convert(f);
        if (mine !== run) return;
        if (f.url) URL.revokeObjectURL(f.url);
        Object.assign(f, { out: r.blob, w: r.w, h: r.h, url: URL.createObjectURL(r.blob), outName: `${base(f.file.name)}.${EXT[set.type]}`, error: '' });
      } catch (e) { if (mine !== run) return; f.out = null; f.error = e.message; }
      paint();
      if (f === chosen || !chosen) show(f);
    }
  };
  let wait;
  const later = () => { clearTimeout(wait); wait = setTimeout(work, 180); };
  const take = async fs => {
    oops.show('');
    const wrong = [];
    for (const file of fs) try {
      const img = await openImage(file), k = 96 / Math.max(img.width, img.height);
      files.push({ file, img, thumb: drawTo(img, img.width * k, img.height * k, true).toDataURL() });
    } catch (e) { wrong.push(e.message); }
    oops.show(wrong.join(' '));
    paint(); work();
  };
  const q = field('Quality', range(.3, .95, .01, set.quality, v => { set.quality = v; later(); }));
  const px = el('input', { type: 'number', min: 16, max: 12000, placeholder: 'Pixels', oninput: () => { set.side = +px.value || 0; later(); } });
  const pxField = field('Longest side, in pixels', px); pxField.hidden = true;
  const kb = el('input', { type: 'number', min: 5, max: 20000, placeholder: 'No limit', oninput: () => { set.limit = Math.max(0, +kb.value || 0); q.hidden = !!set.limit || set.type === 'image/png'; later(); } });
  return el('div.bench', {},
    el('div.area', {}, dropZone('Choose pictures', 'image/*', true, take), oops, compare, list),
    el('div.side', {},
      field('Save as', pick([['image/jpeg', 'JPG, for photos'], ['image/webp', 'WebP, smallest'], ['image/png', 'PNG, exact and see-through']], set.type, v => { set.type = v; q.hidden = v === 'image/png' || !!set.limit; later(); })),
      field('Size', pick([['0', 'Keep the size'], ['1920', 'Up to 1920 px'], ['1280', 'Up to 1280 px'], ['800', 'Up to 800 px'], ['own', 'My own size']], '0', v => { pxField.hidden = v !== 'own'; set.side = v === 'own' ? +px.value || 0 : +v; later(); })),
      pxField, q,
      field('Keep each file under, in KB', kb, 'For uploads with a limit. Quality, then size, goes down until it fits.'),
      sum, all, el('small', {}, 'Saved pictures do not carry the hidden data of the photo, such as the place where it was taken.')));
} };

// 2. Photo and signature for forms -----------------------------------------------------------------------------------
const FORMS = {
  mm: { name: 'Passport, 3.5 × 4.5 cm', w: 413, h: 531, min: 0, max: 200, mm: [35, 45] },
  sq: { name: 'Square, 2 × 2 inch', w: 600, h: 600, min: 0, max: 240, mm: [50.8, 50.8] },
  ph: { name: 'Exam photo, 200 × 230 px', w: 200, h: 230, min: 20, max: 50 },
  sg: { name: 'Exam signature, 140 × 60 px', w: 140, h: 60, min: 10, max: 20, ink: true },
  own: { name: 'My own size', w: 300, h: 400, min: 0, max: 100 },
};
// JPEG allows comments. A form that wants "at least 20 KB" gets one of the missing length.
const padJpeg = async (blob, min) => {
  let miss = min - blob.size;
  if (miss <= 0) return blob;
  const parts = [blob.slice(0, 2)];
  while (miss > 0) { const n = Math.min(65533, Math.max(4, miss)) - 2; const b = new Uint8Array(n + 2); b.set([255, 254, n >> 8, n & 255]); b.fill(32, 4); parts.push(b); miss -= n + 2; }
  return new Blob([...parts, blob.slice(2)], { type: 'image/jpeg' });
};
tools.photo = { name: 'Photo for forms', make() {
  let img = null, name = 'photo', zoom = 1, turn = 0, light = 1, x = 0, y = 0, spec = { ...FORMS.mm };
  const oops = alertBox(), info = el('p.meta'), view = el('canvas.crop', { tabIndex: 0, 'aria-label': 'Picture. Drag or use the arrow keys to move it, plus and minus to zoom.' });
  const zoomBar = range(1, 5, .01, 1, v => { zoom = v; draw(); });
  const fit = (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    if (!img) return;
    const k = Math.max(w / img.width, h / img.height) * zoom, mx = Math.max(0, (img.width * k - w) / 2 / w), my = Math.max(0, (img.height * k - h) / 2 / h);
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
    g.save(); g.translate(w / 2 + x * w, h / 2 + y * h); g.rotate(turn * Math.PI / 180); g.scale(k, k);
    g.filter = `brightness(${light})`; g.imageSmoothingQuality = 'high';
    g.drawImage(img, -img.width / 2, -img.height / 2); g.restore();
    if (!spec.ink) return;
    // Signature: the paper turns white and the pen stays. Each spot is compared with the paper around it.
    const d = g.getImageData(0, 0, w, h), paper = shade(g.canvas);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = (d.data[i] + d.data[i + 1] + d.data[i + 2]) / Math.max(1, paper[i] + paper[i + 1] + paper[i + 2]), t = Math.max(0, Math.min(1, (v - .62) / .24));
      for (let j = 0; j < 3; j++) d.data[i + j] = d.data[i + j] * .8 * (1 - t) + 255 * t;
    }
    g.putImageData(d, 0, 0);
  };
  const drawAt = k => { const c = canvasOf(spec.w * k, spec.h * k); fit(c.getContext('2d', { willReadFrequently: true }), c.width, c.height); return c; };
  let wait, mine = 0;
  const draw = () => {
    if (!img) return;
    const k = Math.min(3, 520 / Math.max(spec.w, spec.h)), c = drawAt(k);
    view.width = c.width; view.height = c.height; view.getContext('2d').drawImage(c, 0, 0);
    clearTimeout(wait); wait = setTimeout(measure, 250);
  };
  const result = async () => {
    const big = drawAt(Math.max(1, 2)), c = drawTo(big, spec.w, spec.h, true), b = await underLimit(c, 'image/jpeg', (spec.max || 1e6) * 1024, .96);
    if (!b) throw Error(`${spec.w} × ${spec.h} px does not fit in ${spec.max} KB. Raise the limit.`);
    return padJpeg(b, spec.min * 1024);
  };
  const measure = async () => { const me = ++mine; try { const b = await result(); if (me === mine) { info.textContent = `Result: ${spec.w} × ${spec.h} px, ${size(b.size)}, JPG.`; oops.show(''); } } catch (e) { if (me === mine) { info.textContent = ''; oops.show(e.message); } } };
  const drag = new Map();
  view.onpointerdown = e => { view.setPointerCapture(e.pointerId); drag.set(e.pointerId, [e.clientX, e.clientY]); };
  view.onpointermove = e => {
    const p = drag.get(e.pointerId); if (!p) return;
    const r = view.getBoundingClientRect(), others = [...drag].filter(([id]) => id !== e.pointerId);
    if (others.length) { const o = others[0][1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]); setZoom(zoom * d1 / Math.max(1, d0)); }
    else { x += (e.clientX - p[0]) / r.width; y += (e.clientY - p[1]) / r.height; }
    drag.set(e.pointerId, [e.clientX, e.clientY]); draw();
  };
  view.onpointerup = view.onpointercancel = e => drag.delete(e.pointerId);
  const setZoom = z => { zoom = Math.max(1, Math.min(5, z)); zoomBar.value = zoom; draw(); };
  view.addEventListener('wheel', e => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.06 : .94)); }, { passive: false });
  view.onkeydown = e => {
    const m = { ArrowLeft: [-.01, 0], ArrowRight: [.01, 0], ArrowUp: [0, -.01], ArrowDown: [0, .01] }[e.key];
    if (m) { e.preventDefault(); x += m[0]; y += m[1]; draw(); } else if (e.key === '+' || e.key === '=') setZoom(zoom * 1.05); else if (e.key === '-') setZoom(zoom / 1.05);
  };
  const num = (label, key) => { const i = el('input', { type: 'number', min: 0, value: spec[key], oninput: () => { spec[key] = Math.max(key === 'w' || key === 'h' ? 10 : 0, Math.min(key === 'w' || key === 'h' ? 3000 : 5000, +i.value || 0)); draw(); } }); return Object.assign(field(label, i), { input: i }); };
  const w = num('Width, px', 'w'), h = num('Height, px', 'h'), lo = num('At least, KB', 'min'), hi = num('At most, KB', 'max');
  const px = el('div.pair', { hidden: true }, w, h);
  const sheet = button('Save a print sheet', async () => {
    // 6 × 4 inch at 300 dpi, filled with cut lines around each photo
    const c = canvasOf(1800, 1200), g = c.getContext('2d'), [pw, ph] = spec.mm.map(m => Math.round(m / 25.4 * 300)), one = drawAt(2), gap = 24;
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1800, 1200);
    const nx = Math.floor((1800 - gap) / (pw + gap)), ny = Math.floor((1200 - gap) / (ph + gap)), ox = (1800 - nx * pw - (nx - 1) * gap) / 2, oy = (1200 - ny * ph - (ny - 1) * gap) / 2;
    g.strokeStyle = '#9aa3ab'; g.imageSmoothingQuality = 'high';
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = ox + i * (pw + gap), b = oy + j * (ph + gap); g.drawImage(one, a, b, pw, ph); g.strokeRect(a - 1, b - 1, pw + 2, ph + 2); }
    save(await toBlob(c, 'image/jpeg', .95), `${name}-print-6x4.jpg`);
  });
  const go = button('Save', async () => { try { save(await result(), `${name}-${spec.w}x${spec.h}.jpg`); } catch (e) { oops.show(e.message); } }, true);
  go.disabled = sheet.disabled = true;
  const choose = k => {
    spec = { ...FORMS[k] };
    px.hidden = k !== 'own'; sheet.hidden = !spec.mm;
    for (const [f, key] of [[w, 'w'], [h, 'h'], [lo, 'min'], [hi, 'max']]) f.input.value = spec[key];
    x = y = 0; draw();
  };
  const take = async ([file]) => { if (!file) return; try { img = await openImage(file); if (Math.max(img.width, img.height) > 3000) { const k = 3000 / Math.max(img.width, img.height); img = drawTo(img, img.width * k, img.height * k); } name = base(file.name); x = y = 0; oops.show(''); view.hidden = false; go.disabled = sheet.disabled = false; setZoom(1); } catch (e) { oops.show(e.message); } };
  view.hidden = true;
  return el('div.bench', {},
    el('div.area', {}, dropZone('Choose a photo', 'image/*', false, take), oops, view, info),
    el('div.side', {},
      field('For', pick(Object.entries(FORMS).map(([k, f]) => [k, f.name]), 'mm', choose)), px,
      field('Zoom', zoomBar), field('Straighten', range(-15, 15, .25, 0, v => { turn = v; draw(); })), field('Brightness', range(.7, 1.5, .01, 1, v => { light = v; draw(); })),
      el('div.pair', {}, lo, hi), go, sheet, el('small', {}, 'Limits differ from form to form. Check yours before you upload. For a signature, photograph it on plain paper and the paper turns white.')));
} };

// The brightness of the paper around every spot: a tiny copy, lightened by its neighbours, stretched back
const shade = c => {
  const w = Math.max(4, Math.round(c.width / 24)), h = Math.max(4, Math.round(c.height / 24)), s = drawTo(c, w, h), g = s.getContext('2d'), d = g.getImageData(0, 0, w, h), o = new Uint8ClampedArray(d.data);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let j = 0; j < 3; j++) {
    let m = 0;
    for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) m = Math.max(m, d.data[(Math.min(h - 1, Math.max(0, y + b)) * w + Math.min(w - 1, Math.max(0, x + a))) * 4 + j]);
    o[(y * w + x) * 4 + j] = m;
  }
  g.putImageData(new ImageData(o, w, h), 0, 0);
  const big = canvasOf(c.width, c.height), b = big.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(s, 0, 0, big.width, big.height);
  return b.getImageData(0, 0, big.width, big.height).data;
};

// 3. Document scanner ------------------------------------------------------------------------------------------------
// Four corner pairs give the 8 numbers that map the flat page onto the photo
const perspective = (to, from) => {
  const m = [];
  to.forEach(([x, y], i) => { const [u, v] = from[i]; m.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k < 9; k++) m[r][k] -= f * m[c][k]; }
  }
  return m.map((r, i) => r[8] / r[i]);
};
// Looks for the largest bright area and takes its four extremes. Returns null when it does not look like a page.
const findPage = img => {
  const k = 220 / Math.max(img.width, img.height), c = drawTo(img, img.width * k, img.height * k), { width: w, height: h } = c, d = c.getContext('2d').getImageData(0, 0, w, h).data, g = new Uint8Array(w * h), n = Array(256).fill(0);
  for (let i = 0; i < g.length; i++) { g[i] = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); n[g[i]]++; }
  let sum = 0, wB = 0, sB = 0, best = 0, cut = 128; n.forEach((v, i) => { sum += v * i; });
  for (let i = 0; i < 256; i++) { wB += n[i]; const wF = g.length - wB; if (!wB || !wF) continue; sB += i * n[i]; const v = wB * wF * (sB / wB - (sum - sB) / wF) ** 2; if (v > best) { best = v; cut = i; } }
  const seen = new Uint8Array(w * h); let page = [];
  for (let i = 0; i < g.length; i++) if (!seen[i] && g[i] > cut) { const q = [i]; seen[i] = 1; for (let a = 0; a < q.length; a++) { const p = q[a], x = p % w; for (const t of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (t >= 0 && t < g.length && !seen[t] && g[t] > cut) { seen[t] = 1; q.push(t); } } if (q.length > page.length) page = q; }
  if (page.length < g.length * .12 || page.length > g.length * .97) return null;
  const far = f => page.reduce((b, p) => { const v = f(p % w, p / w | 0); return v > b[0] ? [v, p] : b; }, [-1e9, 0])[1];
  const pts = [far((x, y) => -x - y), far((x, y) => x - y), far((x, y) => x + y), far((x, y) => y - x)].map(p => [(p % w + .5) / w, ((p / w | 0) + .5) / h]);
  const area = Math.abs(pts.reduce((s, [x, y], i) => { const [a, b] = pts[(i + 1) % 4]; return s + x * b - a * y; }, 0)) / 2;
  return area * g.length > page.length * .75 && area > .1 ? pts : null;
};
tools.scan = { name: 'Document scanner', make() {
  let img = null, small = null, pts = null, look = 'clean', hold = -1, name = 'scan', pages = [];
  const oops = alertBox(), view = el('canvas.quad', { hidden: true, tabIndex: 0, 'aria-label': 'Photo with four corner points. Press 1 to 4 to pick a corner and the arrow keys to move it.' }), out = el('canvas.flat', { hidden: true }), strip = el('ol.pages');
  const paint = () => {
    if (!img) return;
    const g = view.getContext('2d'), { width: w, height: h } = view, u = w / view.getBoundingClientRect().width || 1, css = getComputedStyle(root), teal = css.getPropertyValue('--teal');
    g.drawImage(small, 0, 0, w, h);
    const p = pts.map(([a, b]) => [a * w, b * h]);
    g.fillStyle = 'rgb(10 20 24/.55)'; g.beginPath(); g.rect(0, 0, w, h); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill('evenodd');
    g.lineWidth = 2.5 * u; g.strokeStyle = teal; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.stroke();
    p.forEach((q, i) => { g.beginPath(); g.arc(...q, (i === hold ? 13 : 10) * u, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); });
    if (hold >= 0) { // a magnifier in the far corner, so a finger does not hide the spot
      const r = 58 * u, [a, b] = p[hold], cx = a < w / 2 ? w - r - 10 * u : r + 10 * u, cy = r + 10 * u, z = 3, s = small.width / w;
      g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.fillStyle = '#222'; g.fill();
      g.drawImage(small, (a - r / z) * s, (b - r / z) * s, 2 * r / z * s, 2 * r / z * s, cx - r, cy - r, 2 * r, 2 * r);
      g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(cx - 12 * u, cy); g.lineTo(cx + 12 * u, cy); g.moveTo(cx, cy - 12 * u); g.lineTo(cx, cy + 12 * u); g.stroke(); g.restore();
      g.lineWidth = 2.5 * u; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
    }
  };
  const flatten = max => {
    const p = pts.map(([a, b]) => [a * img.width, b * img.height]), len = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]);
    let w = Math.max(len(0, 1), len(3, 2)), h = Math.max(len(0, 3), len(1, 2)); const k = Math.min(1, max / Math.max(w, h)); w = Math.max(8, Math.round(w * k)); h = Math.max(8, Math.round(h * k));
    const m = perspective([[0, 0], [w, 0], [w, h], [0, h]], p), sc = Math.min(1, 1.3 * k), src = sc < .9 ? drawTo(img, img.width * sc, img.height * sc) : drawTo(img, img.width, img.height), rx = src.width / img.width, ry = src.height / img.height;
    const s = src.getContext('2d').getImageData(0, 0, src.width, src.height), c = canvasOf(w, h), g = c.getContext('2d', { willReadFrequently: true }), o = g.createImageData(w, h), sw = s.width, S = s.data, O = o.data;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const t = m[6] * x + m[7] * y + 1, u = Math.max(0, Math.min(sw - 1.001, (m[0] * x + m[1] * y + m[2]) / t * rx)), v = Math.max(0, Math.min(s.height - 1.001, (m[3] * x + m[4] * y + m[5]) / t * ry)), a = u | 0, b = v | 0, fu = u - a, fv = v - b, q = (b * sw + a) * 4, n = q + sw * 4;
      for (let j = 0; j < 3; j++) O[i + j] = (S[q + j] * (1 - fu) + S[q + 4 + j] * fu) * (1 - fv) + (S[n + j] * (1 - fu) + S[n + 4 + j] * fu) * fv;
      O[i + 3] = 255;
    }
    g.putImageData(o, 0, 0);
    if (look !== 'photo') {
      const paper = shade(c), d = g.getImageData(0, 0, w, h), D = d.data;
      for (let i = 0; i < D.length; i += 4) {
        if (look === 'clean') for (let j = 0; j < 3; j++) { const v = D[i + j] / Math.max(1, paper[i + j]); D[i + j] = 255 * Math.max(0, Math.min(1, (v - .12) / .76)) ** 1.15; }
        else { const v = (D[i] + D[i + 1] + D[i + 2]) / Math.max(1, paper[i] + paper[i + 1] + paper[i + 2]); D[i] = D[i + 1] = D[i + 2] = 255 * Math.max(0, Math.min(1, (v - .6) / .2)); }
      }
      g.putImageData(d, 0, 0);
    }
    return c;
  };
  let wait;
  const preview = () => { clearTimeout(wait); wait = setTimeout(() => { if (!img) return; const c = flatten(900); out.hidden = false; out.width = c.width; out.height = c.height; out.getContext('2d').drawImage(c, 0, 0); }, 60); };
  const at = e => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const put = (i, a, b) => { pts[i] = [Math.max(0, Math.min(1, a)), Math.max(0, Math.min(1, b))]; paint(); };
  view.onpointerdown = e => { const [a, b] = at(e), r = view.getBoundingClientRect(), d = pts.map(([p, q]) => Math.hypot((p - a) * r.width, (q - b) * r.height)), i = d.indexOf(Math.min(...d)); if (d[i] > 60) return; hold = i; view.setPointerCapture(e.pointerId); paint(); };
  view.onpointermove = e => { if (hold >= 0 && view.hasPointerCapture(e.pointerId)) put(hold, ...at(e)); };
  view.onpointerup = view.onpointercancel = () => { if (hold < 0) return; hold = -1; paint(); preview(); };
  view.onblur = () => { hold = -1; paint(); };
  view.onkeydown = e => { if (/^[1-4]$/.test(e.key)) { hold = +e.key - 1; paint(); return; } const m = { ArrowLeft: [-.005, 0], ArrowRight: [.005, 0], ArrowUp: [0, -.005], ArrowDown: [0, .005] }[e.key]; if (m && hold >= 0) { e.preventDefault(); put(hold, pts[hold][0] + m[0], pts[hold][1] + m[1]); preview(); } };
  const take = async ([file]) => {
    if (!file) return;
    try {
      img = await openImage(file); if (Math.max(img.width, img.height) > 4000) { const k = 4000 / Math.max(img.width, img.height); img = drawTo(img, img.width * k, img.height * k); }
      const k = Math.min(1, 1100 / Math.max(img.width, img.height)); small = drawTo(img, img.width * k, img.height * k); view.width = small.width; view.height = small.height;
      const found = findPage(img); pts = found || [[.08, .08], [.92, .08], [.92, .92], [.08, .92]]; name = base(file.name);
      oops.show(''); view.hidden = false; tip.textContent = found ? 'The page was found. Drag a corner if it is not exact.' : 'Drag the four corners onto the corners of the page.';
      paint(); preview(); add.disabled = one.disabled = false;
    } catch (e) { oops.show(e.message); }
  };
  const tip = el('p.meta'), list = () => { strip.replaceChildren(...pages.map((c, i) => { const t = drawTo(c, 90, 90 * c.height / c.width); return el('li', {}, t, el('button.small', { type: 'button', 'aria-label': `Remove page ${i + 1}`, onclick: () => { pages.splice(i, 1); list(); } }, '×')); })); pdf.disabled = !pages.length; pdf.textContent = pages.length ? `Save PDF, ${pages.length} ${pages.length === 1 ? 'page' : 'pages'}` : 'Save PDF'; };
  const add = button('Add this page', () => { pages.push(flatten(2200)); list(); tell(`Page ${pages.length} added`); }, true);
  const one = button('Save as JPG', async () => save(await toBlob(flatten(2600), 'image/jpeg', .9), `${name}-scan.jpg`));
  const pdf = button('Save PDF', async () => { try { const doc = await newPdf(); for (const c of pages) await addPicture(doc, await toBlob(c, 'image/jpeg', .85), true); save(new Blob([await doc.save()], { type: 'application/pdf' }), 'scan.pdf'); } catch (e) { oops.show(e.message); } });
  add.disabled = one.disabled = pdf.disabled = true;
  return el('div.bench', {},
    el('div.area', {}, dropZone('Choose a photo of a page', 'image/*', false, take), oops, tip, el('div.duo', {}, view, out)),
    el('div.side', {}, field('Look', pick([['clean', 'Clean colour'], ['ink', 'Black and white'], ['photo', 'As photographed']], look, v => { look = v; preview(); })), add, one, strip, pdf,
      el('small', {}, 'Best result: the whole page in the photo, on a surface darker than the paper.')));
} };

// 4. PDF editor ------------------------------------------------------------------------------------------------------
const newPdf = async () => { await load('lib/pdf-writer.js'); return PDFLib.PDFDocument.create(); };
// A picture becomes an A4 page, upright or on its side, or a page of exactly its own shape
const addPicture = async (doc, blob, full) => {
  const bytes = await blob.arrayBuffer(), pic = blob.type === 'image/png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
  if (full) { const k = 841.89 / Math.max(pic.width, pic.height), p = doc.addPage([pic.width * k, pic.height * k]); p.drawImage(pic, { x: 0, y: 0, width: pic.width * k, height: pic.height * k }); return p; }
  const side = pic.width > pic.height, W = side ? 841.89 : 595.28, H = side ? 595.28 : 841.89, k = Math.min((W - 48) / pic.width, (H - 48) / pic.height, 1.5), p = doc.addPage([W, H]);
  p.drawImage(pic, { x: (W - pic.width * k) / 2, y: (H - pic.height * k) / 2, width: pic.width * k, height: pic.height * k });
  return p;
};
tools.pdf = { name: 'PDF editor', make() {
  let pages = [], busy = false, dragged = null;
  const oops = alertBox(), grid = el('ol.sheets'), info = el('p.meta');
  const draw = (p, wide) => p.view ? (async () => { const v = p.view.getViewport({ scale: 1 }), s = p.view.getViewport({ scale: wide / v.width }), c = canvasOf(s.width, s.height), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); await p.view.render({ canvasContext: g, viewport: s }).promise; return c; })() : drawTo(p.img, wide, wide * p.img.height / p.img.width, true);
  const move = (i, to) => { if (to < 0 || to >= pages.length) return; pages.splice(to, 0, pages.splice(i, 1)[0]); paint(); };
  const act = (i, sign, label, fn) => el('button.small', { type: 'button', 'aria-label': `${label}, page ${i + 1}`, title: label, onclick: () => { fn(); [...(grid.children[Math.min(i, pages.length - 1)]?.querySelectorAll('button') || [])].find(b => b.title === label)?.focus(); } }, sign);
  const paint = () => {
    grid.replaceChildren(...pages.map((p, i) => {
      const li = el('li', { draggable: true }, el('div.leaf', { style: `--turn:${p.turn}deg` }, p.thumb), el('span', {}, String(i + 1)),
        el('div', {}, act(i, '←', 'Move earlier', () => move(i, i - 1)), act(i, '↻', 'Turn', () => { p.turn = (p.turn + 90) % 360; paint(); }), act(i, '×', 'Remove', () => { pages.splice(i, 1); paint(); }), act(i, '→', 'Move later', () => move(i, i + 1))));
      li.ondragstart = () => { dragged = p; li.classList.add('lift'); };
      li.ondragend = () => { dragged = null; li.classList.remove('lift'); };
      li.ondragover = e => { if (dragged) { e.preventDefault(); li.classList.toggle('into', dragged !== p); } };
      li.ondragleave = () => li.classList.remove('into');
      li.ondrop = e => { if (!dragged) return; e.preventDefault(); move(pages.indexOf(dragged), i); };
      return li;
    }));
    info.textContent = pages.length ? `${pages.length} ${pages.length === 1 ? 'page' : 'pages'}. Drag a page to move it.` : '';
    go.disabled = pics.disabled = !pages.length || busy;
  };
  const guard = async (text, fn) => { if (busy) return; busy = true; go.disabled = pics.disabled = true; info.textContent = text; oops.show(''); try { await fn(); } catch (e) { oops.show(e.message); } busy = false; paint(); };
  const take = files => guard('Opening…', async () => {
    const wrong = [];
    for (const file of files) try {
      if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
        await load('lib/pdf-reader.js');
        const bytes = await file.arrayBuffer();
        let doc;
        try { doc = await pdfReader.getDocument({ data: bytes.slice(0), isEvalSupported: false }).promise; } catch (e) { throw Error(e.name === 'PasswordException' ? `${file.name} is locked with a password. Remove the password first.` : `${file.name} could not be opened as a PDF.`); }
        for (let n = 1; n <= doc.numPages; n++) { info.textContent = `Opening ${file.name}, page ${n} of ${doc.numPages}…`; const p = { bytes, n: n - 1, view: await doc.getPage(n), turn: 0 }; p.thumb = await draw(p, 220); pages.push(p); }
      } else { const p = { img: await openImage(file), file, turn: 0 }; p.thumb = await draw(p, 220); pages.push(p); }
    } catch (e) { wrong.push(e.message); }
    if (wrong.length) throw Error(wrong.join(' '));
  });
  const go = button('Save PDF', () => guard('Saving…', async () => {
    const doc = await newPdf(), open = new Map();
    for (const p of pages) {
      let page;
      if (p.bytes) {
        if (!open.has(p.bytes)) open.set(p.bytes, await PDFLib.PDFDocument.load(p.bytes, { ignoreEncryption: true }));
        [page] = await doc.copyPages(open.get(p.bytes), [p.n]); doc.addPage(page);
      } else page = await addPicture(doc, await toBlob(drawTo(p.img, p.img.width, p.img.height, true), 'image/jpeg', .9));
      if (p.turn) page.setRotation(PDFLib.degrees((page.getRotation().angle + p.turn) % 360));
    }
    save(new Blob([await doc.save()], { type: 'application/pdf' }), 'document.pdf');
  }), true);
  const pics = button('Save pages as JPG', () => guard('Saving…', async () => {
    const out = [];
    for (const [i, p] of pages.entries()) {
      const c = await draw(p, 1600), t = p.turn % 180 ? canvasOf(c.height, c.width) : canvasOf(c.width, c.height), g = t.getContext('2d');
      g.translate(t.width / 2, t.height / 2); g.rotate(p.turn * Math.PI / 180); g.drawImage(c, -c.width / 2, -c.height / 2);
      out.push({ name: `page-${i + 1}.jpg`, blob: await toBlob(t, 'image/jpeg', .9) });
    }
    out.length === 1 ? save(out[0].blob, out[0].name) : save(await zip(out), 'pages.zip');
  }));
  go.disabled = pics.disabled = true;
  return el('div.bench', {},
    el('div.area', {}, dropZone('Choose PDF files or pictures', 'application/pdf,image/*', true, take), oops, info, grid),
    el('div.side', {}, el('p', {}, 'Join files, change the order, turn or remove pages, then save.'), go, pics, el('small', {}, 'Pictures become A4 pages. Text in a PDF stays text.')));
} };

// One tool at a time, named in the address. A tool keeps its work while you look at another.
const made = {};
const open = () => {
  const id = tools[location.hash.slice(1)] ? location.hash.slice(1) : 'image';
  title.textContent = tools[id].name;
  document.querySelectorAll('[data-tab]').forEach(a => a.dataset.tab === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  room.replaceChildren(made[id] ??= tools[id].make());
};
addEventListener('hashchange', open);
// A file dropped beside the zone must not replace the page
for (const t of ['dragover', 'drop']) addEventListener(t, e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); });
open();
}
