// Shared product-card UI: shopCard() for the shop, homepage and "Morda vam bo všeč".
// Cards show label facts only (name, type, % vol., price): see the legal note in products.js.
import { productUrl, isScene, shot3d, fullName, abvText, canBuy, priceText } from './products.js';

// ---------------------------------------------------------------- shop card ("Temna, umirjena") — shop + related products
const WIDE = ['zanj', 'zanjo', 'skatla', 'skatla-ena', 'skatla-velika'];
// Main picture = the 3D model (assets/products/3d/<sku>.webp, full-bleed). Missing file -> the photo, as before.
const no3d = new Set(); // SKUs whose picture failed once: later cards go straight to the photo
function picture(p, v, use3d) {
  const scene = use3d || isScene(v.images[0]);
  const name = fullName(p);
  const html = use3d
    ? `<img src="${shot3d(v.sku)}" data-shot3d="${p.id}" alt="${name}" width="720" height="900" loading="lazy">`
    : scene // bottle on the bar: full-bleed photo, hover = slow zoom (no swap)
      ? `<img src="${v.images[0].replace('__bar.webp', '__bar-sm.webp')}" alt="${name}" width="720" height="900" loading="lazy">`
      : `<img src="${v.images[0]}" alt="${name}" width="900" height="1200" loading="lazy">
      <img class="alt" src="${v.images[1]}" alt="" width="900" height="1200" loading="lazy" aria-hidden="true">`;
  return { html, cls: `sh-img${!use3d && WIDE.includes(p.id) ? ' is-wide' : ''}${scene ? ' is-scene' : ''}${use3d ? ' is-3d' : ''}` };
}
const shown = new Map(); // product id -> product, for the fallback below
document.addEventListener('error', e => { // image errors do not bubble: capture
  const id = e.target.dataset && e.target.dataset.shot3d; if (!id || !shown.has(id)) return;
  const p = shown.get(id), box = e.target.closest('.sh-img'); if (!box) return;
  no3d.add(p.variants[0].sku);
  const pic = picture(p, p.variants[0], false);
  box.className = pic.cls; box.innerHTML = pic.html;
}, true);

export function shopCard(p) {
  const v = p.variants[0], name = fullName(p);
  shown.set(p.id, p);
  const pic = picture(p, v, !no3d.has(v.sku));
  const also = p.variants.slice(1).filter(x => canBuy(x.sku)).map(x => `${x.size} · ${priceText(x)}`).join(', ');
  return `
  <article class="sh-card" style="--tint:${p.tint}">
    <a class="${pic.cls}" href="${productUrl(p.id)}" aria-label="${name}">
      ${pic.html}
    </a>
    <h3 class="sh-name"><a href="${productUrl(p.id)}">${name}${p.sub ? `<small>${p.sub}</small>` : ''}</a></h3>
    <p class="sh-note">${p.note}${p.abv ? ` · ${abvText(p)}` : ''}</p>
    <div class="g-card__foot"><span class="sh-price${canBuy(v.sku) ? '' : ' is-tbc'}">${priceText(v)}${also ? `<small class="sh-also">tudi ${also}</small>` : ''}</span>
      ${canBuy(v.sku)
        ? `<button class="sh-add" data-add="${v.sku}">V košarico</button>`
        : `<button class="sh-add sh-add--ask" data-open-enquiry="other" data-about="${name} ${v.size}">Povpraševanje</button>`}</div>
  </article>`;
}
// small "added" confirmation on any .sh-add inside root
export function bindAdds(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.sh-add[data-add]'); if (!b) return;
    b.classList.add('is-added'); b.textContent = 'Dodano';
    setTimeout(() => { b.classList.remove('is-added'); b.textContent = 'V košarico'; }, 1600);
  });
}
