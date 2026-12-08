/* ELINE – skupni skript: meni, gumb "Zmanjšaj gibanje" (ak-calm), razkrivanje ob drsenju (tudi na dotik),
   inertni obrazec (predogled), ?debug=1. Brez novejše sintakse zaradi iOS 15. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var calm = false;
  try { calm = localStorage.getItem("ak-calm") === "1"; } catch (e) {}
  if (calm) doc.classList.add("calm");
  doc.classList.add("js");

  // Gumb "Zmanjšaj gibanje" / "Vklopi gibanje"
  var toggles = document.querySelectorAll("[data-calm-toggle]");
  Array.prototype.forEach.call(toggles, function (b) {
    b.textContent = calm ? "Vklopi gibanje" : "Zmanjšaj gibanje";
    b.setAttribute("aria-pressed", calm ? "true" : "false");
    b.addEventListener("click", function () {
      try { if (calm) localStorage.removeItem("ak-calm"); else localStorage.setItem("ak-calm", "1"); } catch (e) {}
      location.reload();
    });
  });

  // Meni
  var menu = document.getElementById("menu");
  var open = document.querySelector("[data-menu-open]");
  var close = document.querySelector("[data-menu-close]");
  function setMenu(on) {
    if (!menu) return;
    menu.classList.toggle("open", on);
    menu.setAttribute("aria-hidden", on ? "false" : "true");
    if (open) open.setAttribute("aria-expanded", on ? "true" : "false");
    doc.classList.toggle("menu-open", on);
  }
  if (open) open.addEventListener("click", function () { setMenu(true); });
  if (close) close.addEventListener("click", function () { setMenu(false); });
  if (menu) {
    Array.prototype.forEach.call(menu.querySelectorAll("a"), function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  // Razkrivanje ob drsenju: deluje na dotik (IntersectionObserver), brez JS je vse vidno.
  var items = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !calm) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(items, function (el) { el.classList.add("in"); });
  }

  // Obrazec po en korak: v predogledu NE pošilja (ni strežnika); ob zadnjem koraku odpre e-pošto.
  var form = document.getElementById("povprasevanje");
  if (form) {
    var steps = form.querySelectorAll(".step");
    var cur = 0;
    function show(n) {
      Array.prototype.forEach.call(steps, function (s, i) { s.classList.toggle("on", i === n); });
      var f = steps[n] && steps[n].querySelector("input,textarea");
      if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
      var bar = form.querySelector(".bar i"); if (bar) bar.style.width = ((n + 1) / steps.length * 100) + "%";
    }
    Array.prototype.forEach.call(form.querySelectorAll("[data-next]"), function (b) {
      b.addEventListener("click", function () {
        var f = steps[cur].querySelector("input,textarea");
        if (f && f.required && !f.value.trim()) { f.focus(); f.classList.add("err"); return; }
        if (cur < steps.length - 1) { cur++; show(cur); }
      });
    });
    Array.prototype.forEach.call(form.querySelectorAll("[data-prev]"), function (b) {
      b.addEventListener("click", function () { if (cur > 0) { cur--; show(cur); } });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (n) { var el = form.querySelector("[name=" + n + "]"); return el ? el.value.trim() : ""; };
      var body = "Pozdravljeni,%0D%0A%0D%0A" + encodeURIComponent(v("projekt")) + "%0D%0A%0D%0A" + encodeURIComponent(v("ime")) + "%0D%0A" + encodeURIComponent(v("kontakt"));
      var done = form.querySelector(".done"); if (done) done.classList.add("on");
      Array.prototype.forEach.call(steps, function (s) { s.classList.remove("on"); });
      var a = form.querySelector("[data-mail]"); if (a) a.href = "mailto:katja@eline.si?subject=" + encodeURIComponent("Povpraševanje – " + (v("projekt").slice(0, 40) || "oblikovanje")) + "&body=" + body;
    });
    show(0);
  }

  // ?debug=1
  if (/[?&]debug=1/.test(location.search)) {
    var d = document.getElementById("ak-debug");
    if (d) { d.hidden = false; if (!document.getElementById("hero")) d.textContent = "calm=" + (calm ? 1 : 0) + " reduce=" + (matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0) + "\n" + navigator.userAgent; }
  }
})();
