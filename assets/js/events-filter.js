/* ==========================================================================
   Events Page Category Filter (All 27 Showcases)
   - Filters <article class="evt"> showcases by category cleanly
   - Hides empty area sections (#festivities / #corporate) & updates chip groups
   - Auto-resets to "All" when deep-linking via #hash or clicking a hidden chip
   - Pure compositor-only fade/lift transition, respects prefers-reduced-motion
   ========================================================================== */
(function () {
  'use strict';

  var CAT_MAP = {
    /* Corporate Galas (8) */
    mahindra: 'corporate',
    apollo: 'corporate',
    kobelco: 'corporate',
    samsung: 'corporate',
    familyday: 'corporate',
    threebond: 'corporate',
    tata: 'corporate',
    saintgobain: 'corporate',
    /* Weddings & Private (3) */
    haldi: 'weddings',
    reception: 'weddings',
    housewarming: 'weddings',
    /* Live Concerts (1) */
    revathi: 'concerts',
    /* Launches & Brands (2) */
    hamleys: 'brands',
    moximo: 'brands',
    /* Campus & More (13) */
    ultratech: 'campus',
    phoenix: 'campus',
    mssw: 'campus',
    edurun: 'campus',
    onam: 'campus',
    icebreak: 'campus',
    vatra: 'campus',
    dgv: 'campus',
    celebrity: 'campus',
    doctor: 'campus',
    award: 'campus',
    sriram: 'campus',
    independence: 'campus'
  };

  var buttons = document.querySelectorAll('.ev-filter-pill');
  var articles = document.querySelectorAll('article.evt[id]');
  var countEl = document.getElementById('evVisibleCount');
  var sections = [
    document.getElementById('festivities'),
    document.getElementById('corporate')
  ].filter(Boolean);
  var chips = document.querySelectorAll('.chips a[href^="#"]');
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (!buttons.length || !articles.length) return;

  var total = articles.length;

  function applyCategory(cat, scrollHint) {
    var shown = 0;

    for (var i = 0; i < buttons.length; i++) {
      var isActive = buttons[i].getAttribute('data-cat-filter') === cat;
      buttons[i].setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }

    var toAnimate = [];
    for (var a = 0; a < articles.length; a++) {
      var el = articles[a];
      var id = el.id;
      var elCat = CAT_MAP[id] || 'campus';
      var match = cat === 'all' || elCat === cat;
      if (match) {
        shown++;
        el.hidden = false;
        el.style.opacity = '';
        el.style.transform = '';
        if (!reduceMQ.matches) {
          el.classList.add('is-filtering-in');
          toAnimate.push(el);
        }
      } else {
        el.hidden = true;
        el.classList.remove('is-filtering-in');
      }
    }

    /* Hide area section if zero matching events inside it */
    for (var s = 0; s < sections.length; s++) {
      var sec = sections[s];
      var visibleInSec = sec.querySelectorAll('article.evt:not([hidden])').length;
      sec.hidden = visibleInSec === 0;
    }

    /* Sync jump chips visibility + keep chip groups clean */
    for (var c = 0; c < chips.length; c++) {
      var targetId = (chips[c].getAttribute('href') || '').slice(1);
      var chipCat = CAT_MAP[targetId] || 'campus';
      chips[c].hidden = !(cat === 'all' || chipCat === cat);
    }
    var chipGroups = document.querySelectorAll('.chip-group');
    for (var g = 0; g < chipGroups.length; g++) {
      var visibleChips = chipGroups[g].querySelectorAll('.chip-row a:not([hidden])').length;
      chipGroups[g].hidden = visibleChips === 0;
    }

    if (countEl) {
      countEl.innerHTML = 'Showing <strong>' + shown + '</strong> of ' + total + ' events';
    }

    if (toAnimate.length) {
      window.requestAnimationFrame(function () {
        for (var k = 0; k < toAnimate.length; k++) {
          toAnimate[k].classList.remove('is-filtering-in');
        }
      });
    }

    if (scrollHint && window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
      window.setTimeout(function () {
        window.ScrollTrigger.refresh();
      }, 60);
    }
  }

  for (var b = 0; b < buttons.length; b++) {
    buttons[b].addEventListener('click', function () {
      applyCategory(this.getAttribute('data-cat-filter'), true);
    });
  }

  /* If user clicks an area jump card while filtered, ensure that area shows cleanly */
  var areaLinks = document.querySelectorAll('.area-link[href^="#"]');
  for (var al = 0; al < areaLinks.length; al++) {
    areaLinks[al].addEventListener('click', function () {
      var targetSel = this.getAttribute('href');
      var targetSec = targetSel ? document.querySelector(targetSel) : null;
      if (targetSec && targetSec.hidden) {
        applyCategory('all', true);
      }
    });
  }

  /* Reset to "All" automatically if hash points to a hidden event */
  window.addEventListener('hashchange', function () {
    var id = (window.location.hash || '').slice(1);
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el.hidden) {
      applyCategory('all', true);
      window.setTimeout(function () {
        el.scrollIntoView({ behavior: reduceMQ.matches ? 'auto' : 'smooth' });
      }, 40);
    }
  });
})();
