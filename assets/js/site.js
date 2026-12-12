/* Общие функции страниц: меню, ссылки из config.js, подсветка оглавления. */
(function () {
  "use strict";
  var cfg = window.JARVIS_SITE || {};

  // ---------- меню на телефоне
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
  }

  // ---------- ссылки и значения из config.js
  document.querySelectorAll("[data-link]").forEach(function (a) {
    var v = (cfg[a.getAttribute("data-link")] || "").trim();
    if (v) a.setAttribute("href", v);
  });
  document.querySelectorAll("[data-requires]").forEach(function (el) {
    var keys = el.getAttribute("data-requires").split(/\s+/);
    var ok = keys.every(function (k) { return (cfg[k] || "").trim() !== ""; });
    el.hidden = !ok;
  });
  document.querySelectorAll("[data-missing]").forEach(function (el) {
    var keys = el.getAttribute("data-missing").split(/\s+/);
    var none = keys.every(function (k) { return (cfg[k] || "").trim() === ""; });
    el.hidden = !none;
  });
  document.querySelectorAll("[data-value]").forEach(function (el) {
    var v = (cfg[el.getAttribute("data-value")] || "").trim();
    if (v) {
      el.textContent = v;
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + v);
    }
  });

  // ---------- оглавление: подсветка текущего раздела
  var toc = document.querySelector("[data-toc]");
  if (toc && window.IntersectionObserver) {
    var links = {};
    toc.querySelectorAll("a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && links[e.target.id]) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("active"); });
          links[e.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  // ---------- текущая версия из version.json (его обновляет jarvis-release)
  var relName = document.querySelector('[data-release="name"]');
  if (relName && window.fetch) {
    fetch("version.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (v) {
        if (!v || !v.versionName) return;
        relName.textContent = v.versionName;
        var date = document.querySelector('[data-release="date"]');
        var size = document.querySelector('[data-release="size"]');
        if (date && v.date) date.textContent = v.date;
        if (size && v.size) size.textContent = (v.size / 1048576).toFixed(1).replace(".", ",") + " МБ";
        document.querySelectorAll("[data-release-row]").forEach(function (el) {
          var key = el.getAttribute("data-release");
          var dd = key ? el : el.nextElementSibling;
          if (dd && dd.textContent.trim()) el.hidden = false;
        });
        var box = document.querySelector("[data-release-notes]");
        if (box && v.notes && v.notes.length) {
          var ul = box.querySelector("ul");
          v.notes.slice(0, 12).forEach(function (n) {
            var li = document.createElement("li");
            li.textContent = n;
            ul.appendChild(li);
          });
          box.hidden = false;
        }
      })
      .catch(function () { });
  }

  // ---------- год в подвале
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
