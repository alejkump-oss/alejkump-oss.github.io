// Oštir Garage / Oštir Audio - zgodba v heroju (AK agencija, 6. 12. 2026).
// Kaj dela: med drsenjem po 380vh "tracku" (isti kot za video v scrub.js)
//   1. oranžna črta se nariše od naslova do treh točk (Moto servis, Audio, Kočevje · Šalka vas),
//   2. vsaka točka se prikaže, ko črta pride do nje, in v naslovu zasveti njena beseda
//      ("Servis," ob Moto servisu, "zvok" ob Audiu),
//   3. besedilo se rahlo premakne navzgor (paralaksa), namig "pomakni se navzdol" ugasne.
// Brez JS: naslov, besedilo in vse tri točke so vidne, črta je narisana v celoti.
// Umirjen način (gumb "Zmanjšaj gibanje", scrub.js shrani ak-calm=1): nič ne drsi,
//   vse je prikazano, track ni pripet.
// Matic: besedilo točk urejaš v index.html (<ol class="story">); tukaj ni besedila.
(function () {
  var stage = document.querySelector('.hero');
  var track = document.querySelector('.hero-track');
  if (!stage || !track) return;
  var story = stage.querySelector('.story');
  var nodes = [].slice.call(stage.querySelectorAll('[data-node]'));
  var wire = stage.querySelector('.wire');
  var path = wire && wire.querySelector('path');
  var h1 = stage.querySelector('h1');
  var copy = stage.querySelector('.copy');
  var hint = stage.querySelector('[data-hint]');
  var q = new URLSearchParams(location.search);
  var DEBUG = q.get('debug') === '1';
  var state = { p: 0, path: 0, lit: 0 };
  window.__story = state;
  // pri katerem deležu risanja (0..1) zasveti posamezna točka: 1. pri 0.4, 2. pri 0.7, 3. na koncu
  var STOPS = [0.4, 0.7, 1.0];

  // ----- umirjen način: vse vidno, nič pripetega -----
  var calm = false;
  try { calm = localStorage.getItem('ak-calm') === '1'; } catch (e) {}
  if (calm) {
    track.classList.add('calm');
    nodes.forEach(function (n) { n.classList.add('on'); });
    stage.classList.add('c1', 'c2', 'c3');
    if (hint) hint.classList.add('off');
    buildPath();
    if (path) { path.style.strokeDasharray = ''; path.style.strokeDashoffset = ''; }
    addEventListener('resize', debounce(buildPath, 120));
    return;
  }

  // ----- črta med točkami: izračunana iz položajev točk, zato drži na vsaki širini -----
  var total = 0, marks = [];   // marks[i] = delež dolžine črte, kjer je točka i
  function buildPath() {
    if (!path || !story || !nodes.length) return;
    var sr = story.getBoundingClientRect();
    var pts = [];
    // začetek: pod naslovom, v stolpcu pik
    var hr = h1.getBoundingClientRect();
    var first = nodes[0].getBoundingClientRect();
    var dotX = first.left - sr.left - 24;            // sredina pike (::before: left -30px, širina 12)
    pts.push([dotX, hr.bottom - sr.top + 6]);
    nodes.forEach(function (n) {
      var r = n.getBoundingClientRect();
      pts.push([r.left - sr.left - 24, r.top - sr.top + 0.55 * parseFloat(getComputedStyle(n).fontSize) + 6]);
    });
    // zaobljeni vogali: navpično, nato poševno do zamaknjene pike
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    var lens = [0], acc = 0;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i];
      var dx = b[0] - a[0], dy = b[1] - a[1];
      if (Math.abs(dx) < 1) { d += ' L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); acc += Math.abs(dy); }
      else {
        // navzdol do višine 18 px nad ciljem, nato kratka krivulja v stran
        var y1 = b[1] - 26;
        d += ' L' + a[0].toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + a[0].toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
        acc += Math.abs(y1 - a[1]) + Math.sqrt(dx * dx + 26 * 26);
      }
      lens.push(acc);
    }
    path.setAttribute('d', d);
    wire.setAttribute('viewBox', '0 0 ' + Math.max(1, sr.width).toFixed(0) + ' ' + Math.max(1, sr.height).toFixed(0));
    wire.setAttribute('preserveAspectRatio', 'none');
    total = path.getTotalLength();
    marks = lens.map(function (l) { return acc ? l / acc : 0; }).slice(1);   // delež dolžine črte pri vsaki točki
    path.style.strokeDasharray = total + ' ' + total;
    draw(state.path);
  }
  // f (0..1) -> delež narisane črte; točke so razporejene po STOPS,
  // ne glede na to, kako dolg je prvi odsek (na telefonu je naslov višji)
  function pathFrac(f) {
    if (!marks.length) return f;
    var prevF = 0, prevL = 0;
    for (var i = 0; i < marks.length; i++) {
      var sf = STOPS[i] || 1, sl = marks[i];
      if (f <= sf) return prevL + (sl - prevL) * ((f - prevF) / (sf - prevF || 1));
      prevF = sf; prevL = sl;
    }
    return 1;
  }
  function draw(f) {
    if (!path || !total) return;
    path.style.strokeDashoffset = (total * (1 - pathFrac(f))).toFixed(1);
  }

  // ----- napredek po tracku (isti izračun kot v scrub.js) -----
  function progress() {
    var r = track.getBoundingClientRect();
    var t = r.height - innerHeight;
    return t <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / t));
  }
  var ease = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); };
  var lastLit = -1, lastP = -1;
  function tick() {
    var p = progress();
    if (p !== lastP) {
      lastP = p; state.p = p;
      // črta se riše od 8 % do 78 % tracka; zadnjih 22 % je "pristanek"
      var f = ease((p - 0.08) / 0.70);
      state.path = f; draw(f);
      // točke zasvetijo, ko črta pride do njih
      var lit = 0;
      for (var i = 0; i < marks.length; i++) if (f >= (STOPS[i] || 1) - 0.01) lit = i + 1;
      if (lit !== lastLit) {
        lastLit = lit; state.lit = lit;
        nodes.forEach(function (n, i) { n.classList.toggle('on', i < lit); });
        stage.classList.toggle('c1', lit >= 1);
        stage.classList.toggle('c2', lit >= 2);
        stage.classList.toggle('c3', lit >= 3);
        if (hint) hint.classList.toggle('off', p > 0.04);
      }
      // rahla paralaksa besedila (namizje bolj, telefon manj)
      copy.style.transform = 'translate3d(0,' + (-(innerWidth >= 900 ? 36 : 14) * p).toFixed(1) + 'px,0)';
    }
    requestAnimationFrame(tick);
  }

  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
  buildPath();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildPath);   // širine besed po pisavah
  addEventListener('load', buildPath);
  addEventListener('resize', debounce(buildPath, 120));
  requestAnimationFrame(tick);

  if (DEBUG) {
    var el = document.createElement('pre');
    el.className = 'debug';
    el.style.bottom = 'auto'; el.style.top = innerWidth >= 900 ? '72px' : '176px';   // pod izpisom scrub.js
    document.body.appendChild(el);
    setInterval(function () {
      el.textContent = 'story p ' + state.p.toFixed(3) + ' path ' + state.path.toFixed(2) + ' lit ' + state.lit + '/' + nodes.length;
    }, 250);
  }
})();
