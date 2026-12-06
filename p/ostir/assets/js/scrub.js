// AK agencija - scroll-scrubbed hero (academy-lab, 5. 12. 2026). Our own code.
// Mode "video": scroll sets video.currentTime, guarded so a new seek is never
//   issued while the previous one is still running (the cause of the stutter).
// Mode "frames": a JPEG sequence is drawn to a canvas (iPhone-safe fallback).
// Motion: FULL by default on every device, also with prefers-reduced-motion on
//   (owner decision 5. 12. 2026). Calm mode only through the visible
//   "Zmanjšaj gibanje" toggle, remembered in localStorage; calm = poster stays +
//   a play button for the calm loop. Content is identical in every mode.
// ?mode=video|frames forces a mode, ?debug=1 shows a state overlay.
(function () {
  const q = new URLSearchParams(location.search);
  const DEBUG = q.get('debug') === '1';
  const stage = document.querySelector('[data-scrub]');
  if (!stage) return;
  const track = stage.closest('[data-scrub-track]') || stage.parentElement;
  const video = stage.querySelector('video');
  const canvas = stage.querySelector('canvas');
  const FRAMES = Number(stage.dataset.frames || 0);
  const framePath = (i) => stage.dataset.framePattern.replace('###', String(i + 1).padStart(3, '0'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; // reported only, never gates
  let calm = false;
  try { calm = localStorage.getItem('ak-calm') === '1'; } catch (e) {}
  const state = { mode: 'none', seeks: 0, skipped: 0, seekMs: [], progress: 0, reduce, calm };
  const toggle = document.querySelector('[data-calm-toggle]');
  if (toggle) {
    toggle.textContent = calm ? 'Vklopi gibanje' : 'Zmanjšaj gibanje';
    toggle.setAttribute('aria-pressed', String(calm));
    toggle.addEventListener('click', () => {
      try { localStorage.setItem('ak-calm', calm ? '0' : '1'); } catch (e) {}
      location.reload();
    });
  }

  // 0..1 progress of the pinned track
  function progress() {
    const r = track.getBoundingClientRect();
    const total = r.height - innerHeight;
    return total <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / total));
  }

  // ---------- calm mode (user toggle only): poster + optional calm playback ----------
  if (calm) {
    state.mode = 'calm';
    stage.classList.add('is-calm');
    const btn = stage.querySelector('[data-play]');
    if (btn && video) {
      btn.hidden = false;
      btn.addEventListener('click', () => {
        if (video.paused) { video.loop = true; video.play(); btn.textContent = 'Ustavi video'; }
        else { video.pause(); btn.textContent = 'Predvajaj video'; }
      });
    }
    return debugOverlay();
  }

  // ---------- mode A: guarded video seeking ----------
  function startVideo() {
    state.mode = 'video';
    stage.classList.add('is-video');
    let busy = false, want = 0, t0 = 0, asked = 0, stuck = 0;
    video.pause();
    video.addEventListener('seeked', () => {
      busy = false;
      state.seekMs.push(performance.now() - t0);
      if (state.seekMs.length > 30) state.seekMs.shift();
      // the seek "finished" but the frame did not move (codec cannot seek, e.g.
      // a browser build without H.264): after 6 such seeks, use the frames
      stuck = Math.abs(video.currentTime - asked) > 0.25 ? stuck + 1 : 0;
      state.stuck = stuck;
      if (stuck >= 6 && FRAMES && !q.get('mode')) return switchToFrames();
      // a seek that takes too long on this device -> switch to frames
      if (state.seekMs.length >= 8 && FRAMES && avg(state.seekMs) > 140 && !q.get('mode')) switchToFrames();
    });
    function tick() {
      if (state.mode !== 'video') return;
      state.progress = progress();
      want = state.progress * (video.duration - 0.05);
      if (!busy && Math.abs(video.currentTime - want) > 1 / 30) {
        busy = true; t0 = performance.now(); state.seeks++; asked = want;
        video.currentTime = want;           // the only place we seek
      } else if (busy) {
        state.skipped++;
        // a seek that never reports back counts as stuck, so we never hang
        if (performance.now() - t0 > 1000) { busy = false; stuck++; state.stuck = stuck; if (stuck >= 6 && FRAMES && !q.get('mode')) return switchToFrames(); }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ---------- mode B: canvas frame sequence ----------
  function startFrames() {
    state.mode = 'frames';
    stage.classList.remove('is-video');
    stage.classList.add('is-frames');
    const ctx = canvas.getContext('2d');
    const imgs = new Array(FRAMES);
    let drawn = -1;
    // load first frame now, the rest in the background, in order
    function load(i) {
      return new Promise((res) => {
        const im = new Image();
        im.decoding = 'async';
        im.onload = () => { imgs[i] = im; res(); };
        im.onerror = res;
        im.src = framePath(i);
      });
    }
    function fit() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      drawn = -1;
    }
    function draw(i) {
      // nearest loaded frame at or below i
      let k = i; while (k > 0 && !imgs[k]) k--;
      const im = imgs[k]; if (!im || k === drawn) return;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / im.width, ch / im.height); // cover
      const w = im.width * s, h = im.height * s;
      ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
      drawn = k;
    }
    addEventListener('resize', fit);
    fit();
    load(0).then(async () => {
      draw(0);
      for (let i = 1; i < FRAMES; i++) await load(i);
    });
    (function tick() {
      state.progress = progress();
      draw(Math.round(state.progress * (FRAMES - 1)));
      requestAnimationFrame(tick);
    })();
  }

  function switchToFrames() { if (state.mode !== 'frames') { state.mode = 'switching'; startFrames(); } }

  const forced = q.get('mode');
  if (forced === 'frames' || !video) startFrames();
  else if (video.readyState >= 1) startVideo();
  else video.addEventListener('loadedmetadata', startVideo, { once: true });
  debugOverlay();

  function avg(a) { return a.reduce((s, x) => s + x, 0) / (a.length || 1); }
  function debugOverlay() {
    window.__scrub = state;
    if (!DEBUG) return;
    const el = document.createElement('pre');
    el.className = 'debug';
    document.body.appendChild(el);
    setInterval(() => {
      el.textContent = 'mode ' + state.mode + '\nreduce ' + state.reduce + ' calm ' + state.calm +
        '\nprogress ' + state.progress.toFixed(3) + '\nseeks ' + state.seeks +
        ' skipped ' + state.skipped + '\nseek avg ' + avg(state.seekMs).toFixed(0) + ' ms' +
        '\nUA ' + navigator.userAgent.slice(0, 60);
    }, 250);
  }
})();
