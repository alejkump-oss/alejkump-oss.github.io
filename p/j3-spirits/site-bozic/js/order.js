// Naročilo — order form: summary from the cart, validation, then a prepared e-mail the customer sends.
// Nothing is sent by the page itself, so the last screen says the order counts once that e-mail is sent.
import { lines, total, count, setQty } from './cart.js';
import { eur, fullName } from './products.js';
import { POSTAL } from './postcodes.js';

const $ = id => document.getElementById(id);
const form = $('or-form'), wrap = $('or-wrap'), empty = $('or-empty'), done = $('or-done'), err = $('or-error');
const en = () => document.documentElement.classList.contains('lang-en');

const lineHTML = l => `
  <li class="or-line" style="--tint:${l.product.tint}">
    <span class="cline__thumb"><img src="${l.images[0]}" alt="" width="90" height="120"></span>
    <div><p class="cline__name">${fullName(l.product)}</p><p class="cline__meta">${l.size} · ${l.qty} ×</p></div>
    <p class="cline__price">${eur.format(l.price * l.qty)}</p>
  </li>`;

function renderSummary() {
  if (!done.hidden) return;
  const has = count() > 0;
  wrap.hidden = !has; empty.hidden = has;
  document.querySelector('.or-steps').hidden = !has;
  $('or-lines').innerHTML = lines().map(lineHTML).join('');
  $('or-total').textContent = eur.format(total());
}
renderSummary();
// the cart drawer can change quantities while we're here
new MutationObserver(renderSummary).observe(document.querySelector('.drawer__list') || document.body, { childList: true, subtree: true });
addEventListener('storage', renderSummary);

// delivery address only when delivery is chosen
const addr = $('or-address');
form.addEventListener('change', e => {
  if (e.target.name !== 'delivery') return;
  const on = e.target.value === 'delivery';
  addr.hidden = !on;
  addr.querySelectorAll('input').forEach(i => (i.required = on));
});
// ---------------------------------------------------------------- postcode ⇄ town (Slovenia)
// 1000 → Ljubljana, and typing "Novo mesto" fills 8000. We only overwrite what we filled ourselves.
const zipEl = form.zip, cityEl = form.city;
const norm = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
const BY_NAME = {};
for (const [code, name] of Object.entries(POSTAL)) {
  for (const n of [name, ...name.split('/')]) { const k = norm(n); if (!BY_NAME[k]) BY_NAME[k] = code; }
}
// ---- custom town picker (instead of the browser's datalist)
const PLACES = Object.entries(POSTAL).map(([code, name]) => ({ code, name, k: norm(name) }))
  .sort((a, b) => a.name.localeCompare(b.name, 'sl') || a.code.localeCompare(b.code));
