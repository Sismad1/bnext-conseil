/* ==========================================================
   Bnext – refonte.js (≈ 2 Ko, aucune dépendance, chargé avec defer)
   Rôles : menu mobile, en-tête au scroll, parallax du hero,
   révélations au scroll, lien de menu actif, micro-interactions.
   Tout ce qui est « mouvement » ne s'active que si <html> porte
   la classe .js (posée dans <head> : mouvement autorisé + IntersectionObserver).
   ========================================================== */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var motion = root.classList.contains("js");
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;

  var header = d.querySelector("header");
  var hero = d.querySelector(".hero");
  var toggle = d.getElementById("nav-toggle");

  /* 1. Menu mobile : se referme au clic sur un lien et avec Échap */
  d.querySelectorAll(".menu a").forEach(function (a) {
    a.addEventListener("click", function () { toggle.checked = false; });
  });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle.checked = false; });

  /* 2. Scroll : ombre de l'en-tête, barre de progression, parallax du hero */
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, max = root.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 8);
    header.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    if (motion && hero && y < hero.offsetHeight + 120) {
      hero.style.setProperty("--py", (y * 0.16).toFixed(1) + "px");
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* 3. Lien de menu actif selon la section visible */
  if ("IntersectionObserver" in window) {
    var links = {};
    d.querySelectorAll('.menu a[href^="#"]:not(.btn)').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && links[e.target.id]) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("actif"); });
          links[e.target.id].classList.add("actif");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var s = d.getElementById(id); if (s) spy.observe(s); });
  }

  if (!motion) return; // mouvement refusé ou navigateur ancien : le site reste statique et complet

  /* 4. Révélations au scroll avec cascade entre éléments voisins */
  var revs = d.querySelectorAll(".rev"), count = new Map();
  revs.forEach(function (el) {
    var n = count.get(el.parentNode) || 0;
    el.style.setProperty("--d", Math.min(n, 4) * 0.09 + "s");
    count.set(el.parentNode, n + 1);
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  revs.forEach(function (el) { io.observe(el); });

  if (!fine) return; // pas de souris : on s'arrête là (économie de batterie)

  /* 5. Hero : inclinaison 3D du schéma + décalage des halos selon le curseur */
  var svg = hero && hero.querySelector("svg");
  if (hero && svg) {
    var raf = 0;
    hero.addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        svg.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        svg.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
        hero.style.setProperty("--bx", (x * 36).toFixed(1) + "px");
        raf = 0;
      });
    });
    hero.addEventListener("pointerleave", function () {
      svg.style.removeProperty("--ry"); svg.style.removeProperty("--rx"); hero.style.removeProperty("--bx");
    });
  }

  /* 6. Halo des cartes (suit le curseur) et boutons magnétiques */
  d.addEventListener("pointermove", function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var card = t.closest(".card");
    if (card) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    }
    var btn = t.closest(".btn");
    if (btn) {
      var b = btn.getBoundingClientRect();
      btn.style.setProperty("--tx", ((e.clientX - b.left - b.width / 2) * 0.18).toFixed(1) + "px");
      btn.style.setProperty("--ty", ((e.clientY - b.top - b.height / 2) * 0.3).toFixed(1) + "px");
    }
  }, { passive: true });
  d.querySelectorAll(".btn").forEach(function (btn) {
    btn.addEventListener("pointerleave", function () { btn.style.removeProperty("--tx"); btn.style.removeProperty("--ty"); });
  });
})();
