// Odstop od pogodbe — the withdrawal function required by ZVPot-1A, 138.a člen (from 13. 12. 2026):
// "kliknite tukaj za odstop od pogodbe" -> a short form -> "potrdi odstop od pogodbe" -> a confirmation.
// Nothing is sent or stored by the page: it prepares an e-mail to info@j3spirits.com and says plainly that the
// withdrawal counts once the customer sends it. (138.a člen expects a working function: needs a form backend.)
(() => {
  const $ = id => document.getElementById(id);
  const open = $('wd-open'), form = $('wd-form'), done = $('wd-done'), err = $('wd-error'), again = $('wd-again');
  if (!open || !form || !done) return;
  const en = () => document.documentElement.classList.contains('lang-en');
  const MSG = {
    sl: { req: 'Izpolnite to polje.', email: 'Vpišite veljaven e-naslov.', top: 'Preverite označena polja.' },
    en: { req: 'Please fill in this field.', email: 'Please enter a valid email address.', top: 'Please check the highlighted fields.' },
  };

  open.addEventListener('click', () => {
    open.closest('[data-step]').hidden = true; form.hidden = false;
    form.querySelector('input[name=received]').focus({ preventScroll: true });
  });

  function check(el) {
    const m = MSG[en() ? 'en' : 'sl'], v = el.value.trim();
    let msg = '';
    if (el.required && !v) msg = m.req;
    else if (el.name === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) msg = m.email;
    const box = el.closest('.fld');
    box.classList.toggle('is-bad', !!msg);
    let hint = box.querySelector('.fld__err');
    if (msg) { if (!hint) { hint = document.createElement('small'); hint.className = 'fld__err'; box.appendChild(hint); } hint.textContent = msg; }
    else if (hint) hint.remove();
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  form.addEventListener('input', e => { if (e.target.closest('.is-bad')) check(e.target); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('input, textarea')];
    const ok = fields.map(check).every(Boolean);
    err.hidden = ok; err.textContent = ok ? '' : MSG[en() ? 'en' : 'sl'].top;
    if (!ok) { form.querySelector('.is-bad input, .is-bad textarea')?.focus(); return; }
    const f = Object.fromEntries(new FormData(form));
    const d = new Date(), num = `O-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const body = [
      `Odstop od pogodbe ${num}`, '',
      'Obveščam vas, da odstopam od pogodbe za nakup naslednjega blaga:', f.items, '',
      f.order ? `Številka naročila: ${f.order}` : '', `Prejeto dne: ${f.received}`,
      `Ime in priimek: ${f.name}`, `Naslov: ${f.address}`, `E-pošta: ${f.email}`, f.phone ? `Telefon: ${f.phone}` : '',
      f.reason ? `Razlog (neobvezno): ${f.reason}` : '', '', `Datum: ${d.toLocaleDateString('sl-SI')}`,
    ].filter(x => x !== '' && x !== undefined).join('\n');
    $('wd-num').textContent = num;
    $('wd-mail').href = `mailto:info@j3spirits.com?subject=${encodeURIComponent('Odstop od pogodbe ' + num)}&body=${encodeURIComponent(body)}`;
    form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
    done.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });

  again && again.addEventListener('click', () => { form.reset(); done.hidden = true; form.hidden = false; });
})();