const list = document.createElement('ul');
list.className = 'ac'; list.id = 'ac-city'; list.setAttribute('role', 'listbox'); list.hidden = true;
cityEl.closest('.fld').appendChild(list);
cityEl.setAttribute('role', 'combobox'); cityEl.setAttribute('aria-autocomplete', 'list');
cityEl.setAttribute('aria-controls', 'ac-city'); cityEl.setAttribute('aria-expanded', 'false'); cityEl.autocomplete = 'off';
let acItems = [], acIdx = -1;
const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function mark(name, q) { // highlight the typed part (accent-insensitive)
  const i = norm(name).indexOf(q); if (!q || i < 0) return esc(name);
  return esc(name.slice(0, i)) + '<b>' + esc(name.slice(i, i + q.length)) + '</b>' + esc(name.slice(i + q.length));
}
function acOpen(q) {
  const nq = norm(q);
  if (!nq) return acClose();
  const starts = [], has = [];
  for (const p of PLACES) { const i = p.k.indexOf(nq); if (i === 0 || p.k.includes(' ' + nq) || p.k.includes('– ' + nq)) starts.push(p); else if (i > 0) has.push(p); }
  acItems = [...starts, ...has].slice(0, 8); acIdx = -1;
  if (!acItems.length) return acClose();
  list.innerHTML = acItems.map((p, i) => `<li role="option" id="ac-o${i}" data-i="${i}"><span>${mark(p.name, nq)}</span><em>${p.code}</em></li>`).join('');
  list.hidden = false; cityEl.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => list.classList.add('is-open'));
}
function acClose() { list.classList.remove('is-open'); list.hidden = true; cityEl.setAttribute('aria-expanded', 'false'); cityEl.removeAttribute('aria-activedescendant'); acIdx = -1; }
function acMove(d) {
  if (list.hidden) return;
  acIdx = (acIdx + d + acItems.length) % acItems.length;
  list.querySelectorAll('li').forEach((li, i) => li.classList.toggle('is-active', i === acIdx));
  cityEl.setAttribute('aria-activedescendant', 'ac-o' + acIdx);
  list.children[acIdx].scrollIntoView({ block: 'nearest' });
}
function acPick(i) {
  const p = acItems[i]; if (!p) return;
  cityEl.value = p.name; autoCity = '';
  zipEl.value = autoZip = p.code; flash(zipEl);
  zipHint.textContent = `✓ ${p.name}`; zipHint.classList.remove('is-bad');
  [cityEl, zipEl].forEach(el => el.closest('.is-bad') && check(el));
  acClose();
}
cityEl.addEventListener('input', () => acOpen(cityEl.value));
cityEl.addEventListener('focus', () => cityEl.value && acOpen(cityEl.value));
cityEl.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); list.hidden ? acOpen(cityEl.value) : acMove(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); acMove(-1); }
  else if (e.key === 'Enter' && !list.hidden && acIdx >= 0) { e.preventDefault(); acPick(acIdx); }
  else if (e.key === 'Escape') acClose();
});
list.addEventListener('pointerdown', e => { const li = e.target.closest('li'); if (li) { e.preventDefault(); acPick(+li.dataset.i); } });
cityEl.addEventListener('blur', () => setTimeout(acClose, 120));
const zipHint = document.createElement('small'); zipHint.className = 'fld__ok'; zipEl.closest('.fld').appendChild(zipHint);
let autoCity = '', autoZip = '';
const flash = el => { el.classList.remove('is-auto'); void el.offsetWidth; el.classList.add('is-auto'); };
zipEl.addEventListener('input', () => {
  const z = zipEl.value.replace(/\D/g, '').slice(0, 4);
  if (z !== zipEl.value) zipEl.value = z;
  const place = z.length === 4 ? POSTAL[z] : '';
  zipHint.textContent = z.length === 4 ? (place ? `✓ ${place}` : (en() ? 'Unknown postcode' : 'Neznana poštna številka')) : '';
  zipHint.classList.toggle('is-bad', z.length === 4 && !place);
  if (place && (!cityEl.value.trim() || cityEl.value === autoCity)) {
    cityEl.value = autoCity = place; autoZip = ''; flash(cityEl);
    if (cityEl.closest('.is-bad')) check(cityEl);
  }
});
cityEl.addEventListener('input', () => {
  const code = BY_NAME[norm(cityEl.value)];
  if (cityEl.value !== autoCity) autoCity = '';
  if (code && (!zipEl.value.trim() || zipEl.value === autoZip)) {
    zipEl.value = autoZip = code; flash(zipEl);
    zipHint.textContent = `✓ ${POSTAL[code]}`; zipHint.classList.remove('is-bad');
    if (zipEl.closest('.is-bad')) check(zipEl);
  }
});

// a sensible earliest date: tomorrow
const d = new Date(); d.setDate(d.getDate() + 1);
form.date.min = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; // local date, not UTC

// ---------------------------------------------------------------- validation
const MSG = {
  sl: { req: 'Izpolnite to polje.', email: 'Vpišite veljaven e-naslov.', phone: 'Vpišite veljavno telefonsko številko.', zip: 'Vpišite veljavno slovensko poštno številko.', adult: 'Naročilo je mogoče samo za polnoletne osebe.', terms: 'Potrdite splošne pogoje in varstvo podatkov.', top: 'Preverite označena polja.' },
  en: { req: 'Please fill in this field.', email: 'Please enter a valid email address.', phone: 'Please enter a valid phone number.', zip: 'Please enter a valid Slovenian postcode.', adult: 'Orders are for adults (18+) only.', terms: 'Please accept the terms and privacy policy.', top: 'Please check the highlighted fields.' },
};
function check(el) {
  const m = MSG[en() ? 'en' : 'sl'], v = el.type === 'checkbox' ? el.checked : el.value.trim();
  let msg = '';
  if (el.required && !v) msg = el.name === 'adult' ? m.adult : el.name === 'terms' ? m.terms : m.req;
  else if (el.name === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) msg = m.email;
  else if (el.name === 'phone' && v && v.replace(/[^\d]/g, '').length < 8) msg = m.phone;
  else if (el.name === 'zip' && v && (!/^\d{4}$/.test(v) || !POSTAL[v])) msg = m.zip;
  const box = el.closest('.fld, .chk');
  box.classList.toggle('is-bad', !!msg);
  let hint = box.querySelector('.fld__err');
  if (msg) { if (!hint) { hint = document.createElement('small'); hint.className = 'fld__err'; box.appendChild(hint); } hint.textContent = msg; }
  else if (hint) hint.remove();
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}
form.addEventListener('blur', e => { if (e.target.matches('input, textarea') && e.target.closest('.is-bad, .fld')) check(e.target); }, true);
form.addEventListener('input', e => { if (e.target.closest('.is-bad')) check(e.target); });

