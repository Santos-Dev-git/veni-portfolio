/* ==========================================================================
   Shared Cross-Page Smooth Directing (index.html <-> events.html <-> brands.html)
   - Graceful fade-in arrival & smooth plum-veil navigation on internal links
   - Respects modifier keys, middle-click, external links, mailto:, and
     prefers-reduced-motion: reduce
   - Clears veil automatically on bfcache restore (pageshow)
   - Adds rose-quartz scroll-progress rail on events.html & brands.html
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var leaving = false;

  /* Create plum transition veil once */
  var veil = document.createElement('div');
  veil.className = 'page-veil';
  veil.setAttribute('aria-hidden', 'true');
  document.body.appendChild(veil);

  /* Smooth arrival fade (skip if reduced motion) */
  if (!reduceMQ.matches) {
    root.classList.add('is-arriving');
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        root.classList.remove('is-arriving');
      });
    });
  }

  /* Clear veil on browser back/forward cache restore */
  window.addEventListener('pageshow', function () {
    leaving = false;
    root.classList.remove('is-leaving', 'is-arriving');
  });

  /* Intercept plain left-clicks on internal HTML links for silky directing */
  document.addEventListener('click', function (e) {
    if (reduceMQ.matches || leaving || e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    var link = e.target.closest('a[href]');
    if (!link) return;
    if (link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

    var rawHref = link.getAttribute('href') || '';
    if (!rawHref || rawHref.charAt(0) === '#' || rawHref.indexOf('mailto:') === 0 || rawHref.indexOf('tel:') === 0) {
      return;
    }

    var dest;
    try {
      dest = new URL(link.href, window.location.href);
    } catch (err) {
      return;
    }

    if (dest.origin !== window.location.origin) return;
    /* Same page + hash change: let browser/native smooth scroll handle it */
    if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
      return;
    }

    e.preventDefault();
    leaving = true;
    root.classList.add('is-leaving');
    window.setTimeout(function () {
      window.location.href = dest.href;
    }, 220);
  });

  /* Add matching scroll-progress laser rail on pages without #cineProgress */
  if (!document.getElementById('cineProgress')) {
    var rail = document.createElement('div');
    rail.className = 'shared-progress';
    rail.setAttribute('aria-hidden', 'true');
    document.body.appendChild(rail);
    var ticking = false;
    var updateRail = function () {
      ticking = false;
      var max = Math.max(1, document.documentElement.scrollHeight - (window.innerHeight || 800));
      var p = Math.min(1, Math.max(0, (window.scrollY || 0) / max));
      rail.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    };
    updateRail();
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateRail);
      }
    }, { passive: true });
    window.addEventListener('resize', updateRail, { passive: true });
  }
})();
