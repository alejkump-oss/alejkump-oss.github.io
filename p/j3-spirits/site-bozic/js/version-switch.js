// Small button that opens the same page in the other site version (default <-> Christmas).
// Config on the <script> tag: data-to (folder of the other version), data-sl / data-en (labels).
// It sits in the footer line (style: .j3-ver in style.css), so it never covers a button or text; phones: in the menu.
(() => {
  const s = document.currentScript, to = s.dataset.to, sl = s.dataset.sl, en = s.dataset.en;
  const go = () => `../${to}/${location.pathname.split('/').pop() || 'index.html'}${location.search}${location.hash}`;
  const a = document.createElement('a');
  a.className = 'j3-ver'; a.dataset.noI18n = ''; a.href = go();
  const label = () => { a.textContent = document.documentElement.classList.contains('lang-en') ? en : sl; };
  a.addEventListener('click', () => { a.href = go(); });
  // phones: the same link sits at the bottom of the menu instead of sitting in the footer
  const m = document.createElement('a'); m.className = 'j3-ver-menu'; m.dataset.noI18n = '';
  m.addEventListener('click', () => { m.href = go(); });
  const labelMenu = () => { m.textContent = a.textContent; m.href = go(); };
  const mount = () => {
    (document.querySelector('.foot__bottom') || document.body).appendChild(a); label();
    const menu = document.getElementById('menu'); if (menu) { menu.appendChild(m); labelMenu(); }
  };
  document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);
  new MutationObserver(() => { label(); labelMenu(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
})();
