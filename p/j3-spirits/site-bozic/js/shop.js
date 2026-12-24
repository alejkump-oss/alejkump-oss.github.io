// Trgovina — "Temna, umirjena": 4-up stone tiles per category, slim filter row with scroll-spy.
import { CATEGORIES, PRODUCTS } from './products.js';
import { shopCard, bindAdds } from './ui.js';
import './cart.js';
import { buildGiftPicker } from './darilo.js';

const count = id => PRODUCTS.filter(p => !id || p.category === id).reduce((n, p) => n + p.variants.length, 0);
const filter = document.getElementById('filter');
const cats = document.getElementById('cats');

document.querySelector('.g-head h1 sup').textContent = count(); // always the real number of products
filter.innerHTML = [{ id: '', name: 'Vse' }, ...CATEGORIES].map(c =>
  `<a href="#${c.id || 'top'}" data-f="${c.id}">${c.name}<sup>${count(c.id)}</sup></a>`).join('');

cats.innerHTML = CATEGORIES.map(c => `
  <section class="g-cat" id="${c.id}" data-cat aria-labelledby="h-${c.id}">
    <header class="g-cat__head"><h2 id="h-${c.id}">${c.name}</h2><p>${c.text}</p></header>
    <div class="g-grid">${PRODUCTS.filter(p => p.category === c.id).map(shopCard).join('')}</div>
  </section>`).join('');
bindAdds(cats);
buildGiftPicker(document.getElementById('darila'));

// highlight the category in view; "Vse" while above the first one
const links = [...filter.querySelectorAll('a')];
const mark = id => links.forEach(a => {
  const on = a.dataset.f === id, was = a.classList.contains('on');
  a.classList.toggle('on', on);
  // phones: the row scrolls sideways, keep the current category in view
  if (on && !was && filter.scrollWidth > filter.clientWidth) filter.scrollTo({ left: a.offsetLeft - filter.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
});
mark('');
const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
cats.querySelectorAll('[data-cat]').forEach(s => spy.observe(s));
addEventListener('scroll', () => { if (scrollY < cats.offsetTop - innerHeight * 0.5) mark(''); }, { passive: true });
