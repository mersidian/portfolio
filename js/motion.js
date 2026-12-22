// Animation: splits titles into words, and marks each part "seen" while it is on screen.
{
  const all = (q, el = document) => [...el.querySelectorAll(q)];

  // Titles arrive word by word, and the name letter by letter.
  function split(el, parts, gap) {
    const text = el.textContent;
    const show = document.createElement('span');
    const read = document.createElement('span');
    show.setAttribute('aria-hidden', 'true');
    read.className = 'read';
    read.textContent = text;
    let n = 0;
    parts(text).forEach((word, w) => {
      if (w) show.append(' ');
      const box = document.createElement('span');
      box.style.cssText = 'display:inline-block;white-space:nowrap';
      (gap ? [word] : [...word]).forEach(bit => {
        const i = document.createElement('span');
        i.className = 'bit';
        i.style.setProperty('--n', n++);
        i.textContent = bit;
        box.append(i);
      });
      show.append(box);
    });
    el.replaceChildren(read, show);
  }
  const words = text => text.trim().split(/\s+/);
  all('.display').forEach(el => split(el, words, false));
  all('.title').forEach(el => split(el, words, true));

  // Other parts float up, one after another. In a page, data-rise="2" does the same for any part.
  const float = (list, from = 0) => list.filter(Boolean).forEach((el, i) => { el.classList.add('float'); el.style.setProperty('--n', from + i); });
  const wrap = el => { const s = document.createElement('div'); el.replaceWith(s); s.append(el); return s; };
  float(all('.lead1 .lead'), 7);
  float(all('.lead1 .aq-btn').map(b => b.parentElement).slice(0, 1), 10);
  float([document.getElementById('tank')], 3);
  float([document.getElementById('shelf')], 2);
  float(all('.under .lead'), 3);
  all('.aq-settings').forEach(list => float(all(':scope > div', list), 2));
  float(all('#contact .aq-btn').map(wrap), 5);
  all('.rise li').forEach((li, i) => { li.style.setProperty('--n', i); li.lastElementChild.classList.add('seen-text'); });
  all('[data-rise]').forEach(el => float([el], +el.dataset.rise));
  // The menu is there from the start on every page, and only plays when you scroll back up to it.
  float(all('.aq-dock'));
  all('.aq-dock').forEach(el => el.classList.add('seen'));

  // A few small bubbles rising through the deep water.
  const under = document.querySelector('.under'), fizz = document.createElement('div');
  fizz.className = 'fizz';
  fizz.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 14; i++) {
    const b = document.createElement('i'), size = 5 + (i * 7) % 11, time = 22 + (i * 5) % 17;
    const side = .4 + (i * 5) % 7 * .32; // percent from the edge, so they never pass behind text
    b.style.cssText = `${i % 2 ? 'left' : 'right'}:${side}%;width:${size}px;height:${size}px;animation-duration:${time}s;animation-delay:${-(i * 11) % time}s`;
    fizz.append(b);
  }
  under.firstElementChild.after(fizz);
  const ro = new ResizeObserver(() => fizz.style.setProperty('--h', under.offsetHeight + 'px'));
  ro.observe(under);

  // A part shows when it comes on screen. Once it is fully off screen it is reset, so it
  // plays again both ways: "above" means it left at the top and will drift down on return.
  const parts = all('.display, .title, .rise, .aq-settings, .float').filter(el => !el.parentElement.closest('.aq-settings'));
  const come = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('seen');
  }), { rootMargin: '0px 0px -8% 0px', threshold: .05 });
  const leave = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) return;
    e.target.classList.remove('seen');
    e.target.classList.toggle('above', e.boundingClientRect.top < 0);
  }));
  parts.forEach(el => { leave.observe(el); come.observe(el); });
  window.motionReady = true;
}
