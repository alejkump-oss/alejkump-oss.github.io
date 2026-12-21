// Shared cart: localStorage state, nav counter, slide-in drawer.
// Any element with data-add="<sku>" adds to the cart; [data-cart-open] opens the drawer.
// No "gift" suggestions in the drawer: almost every drink here is above 15 % vol. (ZZUZIS 15, see products.js).
// Products without a confirmed price (canBuy) never enter the cart.
import { SKUS, eur, CONDITIONS, canBuy, fullName, abvText, productUrl } from './products.js';

const KEY = 'j3-cart';
let items = load();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || {};
    return Object.fromEntries(Object.entries(raw).filter(([sku, q]) => canBuy(sku) && q > 0));
  } catch { return {}; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(items)); render(); }

export const count = () => Object.values(items).reduce((a, b) => a + b, 0);
export const total = () => Object.entries(items).reduce((s, [sku, q]) => s + SKUS[sku].price * q, 0);
export const lines = () => Object.entries(items).map(([sku, qty]) => ({ sku, qty, ...SKUS[sku] }));

export function add(sku, qty = 1) {
  if (!canBuy(sku)) return;
  items[sku] = (items[sku] || 0) + qty;
  lastAdded = sku; clearTimeout(lastAddedTimer);
  lastAddedTimer = setTimeout(() => { lastAdded = null; list.querySelector('.is-new')?.classList.remove('is-new'); }, 2200);
  save();
  open();
}
export function setQty(sku, qty) {
  if (qty <= 0) delete items[sku]; else items[sku] = qty;
  save();
}

// ---------------------------------------------------------------- drawer
// Slovenian plural: 1 izdelek, 2 izdelka, 3–4 izdelki, 5+ izdelkov (and 101, 102 … the same way)
const izdelkov = n => { const m = n % 100; return `${n} ${m === 1 ? 'izdelek' : m === 2 ? 'izdelka' : m === 3 || m === 4 ? 'izdelki' : 'izdelkov'}`; };

const drawer = document.createElement('div');
drawer.className = 'drawer';
drawer.innerHTML = `
  <div class="drawer__scrim" data-cart-close></div>
  <aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabindex="-1">
    <header class="drawer__head">
      <div>
        <p class="drawer__eyebrow" data-cart-words></p>
        <h2 id="drawer-title">Vaša košarica</h2>
      </div>
      <button class="drawer__close" data-cart-close aria-label="Zapri košarico"><span></span><span></span></button>
    </header>
    <ul class="drawer__list"></ul>
    <div class="drawer__empty">
      <img src="assets/brand/j3-logo-gold.png" alt="" width="545" height="376">
      <p>Vaša košarica je prazna.</p>
      <span>Izdelke izberete v trgovini.</span>
      <a class="btn" href="trgovina.html" data-cart-close><span>V trgovino</span></a>
    </div>
    <footer class="drawer__foot">
      <div class="drawer__total"><span>Skupaj</span><strong data-cart-total></strong></div>
      <ul class="drawer__promise">${CONDITIONS.map(c => `<li>${c}</li>`).join('')}</ul>
      <a class="btn btn--solid drawer__cta" href="narocilo.html"><span>Nadaljuj na naročilo</span></a>
      <button class="drawer__continue" data-cart-close>Nadaljuj z nakupovanjem</button>
    </footer>
  </aside>`;
document.body.appendChild(drawer);
const list = drawer.querySelector('.drawer__list');
const panel = drawer.querySelector('.drawer__panel');
panel.inert = true; // closed: its buttons must not take keyboard focus off-screen
let lastFocus = null, lastAdded = null, lastAddedTimer;

export function open() {
  if (!drawer.classList.contains('is-open')) lastFocus = document.activeElement;
  panel.inert = false;
  drawer.classList.add('is-open', 'is-anim');
  setTimeout(() => drawer.classList.remove('is-anim'), 1400); // stagger only on open, not on every qty change
  document.documentElement.classList.add('no-scroll');
  setTimeout(() => panel.focus(), 50);
}
export function close() {
  drawer.classList.remove('is-open'); panel.inert = true;
  document.documentElement.classList.remove('no-scroll');
  lastFocus && lastFocus.focus && lastFocus.focus();
}

function render() {
  const n = count();
  document.querySelectorAll('[data-cart-count]').forEach(el => (el.textContent = n));
  document.querySelectorAll('[data-cart-words]').forEach(el => (el.textContent = izdelkov(n)));
  document.querySelectorAll('[data-cart-total]').forEach(el => (el.textContent = eur.format(total())));
  drawer.classList.toggle('is-empty', n === 0);
  list.innerHTML = lines().map((l, i) => `
    <li class="cline${l.sku === lastAdded ? ' is-new' : ''}" style="--tint:${l.product.tint}; --i:${i}">
      <a class="cline__thumb" href="${productUrl(l.product.id, l.product.variants.findIndex(v => v.sku === l.sku))}" aria-label="${fullName(l.product)}"><img src="${l.images[0]}" alt="" width="90" height="120"></a>
      <div class="cline__info">
        <p class="cline__name">${fullName(l.product)}</p>
        <p class="cline__meta">${l.size}${l.product.abv ? ` · ${abvText(l.product)}` : ''}</p>
        <div class="cqty" aria-label="Količina">
          <button data-qty="${l.sku}" data-d="-1" aria-label="Manj">−</button>
          <span>${l.qty}</span>
          <button data-qty="${l.sku}" data-d="1" aria-label="Več">+</button>
        </div>
      </div>
      <div class="cline__side">
        <p class="cline__price">${eur.format(l.price * l.qty)}</p>
        <button class="cline__remove" data-remove="${l.sku}">Odstrani</button>
      </div>
    </li>`).join('');
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-cart-open],[data-cart-close],[data-qty],[data-remove]');
  if (!t) return;
  if (t.dataset.add) { e.preventDefault(); add(t.dataset.add); }
  else if ('cartOpen' in t.dataset) { e.preventDefault(); open(); }
  else if ('cartClose' in t.dataset) { if (t.tagName !== 'A' || t.getAttribute('href') === location.pathname.split('/').pop()) e.preventDefault(); close(); }
  else if (t.dataset.qty) setQty(t.dataset.qty, (items[t.dataset.qty] || 0) + Number(t.dataset.d));
  else if (t.dataset.remove) setQty(t.dataset.remove, 0);
});
document.addEventListener('keydown', e => {
  if (!drawer.classList.contains('is-open')) return;
  if (e.key === 'Escape') close();
  if (e.key === 'Tab') { // keep focus inside the open cart
    const f = [...panel.querySelectorAll('button, a[href]')].filter(x => x.offsetParent), i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
});
addEventListener('storage', e => { if (e.key === KEY) { items = load(); render(); } });

render();
