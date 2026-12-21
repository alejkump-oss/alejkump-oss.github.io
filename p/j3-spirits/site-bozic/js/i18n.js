// SL / EN language switch.
// Slovenian is the source in the HTML and JS. In English mode we swap every text node and a few
// attributes through the dictionary in i18n-en.js — including content rendered later (cart, cards,
// product pages), via a MutationObserver. Switching back restores the stored originals. No reload.
(() => {
  const KEY = 'j3-lang';
  const EN = window.J3_EN || {};
  const root = document.documentElement;
  const ATTRS = ['alt', 'aria-label', 'title', 'placeholder'];
  let lang = 'sl';
  try { lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'sl'; } catch (e) { /* private mode */ }

  // ---------------------------------------------------------------- translate one string
  const PATTERNS = [
    [/^od (\d+),(\d{2}) €$/, (m, a, b) => `from €${a}.${b}`],
    [/^tudi (.+)$/, (m, x) => `also ${x.replace(/(\d+),(\d{2}) €/g, '€$1.$2')}`],
    [/^(\d+),(\d{2}) €$/, (m, a, b) => `€${a}.${b}`],
    [/^(\d+) (izdelek|izdelka|izdelki|izdelkov)$/, (m, n) => `${n} ${n === '1' ? 'item' : 'items'}`],
    [/^0,7 L$/, () => '0.7 L'],
    [/^Fotografija (\d+)$/, (m, n) => `Photo ${n}`],
    [/^Dodaj (.+)$/, (m, x) => `Add ${tr(x)}`],
    [/^(\d+),(\d+) % vol\.$/, (m, a, b) => `${a}.${b} % vol.`],
    [/^(.+) \| J3 Spirits$/, (m, x) => `${tr(x)} | J3 Spirits`],
    [/^(.+?) (3 × 100 ml|0,7 L|100 ml)$/, (m, x, s) => `${tr(x)} ${tr(s)}`],
  ];
  function tr(s) {
    if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s];
    for (const [re, f] of PATTERNS) { const m = s.match(re); if (m) { const r = f(...m); if (r !== s) return r; } }
    if (s.includes(' · ')) { // "Malina · 40 % vol." -> translate each part
      const parts = s.split(' · '), out = parts.map(tr);
      if (out.some((o, i) => o !== parts[i])) return out.join(' · ');
    }
    return s;
  }

  // ---------------------------------------------------------------- apply to the DOM
  const SL_TEXT = new WeakMap(), EN_TEXT = new WeakMap(), SL_ATTR = new WeakMap();
  const skip = el => !el || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(el.tagName) || el.closest('[data-no-i18n]');
  let busy = false;

  // The Slovenian source of each node is remembered. If the app later writes something that is
  // neither the source nor our translation of it, that new text becomes the source.
  function textNode(nd) {
    if (skip(nd.parentElement)) return;
    const cur = nd.nodeValue;
    if (!SL_TEXT.has(nd) || (cur !== SL_TEXT.get(nd) && cur !== EN_TEXT.get(nd))) SL_TEXT.set(nd, cur);
    const sl = SL_TEXT.get(nd), key = sl.replace(/\s+/g, ' ').trim();
    let next = sl;
    if (lang === 'en' && /[A-Za-zČŠŽčšž]/.test(key)) {
      const t = tr(key);
      if (t !== key) next = sl.match(/^\s*/)[0] + t + sl.match(/\s*$/)[0];
    }
    EN_TEXT.set(nd, next);
    if (cur !== next) nd.nodeValue = next;
  }
  function attrs(el) {
    // attributes (alt, placeholder…) are translated on textareas too; only their typed content is left alone
    if (!el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || el.closest('[data-no-i18n]')) return;
    let saved = SL_ATTR.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a);
      if (!saved) { saved = {}; SL_ATTR.set(el, saved); }
      if (!(a in saved) || (cur !== saved[a] && cur !== tr(saved[a].trim()))) saved[a] = cur;
      const want = lang === 'en' ? tr(saved[a].trim()) : saved[a];
      if (cur !== want) el.setAttribute(a, want);
    }
  }
  function walk(node) {
    if (node.nodeType === 3) return textNode(node);
    if (node.nodeType !== 1 || skip(node)) return;
    attrs(node);
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n; while ((n = w.nextNode())) n.nodeType === 3 ? textNode(n) : attrs(n);
  }
  let slTitle = document.title, slDesc = null;
  function head() {
    const m = document.querySelector('meta[name="description"]');
    if (m && slDesc === null) slDesc = m.content;
    if (lang === 'en') { document.title = tr(slTitle); if (m) m.content = tr(slDesc); }
    else { document.title = slTitle; if (m) m.content = slDesc; }
    root.lang = lang;
  }
  function applyAll() {
    busy = true;
    walk(document.body); head();
    busy = false;
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    root.classList.toggle('lang-en', lang === 'en');
    root.classList.add('i18n-on');
  }

  // pages set document.title themselves (product page): remember that as the new Slovenian title
  const titleEl = document.querySelector('title');
  new MutationObserver(() => {
    if (busy) return;
    if (document.title !== tr(slTitle) && document.title !== slTitle) { slTitle = document.title; if (lang === 'en') { busy = true; document.title = tr(slTitle); busy = false; } }
  }).observe(titleEl, { childList: true, characterData: true, subtree: true });

  // anything rendered later (cart, cards, product pages, hero copy swaps)
  new MutationObserver(muts => {
    if (busy) return;
    busy = true;
    for (const m of muts) {
      if (m.type === 'characterData') textNode(m.target);
      else if (m.type === 'attributes') attrs(m.target);
      else m.addedNodes.forEach(walk);
    }
    busy = false;
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  // ---------------------------------------------------------------- the SL / EN switch
  // Switching animates: a soft left-to-right sweep (View Transitions), a fade where that's unsupported,
  // instant with reduced motion.
  function setLang(l) {
    if (l === lang) return;
    const run = () => {
      lang = l;
      try { localStorage.setItem(KEY, l); } catch (e) { /* ignore */ }
      applyAll();
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return run();
    if (document.startViewTransition) {
      root.classList.add('lang-switching');
      const vt = document.startViewTransition(run);
      vt.finished.finally(() => root.classList.remove('lang-switching'));
      return;
    }
    const b = document.body;
    b.style.transition = 'opacity .35s ease, filter .35s ease'; b.style.opacity = '0'; b.style.filter = 'blur(4px)';
    setTimeout(() => {
      run(); b.style.opacity = '1'; b.style.filter = '';
      setTimeout(() => { b.style.transition = ''; b.style.opacity = ''; }, 400);
    }, 350);
  }
  function makeSwitch(cls) {
    const w = document.createElement('div');
    w.className = `lang ${cls}`; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Jezik / Language'); w.dataset.noI18n = '';
    w.innerHTML = '<button data-lang="sl" aria-pressed="false">SL</button><span aria-hidden="true">/</span><button data-lang="en" aria-pressed="false">EN</button>';
    w.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b && b.dataset.lang !== lang) setLang(b.dataset.lang); });
    return w;
  }
  const nav = document.querySelector('.nav');
  if (nav) {
    // keep the 3-column nav grid: [logo] [links] [language + cart]
    const end = document.createElement('div'); end.className = 'nav__end';
    const cart = nav.querySelector('.nav__cart'), toggle = nav.querySelector('.nav__toggle');
    end.appendChild(makeSwitch('lang--nav'));
    if (cart) end.appendChild(cart);
    if (toggle) end.appendChild(toggle);
    nav.appendChild(end);
  }
  const menu = document.getElementById('menu');
  if (menu) menu.appendChild(makeSwitch('lang--menu'));

  applyAll();
})();
