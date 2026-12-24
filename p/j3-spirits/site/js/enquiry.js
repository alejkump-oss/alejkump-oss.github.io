// Povpraševanje — enquiry modal (corporate gifts / mobile bar / other).
// The "Povpraševanje" mailto links (SUBJECT_TOPIC) open the modal instead of the mail app;
// so does any [data-open-enquiry="<topic>"], with data-about="<product>" prefilled in the message.
(() => {
  const SUBJECT_TOPIC = { 'Poslovna darila': 'gifts', 'Mobilna piksna': 'bar' };
  const en = () => document.documentElement.classList.contains('lang-en');
  const T = {
    sl: { req: 'Izpolnite to polje.', email: 'Vpišite veljaven e-naslov.', phone: 'Vpišite veljavno telefonsko številko.', consent: 'Potrdite varstvo podatkov.', top: 'Preverite označena polja.' },
    en: { req: 'Please fill in this field.', email: 'Please enter a valid email address.', phone: 'Please enter a valid phone number.', consent: 'Please accept the privacy policy.', top: 'Please check the highlighted fields.' },
  };

  const box = document.createElement('div');
  box.className = 'enq'; box.hidden = true;
  box.innerHTML = `
    <div class="enq__scrim" data-enq-close></div>
    <div class="enq__panel" role="dialog" aria-modal="true" aria-labelledby="enq-title" tabindex="-1">
      <button class="enq__close" data-enq-close aria-label="Zapri"><span></span><span></span></button>

      <form class="enq__form" novalidate>
        <p class="eyebrow">Povpraševanje</p>
        <h2 id="enq-title" class="enq__title">Kako vam lahko pomagamo?</h2>

        <div class="enq__topics" role="radiogroup" aria-label="Tema">
          <label><input type="radio" name="topic" value="gifts"><span>Naročilo za podjetje</span></label>
          <label><input type="radio" name="topic" value="bar"><span>Mobilna piksna</span></label>
          <label><input type="radio" name="topic" value="other"><span>Drugo</span></label>
        </div>

        <div class="enq__grid">
          <label class="fld"><span>Ime in priimek</span><input name="name" autocomplete="name" required></label>
          <label class="fld"><span>Podjetje <em>(neobvezno)</em></span><input name="company" autocomplete="organization"></label>
          <label class="fld"><span>E-pošta</span><input name="email" type="email" autocomplete="email" required></label>
          <label class="fld"><span>Telefon</span><input name="phone" type="tel" autocomplete="tel" required placeholder="031 234 567"></label>
        </div>

        <div class="enq__extra" data-for="gifts">
          <p class="enq__label">Okvirna količina</p>
          <div class="enq__chips" role="radiogroup">
            <label><input type="radio" name="qty" value="10–25"><span>10–25</span></label>
            <label><input type="radio" name="qty" value="25–50"><span>25–50</span></label>
            <label><input type="radio" name="qty" value="50–100"><span>50–100</span></label>
            <label><input type="radio" name="qty" value="100+"><span>100+</span></label>
          </div>
          <p class="enq__label">Tisk logotipa</p>
          <div class="enq__chips" role="radiogroup">
            <label><input type="radio" name="logo" value="Da"><span>Da</span></label>
            <label><input type="radio" name="logo" value="Ne"><span>Ne</span></label>
            <label><input type="radio" name="logo" value="Še ne vem"><span>Še ne vem</span></label>
          </div>
          <div class="enq__grid">
            <label class="fld"><span>Rok dobave <em>(neobvezno)</em></span><input name="deadline" type="date"></label>
          </div>
        </div>

        <div class="enq__extra" data-for="bar">
          <div class="enq__grid">
            <label class="fld"><span>Datum dogodka</span><input name="eventDate" type="date"></label>
            <label class="fld"><span>Kraj dogodka</span><input name="place" placeholder="Npr. Ljubljana"></label>
          </div>
          <p class="enq__label">Število gostov</p>
          <div class="enq__chips" role="radiogroup">
            <label><input type="radio" name="guests" value="do 50"><span>do 50</span></label>
            <label><input type="radio" name="guests" value="50–150"><span>50–150</span></label>
            <label><input type="radio" name="guests" value="150–300"><span>150–300</span></label>
            <label><input type="radio" name="guests" value="300+"><span>300+</span></label>
          </div>
        </div>

        <label class="fld fld--full"><span>Sporočilo</span><textarea name="message" rows="3" placeholder="Povejte nam kaj več …"></textarea></label>
        <label class="chk"><input type="checkbox" name="consent" required><span>Strinjam se z <a href="zasebnost.html" target="_blank">varstvom osebnih podatkov</a>.</span></label>
        <p class="or-error enq__error" role="alert" hidden></p>
        <button class="btn btn--solid enq__submit" type="submit"><span>Pripravite povpraševanje</span></button>
        <p class="or-fine">Povpraševanje pripravimo kot e-poštno sporočilo, ki ga pošljete sami. Odgovorimo v enem delovnem dnevu.</p>
      </form>

      <div class="enq__done" hidden>
        <p class="eyebrow">Še en korak</p>
        <h2 class="enq__title">Povpraševanje je pripravljeno.</h2>
        <p class="or-done__num">Številka povpraševanja <strong data-num></strong></p>
        <p class="enq__lede"><strong>Povpraševanje še ni poslano.</strong> Gumb odpre vašo e-pošto z vsemi podatki; prejmemo ga, ko sporočilo pošljete. Odgovorimo v enem delovnem dnevu.</p>
        <div class="or-done__actions">
          <a class="btn btn--solid" data-mail href="#"><span>Pošljite povpraševanje po e-pošti</span></a>
          <button class="link" type="button" data-enq-close>Zapri</button>
        </div>
        <p class="or-fine">Če se e-pošta ne odpre, nam pišite na <a href="mailto:info@j3spirits.com">info@j3spirits.com</a> ali pokličite <a href="tel:+38631564271">031 564 271</a>.</p>
      </div>
    </div>`;

  const mount = () => document.body.appendChild(box);
  document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);

  const form = box.querySelector('.enq__form'), done = box.querySelector('.enq__done'), panel = box.querySelector('.enq__panel');
  const err = box.querySelector('.enq__error');
  let last = null, closeT;

  const showTopic = topic => {
    form.querySelector(`[name=topic][value="${topic}"]`).checked = true;
    box.querySelectorAll('.enq__extra').forEach(x => (x.hidden = x.dataset.for !== topic));
  };
  form.addEventListener('change', e => { if (e.target.name === 'topic') showTopic(e.target.value); });

  function open(topic, about) {
    clearTimeout(closeT);
    last = document.activeElement;
    form.hidden = false; done.hidden = true; err.hidden = true;
    showTopic(topic || 'gifts');
    // asked from a product without a price: name it in the message (never over the visitor's own text)
    const msg = form.message; if (!msg.value.trim() || msg.value === msg.dataset.auto) msg.value = msg.dataset.auto = about ? `${en() ? 'Enquiry about' : 'Zanima me'}: ${about}` : '';
    box.hidden = false;
    document.documentElement.classList.add('no-scroll');
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('is-open')));
    setTimeout(() => form.querySelector('[name=name]').focus({ preventScroll: true }), 350);
  }
  function close() {
    box.classList.remove('is-open');
    document.documentElement.classList.remove('no-scroll');
    closeT = setTimeout(() => { box.hidden = true; }, 450);
    last && last.focus && last.focus();
  }

  // every "Povpraševanje" mailto (Poslovna darila / Mobilna piksna) opens the modal
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="mailto:info@j3spirits.com?subject="]');
    if (a && !a.closest('.enq')) {
      const subj = decodeURIComponent(a.getAttribute('href').split('subject=')[1] || '');
      if (SUBJECT_TOPIC[subj]) { e.preventDefault(); return open(SUBJECT_TOPIC[subj]); }
      // any other subject is a prepared order / withdrawal e-mail: let it open the mail app
    }
    const q = e.target.closest('[data-open-enquiry]');
    if (q) { e.preventDefault(); open(q.dataset.openEnquiry, q.dataset.about); }
    if (!box.hidden && e.target.closest('[data-enq-close]')) close();
  });
  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the dialog
      const f = [...panel.querySelectorAll('button, a[href], input, textarea')].filter(x => !x.closest('[hidden]') && x.offsetParent);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // ---------------------------------------------------------------- validation + submit
  function check(el) {
    const m = T[en() ? 'en' : 'sl'], v = el.type === 'checkbox' ? el.checked : el.value.trim();
    let msg = '';
    if (el.required && !v) msg = el.name === 'consent' ? m.consent : m.req;
    else if (el.name === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)) msg = m.email;
    else if (el.name === 'phone' && v && v.replace(/\D/g, '').length < 8) msg = m.phone;
    const holder = el.closest('.fld, .chk');
    holder.classList.toggle('is-bad', !!msg);
    let hint = holder.querySelector('.fld__err');
    if (msg) { if (!hint) { hint = document.createElement('small'); hint.className = 'fld__err'; holder.appendChild(hint); } hint.textContent = msg; }
    else if (hint) hint.remove();
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  form.addEventListener('input', e => { if (e.target.closest('.is-bad')) check(e.target); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('input[required], textarea[required]')];
    const ok = fields.map(check).every(Boolean);
    err.hidden = ok; err.textContent = ok ? '' : T[en() ? 'en' : 'sl'].top;
    if (!ok) { form.querySelector('.is-bad input, .is-bad textarea')?.focus(); return; }
    const f = Object.fromEntries(new FormData(form));
    const topicName = { gifts: 'Naročilo za podjetje', bar: 'Mobilna piksna', other: 'Drugo' }[f.topic];
    const d = new Date(), num = `P-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const btn = form.querySelector('.enq__submit'); btn.disabled = true; btn.classList.add('is-busy');
    setTimeout(() => {
      btn.disabled = false; btn.classList.remove('is-busy');
      const body = [
        `Povpraševanje ${num}: ${topicName}`, '',
        `Ime: ${f.name}`, f.company ? `Podjetje: ${f.company}` : '', `E-pošta: ${f.email}`, `Telefon: ${f.phone}`,
        f.topic === 'gifts' ? [f.qty && `Količina: ${f.qty}`, f.logo && `Tisk logotipa: ${f.logo}`, f.deadline && `Rok dobave: ${f.deadline}`] : [],
        f.topic === 'bar' ? [f.eventDate && `Datum dogodka: ${f.eventDate}`, f.place && `Kraj: ${f.place}`, f.guests && `Gostje: ${f.guests}`] : [],
        f.message ? ['', f.message] : [],
      ].flat().filter(x => x !== '' && x !== undefined && x !== false).join('\n');
      done.querySelector('[data-num]').textContent = num;
      done.querySelector('[data-mail]').href = `mailto:info@j3spirits.com?subject=${encodeURIComponent(`Povpraševanje ${num}: ${topicName}`)}&body=${encodeURIComponent(body)}`;
      form.hidden = true; done.hidden = false; panel.scrollTop = 0;
      form.reset();
    }, 700);
  });
})();
