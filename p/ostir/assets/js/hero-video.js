// Oštir Garage / Oštir Audio - video v heroju (AK agencija, 6. 12. 2026, zvečer).
// Lastnik: "naj se video kar sam predvaja". Video se predvaja sam, brez zvoka, v neskončni
// zanki (zanka je gladka, ker je v datoteki konec prelit v začetek). Ni več odvisen od drsenja;
// zgodba besedila ob drsenju je v hero-story.js.
// - Če brskalnik blokira samodejno predvajanje (Instagram, Low Power Mode): ostane poster,
//   ob prvem dotiku, drsenju ali kliku poskusimo play() znova.
// - Umirjen način (gumb "Zmanjšaj gibanje", localStorage ak-calm=1): video se ne predvaja sam,
//   poster + gumb "Predvajaj video", ki ga zažene ali ustavi. Vsebina je v vseh načinih enaka.
// - ?debug=1 pokaže stanje spodaj levo (način, ali teče, čas, poskusi, UA).
(function () {
  var q = new URLSearchParams(location.search);
  var DEBUG = q.get('debug') === '1';
  var stage = document.querySelector('.hero');
  var video = stage && stage.querySelector('video');
  if (!stage || !video) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; // samo za izpis, ne odloča
  var calm = false;
  try { calm = localStorage.getItem('ak-calm') === '1'; } catch (e) {}
  var state = { mode: calm ? 'calm' : 'autoplay', playing: false, blocked: false, retries: 0, resumes: 0, t: 0, reduce: reduce, calm: calm };
  window.__video = state;

  // gumb "Zmanjšaj gibanje" / "Vklopi gibanje"
  var toggle = document.querySelector('[data-calm-toggle]');
  if (toggle) {
    toggle.textContent = calm ? 'Vklopi gibanje' : 'Zmanjšaj gibanje';
    toggle.setAttribute('aria-pressed', String(calm));
    toggle.addEventListener('click', function () {
      try { localStorage.setItem('ak-calm', calm ? '0' : '1'); } catch (e) {}
      location.reload();
    });
  }

  video.addEventListener('playing', function () { state.playing = true; state.blocked = false; video.classList.add('playing'); });
  video.addEventListener('pause', function () {
    // Nekateri WebKiti (iPhone) se kljub atributu loop na koncu zanke ustavijo s 'pause':
    // v samodejnem načinu takoj nadaljujemo in razred .playing ostane, da poster ne utripne.
    if (state.mode === 'autoplay' && !document.hidden && state.playing) { state.resumes++; return tryPlay(true); }
    state.playing = false; video.classList.remove('playing');
  });
  video.addEventListener('ended', function () { if (state.mode === 'autoplay') { video.currentTime = 0; tryPlay(true); } });
  video.addEventListener('timeupdate', function () { state.t = video.currentTime; });

  function tryPlay(resume) {
    var p = video.play();
    if (p && p.then) p.then(function () { state.blocked = false; }, function () {
      state.blocked = true;
      if (resume) { state.playing = false; video.classList.remove('playing'); }   // nadaljevanje ni uspelo: pokaži poster
    });
  }

  if (calm) {
    stage.classList.add('is-calm');
    video.removeAttribute('autoplay');
    video.pause();
    var btn = stage.querySelector('[data-play]');
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        if (video.paused) { tryPlay(); btn.textContent = 'Ustavi video'; }
        else { video.pause(); btn.textContent = 'Predvajaj video'; }
      });
    }
  } else {
    stage.classList.add('is-auto');
    tryPlay();
    // Instagram / Low Power Mode: play() uspe šele ob uporabnikovi gesti
    var retry = function () {
      if (!video.paused) return;
      state.retries++;
      tryPlay();
      if (state.retries >= 8) ['touchstart', 'touchend', 'scroll', 'click', 'keydown'].forEach(function (ev) { removeEventListener(ev, retry); });
    };
    ['touchstart', 'touchend', 'scroll', 'click', 'keydown'].forEach(function (ev) { addEventListener(ev, retry, { passive: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && video.paused) tryPlay(); });
  }

  if (DEBUG) {
    var el = document.createElement('pre');
    el.className = 'debug';
    document.body.appendChild(el);
    setInterval(function () {
      el.textContent = 'video ' + state.mode + (state.playing ? ' PLAYING' : (state.blocked ? ' BLOCKED' : ' paused')) +
        '\nt ' + state.t.toFixed(2) + ' s  retries ' + state.retries + '  resumes ' + state.resumes + '  src ' + (video.currentSrc || '').split('/').pop() +
        '\nreduce ' + reduce + ' calm ' + calm + '\nUA ' + navigator.userAgent.slice(0, 60);
    }, 250);
  }
})();
