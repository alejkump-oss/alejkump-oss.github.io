/* J3 Spirits – preview cart. Everything stays in this browser (localStorage).
   Nothing is sent anywhere: there is no payment, no e-mail and no backend. */
(function () {
  'use strict';
  var KEY = 'j3cart';
  var root = document.documentElement;
  var BASE = root.getAttribute('data-base') || '/';
  var CATALOG = [];
  try { CATALOG = JSON.parse(document.getElementById('j3-catalog').textContent); } catch (e) { CATALOG = []; }
  var byslug = {};
  CATALOG.forEach(function (p) { byslug[p.slug] = p; });

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }
  function write(cart) {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* private mode: cart lives only in memory for this page */ }
    mem = cart;
    renderBadge();
  }
  var mem = read();
  function get() { var c = read(); return Object.keys(c).length ? c : mem; }

  function count(cart) { var n = 0; Object.keys(cart).forEach(function (k) { n += cart[k] | 0; }); return n; }
  function fmt(n) { return n.toFixed(2).replace('.', ',') + ' €'; }

  function renderBadge() {
    var n = count(get());
    var els = document.querySelectorAll('[data-cart-count]');
    for (var i = 0; i < els.length; i++) { els[i].textContent = String(n); els[i].hidden = n === 0; }
  }

  function add(slug, qty) {
    if (!byslug[slug]) return;
    var c = get(); c[slug] = (c[slug] | 0) + (qty || 1); write(c);
  }
  function setQty(slug, qty) {
    var c = get(); if (qty <= 0) delete c[slug]; else c[slug] = qty; write(c);
  }
  function clear() { write({}); }

  function lines() {
    var c = get(); var out = []; var total = 0;
    Object.keys(c).forEach(function (slug) {
      var p = byslug[slug]; if (!p) return;
      var sum = p.price * c[slug]; total += sum;
      out.push({ p: p, qty: c[slug], sum: sum });
    });
    return { lines: out, total: total };
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }

  function renderCart(el) {
    var d = lines();
    if (!d.lines.length) {
      // festive empty state (Christmas 2026-12): the seal, a quiet line, one way back to the collection
      el.innerHTML = '<div class="cart-empty"><span class="seal" aria-hidden="true"><b>J3</b></span>' +
        '<h2>Košarica je še <em>prazna</em></h2><p>Izberite steklenico ali darilni paket iz prazničnega izbora.</p>' +
        '<p><a class="btn btn-gold" href="' + BASE + 'izdelki/">Izberi darilo</a> <a class="btn btn-ghost" href="' + BASE + 'poslovna-darila/">Poslovna darila</a></p></div>';
      return;
    }
    var h = '<ul class="cart-list">';
    d.lines.forEach(function (l) {
      h += '<li class="cart-line" data-slug="' + esc(l.p.slug) + '">' +
        '<a class="cart-thumb" href="' + BASE + 'izdelki/' + esc(l.p.slug) + '/"><img src="' + BASE + 'img/' + esc(l.p.image) + '.webp" alt="" loading="lazy"></a>' +
        '<div class="cart-info"><a href="' + BASE + 'izdelki/' + esc(l.p.slug) + '/" class="cart-name">' + esc(l.p.name) + '</a><span class="cart-size">' + esc(l.p.size) + ' · ' + fmt(l.p.price) + '</span>' +
        '<div class="qty"><button type="button" data-dec aria-label="Manj">−</button><span data-qty>' + l.qty + '</span><button type="button" data-inc aria-label="Več">+</button>' +
        '<button type="button" class="link" data-remove>Odstrani</button></div></div>' +
        '<div class="cart-sum">' + fmt(l.sum) + '</div></li>';
    });
    h += '</ul><div class="cart-total"><span>Skupaj</span><strong>' + fmt(d.total) + '</strong></div>' +
      '<p class="muted small">Cene so informativne in prepisane s j3spirits.com. Plačilo in dostavo v predogledu ni mogoče opraviti.</p>' +
      '<p><a class="btn btn-brass" href="' + BASE + 'blagajna/">Na blagajno</a></p>';
    el.innerHTML = h;
  }

  function renderSummary(el) {
    var d = lines();
    if (!d.lines.length) { el.innerHTML = '<p class="empty">Košarica je prazna. <a href="' + BASE + 'izdelki/">V trgovino</a></p>'; return; }
    var h = '<ul class="sum-list">';
    d.lines.forEach(function (l) { h += '<li><span>' + l.qty + ' × ' + esc(l.p.name) + ' ' + esc(l.p.size) + '</span><span>' + fmt(l.sum) + '</span></li>'; });
    h += '</ul><div class="cart-total"><span>Skupaj</span><strong>' + fmt(d.total) + '</strong></div>';
    el.innerHTML = h;
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-add],[data-inc],[data-dec],[data-remove]') : null;
    if (!t) return;
    if (t.hasAttribute('data-add')) {
      ev.preventDefault();
      if (!byslug[t.getAttribute('data-add')]) return;   // unpriced product: not in the catalog, nothing is added
      add(t.getAttribute('data-add'), 1);
      var label = t.textContent; t.textContent = 'Dodano ✓'; t.classList.add('is-added');
      setTimeout(function () { t.textContent = label; t.classList.remove('is-added'); }, 1200);
      return;
    }
    var line = t.closest('[data-slug]'); if (!line) return;
    var slug = line.getAttribute('data-slug'); var c = get(); var q = c[slug] | 0;
    if (t.hasAttribute('data-inc')) setQty(slug, q + 1);
    else if (t.hasAttribute('data-dec')) setQty(slug, q - 1);
    else if (t.hasAttribute('data-remove')) setQty(slug, 0);
    var cartEl = document.getElementById('cart-root'); if (cartEl) renderCart(cartEl);
    var sumEl = document.getElementById('summary-root'); if (sumEl) renderSummary(sumEl);
  });

  document.addEventListener('DOMContentLoaded', function () {
    renderBadge();
    var cartEl = document.getElementById('cart-root'); if (cartEl) renderCart(cartEl);
    var sumEl = document.getElementById('summary-root'); if (sumEl) renderSummary(sumEl);

    var form = document.getElementById('checkout-form');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        if (!lines().lines.length) { alert('Košarica je prazna.'); return; }
        clear();
        form.hidden = true;
        var done = document.getElementById('order-done');
        if (done) { done.hidden = false; done.scrollIntoView({ block: 'start' }); }
        if (sumEl) sumEl.hidden = true;
      });
    }

    var inq = document.getElementById('inquiry-form');
    if (inq) {
      inq.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var note = document.getElementById('inquiry-note');
        if (note) { note.hidden = false; note.scrollIntoView({ block: 'nearest' }); }
      });
    }
  });

  window.J3Cart = { add: add, setQty: setQty, clear: clear, lines: lines };
})();
