// Izdelek — one template for every product: izdelek.html?p=<id>&s=<size index>
import { CATEGORIES, PRODUCTS, eur, productUrl, isScene, CONDITIONS, PRODUCER, TBC } from './products.js';
import { shopCard, bindAdds } from './ui.js';
import { add } from './cart.js';

const root = document.getElementById('product');
const params = new URLSearchParams(location.search);
const p = PRODUCTS.find(x => x.id === params.get('p'));

if (!p) {
  document.title = 'Ni najdeno | J3 Spirits';
  root.innerHTML = `
    <div class="pdp__missing">
      <h1 class="page-title">Ni najdeno</h1>
      <p>Tega izdelka ni v naši ponudbi.</p>
      <a class="btn" href="trgovina.html"><span>V trgovino</span></a>
    </div>`;
  document.querySelector('.related').hidden = true;
} else {
  render();
}

function render() {
  const cat = CATEGORIES.find(c => c.id === p.category);
  // 3D on the product page is OFF for now (the user, 2026-12-09): the bar render is the first view.
  // To bring it back: SHOW_3D = true here + restore the modulepreloads in izdelek.html.
  const SHOW_3D = false;
  const has3D = SHOW_3D && ['classic', 'ruby', 'azure', 'amber'].includes(p.id);
  if (has3D) { // fetch the label textures right away, in parallel with the 3D code
    for (const f of ['front', 'back', 'front-mr', 'back-mr']) {
      const l = document.createElement('link'); l.rel = 'preload'; l.as = 'image'; l.href = `assets/img/label-${p.id}-${f}.png?v=vec1`; document.head.appendChild(l);
    }
  }
  let vi = Math.min(+params.get('s') || 0, p.variants.length - 1);
  let qty = 1;
  let view = has3D ? '3d' : 0; // '3d' or image index

  document.title = `${p.name} | J3 Spirits`;
  root.style.setProperty('--tint', p.tint);
  root.dataset.name = p.name.replace('J3GIN ', '').replace('J3 ', '');   // giant outlined name in the background
  if (p.category === 'darila') root.dataset.wide = '';

  root.innerHTML = `
    <div class="pdp__gallery">
      <div class="pdp__main">
        <span class="pdp__wall" aria-hidden="true"><i class="pdp__emboss"></i></span>
        <img class="pdp__img is-in" alt="" width="900" height="1200">
        <img class="pdp__img" alt="" width="900" height="1200" aria-hidden="true">
        <span class="pdp__light" aria-hidden="true"></span>
        <span class="loupe" aria-hidden="true"></span>
        <button class="pdp__zoom" type="button" aria-label="Celozaslonski ogled">Povečaj</button>
        ${p.badge ? `<span class="card__badge">${p.badge}</span>` : ''}
        ${has3D ? `<div class="pdp__stage" id="stage" data-mode="product" data-bottle="${p.id}" aria-hidden="true"></div>
                   <p class="pdp__hint">Povleci za vrtenje</p>` : ''}
      </div>
      <div class="pdp__thumbs" role="tablist" aria-label="Fotografije"></div>
    </div>

    <div class="pdp__info">
      <p class="crumbs"><a href="index.html">Domov</a><span aria-hidden="true">/</span><a href="trgovina.html">Trgovina</a><span aria-hidden="true">/</span><a href="trgovina.html#${cat.id}">${cat.name}</a></p>
      <p class="pdp__kind">${p.kind}</p>
      <h1 class="pdp__name">${p.name}${p.sub ? ` <span>${p.sub}</span>` : ''}</h1>
      <p class="card__note pdp__note"><i aria-hidden="true"></i>${p.note}${p.abv ? ` · ${p.abv} % vol.` : ''}</p>
      <p class="pdp__lede">${p.label}</p>

      <div class="pdp__buy">
        <p class="pdp__price" data-price></p>
        ${p.variants.length > 1 ? `
        <div class="pdp__field">
          <span class="pdp__label">Velikost</span>
          <div class="pdp__sizes" role="radiogroup" aria-label="Velikost">
            ${p.variants.map((v, i) => `<button role="radio" data-size="${i}">${v.size}<small>${eur.format(v.price)}</small></button>`).join('')}
          </div>
        </div>` : `
        <div class="pdp__field"><span class="pdp__label">Velikost</span><span class="pdp__single">${p.variants[0].size}</span></div>`}
        <div class="pdp__row">
          <div class="qty qty--lg" aria-label="Količina">
            <button data-step="-1" aria-label="Manj">−</button><span data-qty>1</span><button data-step="1" aria-label="Več">+</button>
          </div>
          <button class="btn btn--solid pdp__add"><span>Dodaj v košarico</span></button>
        </div>
        <ul class="pdp__promise">${CONDITIONS.map(c => `<li>${c}</li>`).join('')}</ul>
      </div>

      <div class="pdp__details">
        <details open>
          <summary>Podatki z etikete</summary>
          <dl class="pdp__facts">
            <div><dt>Ime</dt><dd>${p.name}${p.sub ? ` ${p.sub}` : ''}</dd></div>
            <div><dt>Vrsta</dt><dd>${p.kind}</dd></div>
            <div><dt>Neto količina</dt><dd>${p.variants.map(v => v.size).join(' · ')}</dd></div>
            <div><dt>Alkohol</dt><dd>${p.abv ? `${p.abv} % vol.` : TBC}</dd></div>
            <div><dt>Alergeni</dt><dd>${p.allergens || TBC}</dd></div>
            <div><dt>Proizvajalec</dt><dd>${PRODUCER}</dd></div>
            <div><dt>Poreklo</dt><dd>Slovenija</dd></div>
          </dl>
        </details>
        <details>
          <summary>Naročilo, plačilo in dostava</summary>
          <p>Izdelke dodate v košarico in oddate naročilo z gumbom »Naročilo z obveznostjo plačila«. Naročila potrdimo ročno, vsak dan med 7. in 21. uro; pogodba je sklenjena s potrditvijo. Plačilo s kartico, Apple Pay ali Flik. Prevzem v Ljubljani ali dostava samo v Sloveniji; ob izročitvi preverimo osebni dokument, mlajšim od 18 let blaga ne izročimo.</p>
        </details>
        <details>
          <summary>Odstop od pogodbe (14 dni)</summary>
          <p>Od pogodbe lahko odstopite v 14 dneh od prevzema brez navedbe razloga: <a href="odstop.html">kliknite tukaj za odstop od pogodbe</a>. Izjema so izdelki, izdelani po vašem naročilu (tisk logotipa). Podrobnosti so v <a href="pogoji.html#c7">splošnih pogojih</a>.</p>
        </details>
        ${p.logo ? `<details><summary>Za podjetja</summary><p>Na leseno škatlo natisnemo logotip ali grafiko vašega podjetja. Pišite na <a href="mailto:info@j3spirits.com">info@j3spirits.com</a> ali pokličite <a href="tel:+38631564271">031 564 271</a>.</p></details>` : ''}
      </div>

      <p class="pdp__legal">Minister za zdravje opozarja: Uživanje alkohola lahko škoduje zdravju!</p>
    </div>`;

  const $ = s => root.querySelector(s);
  const main = $('.pdp__main'), thumbs = $('.pdp__thumbs'), loupe = $('.loupe');
  let [imgA, imgB] = root.querySelectorAll('.pdp__img');
  let threeLoaded = false;

  const PHOTO_CAPS = p.category === 'darila' ? ['Paket', 'Detajl', 'Detajl', 'Detajl'] : ['Spredaj', 'Zadaj', 'Profil', 'Detajl'];
  let CAPS = PHOTO_CAPS;
  const setCaps = () => { CAPS = isScene(p.variants[vi].images[0]) ? ['Na šanku', ...PHOTO_CAPS] : PHOTO_CAPS; };
  function drawThumbs() {
    const v = p.variants[vi];
    setCaps();
    thumbs.innerHTML =
      (has3D ? `<button class="thumb thumb--3d" role="tab" data-view="3d" aria-selected="${view === '3d'}"><span class="thumb__box"><span>3D</span></span><span class="thumb__cap">3D</span></button>` : '') +
      v.images.map((src, i) => `<button class="thumb${isScene(src) ? ' thumb--scene' : ''}" role="tab" data-view="${i}" aria-selected="${view === i}" aria-label="${CAPS[i] || 'Fotografija ' + (i + 1)}"><span class="thumb__box"><img src="${src}" alt="" loading="lazy"></span><span class="thumb__cap">${CAPS[i] || ''}</span></button>`).join('');
  }
  function show() {
    const v = p.variants[vi];
    const is3d = view === '3d';
    main.classList.toggle('is-3d', is3d);
    if (!is3d) {
      const src = v.images[view] || v.images[0];
      main.classList.toggle('is-scene', isScene(src));
      if (!imgA.getAttribute('src')) { imgA.src = src; imgA.alt = `${p.name} ${v.size}`; }
      else if (imgA.getAttribute('src') !== src) {
        imgB.onload = () => {
          imgB.classList.add('is-in'); imgA.classList.remove('is-in');
          imgB.alt = `${p.name} ${v.size}`; imgA.alt = ''; imgA.setAttribute('aria-hidden', 'true'); imgB.removeAttribute('aria-hidden');
          [imgA, imgB] = [imgB, imgA];
        };
        imgB.src = src;
      }
    } else if (!threeLoaded) {
      threeLoaded = true;
      import('./hero.js').catch(() => { view = 0; show(); drawThumbs(); });
    }
    thumbs.querySelectorAll('.thumb').forEach(t => t.setAttribute('aria-selected', String(t.dataset.view === String(view))));
  }
  function update() {
    const v = p.variants[vi];
    $('[data-price]').textContent = eur.format(v.price * qty);
    root.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.size === vi)));
    $('[data-qty]').textContent = qty;
    history.replaceState(null, '', productUrl(p.id, vi));
  }

  // ---------------------------------------------------------------- loupe: a magnifier over the label
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const ZOOM = 2.6;
  function drawnRect(img) { // where object-fit: contain actually draws the photo
    const r = img.getBoundingClientRect(), iw = img.naturalWidth || 900, ih = img.naturalHeight || 1200;
    const k = Math.min(r.width / iw, r.height / ih), w = iw * k, h = ih * k;
    return { x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) / 2, w, h };
  }
  main.addEventListener('pointermove', e => {
    if (!canHover || view === '3d') return;
    const d = drawnRect(imgA), mr = main.getBoundingClientRect();
    const u = (e.clientX - d.x) / d.w, vv = (e.clientY - d.y) / d.h;
    if (u < 0 || u > 1 || vv < 0 || vv > 1) { main.classList.remove('is-loupe'); return; }
    const L = loupe.offsetWidth || 220;
    loupe.style.backgroundImage = `url("${imgA.currentSrc || imgA.src}")`;
    loupe.style.backgroundSize = `${d.w * ZOOM}px ${d.h * ZOOM}px`;
    loupe.style.backgroundPosition = `${L / 2 - u * d.w * ZOOM}px ${L / 2 - vv * d.h * ZOOM}px`;
    loupe.style.transform = `translate(${e.clientX - mr.left - L / 2}px, ${e.clientY - mr.top - L / 2}px)`;
    main.classList.add('is-loupe');
  });
  main.addEventListener('pointerleave', () => main.classList.remove('is-loupe'));

  // ---------------------------------------------------------------- full-screen viewer
  const lb = document.createElement('div');
  lb.className = 'lbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', p.name); lb.hidden = true;
  lb.innerHTML = `
    <div class="lbox__stage" style="--tint:${p.tint}"><img class="lbox__img" alt=""></div>
    <div class="lbox__bar">
      <p class="lbox__count"><strong></strong> / <span></span></p>
      <p class="lbox__cap"></p>
      <div class="lbox__nav"><button data-lb="-1" aria-label="Prejšnja">←</button><button data-lb="1" aria-label="Naslednja">→</button></div>
    </div>
    <button class="lbox__close" aria-label="Zapri"><span></span><span></span></button>`;
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('.lbox__img');
  let lbI = 0, lbLast = null;
  const pad2 = n => String(n).padStart(2, '0');
  function lbShow(i) {
    const imgs = p.variants[vi].images;
    lbI = (i + imgs.length) % imgs.length;
    lb.classList.add('is-swap');
    setTimeout(() => {
      lbImg.src = imgs[lbI]; lbImg.alt = `${p.name}, ${CAPS[lbI] || ''}`;
      lb.querySelector('.lbox__count strong').textContent = pad2(lbI + 1);
      lb.querySelector('.lbox__count span').textContent = pad2(imgs.length);
      lb.querySelector('.lbox__cap').textContent = `${p.name} · ${CAPS[lbI] || ''}`;
      lb.classList.remove('is-swap');
    }, lb.hidden ? 0 : 220);
  }
  function lbOpen(i) {
    lbLast = document.activeElement; lb.hidden = false; lbShow(i);
    document.documentElement.classList.add('no-scroll');
    requestAnimationFrame(() => lb.classList.add('is-open'));
    lb.querySelector('.lbox__close').focus();
  }
  function lbClose() {
    lb.classList.remove('is-open'); document.documentElement.classList.remove('no-scroll');
    setTimeout(() => { lb.hidden = true; }, 450); lbLast && lbLast.focus && lbLast.focus();
  }
  lb.addEventListener('click', e => {
    const n = e.target.closest('[data-lb]');
    if (n) return lbShow(lbI + +n.dataset.lb);
    if (e.target.closest('.lbox__close') || e.target === lb || e.target.classList.contains('lbox__stage')) lbClose();
  });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbClose();
    else if (e.key === 'ArrowRight') lbShow(lbI + 1);
    else if (e.key === 'ArrowLeft') lbShow(lbI - 1);
  });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) lbShow(lbI + (dx < 0 ? 1 : -1)); sx = null; });
  main.addEventListener('click', e => {
    if (view === '3d' || e.target.closest('.pdp__stage')) return;
    lbOpen(typeof view === 'number' ? view : 0);
  });

  root.addEventListener('click', e => {
    const t = e.target.closest('.thumb');
    if (t) { view = t.dataset.view === '3d' ? '3d' : +t.dataset.view; show(); }
    const s = e.target.closest('[data-size]');
    if (s && +s.dataset.size !== vi) { vi = +s.dataset.size; if (view !== '3d') view = 0; drawThumbs(); show(); update(); }
    const st = e.target.closest('[data-step]');
    if (st) { qty = Math.max(1, Math.min(48, qty + +st.dataset.step)); update(); }
    const a = e.target.closest('.pdp__add');
    if (a) {
      add(p.variants[vi].sku, qty);
      a.querySelector('span').textContent = 'Dodano';
      setTimeout(() => (a.querySelector('span').textContent = 'Dodaj v košarico'), 1600);
    }
  });

  if (has3D && vi !== 0) view = 0; // the 3D model is the 0,7 L bottle
  drawThumbs(); show(); update();

  // related: same category first, then the rest
  const others = PRODUCTS.filter(x => x.id !== p.id);
  const rel = [...others.filter(x => x.category === p.category), ...others.filter(x => x.category !== p.category)].slice(0, 4);
  const grid = document.getElementById('related');
  grid.innerHTML = rel.map(shopCard).join('');
  bindAdds(grid);
}
