// Kelp, the small version. Days pass, plants get thirsty, and one message names all of them.
// The plants are in kelp.html, on each <li>. every: days between watering. left: days until the next.
{
  const $ = id => document.getElementById(id);
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const plants = [...$('plants').children].map(el => ({ el, name: el.dataset.plant, every: +el.dataset.every, left: +el.dataset.left, first: +el.dataset.left }));
  const list = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  let day = 0, note = '';

  function show() {
    plants.forEach(p => {
      p.el.style.setProperty('--water', Math.max(0, Math.min(1, p.left / p.every)));
      p.el.classList.toggle('dry', p.left <= 0);
      p.el.querySelector('small').textContent =
        p.left > 1 ? `Water in ${p.left} days` : p.left === 1 ? 'Water tomorrow' : p.left === 0 ? 'Water today' : `${-p.left} ${p.left === -1 ? 'day' : 'days'} late`;
    });
    const dry = plants.filter(p => p.left <= 0).map(p => `the ${p.name}`);
    const due = dry.length ? `${list(dry)} ${dry.length > 1 ? 'need' : 'needs'} water today.` : '';
    const news = [note, due && due[0].toUpperCase() + due.slice(1)].filter(Boolean);
    $('today').textContent = `${DAYS[day % 7]}, 08:00`;
    $('todo').textContent = news.join(' ') || 'Nobody is thirsty today.';
    $('again').hidden = !day;
  }
  $('skip').onclick = () => {
    day++;
    note = '';
    plants.forEach(p => { p.left--; });
    show();
  };
  plants.forEach(p => {
    const button = p.el.querySelector('button');
    button.disabled = false;
    button.onclick = () => {
      const early = p.left > p.every / 2;
      p.left = p.every;
      note = early ? `The ${p.name} still had plenty. No harm done, this time.` : '';
      show();
    };
  });
  $('again').onclick = () => {
    day = 0;
    note = '';
    plants.forEach(p => { p.left = p.first; });
    show();
    $('skip').focus({ preventScroll: true });
  };
  $('controls').hidden = false;
  show();
}
