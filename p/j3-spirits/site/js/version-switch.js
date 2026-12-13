// Small floating pill that opens the same page in the other site version (default <-> Christmas).
// Config on the <script> tag: data-to (folder of the other version), data-sl / data-en (labels).
(() => {
  const s = document.currentScript, to = s.dataset.to, sl = s.dataset.sl, en = s.dataset.en;
  const go = () => `../${to}/${location.pathname.split('/').pop() || 'index.html'}${location.search}${location.hash}`;
  const a = document.createElement('a');
  a.className = 'j3-ver'; a.dataset.noI18n = ''; a.href = go();
  const label = () => { a.textContent = document.documentElement.classList.contains('lang-en') ? en : sl; };
  a.addEventListener('click', () => { a.href = go(); });
  Object.assign(a.style, {
    position: 'fixed', right: '16px', bottom: '16px', zIndex: 90, padding: '10px 16px', borderRadius: '0',  // right: the health warning sits bottom-left of the hero
    background: 'rgba(0,0,0,.72)', border: '1px solid rgba(205,182,149,.45)', color: '#cdb695',
    font: '600 10px/1 Montserrat, system-ui, sans-serif', letterSpacing: '.22em', textTransform: 'uppercase',
    backdropFilter: 'blur(10px)', webkitBackdropFilter: 'blur(10px)', transition: 'background .3s, color .3s',
  });
  a.addEventListener('mouseenter', () => { a.style.background = '#cdb695'; a.style.color = '#000'; });
  a.addEventListener('mouseleave', () => { a.style.background = 'rgba(0,0,0,.72)'; a.style.color = '#cdb695'; });
  // phones: the same link sits at the bottom of the menu instead of floating over the content
  const m = document.createElement('a'); m.className = 'j3-ver-menu'; m.dataset.noI18n = '';
  m.addEventListener('click', () => { m.href = go(); });
  const labelMenu = () => { m.textContent = a.textContent; m.href = go(); };
  const mount = () => {
    document.body.appendChild(a); label();
    const menu = document.getElementById('menu'); if (menu) { menu.appendChild(m); labelMenu(); }
  };
  document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);
  new MutationObserver(() => { label(); labelMenu(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
})();
