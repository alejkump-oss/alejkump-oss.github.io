// Božič 2026: holiday information bar above the menu + light snowfall on every page.
// Copied into site-bozic/js/ by tools/make-bozic.mjs. The bar states sale conditions (allowed: ZZUZIS 15.b/3,
// ZOPA 11); it is not an offer and names no drink. The pre-Christmas delivery deadline is filled in only
// when J3 confirms it (ZA-POTRDITEV.md): set data-deadline on the <script> tag, e.g. data-deadline="20. 12.".
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const deadline = (document.currentScript && document.currentScript.dataset.deadline) || '';

  // ---------------------------------------------------------------- information bar
  let barOff = false;
  try { barOff = sessionStorage.getItem('j3-xmas-bar') === 'off'; } catch (e) { /* ignore */ }
  if (!barOff) {
    const bar = document.createElement('div');
    bar.className = 'xbar';
    const text = deadline
      ? `Naročila z dostavo pred božičem sprejemamo do ${deadline} <i>·</i> potrdimo jih med 7. in 21. uro`
      : 'Naročila potrdimo vsak dan med 7. in 21. uro <i>·</i> dostava samo v Sloveniji <i>·</i> samo za polnoletne';
    bar.innerHTML = `<p><span aria-hidden="true">✦</span><b>${text}</b><span aria-hidden="true">✦</span></p>`
      + '<button aria-label="Zapri obvestilo">×</button>';
    // the text wraps on phones; everything below it is placed by the bar's real height (--xbar)
    const measure = () => { if (bar.isConnected) root.style.setProperty('--xbar', `${bar.offsetHeight}px`); };
    const mount = () => { document.body.prepend(bar); root.classList.add('has-xbar'); measure(); new ResizeObserver(measure).observe(bar); };
    document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);
    bar.querySelector('button').addEventListener('click', () => {
      root.classList.remove('has-xbar'); bar.remove();
      try { sessionStorage.setItem('j3-xmas-bar', 'off'); } catch (e) { /* ignore */ }
    });
  }

  // the "Dostava pred božičem" row of the holiday section: shown only with a confirmed date
  const fillDeadline = () => document.querySelectorAll('[data-xdeadline]').forEach(el => {
    if (!deadline) return;
    el.hidden = false; const d = el.querySelector('[data-xdeadline-date]'); if (d) d.textContent = deadline;
  });
  document.body ? fillDeadline() : document.addEventListener('DOMContentLoaded', fillDeadline);

  // ---------------------------------------------------------------- snowfall over every page
  // Reduced motion: no snow (the page is otherwise unchanged). Phones: fewer, slower flakes.
  if (reduce) return;
  const c = document.createElement('canvas'); c.className = 'xsnow'; c.setAttribute('aria-hidden', 'true');
  const g = c.getContext('2d');
  const phone = matchMedia('(pointer: coarse)').matches;
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), flakes = [];
  const make = () => {
    W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(phone ? 55 : 90, W * H / (phone ? 22000 : 16000)));
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() ** 2 * 2.4,
      v: 12 + Math.random() * 26, s: Math.random() * 6.28, a: 0.25 + Math.random() * 0.5 }));
  };
  let last = performance.now(), running = true;
  const tick = now2 => {
    const dt = Math.min((now2 - last) / 1000, 0.05); last = now2;
    g.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v * dt; f.s += dt * 0.8; f.x += Math.sin(f.s) * 10 * dt;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      g.globalAlpha = f.a; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283); g.fillStyle = '#fff6ea'; g.fill();
    }
    if (running) requestAnimationFrame(tick);
  };
  const start = () => { document.body.appendChild(c); make(); requestAnimationFrame(tick); };
  document.body ? start() : document.addEventListener('DOMContentLoaded', start);
  addEventListener('resize', make);
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden; if (running) { last = performance.now(); requestAnimationFrame(tick); }
  });
})();
