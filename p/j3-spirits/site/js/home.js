// Homepage sections below the hero: product picks, gifts, gentle reveal on scroll.
import { PRODUCTS } from './products.js';
import { shopCard, bindAdds } from './ui.js';

const pick = ids => ids.map(id => PRODUCTS.find(p => p.id === id)).map(shopCard).join('');
const more = document.getElementById('hm-more'), gifts = document.getElementById('hm-gifts');
more.innerHTML = pick(['williams', 'medeni', 'pelinkovec', 'pelinkovc']);
gifts.innerHTML = pick(['zanj', 'zanjo', 'skatla', 'skatla-ena', 'skatla-velika']);
[more, gifts].forEach(bindAdds);

// fade sections and cards in as they arrive
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('[data-rv], .hm-sec .sh-card').forEach((el, i) => {
  el.style.setProperty('--d', `${(i % 4) * 90}ms`);
  io.observe(el);
});
