// Izdelek — one template for every product: izdelek.html?p=<id>&s=<size index>
import { CATEGORIES, PRODUCTS, eur, productUrl, isScene, shot3d, fullName, abvText, canBuy, priceText, CONDITIONS, PRODUCER, TBC } from './products.js';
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
  const name = fullName(p), buyable = p.variants.some(v => canBuy(v.sku));
  // 3D is the first view of every product and size (js/3d/viewer.js, loaded lazily). The picture of the model (or
  // the photo) stays on screen until the model is ready; no WebGL, Save-Data or an error = photos only.
  let use3d = !(navigator.connection && navigator.connection.saveData) && hasWebGL();
  let vi = Math.max(0, Math.min(Math.floor(+params.get('s')) || 0, p.variants.length - 1));
  let qty = 1;
  let view = use3d ? '3d' : 0; // '3d' or image index

  document.title = `${name} | J3 Spirits`;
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
        <div class="pdp__stage" tabindex="0" role="group" aria-label="3D prikaz izdelka. Vrtite ga s puščicama levo in desno."></div>
        <p class="pdp__hint" aria-hidden="true"><span>←</span> <b>Povlecite za vrtenje</b> <span>→</span></p>
      </div>
      <div class="pdp__thumbs" role="tablist" aria-label="Fotografije"></div>
    </div>

    <div class="pdp__info">
      <p class="crumbs"><a href="index.html">Domov</a><span aria-hidden="true">/</span><a href="trgovina.html">Trgovina</a><span aria-hidden="true">/</span><a href="trgovina.html#${cat.id}">${cat.name}</a></p>
      <p class="pdp__kind">${p.kind}</p>
      <h1 class="pdp__name">${p.name}${p.flavour ? ` <span>${p.flavour}</span>` : ''}${p.sub ? ` <span>${p.sub}</span>` : ''}</h1>
      <p class="card__note pdp__note"><i aria-hidden="true"></i>${p.note}${p.abv ? ` · ${abvText(p)}` : ''}</p>
      <p class="pdp__lede">${p.label}</p>
      ${p.id === 'zanj' || p.id === 'zanjo' ? '<p class="pdp__lede"><a href="trgovina.html#darila">Raje izberete svoje stekleničke? Sestavite darilo.</a></p>' : ''}

      <div class="pdp__buy">
        <p class="pdp__price${buyable ? '' : ' is-tbc'}" data-price></p>
        ${p.variants.length > 1 ? `
        <div class="pdp__field">
          <span class="pdp__label">Velikost</span>
          <div class="pdp__sizes" role="radiogroup" aria-label="Velikost">
            ${p.variants.map((v, i) => `<button role="radio" data-size="${i}">${v.size}<small>${priceText(v)}</small></button>`).join('')}
          </div>
        </div>` : `
        <div class="pdp__field"><span class="pdp__label">Velikost</span><span class="pdp__single">${p.variants[0].size}</span></div>`}
        ${buyable ? `<div class="pdp__row">
          <div class="qty qty--lg" aria-label="Količina">
            <button data-step="-1" aria-label="Manj">−</button><span data-qty>1</span><button data-step="1" aria-label="Več">+</button>
          </div>
          <button class="btn btn--solid pdp__add"><span>Dodaj v košarico</span></button>
        </div>` : `<div class="pdp__row">
          <button class="btn btn--solid pdp__ask" data-open-enquiry="other" data-about="${name} ${p.variants[0].size}"><span>Povpraševanje</span></button>
        </div>`}
        <ul class="pdp__promise">${CONDITIONS.map(c => `<li>${c}</li>`).join('')}</ul>
      </div>

      <div class="pdp__details">
        <details open>
          <summary>Podatki z etikete</summary>
          <dl class="pdp__facts">
            <div><dt>Ime</dt><dd>${p.name}${p.sub ? ` ${p.sub}` : ''}</dd></div>
            ${p.labelName ? `<div><dt>Napis na etiketi</dt><dd>${p.labelName}</dd></div>` : ''}
            <div><dt>Vrsta</dt><dd>${p.kindFact === null ? TBC : p.kind}</dd></div>
            <div><dt>Neto količina</dt><dd>${p.variants.map(v => v.size).join(' · ')}</dd></div>
            <div><dt>Alkohol</dt><dd>${abvText(p) || TBC}</dd></div>
            <div><dt>Alergeni</dt><dd>${p.allergens || TBC}</dd></div>
            <div><dt>Proizvajalec</dt><dd>${PRODUCER}</dd></div>
            <div><dt>Poreklo</dt><dd>${p.origin === null ? TBC : 'Slovenija'}</dd></div>
          </dl>
        </details>
        <details>
          <summary>Naročilo, plačilo in dostava</summary>
          <p>Izdelke dodate v košarico, vpišete podatke in naročilo pošljete po e-pošti, ki jo pripravi stran. Naročila potrdimo ročno, vsak dan med 7. in 21. uro; pogodba je sklenjena s potrditvijo. Spletnega plačila ni, način plačila dogovorimo ob potrditvi. Prevzem v Ljubljani ali dostava samo v Sloveniji; ob izročitvi preverimo osebni dokument, mlajšim od 18 let blaga ne izročimo.</p>
        </details>
        <details>
          <summary>Odstop od pogodbe (14 dni)</summary>
          <p>Od pogodbe lahko odstopite v 14 dneh od prevzema brez navedbe razloga: <a href="odstop.html">kliknite tukaj za odstop od pogodbe</a>. Izjema so izdelki, izdelani po vašem naročilu (tisk logotipa). Podrobnosti so v <a href="pogoji.html#c7">splošnih pogojih</a>.</p>
        </details>
        ${p.logo ? `<details><summary>Za podjetja</summary><p>Na leseno škatlo natisnemo logotip ali grafiko vašega podjetja. Pišite na <a href="mailto:info@j3spirits.com">info@j3spirits.com</a> ali pokličite <a href="tel:+38631564271">031 564 271</a>.</p></details>` : ''}
      </div>

      <p class="pdp__legal${p.warning ? ' pdp__legal--main' : ''}">${p.warning || 'Minister za zdravje opozarja: Uživanje alkohola lahko škoduje zdravju!'}</p>
    </div>`;

  const $ = s => root.querySelector(s);
  const main = $('.pdp__main'), thumbs = $('.pdp__thumbs'), loupe = $('.loupe'), stage = $('.pdp__stage');
  let [imgA, imgB] = root.querySelectorAll('.pdp__img');

  const PHOTO_CAPS = p.caps || (p.category === 'darila' ? ['Paket', 'Detajl', 'Detajl', 'Detajl'] : ['Spredaj', 'Zadaj', 'Profil', 'Detajl']);
  let CAPS = PHOTO_CAPS;
  const setCaps = () => { CAPS = [...p.variants[vi].images.filter(isScene).map(src => /-z\./.test(src) ? 'Na šanku zadaj' : 'Na šanku spredaj'), ...PHOTO_CAPS]; };
  function drawThumbs() {
    const v = p.variants[vi];
    setCaps();
    thumbs.innerHTML =
      (use3d ? `<button class="thumb thumb--3d" role="tab" data-view="3d" aria-selected="${view === '3d'}" aria-label="3D prikaz"><span class="thumb__box"><span>3D</span><img src="${shot3d(v.sku)}" alt="" data-opt></span><span class="thumb__cap">3D</span></button>` : '') +
      v.images.map((src, i) => `<button class="thumb${isScene(src) ? ' thumb--scene' : ''}" role="tab" data-view="${i}" aria-selected="${view === i}" aria-label="${CAPS[i] || 'Fotografija ' + (i + 1)}"><span class="thumb__box"><img src="${src}" alt="" loading="lazy"></span><span class="thumb__cap">${CAPS[i] || ''}</span></button>`).join('');
  }
  function setPhoto(src) {
    const v = p.variants[vi], alt = `${name} ${v.size}`;
    if (imgA.getAttribute('src') === src) { main.classList.toggle('is-scene', isScene(src)); imgA.alt = alt; wanted = src; return; }
    wanted = src;
    const pre = new Image(); // swap only when the file is really there
    pre.onload = () => {
      if (wanted !== src) return;
      main.classList.toggle('is-scene', isScene(src));
      if (!imgA.getAttribute('src')) { imgA.src = src; imgA.alt = alt; return; }
      imgB.src = src; imgB.alt = alt; imgB.classList.add('is-in'); imgB.removeAttribute('aria-hidden');
      imgA.classList.remove('is-in'); imgA.alt = ''; imgA.setAttribute('aria-hidden', 'true');
      [imgA, imgB] = [imgB, imgA];
    };
    pre.onerror = () => { if (wanted === src && src !== v.images[0]) setPhoto(v.images[0]); };
    pre.src = src;
  }
  let wanted = '';
  function show() {
    const v = p.variants[vi];
    // 3D chosen but the model still loads: its picture (or the photo) holds the place, then crossfades
    main.classList.toggle('is-3d', view === '3d' && ready === v.sku);
    setPhoto(view === '3d' ? shot3d(v.sku) : v.images[view] || v.images[0]);
    thumbs.querySelectorAll('.thumb').forEach(t => t.setAttribute('aria-selected', String(t.dataset.view === String(view))));
  }

  // ---------------------------------------------------------------- 3D view
  let viewer = null, ready = '', asked = '';
  function no3D() { // photos only from here on
    use3d = false; ready = ''; if (viewer) { try { viewer.dispose(); } catch (e) { /* already gone */ } viewer = null; }
    if (view === '3d') view = 0;
    drawThumbs(); show();
  }
  function load3D() {
    if (!use3d) return;
    const sku = p.variants[vi].sku; if (asked === sku) return;
    asked = sku;
    if (viewer) { viewer.set(sku); return; }
    import('./3d/viewer.js').then(({ has3D, mountViewer }) => {
      if (viewer || !use3d) return;
      asked = p.variants[vi].sku;
      if (!has3D(asked)) return no3D();
      viewer = mountViewer(stage, asked, {
        // two frames later the first picture is really painted
        onReady: s => requestAnimationFrame(() => requestAnimationFrame(() => { ready = s; show(); })),
        onError: no3D,
      });
    }).catch(e => { console.warn('3D ni na voljo', e); no3D(); });
  }
  stage.addEventListener('webglcontextlost', no3D, true);
  const used = () => main.classList.add('is-turned'); // the hint leaves after the first turn
  let down = null;
  stage.addEventListener('pointerdown', e => { down = e.clientX; });
  stage.addEventListener('pointermove', e => { if (down !== null && Math.abs(e.clientX - down) > 12) used(); });
  addEventListener('pointerup', () => { down = null; });
  stage.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d || !viewer) return;
    e.preventDefault(); viewer.step(d * 0.2); used();
  });

  function update() {
    const v = p.variants[vi];
    $('[data-price]').textContent = canBuy(v.sku) ? eur.format(v.price * qty) : priceText(v);
    root.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.size === vi)));
    if (buyable) $('[data-qty]').textContent = qty;
    history.replaceState(null, '', productUrl(p.id, vi));
  }

  // ---------------------------------------------------------------- loupe: a magnifier over the label
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const ZOOM = 2.6;
  const is3D = () => main.classList.contains('is-3d');
  function drawnRect(img) { // where object-fit actually draws the photo (contain; bar / 3D pictures: cover, 50% 80%)
    const r = img.getBoundingClientRect(), iw = img.naturalWidth || 900, ih = img.naturalHeight || 1200;
    const scene = main.classList.contains('is-scene'), k = Math[scene ? 'max' : 'min'](r.width / iw, r.height / ih), w = iw * k, h = ih * k;
    return { x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) * (scene ? 0.8 : 0.5), w, h };
  }
  main.addEventListener('pointermove', e => {
    if (!canHover || is3D()) { main.classList.remove('is-loupe'); return; }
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
  lb.className = 'lbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', name); lb.hidden = true;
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
      lbImg.src = imgs[lbI]; lbImg.alt = `${name}, ${CAPS[lbI] || ''}`;
      lb.querySelector('.lbox__count strong').textContent = pad2(lbI + 1);
      lb.querySelector('.lbox__count span').textContent = pad2(imgs.length);
      lb.querySelector('.lbox__cap').textContent = `${name} · ${CAPS[lbI] || ''}`;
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
    else if (e.key === 'Tab') { // keep focus inside the full-screen view
      const f = [...lb.querySelectorAll('button')], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
    else if (e.key === 'ArrowRight') lbShow(lbI + 1);
    else if (e.key === 'ArrowLeft') lbShow(lbI - 1);
  });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) lbShow(lbI + (dx < 0 ? 1 : -1)); sx = null; });
  main.addEventListener('click', e => {
    if (is3D()) return; // full screen and loupe are for the photos only
    lbOpen(typeof view === 'number' ? view : 0);
  });

  root.addEventListener('click', e => {
    const t = e.target.closest('.thumb');
    if (t) { view = t.dataset.view === '3d' ? '3d' : +t.dataset.view; show(); return; }
    const s = e.target.closest('[data-size]');
    if (s && +s.dataset.size !== vi) { vi = +s.dataset.size; if (view !== '3d') view = 0; drawThumbs(); show(); update(); load3D(); }
    const st = e.target.closest('[data-step]');
    if (st) { qty = Math.max(1, Math.min(48, qty + +st.dataset.step)); update(); }
    const a = e.target.closest('.pdp__add');
    if (a) {
      add(p.variants[vi].sku, qty);
      a.querySelector('span').textContent = 'Dodano';
      setTimeout(() => (a.querySelector('span').textContent = 'Dodaj v košarico'), 1600);
    }
  });

  // optional pictures (the 3D thumbnail) simply disappear when the file is missing
  thumbs.addEventListener('error', e => { if ('opt' in e.target.dataset) e.target.remove(); }, true);
  drawThumbs(); show(); update();
  if (document.readyState === 'complete') load3D(); else addEventListener('load', load3D, { once: true });

  // related: same category first, then the rest
  const others = PRODUCTS.filter(x => x.id !== p.id);
  const rel = [...others.filter(x => x.category === p.category), ...others.filter(x => x.category !== p.category)].slice(0, 4);
  const grid = document.getElementById('related');
  grid.innerHTML = rel.map(shopCard).join('');
  bindAdds(grid);
}

function hasWebGL() {
  try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; }
}
