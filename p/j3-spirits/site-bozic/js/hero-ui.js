// Homepage gin switcher: updates the copy and tells the 3D scene which bottle to show.
// Copy = label facts only (type, % vol., volume): no slogans for drinks above 15 % vol. (ZZUZIS 15).
import { PRODUCTS, eur, productUrl, fullName } from './products.js';

const tabs = [...document.querySelectorAll('.gins [data-gin]')];
const $ = id => document.getElementById(id);
let current = 'classic';

const lede = p => `${p.kind} · ${p.abv} % vol. · 0,7 L · Slovenski proizvod`;

function swapText(el, text) {
  if (!el || el.textContent === text) return;
  el.classList.add('is-out');
  setTimeout(() => { el.textContent = text; el.classList.remove('is-out'); }, 380);
}

function select(id) {
  if (id === current) return;
  current = id;
  const p = PRODUCTS.find(x => x.id === id), v = p.variants[0];
  const short = fullName(p).replace('J3GIN ', ''); // "Ruby · malina": the bottle says Maline
  tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.gin === id)));
  document.documentElement.style.setProperty('--accent', p.tint);
  document.dispatchEvent(new CustomEvent('j3:gin', { detail: id }));
  swapText($('gin-word'), p.name.replace('J3GIN ', ''));          // classic hero: the gin's name in the headline (absent in the Christmas hero)
  swapText($('gin-lede'), lede(p));
  swapText($('gin-name'), short);
  swapText($('gin-kind'), p.kind);
  swapText(document.querySelector('.hero__price'), eur.format(v.price));
  const add = $('gin-add'); if (add) add.dataset.add = v.sku;
  const open = $('gin-open'); if (open) open.href = productUrl(id);
}

// ---------------------------------------------------------------- showcase autoplay
// The 3D scene reports each full turn; we move to the next gin unless the visitor is busy.
const ORDER = tabs.map(t => t.dataset.gin);
const gins = document.querySelector('.gins');
let auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, resumeTimer;
if (!auto) gins.classList.add('is-paused');
function pause() {
  if (gins.classList.contains('no-auto')) return;
  auto = false; gins.classList.add('is-paused');
  clearTimeout(resumeTimer);
  resumeTimer = setTimeout(() => { auto = true; gins.classList.remove('is-paused'); }, 9000);
}
document.addEventListener('j3:spin-complete', () => {
  if (auto) select(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]);
});
document.addEventListener('j3:interact', pause);

tabs.forEach((t, i) => {
  t.addEventListener('click', () => { pause(); select(t.dataset.gin); });
  t.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click();
  });
});
