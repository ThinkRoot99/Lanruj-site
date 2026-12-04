// Lanruj - site: limba aleasă, zi/noapte, apariția știrilor și capturile mari.
// Fără cookie-uri; în browser rămân doar limba și zi/noapte.
(function () {
  var root = document.documentElement;
  root.classList.remove("no-js");

  // Limba: engleza e implicită; alegerea rămâne în browserul vizitatorului.
  // Fiecare pagină își anunță perechea în cealaltă limbă prin <link rel="alternate" hreflang>.
  var KEY = "lanruj-limba";
  var here = root.getAttribute("lang") || "en";
  function pageFor(l) {
    var link = document.querySelector('link[rel="alternate"][hreflang="' + l + '"]');
    // data-rel: legătura relativă (merge și pe calculator, și pe orice domeniu); href e adresa publică.
    return link ? (link.getAttribute("data-rel") || link.getAttribute("href")) : null;
  }
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (here === "en" && saved && saved !== "en" && !/[?&]lang=en/.test(location.search) && pageFor(saved)) {
    location.replace(pageFor(saved));
    return;
  }
  var other = document.querySelector("a.limba");
  if (other) {
    other.addEventListener("click", function () {
      try { localStorage.setItem(KEY, other.getAttribute("hreflang")); } catch (e) {}
    });
  }

  // Secțiunile apar ușor când ajung pe ecran.
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("seen"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("seen");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  var ro = root.lang === "ro";

  // ---- Zi / noapte: după sistem sau ales cu butonul; alegerea rămâne doar în browserul vizitatorului ----
  var THEME = "lanruj-tema";
  var darkSys = window.matchMedia("(prefers-color-scheme: dark)");
  function current() { return root.getAttribute("data-theme") || (darkSys.matches ? "dark" : "light"); }
  function syncPictures() {
    // Capturile de noapte au <source data-dark>; data-w e lățimea ecranului pentru care sunt făcute.
    var t = root.getAttribute("data-theme");
    document.querySelectorAll("source[data-dark]").forEach(function (s) {
      var w = s.getAttribute("data-w");
      s.media = t === "dark" ? (w || "all") : t === "light" ? "not all" : (w ? w + " and " : "") + "(prefers-color-scheme: dark)";
    });
  }
  syncPictures();
  var btn = document.querySelector(".theme");
  if (btn) {
    function label() {
      var dark = current() === "dark";
      btn.setAttribute("aria-label", ro ? (dark ? "Treci la modul de zi" : "Treci la modul de noapte") : (dark ? "Switch to light mode" : "Switch to dark mode"));
      btn.title = btn.getAttribute("aria-label");
    }
    label();
    btn.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME, next); } catch (e) {}
      syncPictures(); label();
    });
  }

  // ---- Capturile, mari: clic pe una o deschide; săgeți între ele, Esc închide ----
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot img"));
  if (shots.length && typeof HTMLDialogElement === "function") {
    var dlg = document.createElement("dialog");
    dlg.className = "zoom";
    dlg.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button class="close" type="button">×</button><button class="prev" type="button">‹</button><button class="next" type="button">›</button>';
    document.body.appendChild(dlg);
    var big = dlg.querySelector("img"), cap = dlg.querySelector("figcaption"), at = 0;
    dlg.querySelector(".close").setAttribute("aria-label", ro ? "Închide" : "Close");
    dlg.querySelector(".prev").setAttribute("aria-label", ro ? "Captura de dinainte" : "Previous screenshot");
    dlg.querySelector(".next").setAttribute("aria-label", ro ? "Captura următoare" : "Next screenshot");
    function show(i) {
      at = (i + shots.length) % shots.length;
      var img = shots[at];
      big.src = img.currentSrc || img.src;
      big.src = big.src.replace(/-(640|960|mic)\.webp$/, "-1280.webp");
      big.alt = img.alt; cap.textContent = img.alt;
    }
    shots.forEach(function (img, i) {
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.addEventListener("click", function () { show(i); dlg.showModal(); });
      img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(i); dlg.showModal(); } });
    });
    dlg.querySelector(".close").addEventListener("click", function () { dlg.close(); });
    dlg.querySelector(".prev").addEventListener("click", function () { show(at - 1); });
    dlg.querySelector(".next").addEventListener("click", function () { show(at + 1); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(at - 1);
      if (e.key === "ArrowRight") show(at + 1);
    });
  }
})();
