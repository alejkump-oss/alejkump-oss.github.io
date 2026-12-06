// MENI ZA TELEFON (hamburger) – Matic. Skupen za vse strani (CSS: assets/css/menu.css).
// Povezave prepiše iz glave (.nav .links), klic iz gumba v glavi (.nav .btn[href^="tel:"]).
// Zapre se ob kliku na povezavo, Esc, kliku na X ali ko okno preraste 900 px.
(function () {
  var wrap = document.querySelector('.nav .wrap'), links = document.querySelectorAll('.nav .links a');
  if (!wrap || !links.length) return;

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'burger';
  btn.setAttribute('aria-controls', 'mmenu'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Odpri meni');
  btn.innerHTML = '<span></span><span></span><span></span>';
  wrap.appendChild(btn);

  var panel = document.createElement('div');
  panel.id = 'mmenu'; panel.className = 'mmenu'; panel.hidden = true;
  var nav = document.createElement('nav'); nav.setAttribute('aria-label', 'Meni');
  [].forEach.call(links, function (a, i) {
    var m = document.createElement('a');
    m.className = 'ml'; m.href = a.getAttribute('href'); m.style.setProperty('--i', i);
    if (a.hasAttribute('aria-current')) m.setAttribute('aria-current', a.getAttribute('aria-current'));
    m.innerHTML = '<small>' + String(i + 1).padStart(2, '0') + '</small>';
    m.appendChild(document.createTextNode(a.textContent));
    nav.appendChild(m);
  });
  panel.appendChild(nav);
  var foot = document.createElement('div'); foot.className = 'mfoot';
  var tel = document.querySelector('.nav .btn[href^="tel:"]');
  if (tel) { var t = tel.cloneNode(true); t.style.setProperty('--i', links.length); foot.appendChild(t); }
  foot.insertAdjacentHTML('beforeend', '<p>Šalka vas 121, 1330 Kočevje</p>');
  panel.appendChild(foot);
  document.querySelector('.nav').insertAdjacentElement('afterend', panel);

  var others = document.querySelectorAll('main, footer, .bar'), timer;
  function setOpen(on, refocus) {
    clearTimeout(timer);
    btn.setAttribute('aria-expanded', String(on));
    btn.setAttribute('aria-label', on ? 'Zapri meni' : 'Odpri meni');
    document.documentElement.classList.toggle('menu-open', on);
    [].forEach.call(others, function (el) { el.inert = on; });
    if (on) {
      panel.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { panel.classList.add('open'); }); });
    } else {
      panel.classList.remove('open');
      timer = setTimeout(function () { panel.hidden = true; }, 260);
      if (refocus) btn.focus();
    }
  }
  btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false, true); });
  addEventListener('resize', function () { if (innerWidth >= 900 && !panel.hidden) setOpen(false); });
})();
