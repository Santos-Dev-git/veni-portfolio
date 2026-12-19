/* Emcee Veni — motion.
   One script for the home page and the events page.
   Only transform, opacity and clip-path move. Everything stops
   when the visitor asks for reduced motion, or when GSAP is missing. */

(function () {
  'use strict';

  window.__motionReady = true;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var has = function (sel) { return document.querySelector(sel) !== null; };

  function showEverything() {
    root.classList.add('reduce');
    document.querySelectorAll('[data-reveal], .strip figure').forEach(function (el) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.clipPath = 'none';
    });
  }

  /* ---------- scroll progress bar (native, works without GSAP) ---------- */
  var progress = document.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  var scrollMax = 0;
  function measure() { scrollMax = document.documentElement.scrollHeight - window.innerHeight; }
  function setProgress() {
    var p = scrollMax > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollMax)) : 0;
    progress.style.transform = 'scaleX(' + p + ')';
  }

  /* ---------- header state + progress: one update per frame, no layout read ---------- */
  var top = document.getElementById('topbar');
  var lastState = null;
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      setProgress();
      if (!top) return;
      var solid = window.scrollY > 24;
      if (solid !== lastState) {
        top.classList.toggle('is-solid', solid);
        lastState = solid;
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); }, { passive: true });
  window.addEventListener('load', measure);
  measure();
  onScroll();

  /* ---------- pause looping animations while they are off screen ---------- */
  if (window.IntersectionObserver) {
    var pauseObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-paused', !en.isIntersecting); });
    });
    document.querySelectorAll('.hero-home, .ticker, .filmstrip, .br-hero, .br-marquee').forEach(function (el) {
      pauseObs.observe(el);
    });
  }

  /* ---------- Book link: instant jump, no smooth scroll ---------- */
  document.querySelectorAll('a[href="#book"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var el = document.getElementById('book');
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: 'instant', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#book');
    });
  });

  if (reduced || !window.gsap) {
    showEverything();
    return;
  }

  var gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
  root.classList.remove('reduce');

  /* ---------- hero intro (home page only) ---------- */
  if (has('#hero-name')) {
    var heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (has('.hero-photo picture')) {
      heroTl.fromTo('.hero-photo picture', { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 });
    }
    if (has('.hero-ring')) {
      heroTl.fromTo('.hero-ring', { scale: .82, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.2, transformOrigin: '50% 100%' }, 0.1);
    }
    if (has('.hero-tag')) {
      heroTl.fromTo('.hero-tag', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .7 }, 0.55);
    }

    ['.hero .eyebrow', '.hn-1', '.hn-2', '.hn-3', '.hero-sub', '.hero-cta', '.hero-meta']
      .forEach(function (sel, i) {
        if (!has(sel)) return;
        heroTl.fromTo(sel, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .85 }, 0.28 + i * 0.075);
      });
  }

  /* ---------- hero depth: light follows the pointer (Pattern 1, layered) ---------- */
  if (has('.hero-home') && window.matchMedia('(pointer: fine)').matches) {
    var glowAt = gsap.quickTo('.hero-glow', 'x', { duration: 0.9, ease: 'power3.out' });
    var glowY = gsap.quickTo('.hero-glow', 'y', { duration: 0.9, ease: 'power3.out' });
    var heroImg = has('.hero-photo picture') ? gsap.quickTo('.hero-photo picture', 'x', { duration: 1.1, ease: 'power3.out' }) : null;
    var heroImgY = has('.hero-photo picture') ? gsap.quickTo('.hero-photo picture', 'y', { duration: 1.1, ease: 'power3.out' }) : null;
    var heroSection = document.querySelector('.hero-home');
    var heroRect = heroSection.getBoundingClientRect();
    function measureHero() { heroRect = heroSection.getBoundingClientRect(); }
    heroSection.addEventListener('pointerenter', measureHero, { passive: true });
    window.addEventListener('resize', measureHero, { passive: true });
    heroSection.addEventListener('pointermove', function (e) {
      var r = heroRect;
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      glowAt(nx * 36); glowY(ny * 24);
      if (heroImg) { heroImg(nx * -12); heroImgY(ny * -8); }
    }, { passive: true });
  }

  /* ---------- statement words rise one by one (motion-graphics staggered reveal) ---------- */
  if (has('.statement-line')) {
    gsap.fromTo('.statement-line span',
      { y: 44, opacity: 0, rotateX: 10 },
      {
        y: 0, opacity: 1, rotateX: 0, duration: 0.85, ease: 'expo.out', stagger: 0.09,
        scrollTrigger: { trigger: '.statement-line', start: 'top 86%', once: true }
      });
  }

  /* ---------- numbers count up when seen (count-up pattern) ---------- */
  gsap.utils.toArray('.num b').forEach(function (el) {
    var target = parseInt((el.textContent || '').replace(/[^0-9]/g, ''), 10);
    if (!target) return;
    var obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: function () {
        el.textContent = Math.round(obj.v).toLocaleString('en-IN');
      },
      onComplete: function () { el.textContent = (target === 3 ? '3' : target.toLocaleString('en-IN') + '+'); }
    });
  });

  /* ---------- work cards: gentle 3D tilt with a spring settle (Pattern 1) ---------- */
  var tiltFine = window.matchMedia('(pointer: fine)').matches;
  if (tiltFine) {
    gsap.utils.toArray('.work-card:not(.work-card--all)').forEach(function (card) {
      var rx = gsap.quickTo(card, 'rotationX', { duration: 0.55, ease: 'power3.out' });
      var ry = gsap.quickTo(card, 'rotationY', { duration: 0.55, ease: 'power3.out' });
      var sc = gsap.quickTo(card, 'scale', { duration: 0.55, ease: 'back.out(1.4)' });
      gsap.set(card, { transformPerspective: 900 });
      var cardRect = null;
      card.addEventListener('pointerenter', function () { cardRect = card.getBoundingClientRect(); sc(1.02); });
      card.addEventListener('pointermove', function (e) {
        var r = cardRect || card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * 7); rx(py * -7);
      }, { passive: true });
      card.addEventListener('pointerleave', function () {
        rx(0); ry(0); sc(1);
      });
    });
  }

  /* ---------- event chips: highlight the card in view (events page) ---------- */
  var chips = document.querySelectorAll('.chips a');
  var cards = document.querySelectorAll('.evt[data-evt]');
  if (chips.length && cards.length && window.IntersectionObserver) {
    var byId = {};
    chips.forEach(function (c) { byId[c.getAttribute('href')] = c; });
    var chipObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        var link = byId['#' + en.target.id];
        if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    cards.forEach(function (card) { chipObs.observe(card); });
  }

  if (!window.ScrollTrigger) {
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.style.opacity = '1'; el.style.transform = 'none'; });
    document.querySelectorAll('.strip figure').forEach(function (el) { el.style.clipPath = 'none'; });
    return;
  }

  var ScrollTrigger = window.ScrollTrigger;

  /* ---------- section reveals ---------- */
  gsap.utils.toArray('[data-reveal]').forEach(function (el) {
    if (el.closest('.hero')) return;
    gsap.fromTo(el,
      { y: 24, opacity: 0 },
      {
        y: 0, opacity: 1, duration: .65, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      }
    );
  });

  /* ---------- event photo strips ---------- */
  gsap.utils.toArray('[data-strip]').forEach(function (strip) {
    var figs = strip.querySelectorAll('figure');
    if (!figs.length) return;

    gsap.fromTo(figs,
      { clipPath: 'inset(0 0 100% 0)' },
      {
        clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'power3.out', stagger: .06,
        scrollTrigger: { trigger: strip, start: 'top 88%', once: true },
        onComplete: function () { figs.forEach(function (f) { f.style.clipPath = 'none'; }); }
      }
    );
    gsap.fromTo(strip.querySelectorAll('img'),
      { scale: 1.07 },
      {
        scale: 1, duration: 1.5, ease: 'power3.out', stagger: .06,
        scrollTrigger: { trigger: strip, start: 'top 88%', once: true }
      }
    );
  });

  /* ---------- gentle parallax on stills ---------- */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', function () {
    if (has('.collage-main img')) {
      gsap.fromTo('.collage-main img', { y: -18 }, {
        y: 18, ease: 'none',
        scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
    if (has('.about-band img')) {
      gsap.to('.about-band img', {
        y: -54, ease: 'none',
        scrollTrigger: { trigger: '.about-band', start: 'top bottom', end: 'bottom top', scrub: true }
      });
    }
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
