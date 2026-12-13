// Mobile menu + solid nav on scroll (shared by all pages)
(() => {
  const t = document.querySelector('.nav__toggle'), m = document.getElementById('menu'), nav = document.querySelector('.nav');
  if (t && m) {
    // a sheet that drops down under the nav (not a full-screen takeover); the page behind dims + blurs
    const scrim = document.createElement('div');
    scrim.className = 'menu-scrim'; scrim.hidden = true; document.body.appendChild(scrim);
    let closeTimer;
    const setOpen = open => {
      clearTimeout(closeTimer);
      t.setAttribute('aria-expanded', open);
      t.textContent = open ? 'Zapri' : 'Meni';
      document.body.classList.toggle('menu-open', open);
      if (open) {
        m.style.top = `${Math.round(nav.getBoundingClientRect().bottom)}px`;
        m.hidden = false; scrim.hidden = false;
        requestAnimationFrame(() => requestAnimationFrame(() => { m.classList.add('is-open'); scrim.classList.add('is-open'); }));
      } else {
        m.classList.remove('is-open'); scrim.classList.remove('is-open');
        closeTimer = setTimeout(() => { m.hidden = true; scrim.hidden = true; }, 420);
      }
    };
    const isOpen = () => t.getAttribute('aria-expanded') === 'true';
    t.addEventListener('click', () => setOpen(!isOpen()));
    scrim.addEventListener('click', () => setOpen(false));
    m.addEventListener('click', e => { if (e.target.closest('a') && isOpen()) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) setOpen(false); });
  }
  // solid after the top; hide while scrolling down, reveal on the way up
  let lastY = scrollY;
  const onScroll = () => {
    if (!nav) return;
    const y = scrollY, down = y > lastY;
    nav.classList.toggle('is-scrolled', y > 40);
    if (Math.abs(y - lastY) > 6) {
      const hide = down && y > 260 && !document.body.classList.contains('menu-open');
      document.body.classList.toggle('nav-hidden', hide);
      lastY = y;
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
