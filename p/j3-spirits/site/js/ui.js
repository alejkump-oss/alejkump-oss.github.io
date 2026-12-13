// Shared product-card UI: shopCard() for the shop, homepage and "Morda vam bo všeč".
// Cards show label facts only (name, type, % vol., price): see the legal note in products.js.
import { PRODUCTS, eur, productUrl, isScene } from './products.js';

// ---------------------------------------------------------------- shop card ("Temna, umirjena") — shop + related products
const WIDE = ['zanj', 'zanjo', 'skatla'];
export function shopCard(p) {
  const v = p.variants[0];
  const scene = isScene(v.images[0]); // bottle on the bar: full-bleed photo, hover = slow zoom (no swap)
  return `
  <article class="sh-card" style="--tint:${p.tint}">
    <a class="sh-img ${WIDE.includes(p.id) ? 'is-wide' : ''}${scene ? ' is-scene' : ''}" href="${productUrl(p.id)}" aria-label="${p.name}">
      ${scene
        ? `<img src="${v.images[0].replace('__bar.webp', '__bar-sm.webp')}" alt="${p.name}" width="720" height="900" loading="lazy">`
        : `<img src="${v.images[0]}" alt="${p.name}" width="900" height="1200" loading="lazy">
      <img class="alt" src="${v.images[1]}" alt="" width="900" height="1200" loading="lazy" aria-hidden="true">`}
    </a>
    <h3 class="sh-name"><a href="${productUrl(p.id)}">${p.name}${p.sub ? `<small>${p.sub}</small>` : ''}</a></h3>
    <p class="sh-note">${p.note}${p.abv ? ` · ${p.abv} % vol.` : ''}</p>
    <div class="g-card__foot"><span class="sh-price">${eur.format(v.price)}${p.variants.length > 1 ? `<small class="sh-also">tudi ${p.variants.slice(1).map(x => `${x.size} · ${eur.format(x.price)}`).join(', ')}</small>` : ''}</span>
      <button class="sh-add" data-add="${v.sku}">V košarico</button></div>
  </article>`;
}
// small "added" confirmation on any .sh-add inside root
export function bindAdds(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.sh-add'); if (!b) return;
    b.classList.add('is-added'); b.textContent = 'Dodano';
    setTimeout(() => { b.classList.remove('is-added'); b.textContent = 'V košarico'; }, 1600);
  });
}
