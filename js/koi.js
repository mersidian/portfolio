// Koi, the small version. Money goes into a goal, and that goal's fish grows.
// The goals are in koi.html, on each <li>.
{
  const STEP = 500;
  const kr = n => n.toLocaleString('en');
  const goals = [...document.querySelectorAll('#goals > li')].map(el => ({ el, saved: +el.dataset.saved, goal: +el.dataset.goal, button: el.querySelector('button') }));
  const part = g => Math.min(1, g.saved / g.goal);
  const pond = window.Aquarium && Aquarium.mountPond(document.getElementById('pond'), { sizes: goals.map(part) });

  function show(g) {
    const name = g.el.querySelector('b').textContent, done = g.saved >= g.goal;
    g.el.style.setProperty('--part', part(g));
    g.el.querySelector('output').textContent = done ? `All ${kr(g.goal)} kr saved` : `${kr(g.saved)} of ${kr(g.goal)} kr`;
    g.button.textContent = done ? 'Spend it' : `Add ${STEP} kr`;
    g.button.setAttribute('aria-label', done ? `Spend it: ${name}` : `Add ${STEP} kr: ${name}`);
  }
  goals.forEach((g, i) => {
    g.button.hidden = false;
    g.button.onclick = () => {
      const spend = g.saved >= g.goal;
      g.saved = spend ? 0 : Math.min(g.goal, g.saved + STEP);
      goals.forEach(o => o.el.classList.toggle('fed', o === g));
      show(g);
      if (pond) pond.feed(i, part(g), spend);
    };
    show(g);
  });
}
