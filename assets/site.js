/* Arboria — tiny progressive enhancements (site works without JS) */
(function () {
  var d = document, b = d.body;

  // Header shadow on scroll
  var header = d.querySelector(".header");
  var onScroll = function () { header && header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Mobile menu
  var btn = d.querySelector(".menu-btn"), drawer = d.getElementById("drawer");
  function setMenu(open) {
    if (!btn || !drawer) return;
    if (open && header) d.documentElement.style.setProperty("--drawer-top", Math.max(0, header.getBoundingClientRect().bottom) + "px");
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.classList.toggle("is-open", open);
    b.classList.toggle("menu-open", open);
    if (open) { drawer.removeAttribute("inert"); } else { drawer.setAttribute("inert", ""); }
  }
  if (btn && drawer) {
    btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
    drawer.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.matchMedia("(min-width:960px)").addEventListener("change", function () { setMenu(false); });
  }

  // Mobile booking dock: show after the hero, hide near the closing CTA / footer
  var dock = d.querySelector(".dock"), hero = d.querySelector("[data-hero]"), end = d.querySelector("[data-dock-hide]");
  if (dock && hero && "IntersectionObserver" in window) {
    var pastHero = false, atEnd = false;
    var update = function () { dock.classList.toggle("is-visible", pastHero && !atEnd); };
    new IntersectionObserver(function (es) { pastHero = !es[0].isIntersecting; update(); }).observe(hero);
    if (end) new IntersectionObserver(function (es) {
      var e = es[0]; atEnd = e.isIntersecting || e.boundingClientRect.top < 0; update();
    }).observe(end);
  }

  // Gallery video: load and play only while on screen. Poster only for reduced motion / data saver.
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData);
  if (!calm && "IntersectionObserver" in window) {
    d.querySelectorAll("video[data-autoplay]").forEach(function (v) {
      new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); }
      }, { threshold: 0.25 }).observe(v);
    });
  }

  // Only one FAQ open at a time (keeps the page short on phones)
  var faqs = d.querySelectorAll(".faq details");
  faqs.forEach(function (el) {
    el.addEventListener("toggle", function () {
      if (el.open) faqs.forEach(function (o) { if (o !== el) o.open = false; });
    });
  });
})();