// ---------------------------------------------------------------- submit
form.addEventListener('submit', e => {
  e.preventDefault();
  const fields = [...form.querySelectorAll('input, textarea')].filter(i => i.type !== 'radio' && !i.closest('[hidden]'));
  let ok = fields.map(check).every(Boolean);
  // gifts are delivered only around Ljubljana (postcodes 1000-1299); elsewhere: pickup at J3
  const far = form.delivery.value === 'delivery' && lines().some(l => l.product.category === 'darila') && !/^1[0-2]\d\d$/.test(form.zip.value);
  if (far) ok = false;
  err.hidden = ok; err.textContent = ok ? '' : far ? (en() ? 'Gifts are delivered only around Ljubljana. Please choose pickup in person.' : 'Darila dostavljamo samo v okolici Ljubljane. Izberite osebni prevzem.') : MSG[en() ? 'en' : 'sl'].top;
  if (!ok) { form.querySelector('.is-bad input, .is-bad textarea')?.focus(); return; }

  const f = Object.fromEntries(new FormData(form));
  const items = lines(), sum = total();
  const now = new Date(), num = `J3-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}-${String(Math.floor(1000 + Math.random() * 9000))}`;

  $('or-num').textContent = num;
  $('or-done-lines').innerHTML = items.map(lineHTML).join('');
  $('or-done-total').textContent = eur.format(sum);
  const body = [
    `Naročilo ${num}`, '',
    ...items.map(l => `${l.qty} × ${fullName(l.product)} ${l.size}: ${eur.format(l.price * l.qty)}`),
    `Skupaj: ${eur.format(sum)}`, '',
    `Ime: ${f.name}`, `E-pošta: ${f.email}`, `Telefon: ${f.phone}`, f.company ? `Podjetje: ${f.company}` : '',
    `Prevzem: ${f.delivery === 'delivery' ? `dostava, ${f.street}, ${f.zip} ${f.city}` : 'osebni prevzem v Ljubljani'}`,
    'Plačilo: po dogovoru ob potrditvi',
    f.date ? `Želeni datum: ${f.date}` : '', f.note ? `Opomba: ${f.note}` : '',
  ].filter(x => x !== '').join('\n');
  $('or-mail').href = `mailto:info@j3spirits.com?subject=${encodeURIComponent('Naročilo ' + num)}&body=${encodeURIComponent(body)}`;
  // the cart is emptied only when the customer opens the e-mail: until then nothing has left this page
  $('or-mail').onclick = () => items.forEach(l => setQty(l.sku, 0));
  wrap.hidden = true; document.querySelector('.or-steps li.is-on')?.classList.replace('is-on', 'is-done');
  document.querySelector('.or-steps li:last-child').classList.add('is-on');
  done.hidden = false; scrollTo({ top: 0, behavior: 'smooth' }); done.focus({ preventScroll: true });
});

// ---------------------------------------------------------------- sale window (ZOPA 10/1, strict reading)
// Orders can be placed at any time, but J3 confirms them (and the contract is concluded) only between
// 07:00 and 21:00. At night the page says so, right next to the button, before the order is placed.
const night = $('or-night');
function nightNotice() {
  if (!night) return;
  const h = new Date().getHours();
  night.hidden = !(h >= 21 || h < 7);
}
nightNotice(); setInterval(nightNotice, 60000);
