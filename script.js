/* =========================================================
   RAKEEN — script.js
   Vanilla JS. No frameworks. Respects prefers-reduced-motion.
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const body = document.body;

  /* ---------------- Preloader ---------------- */
  window.addEventListener('load', () => {
    const pre = document.getElementById('preloader');
    if (!pre) return;
    setTimeout(() => pre.classList.add('is-hidden'), reduceMotion ? 0 : 650);
  });
  // Safety net in case load event is delayed
  setTimeout(() => {
    const pre = document.getElementById('preloader');
    if (pre) pre.classList.add('is-hidden');
  }, 3500);

  /* ---------------- Language persistence ---------------- */
  const LANG_KEY = 'rakeen-lang';
  const THEME_KEY = 'rakeen-theme';

  function applyLang(lang) {
    if (lang === 'en') {
      body.classList.add('lang-en');
      body.classList.remove('lang-ar');
      root.setAttribute('lang', 'en');
      root.setAttribute('dir', 'ltr');
    } else {
      body.classList.add('lang-ar');
      body.classList.remove('lang-en');
      root.setAttribute('lang', 'ar');
      root.setAttribute('dir', 'rtl');
    }
    document.querySelectorAll('.i18n-select option').forEach(opt => {
      const text = opt.getAttribute(lang === 'en' ? 'data-en' : 'data-ar');
      if (text) opt.textContent = text;
    });
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      body.classList.add('theme-dark');
      body.classList.remove('theme-light');
    } else {
      body.classList.add('theme-light');
      body.classList.remove('theme-dark');
    }
    const toggle = document.getElementById('themeToggle');
    if (toggle) toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }

  (function initPrefs() {
    let savedLang = 'ar', savedTheme = 'light';
    try {
      savedLang = localStorage.getItem(LANG_KEY) || 'ar';
      savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    } catch (e) {}
    applyLang(savedLang);
    applyTheme(savedTheme);
  })();

  const langBtn = document.getElementById('langToggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const next = body.classList.contains('lang-ar') ? 'en' : 'ar';
      applyLang(next);
    });
  }

  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = body.classList.contains('theme-dark') ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* ---------------- Header scroll state ---------------- */
  const header = document.getElementById('siteHeader');
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  }
  document.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------------- Mobile menu ---------------- */
  const burgerBtn = document.getElementById('burgerBtn');
  const burgerClose = document.getElementById('burgerClose');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuOverlay = document.getElementById('menuOverlay');

  function openMenu() {
    mobileMenu.classList.add('is-open');
    menuOverlay.classList.add('is-open');
    burgerBtn.setAttribute('aria-expanded', 'true');
    body.style.overflow = 'hidden';
  }
  function closeMenu() {
    mobileMenu.classList.remove('is-open');
    menuOverlay.classList.remove('is-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    body.style.overflow = '';
  }
  if (burgerBtn) burgerBtn.addEventListener('click', openMenu);
  if (burgerClose) burgerClose.addEventListener('click', closeMenu);
  if (menuOverlay) menuOverlay.addEventListener('click', closeMenu);
  document.querySelectorAll('.mobile-menu__list a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------------- Custom cursor (desktop, hover-capable only) ---------------- */
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (supportsHover && !reduceMotion) {
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (dot) { dot.style.left = mx + 'px'; dot.style.top = my + 'px'; }
    });
    function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ring) { ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; }
      requestAnimationFrame(loop);
    }
    loop();
    document.querySelectorAll('a, button, .service-card, .why-card, .blog-card').forEach(el => {
      el.addEventListener('mouseenter', () => ring && ring.classList.add('is-active'));
      el.addEventListener('mouseleave', () => ring && ring.classList.remove('is-active'));
    });
  }

  /* ---------------- Scroll reveal (AOS-like) ---------------- */
  const aosEls = document.querySelectorAll('[data-aos]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = el.getAttribute('data-aos-delay') || 0;
          setTimeout(() => el.classList.add('aos-in'), Number(delay));
          io.unobserve(el);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });
    aosEls.forEach(el => io.observe(el));
  } else {
    aosEls.forEach(el => el.classList.add('aos-in'));
  }

  /* ---------------- Animated counters ---------------- */
  const counters = document.querySelectorAll('.numbers__value');
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const noSep = el.getAttribute('data-nosep') === 'true';
    const duration = 1800;
    const start = performance.now();
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = (noSep ? value : value.toLocaleString('en-US')) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }
    if (reduceMotion) {
      el.textContent = (noSep ? target : target.toLocaleString('en-US')) + suffix;
    } else {
      requestAnimationFrame(frame);
    }
  }
  if ('IntersectionObserver' in window) {
    const cIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          cIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(el => cIo.observe(el));
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------------- Mobile tabbar active state ---------------- */
  const tabItems = document.querySelectorAll('.mobile-tabbar__item[data-target]');
  const sections = Array.from(tabItems).map(item => document.getElementById(item.getAttribute('data-target'))).filter(Boolean);
  function updateTabbar() {
    let currentId = sections[0] && sections[0].id;
    sections.forEach(sec => {
      const rect = sec.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.5) currentId = sec.id;
    });
    tabItems.forEach(item => {
      item.classList.toggle('active', item.getAttribute('data-target') === currentId);
    });
  }
  document.addEventListener('scroll', updateTabbar, { passive: true });
  updateTabbar();

  /* ---------------- Contact form (front-end only demo) ---------------- */
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const isAr = body.classList.contains('lang-ar');
      if (note) {
        note.textContent = isAr
          ? 'تم استلام طلبك بنجاح، سنتواصل معك في أقرب وقت.'
          : 'Your request has been received — we will contact you shortly.';
      }
      form.reset();
    });
  }

  /* ---------------- Footer year ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- Close mobile menu on resize to desktop ---------------- */
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) closeMenu();
  });
})();
