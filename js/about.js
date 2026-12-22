// About: a small system where everything is connected. One change travels to all the others.
// The parts and their links are in about.html: data-to names the bubbles that one is tied to.
{
  const box = document.getElementById('web'), says = document.getElementById('web-says');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const STEP = 750; // how long a change takes from one bubble to the next
  const nodes = [...box.querySelectorAll('button')], name = i => nodes[i].textContent.trim();
  const near = nodes.map(n => n.dataset.to.split(', ').map(to => nodes.findIndex((_, i) => name(i) === to)));
  near.forEach((list, i) => list.forEach(j => { if (!near[j].includes(i)) near[j].push(i); }));
  const ties = near.flatMap((list, i) => list.filter(j => j > i).map(j => [i, j]));
  const list = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];

  const svg = box.querySelector('svg'), at = (i, k) => nodes[i].style.getPropertyValue(k).trim() + '%';
  ties.forEach(([a, b]) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    Object.entries({ x1: at(a, '--x'), y1: at(a, '--y'), x2: at(b, '--x'), y2: at(b, '--y') }).forEach(([k, v]) => line.setAttribute(k, v));
    svg.append(line);
  });

  let timers = [], turn = 0, seen = false, touched = false;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function change(from) {
    timers.forEach(clearTimeout);
    timers = [];
    box.querySelectorAll('.spark').forEach(s => s.remove());
    nodes.forEach(n => n.classList.remove('on'));
    // How many steps each bubble is from the one that changed.
    const far = nodes.map(() => Infinity), queue = [from];
    far[from] = 0;
    for (const i of queue) near[i].forEach(j => { if (far[j] === Infinity) { far[j] = far[i] + 1; queue.push(j); } });
    const first = nodes.map((_, i) => i).filter(i => far[i] === 1).map(name), then = nodes.map((_, i) => i).filter(i => far[i] > 1).map(name);
    says.textContent = `${name(from)} changed. ${list(first)} ${first.length > 1 ? 'feel' : 'feels'} it first${then.length ? `, then ${list(then)}` : ''}.`;

    if (calm.matches) { nodes[from].classList.add('on'); near[from].forEach(j => nodes[j].classList.add('on')); return; }
    nodes.forEach((n, i) => {
      later(() => n.classList.add('on'), far[i] * STEP);
      later(() => n.classList.remove('on'), far[i] * STEP + 1500);
    });
    ties.forEach(([a, b]) => {
      if (far[a] === far[b]) return;
      const [u, v] = far[a] < far[b] ? [a, b] : [b, a], p = i => `translate(${nodes[i].offsetLeft + nodes[i].offsetWidth / 2}px, ${nodes[i].offsetTop + nodes[i].offsetHeight / 2}px)`;
      const spark = document.createElement('span');
      spark.className = 'spark';
      svg.after(spark);
      spark.animate([{ transform: p(u), opacity: 1 }, { transform: p(v), opacity: 1 }], { duration: STEP, delay: far[u] * STEP, easing: 'ease-in-out' }).onfinish = () => spark.remove();
    });
  }
  nodes.forEach((n, i) => {
    n.onclick = () => {
      if (!touched) { touched = true; says.setAttribute('aria-live', 'polite'); }
      change(i);
    };
  });

  // Until someone touches it, it shows by itself what it does.
  function play() {
    if (!seen || touched || calm.matches) return;
    change([1, 0, 4, 2][turn++ % 4]);
    later(play, 6000);
  }
  const io = new IntersectionObserver(l => {
    const now = l[l.length - 1].isIntersecting;
    if (now === seen) return;
    seen = now;
    if (seen) later(play, 1400); else if (!touched) { timers.forEach(clearTimeout); timers = []; }
  }, { threshold: .4 });
  io.observe(box);
}
