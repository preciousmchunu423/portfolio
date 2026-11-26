document.addEventListener("DOMContentLoaded", function () {

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("primary-nav");

  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");
    nav.classList.remove("open");
  }

  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    toggle.setAttribute("aria-label", open ? "Open navigation menu" : "Close navigation menu");
    nav.classList.toggle("open", !open);
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("click", function (e) {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) closeMenu();
  });

  /* ---------- Active nav link ---------- */
  var links = [].slice.call(document.querySelectorAll(".nav-link"));
  var sections = links.map(function (l) { return document.querySelector(l.getAttribute("href")); });

  function setActive() {
    var y = window.scrollY + 120;
    var current = 0;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= y) current = i; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections.length - 1;
    links.forEach(function (l, i) { l.classList.toggle("active", i === current); });
  }
  window.addEventListener("scroll", setActive, { passive: true });
  setActive();

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Certificates carousel ---------- */
  var track = document.querySelector(".carousel-track");
  var cards = track.children;
  var dotsBox = document.querySelector(".carousel-dots");
  var index = 0;
  var timer;

  function visibleCount() {
    return parseInt(getComputedStyle(track).getPropertyValue("--visible"), 10) || 1;
  }
  function maxIndex() { return Math.max(0, cards.length - visibleCount()); }

  function buildDots() {
    dotsBox.innerHTML = "";
    document.querySelector(".carousel").classList.toggle("static", maxIndex() === 0);
    for (var i = 0; i <= maxIndex(); i++) {
      (function (n) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Show certificates from position " + (n + 1));
        b.addEventListener("click", function () { go(n); restart(); });
        dotsBox.appendChild(b);
      })(i);
    }
  }

  function go(n) {
    var max = maxIndex();
    index = n > max ? 0 : n < 0 ? max : n;
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    var step = cards[0].getBoundingClientRect().width + gap;
    track.style.transform = "translateX(" + (-index * step) + "px)";
    [].forEach.call(dotsBox.children, function (d, i) { d.classList.toggle("active", i === index); });
  }

  function restart() {
    clearInterval(timer);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer = setInterval(function () { go(index + 1); }, 5000);
  }

  document.querySelector(".arrow.prev").addEventListener("click", function () { go(index - 1); restart(); });
  document.querySelector(".arrow.next").addEventListener("click", function () { go(index + 1); restart(); });

  var carousel = document.querySelector(".carousel");
  carousel.addEventListener("mouseenter", function () { clearInterval(timer); });
  carousel.addEventListener("mouseleave", restart);

  var startX = null;
  carousel.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var d = e.changedTouches[0].clientX - startX;
    if (Math.abs(d) > 40) { go(index + (d < 0 ? 1 : -1)); restart(); }
    startX = null;
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { buildDots(); go(Math.min(index, maxIndex())); }, 120);
  });

  buildDots();
  go(0);
  restart();

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  var form = document.getElementById("contact-form");
  var note = document.getElementById("form-note");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var subject = form.subject.value.trim() || "Portfolio enquiry";
    var message = form.message.value.trim();

    if (!name || !email || !message) {
      note.textContent = "Please fill in your name, email and message.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      note.textContent = "Please enter a valid email address.";
      return;
    }

    var body = message + "\n\nFrom: " + name + " (" + email + ")";
    window.location.href = "mailto:preciousmchunu423@gmail.com?subject=" +
      encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

    note.textContent = "Opening your email app...";
    form.reset();
  });

});
