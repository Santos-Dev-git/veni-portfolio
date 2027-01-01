/* Emcee Veni — motion (events.html & brands.html).
   Compositor-only transform & opacity animations. Stops cleanly when
   the visitor prefers reduced motion or when libraries are absent. */

(function () {
  'use strict';

  window.__motionReady = true;

  var root = document.documentElement;
  var jsEnabled = root.classList.contains('js');
  var motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fineHoverMq = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduced = motionMq.matches;
  var has = function (sel) { return document.querySelector(sel) !== null; };
  var observers = [];
  var activeTweens = [];

  function trackObserver(obs) {
    if (obs) observers.push(obs);
    return obs;
  }

  function clearInlineReveal(el) {
    el.style.opacity = '1';
    el.style.transform = '';
    el.style.clipPath = 'none';
    el.style.willChange = 'auto';
    el.dataset.revealed = '1';
  }

  function showEverything(stopAnimations) {
    root.classList.add('reduce');
    if (stopAnimations) {
      activeTweens.forEach(function (tw) {
        if (tw && typeof tw.kill === 'function') tw.kill();
      });
      activeTweens.length = 0;
      if (window.ScrollTrigger && typeof window.ScrollTrigger.getAll === 'function') {
        window.ScrollTrigger.getAll().forEach(function (st) { st.kill(); });
      }
      observers.forEach(function (obs) {
        if (obs && typeof obs.disconnect === 'function') obs.disconnect();
      });
      observers.length = 0;
    }
    document.querySelectorAll('[data-reveal], .strip figure, .strip img').forEach(clearInlineReveal);
  }

  /* ---------- scroll progress bar (native, works without GSAP) ---------- */
  var progress = document.createElement('div');
  progress.className = 'progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);

  var scrollMax = 0;
  function measure() {
    scrollMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }
  function setProgress() {
    var p = scrollMax > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollMax)) : 0;
    progress.style.transform = 'scaleX(' + p + ')';
  }

  /* ---------- header state + progress: preserve initial solid state ---------- */
  var top = document.getElementById('topbar');
  var initiallySolid = !!(top && (top.classList.contains('is-solid') || top.classList.contains('top--solid')));
  var lastState = initiallySolid ? true : null;
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      setProgress();
      if (!top) return;
      var solid = initiallySolid || window.scrollY > 24;
      if (solid !== lastState) {
        top.classList.toggle('is-solid', solid);
        lastState = solid;
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); }, { passive: true });
  window.addEventListener('load', function () { measure(); onScroll(); });
  if (window.ResizeObserver && document.body) {
    var bodyRo = new ResizeObserver(function () { measure(); setProgress(); });
    bodyRo.observe(document.body);
  }
  measure();
  onScroll();

  /* ---------- pause looping animations while off screen ---------- */
  if (window.IntersectionObserver) {
    var pauseObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        en.target.classList.toggle('is-paused', !en.isIntersecting);
      });
    });
    document.querySelectorAll('.hero-home, .ticker, .filmstrip, .br-hero, .br-marquee').forEach(function (el) {
      pauseObs.observe(el);
    });
  }

  /* ---------- event chips: highlight the card in view (events page) ---------- */
  var chips = document.querySelectorAll('.chips a');
  var cards = document.querySelectorAll('.evt[data-evt]');
  if (chips.length && cards.length && window.IntersectionObserver) {
    var byId = {};
    chips.forEach(function (c) { byId[c.getAttribute('href')] = c; });
    var visibleCards = new Set();

    var updateActiveChip = function () {
      var best = null;
      var bestTop = Infinity;
      visibleCards.forEach(function (card) {
        var r = card.getBoundingClientRect();
        var dist = Math.abs(r.top - 140);
        if (dist < bestTop) {
          bestTop = dist;
          best = card;
        }
      });
      if (!best) return;
      chips.forEach(function (c) { c.classList.remove('is-active'); });
      var link = byId['#' + best.id];
      if (link) link.classList.add('is-active');
    };

    var chipObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) visibleCards.add(en.target);
        else visibleCards.delete(en.target);
      });
      updateActiveChip();
    }, { rootMargin: '-18% 0px -48% 0px', threshold: [0, 0.1] });

    cards.forEach(function (card) { chipObs.observe(card); });
  }

  /* ---------- Book link: instant jump respecting scroll-margin-top ---------- */
  document.querySelectorAll('a[href="#book"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var el = document.getElementById('book');
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: 'instant', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#book');
    });
  });

  /* ---------- live OS prefers-reduced-motion listener ---------- */
  function handleMotionChange(e) {
    reduced = e.matches;
    if (reduced) {
      showEverything(true);
    } else {
      root.classList.remove('reduce');
    }
  }
  if (typeof motionMq.addEventListener === 'function') {
    motionMq.addEventListener('change', handleMotionChange);
  } else if (typeof motionMq.addListener === 'function') {
    motionMq.addListener(handleMotionChange);
  }

  /* If reduced motion is active or the inline 3s fallback already removed .js,
     keep all content immediately visible (no late re-hide flash race). */
  if (reduced || !jsEnabled) {
    showEverything(true);
    return;
  }

  var gsap = window.gsap || null;
  if (gsap && window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
    window.ScrollTrigger.config({ ignoreMobileResize: true });
  }
  root.classList.remove('reduce');

  /* ---------- hero intro (only if home hero markup is ever present) ---------- */
  if (gsap && has('#hero-name')) {
    var heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    activeTweens.push(heroTl);

    if (has('.hero-photo picture')) {
      heroTl.fromTo('.hero-photo picture', { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 });
    }
    if (has('.hero-ring')) {
      heroTl.fromTo('.hero-ring', { scale: 0.82, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.2, transformOrigin: '50% 100%' }, 0.1);
    }
    if (has('.hero-tag')) {
      heroTl.fromTo('.hero-tag', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.55);
    }

    ['.hero .eyebrow', '.hn-1', '.hn-2', '.hn-3', '.hero-sub', '.hero-cta', '.hero-meta']
      .forEach(function (sel, i) {
        if (!has(sel)) return;
        heroTl.fromTo(sel, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85 }, 0.28 + i * 0.075);
      });
  }

  /* ---------- hero depth: fine hover pointer only, rect invalidated on scroll/resize ---------- */
  if (gsap && has('.hero-home') && fineHoverMq.matches) {
    var glowAt = gsap.quickTo('.hero-glow', 'x', { duration: 0.9, ease: 'power3.out' });
    var glowY = gsap.quickTo('.hero-glow', 'y', { duration: 0.9, ease: 'power3.out' });
    var heroImg = has('.hero-photo picture') ? gsap.quickTo('.hero-photo picture', 'x', { duration: 1.1, ease: 'power3.out' }) : null;
    var heroImgY = has('.hero-photo picture') ? gsap.quickTo('.hero-photo picture', 'y', { duration: 1.1, ease: 'power3.out' }) : null;
    var heroSection = document.querySelector('.hero-home');
    var heroRect = null;
    var invalidateHeroRect = function () { heroRect = null; };
    heroSection.addEventListener('pointerenter', function () {
      heroRect = heroSection.getBoundingClientRect();
    }, { passive: true });
    window.addEventListener('resize', invalidateHeroRect, { passive: true });
    window.addEventListener('scroll', invalidateHeroRect, { passive: true });
    heroSection.addEventListener('pointermove', function (e) {
      if (reduced || !fineHoverMq.matches) return;
      if (!heroRect) heroRect = heroSection.getBoundingClientRect();
      var nx = (e.clientX - heroRect.left) / heroRect.width - 0.5;
      var ny = (e.clientY - heroRect.top) / heroRect.height - 0.5;
      glowAt(nx * 36);
      glowY(ny * 24);
      if (heroImg) { heroImg(nx * -12); heroImgY(ny * -8); }
    }, { passive: true });
  }

  /* ---------- numbers count up (preserves suffix like + throughout animation) ---------- */
  document.querySelectorAll('.num b').forEach(function (el) {
    var raw = (el.textContent || '').trim();
    var m = raw.match(/^([\d,]+)(.*)$/);
    if (!m) return;
    var target = parseInt(m[1].replace(/,/g, ''), 10);
    var suffix = m[2] || '';
    if (!target) return;

    var runCount = function () {
      if (reduced) { el.textContent = raw; return; }
      var t0 = performance.now();
      var dur = 1600;
      var step = function (now) {
        if (reduced) { el.textContent = raw; return; }
        var p = Math.min(1, (now - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('en-IN') + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = raw;
      };
      requestAnimationFrame(step);
    };

    if (window.IntersectionObserver) {
      var numObs = trackObserver(new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        numObs.disconnect();
        runCount();
      }, { threshold: 0.4 }));
      numObs.observe(el);
    } else {
      el.textContent = raw;
    }
  });

  /* ---------- work cards: 3D tilt (fine hover pointer only, invalidate rect on scroll/resize) ---------- */
  if (gsap && fineHoverMq.matches && has('.work-card:not(.work-card--all)')) {
    var cardRectGetters = [];
    window.addEventListener('scroll', function () {
      cardRectGetters.forEach(function (fn) { fn(); });
    }, { passive: true });
    window.addEventListener('resize', function () {
      cardRectGetters.forEach(function (fn) { fn(); });
    }, { passive: true });

    gsap.utils.toArray('.work-card:not(.work-card--all)').forEach(function (card) {
      var rx = gsap.quickTo(card, 'rotationX', { duration: 0.55, ease: 'power3.out' });
      var ry = gsap.quickTo(card, 'rotationY', { duration: 0.55, ease: 'power3.out' });
      var sc = gsap.quickTo(card, 'scale', { duration: 0.55, ease: 'back.out(1.4)' });
      gsap.set(card, { transformPerspective: 900 });
      var cardRect = null;
      cardRectGetters.push(function () { cardRect = null; });
      card.addEventListener('pointerenter', function () {
        if (reduced || !fineHoverMq.matches) return;
        cardRect = card.getBoundingClientRect();
        sc(1.02);
      }, { passive: true });
      card.addEventListener('pointermove', function (e) {
        if (reduced || !fineHoverMq.matches) return;
        if (!cardRect) cardRect = card.getBoundingClientRect();
        var px = (e.clientX - cardRect.left) / cardRect.width - 0.5;
        var py = (e.clientY - cardRect.top) / cardRect.height - 0.5;
        ry(px * 7);
        rx(py * -7);
      }, { passive: true });
      card.addEventListener('pointerleave', function () {
        cardRect = null;
        rx(0);
        ry(0);
        sc(1);
      }, { passive: true });
    });
  }

  /* ---------- batched [data-reveal] via single IntersectionObserver ---------- */
  function revealElement(el, delayMs) {
    if (el.dataset.revealed === '1') return;
    el.dataset.revealed = '1';
    if (reduced) {
      clearInlineReveal(el);
      return;
    }
    el.style.willChange = 'transform, opacity';
    if (gsap) {
      var tw = gsap.fromTo(el,
        { y: 18, opacity: 0, force3D: true },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          delay: (delayMs || 0) / 1000,
          ease: 'power3.out',
          clearProps: 'transform,willChange',
          onComplete: function () { el.style.opacity = '1'; }
        }
      );
      activeTweens.push(tw);
    } else {
      el.style.transition = 'transform .6s cubic-bezier(.22,.61,.36,1) ' + (delayMs || 0) + 'ms, opacity .6s cubic-bezier(.22,.61,.36,1) ' + (delayMs || 0) + 'ms';
      requestAnimationFrame(function () {
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0,0,0)';
        setTimeout(function () {
          el.style.transition = '';
          el.style.transform = '';
          el.style.willChange = 'auto';
        }, 700 + (delayMs || 0));
      });
    }
  }

  /* ---------- batched [data-strip] compositor-only reveals (no clip-path!) ---------- */
  function animateStrip(strip) {
    var figs = strip.querySelectorAll('figure');
    if (!figs.length || strip.dataset.revealed === '1') return;
    strip.dataset.revealed = '1';

    if (reduced) {
      figs.forEach(clearInlineReveal);
      return;
    }

    figs.forEach(function (f) { f.style.willChange = 'transform, opacity'; });
    if (gsap) {
      var tw = gsap.fromTo(figs,
        { opacity: 0, y: 18, scale: 1.03, force3D: true },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.72,
          ease: 'power3.out',
          stagger: 0.06,
          clearProps: 'transform,willChange',
          onComplete: function () {
            figs.forEach(function (f) {
              f.style.opacity = '1';
              f.style.willChange = 'auto';
              f.dataset.revealed = '1';
            });
          }
        }
      );
      activeTweens.push(tw);
    } else {
      figs.forEach(function (f, i) {
        var d = i * 60;
        f.style.transition = 'transform .68s cubic-bezier(.22,.61,.36,1) ' + d + 'ms, opacity .68s cubic-bezier(.22,.61,.36,1) ' + d + 'ms';
        requestAnimationFrame(function () {
          f.style.opacity = '1';
          f.style.transform = 'translate3d(0,0,0) scale(1)';
          setTimeout(function () {
            f.style.transition = '';
            f.style.transform = '';
            f.style.willChange = 'auto';
            f.dataset.revealed = '1';
          }, 760 + d);
        });
      });
    }
  }

  var revealTargets = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]')).filter(function (el) {
    return !el.closest('.hero');
  });
  var stripTargets = Array.prototype.slice.call(document.querySelectorAll('[data-strip]'));

  if (window.IntersectionObserver) {
    var revealObs = trackObserver(new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (en) { return en.isIntersecting; });
      batch.forEach(function (en, idx) {
        revealObs.unobserve(en.target);
        revealElement(en.target, Math.min(idx, 6) * 40);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 }));

    revealTargets.forEach(function (el) {
      el.style.transform = 'translate3d(0, 18px, 0)';
      revealObs.observe(el);
    });

    var stripObs = trackObserver(new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        stripObs.unobserve(en.target);
        animateStrip(en.target);
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.01 }));

    stripTargets.forEach(function (strip) {
      strip.querySelectorAll('figure').forEach(function (f) {
        f.style.opacity = '0';
        f.style.transform = 'translate3d(0, 18px, 0) scale(1.03)';
      });
      stripObs.observe(strip);
    });
  } else if (gsap && window.ScrollTrigger) {
    window.ScrollTrigger.batch(revealTargets, {
      start: 'top 92%',
      once: true,
      onEnter: function (batch) {
        batch.forEach(function (el, idx) { revealElement(el, Math.min(idx, 6) * 40); });
      }
    });
    window.ScrollTrigger.batch(stripTargets, {
      start: 'top 90%',
      once: true,
      onEnter: function (batch) {
        batch.forEach(animateStrip);
      }
    });
  } else {
    showEverything(true);
  }

  /* ---------- gentle desktop parallax (only if those elements exist) ---------- */
  if (gsap && window.ScrollTrigger && (has('.collage-main img') || has('.about-band img'))) {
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
    window.addEventListener('load', function () {
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  }
})();
