// Harbour, the small version. Parts leave the shelf, and a part that runs low writes its own order.
// The parts, their levels and their suppliers are in harbour.html, on each <li>.
{
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const BOXES = 24, DELIVERY = 2400; // boxes in a full bin, and how long a delivery takes here

  const parts = [...$('bins').children].map(el => {
    const d = el.dataset, bin = document.createElement('span');
    bin.className = 'bin';
    bin.setAttribute('aria-hidden', 'true');
    // Boxes fill the bin from the bottom left, one row at a time.
    const boxes = Array.from({ length: BOXES }, (_, i) => {
      const box = document.createElement('i');
      box.style.gridArea = `${8 - Math.floor(i / 3)} / ${i % 3 + 1}`;
      box.style.setProperty('--i', i % 3);
      return box;
    });
    const line = document.createElement('u');
    line.style.setProperty('--low', d.low / d.max);
    bin.append(...boxes, line);
    el.prepend(bin);
    return { el, boxes, name: d.part, from: d.from, have: +d.have, first: +d.have, use: +d.use, low: +d.low, order: +d.order, max: +d.max, state: 'fine' };
  });
  const lines = [...$('order-lines').querySelectorAll('dd')];
  let built = 0, news = '', written = null, pen = 0, timers = [];

  // The order writes itself, one letter at a time.
  function write(p) {
    if (p === written) return;
    written = p;
    clearInterval(pen);
    const words = p ? [p.name, p.from, `${p.order} ${p.name.toLowerCase()}`, 'In two days'] : ['', '', '', ''];
    let n = calm.matches || !p ? 99 : 0;
    const put = () => { lines.forEach((dd, i) => { dd.textContent = words[i].slice(0, Math.max(0, n - i * 5)); }); if (n++ > 40) clearInterval(pen); };
    put();
    if (n < 40) pen = setInterval(put, 45);
  }

  function show() {
    parts.forEach(p => {
      const full = p.have > 0 ? Math.max(1, Math.round(p.have / p.max * BOXES)) : 0;
      p.boxes.forEach((box, i) => box.classList.toggle('gone', i >= full));
      p.el.classList.toggle('low', p.have < p.low);
      p.el.querySelector('output').textContent = p.have;
    });
    const drafts = parts.filter(p => p.state === 'draft'), sent = parts.filter(p => p.state === 'sent');
    const empty = parts.find(p => p.have < p.use), p = drafts[0];
    $('order-says').textContent =
      p ? `${p.name} dropped below ${p.low}, so this is filled in for you.${drafts.length > 1 ? ` ${['One', 'Two', 'Three'][drafts.length - 2]} more after it.` : ''}`
        : sent.length ? `On its way: ${sent.map(s => `${s.order} ${s.name.toLowerCase()}`).join(', ')}.`
          : news || 'Nothing to order. Every part is above its line.';
    write(p);
    $('approve').disabled = !p;
    $('build').disabled = !!empty;
    $('built').textContent = empty ? `Out of ${empty.name.toLowerCase()}, so the line stands still.` : built ? `${built} ${built === 1 ? 'pump' : 'pumps'} built` : 'No pumps yet';
    $('again').hidden = !built;
  }

  $('build').onclick = () => {
    built++;
    news = '';
    parts.forEach(p => {
      p.have -= p.use;
      if (p.have < p.low && p.state === 'fine') p.state = 'draft';
    });
    show();
  };
  $('approve').onclick = () => {
    const p = parts.find(q => q.state === 'draft');
    p.state = 'sent';
    timers.push(setTimeout(() => {
      p.have = Math.min(p.max, p.have + p.order);
      p.state = 'fine';
      news = `${p.order} ${p.name.toLowerCase()} arrived. Every part is above its line.`;
      show();
    }, DELIVERY));
    show();
    // A disabled button loses the keyboard, so hand it back to the first one.
    if ($('approve').disabled && !$('build').disabled) $('build').focus({ preventScroll: true });
  };
  $('again').onclick = () => {
    timers.forEach(clearTimeout);
    timers = [];
    built = 0;
    news = '';
    parts.forEach(p => { p.have = p.first; p.state = 'fine'; });
    show();
    $('build').focus({ preventScroll: true });
  };
  $('controls').hidden = false;
  show();
}
