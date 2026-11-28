(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---- Theme toggle (remembered per browser) ---- */
  var themeBtn = $('#theme-toggle');
  function syncThemeLabel() {
    var dark = root.getAttribute('data-theme') === 'dark';
    var label = $('.label', themeBtn);
    if (label) label.textContent = dark ? 'Light' : 'Dark';
  }
  syncThemeLabel();
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    syncThemeLabel();
  });

  /* ---- Mobile menu ---- */
  var menu = $('#menu'), menuBtn = $('#menu-toggle');
  function closeMenu() { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---- Scroll progress bar + back-to-top ---- */
  var bar = $('#progress'), toTop = $('#to-top');
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    toTop.hidden = window.scrollY < 700;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---- Reveal on scroll ---- */
  var reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Active section highlight in nav ---- */
  var links = $$('a', menu);
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
          var a = map[en.target.id];
          if (a) { a.classList.add('active'); a.setAttribute('aria-current', 'true'); }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { so.observe(s); });
  }

  /* ---- Project filter ---- */
  var chips = $$('.chip'), cards = $$('.proj'), count = $('#count');
  function applyFilter(f) {
    var shown = 0;
    cards.forEach(function (c) {
      var ok = f === 'all' || c.getAttribute('data-cat') === f;
      c.hidden = !ok;
      if (ok) { shown++; c.classList.add('in'); }
    });
    chips.forEach(function (b) {
      var on = b.getAttribute('data-filter') === f;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    count.textContent = 'Showing ' + shown + ' of ' + cards.length + ' projects';
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); }); });
  applyFilter('all');

  /* ---- Copy email ---- */
  var copyBtn = $('#copy-email'), msg = $('#copy-msg');
  copyBtn.addEventListener('click', function () {
    var email = 'hanjala666@gmail.com';
    function done(t) { msg.textContent = t; setTimeout(function () { msg.textContent = ''; }, 2500); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () { done('Copied'); }, function () { done(email); });
    } else { done(email); }
  });
})();
