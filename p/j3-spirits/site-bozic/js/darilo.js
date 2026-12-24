// "Sestavite darilo": the customer picks small (100 ml) or large (0,7 L) bottles; the small wooden box takes at least 2
// bottles plus coated hazelnuts; two bigger boxes take one or three 0,7 L bottles. Boxes have no confirmed price, so the result is an enquiry, not a cart line.
import { PRODUCTS, eur, fullName } from './products.js';

// what fits in which of the owner's boxes: min/max bottles, and the only size that fits
const BOXES = [
  { label: 'Brez škatle', min: 1, max: 99, need: 'Izberite vsaj eno steklenico.', about: '' },
  { label: 'Mala lesena škatla z oblitimi lešniki (2 steklenički po 100 ml). Vsebuje lešnike.', min: 2, max: 2, size: '100 ml', need: 'Za malo škatlo izberite 2 steklenički po 100 ml.', about: 'mala lesena škatla z oblitimi lešniki' },
  { label: 'Darilni paket (3 steklenički po 100 ml po vaši izbiri)', min: 3, max: 3, size: '100 ml', need: 'Za darilni paket izberite 3 steklenički po 100 ml.', about: 'darilni paket s tremi stekleničkami po izbiri' },
  { label: 'Lesena škatla za eno veliko steklenico (0,7 L)', min: 1, max: 1, size: '0,7 L', need: 'Za to škatlo izberite 1 steklenico 0,7 L.', about: 'lesena škatla za eno steklenico' },
  { label: 'Velika lesena škatla za tri velike steklenice (0,7 L)', min: 3, max: 3, size: '0,7 L', need: 'Za veliko škatlo izberite 3 steklenice po 0,7 L.', about: 'velika lesena škatla' },
];

export function buildGiftPicker(root) {
  if (!root) return;
  const rows = PRODUCTS.filter(p => p.category !== 'darila' && p.variants.some(v => typeof v.price === 'number'));
  const cell = (p, size) => {
    const v = p.variants.find(x => x.size === size && typeof x.price === 'number');
    return v ? `<label><span>${size}</span><input type="number" min="0" max="20" value="0" inputmode="numeric" data-sku="${v.sku}" data-price="${v.price}" data-name="${fullName(p)} ${size}" aria-label="${fullName(p)} ${size}"></label>` : '<span></span>';
  };
  const box = document.createElement('div');
  box.className = 'gp';
  box.innerHTML = `
    <h3>Sestavite darilo</h3>
    <p class="gp__lede">Izberite male (100 ml) ali velike (0,7 L) steklenice.</p>
    <ul class="gp__list">${rows.map(p => `<li><strong>${fullName(p)}</strong>${cell(p, '100 ml')}${cell(p, '0,7 L')}</li>`).join('')}</ul>
    <fieldset class="gp__opt">${BOXES.map((b, i) => `<label><input type="radio" name="gp-b" value="${i}"${i === 1 ? ' checked' : ''}> ${b.label}</label>`).join('')}</fieldset>
    <fieldset class="gp__opt"><label><input type="radio" name="gp-d" value="osebni prevzem" checked> Osebni prevzem</label>
      <label><input type="radio" name="gp-d" value="dostava v okolici Ljubljane"> Dostava (samo okolica Ljubljane)</label></fieldset>
    <p class="gp__sum" aria-live="polite"></p>
    <button type="button" class="btn" data-open-enquiry="other"><span>Pošljite povpraševanje</span></button>`;
  root.appendChild(box);
  const btn = box.querySelector('button'), sum = box.querySelector('.gp__sum');
  function update() {
    const chosen = [...box.querySelectorAll('[data-sku]')].map(i => ({ ...i.dataset, qty: Math.max(0, Math.floor(+i.value || 0)) })).filter(x => x.qty);
    const n = chosen.reduce((a, x) => a + x.qty, 0), bx = BOXES[+box.querySelector('[name=gp-b]:checked').value];
    const fit = chosen.filter(x => !bx.size || x.name.endsWith(bx.size)).reduce((a, x) => a + x.qty, 0);
    const total = chosen.reduce((a, x) => a + x.qty * x.price, 0);
    const ok = n > 0 && fit === n && n >= bx.min && n <= bx.max;
    btn.disabled = !ok;
    sum.textContent = ok ? `Steklenice: ${eur.format(total)}${bx.about ? ' + darilna embalaža (ceno potrdimo)' : ''}` : bx.need;
    btn.dataset.about = `darilo: ${chosen.map(x => `${x.qty} × ${x.name}`).join(', ')}${bx.about ? ', ' + bx.about : ''}; ${box.querySelector('[name=gp-d]:checked').value}`;
  }
  box.addEventListener('input', update); box.addEventListener('change', update); update();
}
