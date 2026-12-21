// 18+ age gate (Slovenian alcohol rules). Shown when <html> has .age-gate —
// set by the tiny inline script in <head> so nothing flashes before it appears.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('age-gate')) return;
  const KEY = 'j3-age'; // sessionStorage: asked on every visit, not on every page (owner, 21. 12. 2026)
  try { localStorage.removeItem(KEY); } catch (err) { /* old 30-day answer */ }

  const gate = document.createElement('div');
  gate.className = 'gate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'gate-q');
  gate.innerHTML = `
    <div class="gate__inner">
      <img class="gate__logo" src="assets/brand/j3-logo-white.png" alt="J3 Spirits" width="545" height="376">
      <div class="gate__panel" data-step="ask">
        <h2 class="gate__q" id="gate-q">Ali ste stari<br>18 let ali več?</h2>
        <div class="gate__actions">
          <button class="btn btn--solid" data-age="yes"><span>Da, vstopi</span></button>
          <button class="btn" data-age="no"><span>Ne</span></button>
        </div>
        <p class="gate__fine">Z vstopom potrjujete, da ste polnoletni. Izdelki so namenjeni samo osebam, starejšim od 18 let.</p>
      </div>
      <div class="gate__panel" data-step="no" hidden>
        <h2 class="gate__q gate__q--sm">Se vidimo, ko boste polnoletni.</h2>
        <p class="gate__fine">Vsebina spletne strani J3 Spirits je namenjena samo polnoletnim osebam.</p>
        <button class="link" data-age="back">Sem se zmotil, nazaj</button>
      </div>
      <p class="gate__legal">Minister za zdravje opozarja: Uživanje alkohola lahko škoduje zdravju!</p>
    </div>`;

  const mount = () => {
    document.body.appendChild(gate);
    // keep keyboard + screen readers inside the gate
    [...document.body.children].forEach(el => { if (el !== gate) el.inert = true; });
    requestAnimationFrame(() => { gate.classList.add('is-in'); gate.querySelector('[data-age="yes"]').focus(); });
  };
  document.body ? mount() : document.addEventListener('DOMContentLoaded', mount);

  gate.addEventListener('click', e => {
    const b = e.target.closest('[data-age]'); if (!b) return;
    const ask = gate.querySelector('[data-step="ask"]'), no = gate.querySelector('[data-step="no"]');
    if (b.dataset.age === 'yes') {
      try { sessionStorage.setItem(KEY, '1'); } catch (err) { /* private mode: ask again next time */ }
      gate.classList.add('is-out');
      [...document.body.children].forEach(el => { el.inert = false; });
      setTimeout(() => {
        root.classList.remove('age-gate');
        document.dispatchEvent(new CustomEvent('j3:age-ok'));
      }, 450);
      setTimeout(() => gate.remove(), 1400);
    } else if (b.dataset.age === 'no') {
      ask.hidden = true; no.hidden = false; no.querySelector('[data-age="back"]').focus();
    } else {
      no.hidden = true; ask.hidden = false; ask.querySelector('[data-age="yes"]').focus();
    }
  });
  // trap Tab inside the gate
  gate.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = [...gate.querySelectorAll('button')].filter(x => !x.closest('[hidden]'));
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
})();
