// The bubbles in "How I got here" and "What I work with".
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const rise = document.querySelector('.rise');
  const bead = document.createElement('span');
  bead.className = 'bead';
  bead.setAttribute('aria-hidden', 'true');
  rise.append(bead);

  // Click a bubble: it bursts into drops, then grows back.
  function burst(home, el, size) {
    if (calm.matches || el.dataset.pop) return;
    el.dataset.pop = 1;
    for (let k = 0; k < 10; k++) {
      const d = document.createElement('span'), a = k / 10 * 6.283;
      d.className = 'drop';
      home.append(d);
      d.animate([{ transform: `translate(${Math.cos(a) * size * .4}px,${Math.sin(a) * size * .4}px)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * size}px,${Math.sin(a) * size - 24}px) scale(.3)`, opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => d.remove();
    }
    el.animate([{ opacity: 0, scale: 1.25 }, { opacity: 0, scale: .1, offset: .4 }, { opacity: 1, scale: 1.12, offset: .8 }, { opacity: 1, scale: 1 }], { duration: 1700, easing: 'ease-out' }).onfinish = () => delete el.dataset.pop;
  }
  rise.querySelectorAll('.bubble').forEach(b => {
    b.style.position = 'relative';
    b.firstElementChild.onclick = () => burst(b, b.firstElementChild, b.firstElementChild.offsetWidth);
  });

  // One bubble for each skill named in the list.
  const pool = document.getElementById('pool'), balls = [];
  // Without its styles the pool would be a run of words, so then it stays empty.
  const styled = getComputedStyle(pool.parentElement).getPropertyValue('--pool').trim() === 'ready';
  const rows = styled ? [...document.querySelectorAll('#skills > div')] : [];
  rows.forEach((row, r) => row.querySelector('dd').firstChild.textContent.split(',').forEach(word => {
    const el = document.createElement('span'), b = document.createElement('b');
    b.textContent = word.trim().replace(/^./, c => c.toUpperCase());
    el.append(b);
    pool.append(el);
    const longest = Math.max(...word.trim().split(' ').map(w => w.length)), d = Math.max(66, 32 + longest * 7.6), i = balls.length;
    el.style.width = el.style.height = d + 'px';
    const ball = { el, r, d, R: d / 2, s: 1, vx: 0, vy: 0, i };
    el.onclick = () => {
      const home = document.createElement('div');
      home.style.cssText = `position:absolute;left:${ball.x}px;top:${ball.y}px`;
      pool.append(home);
      setTimeout(() => home.remove(), 1200);
      burst(home, el, d);
      choose(r, 7000);
    };
    balls.push(ball);
  }));

  let W = 0, H = 0, now = -1, seen = false, raf = 0, last = 0, t = 0, turn = 0, mouse = null;
  function choose(r, hold = 3600) {
    now = r;
    turn = performance.now() + hold;
    rows.forEach((row, i) => row.classList.toggle('on', i === r));
    balls.forEach(b => b.el.classList.toggle('on', b.r === r));
  }
  function step(dt) {
    t += dt;
    balls.forEach(b => {
      b.s += ((b.r === now ? 1.14 : 1) - b.s) * Math.min(1, dt * 4);
      b.vx += (Math.sin(t * .7 + b.i * 2.1) * 26 + (W / 2 - b.x) * .12) * dt;
      b.vy += (Math.cos(t * .9 + b.i * 1.7) * 30 + (H / 2 - b.y) * .16) * dt;
      if (mouse) {
        const dx = b.x - mouse.x, dy = b.y - mouse.y, q = Math.hypot(dx, dy) || 1, near = b.R + 50;
        if (q < near && q > b.R * .55) { b.vx += dx / q * (near - q) * 9 * dt; b.vy += dy / q * (near - q) * 9 * dt; }
      }
      const drag = Math.exp(-dt * .9);
      b.vx *= drag; b.vy *= drag;
      b.x += b.vx * dt; b.y += b.vy * dt;
    });
    for (let n = 0; n < 3; n++) {
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, q = Math.hypot(dx, dy) || 1, over = a.R * a.s + b.R * b.s + 4 - q;
        if (over > 0) {
          const x = dx / q, y = dy / q, push = over / 2;
          a.x -= x * push; a.y -= y * push; b.x += x * push; b.y += y * push;
          const v = (b.vx - a.vx) * x + (b.vy - a.vy) * y;
          if (v < 0) { a.vx += v * x * .8; a.vy += v * y * .8; b.vx -= v * x * .8; b.vy -= v * y * .8; }
        }
      }
      balls.forEach(b => {
        const R = b.R * b.s;
        if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .6; } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * .6; }
        if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * .6; } if (b.y > H - R) { b.y = H - R; b.vy = -Math.abs(b.vy) * .6; }
      });
    }
  }
  const draw = () => balls.forEach(b => { b.el.style.transform = `translate(${b.x - b.R}px,${b.y - b.R}px) scale(${b.s})`; });
  function loop(n) {
    raf = 0;
    if (!seen || calm.matches) return;
    if (rows.length && n > turn) choose((now + 1) % rows.length);
    step(Math.min((n - last) / 1000, .04));
    last = n;
    draw();
    raf = requestAnimationFrame(loop);
  }
  function go() { if (!raf && seen && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function fit() {
    const w = pool.clientWidth, h = pool.clientHeight;
    if (!w || (w === W && h === H)) return;
    const fresh = !W, kx = w / (W || w), ky = h / (H || h);
    W = w; H = h;
    balls.forEach((b, i) => {
      // Bubbles start near the bottom and rise into place; with less motion they start settled.
      if (fresh) { b.x = W * ((i * .382 + .12) % 1); b.y = calm.matches ? H * ((i * .27 + .15) % 1) : H - 20 - (i % 3) * 30; }
      else { b.x *= kx; b.y *= ky; }
    });
    if (calm.matches) { for (let k = 0; k < 500; k++) step(.03); balls.forEach(b => { b.s = 1; }); }
    draw();
  }
  pool.onpointermove = e => { const p = pool.getBoundingClientRect(); mouse = { x: e.clientX - p.left, y: e.clientY - p.top }; };
  pool.onpointerleave = pool.onpointercancel = () => { mouse = null; };
  rows.forEach((row, i) => { row.onpointerenter = () => choose(i, 7000); });
  const ro = new ResizeObserver(fit);
  ro.observe(pool);
  // Off screen, the bubbles gather at the edge they will come back from, then spread out again.
  const io = new IntersectionObserver(l => {
    const e = l[l.length - 1];
    seen = e.intersectionRatio >= .15;
    if (!e.isIntersecting && W && !calm.matches) {
      const top = e.boundingClientRect.top < 0;
      balls.forEach((b, i) => { b.x = W * ((i * .382 + .12) % 1); b.y = top ? 20 + (i % 3) * 30 : H - 20 - (i % 3) * 30; b.vx = 0; b.vy = top ? 60 : -60; });
      draw();
    }
    go();
  }, { threshold: [0, .15] });
  io.observe(pool);
  calm.addEventListener('change', go);
  fit();
}
