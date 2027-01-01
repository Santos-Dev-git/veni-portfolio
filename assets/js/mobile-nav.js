/* ==========================================================================
   Shared Mobile Hamburger / Drawer Menu for events.html & brands.html
   (index.html already includes its own #mobileMenu handled by home.js.)
   Activates cleanly on <= 1080px while preserving desktop direct link behavior.
   Includes focus trap, Escape close, body scroll lock, and active page state.
   ========================================================================== */
(function () {
  'use strict';

  /* Skip if page already provides its own #mobileMenu (index.html) */
  if (document.getElementById('mobileMenu')) return;

  var trigger = document.querySelector('.nav-grid-btn');
  if (!trigger) return;

  var path = (window.location.pathname || '').toLowerCase();
  var isEvents = path.indexOf('events.html') !== -1;
  var isBrands = path.indexOf('brands.html') !== -1;

  var drawer = document.createElement('div');
  drawer.className = 'shared-mobile-menu';
  drawer.id = 'sharedMobileMenu';
  drawer.hidden = true;
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-label', 'Site navigation');

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'shared-mobile-menu-close';
  closeBtn.setAttribute('aria-label', 'Close navigation menu');
  closeBtn.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M3 3l10 10M13 3L3 13"/></svg>';
  drawer.appendChild(closeBtn);

  var items = [
    { href: 'index.html', label: 'Home', cls: '' },
    { href: 'index.html#about', label: '01 · Who Am I', cls: '' },
    { href: 'events.html', label: 'Events (All 27)', cls: isEvents ? 'is-current' : '' },
    { href: 'brands.html', label: 'Brands (11)', cls: isBrands ? 'is-current' : '' },
    { href: '#book', label: 'Book Veni', cls: 'smm-cta' }
  ];

  items.forEach(function (it) {
    var a = document.createElement('a');
    a.href = it.href;
    a.textContent = it.label;
    if (it.cls) a.className = it.cls;
    if (it.cls === 'is-current') a.setAttribute('aria-current', 'page');
    a.addEventListener('click', function () {
      setOpen(false);
    });
    drawer.appendChild(a);
  });

  document.body.appendChild(drawer);

  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var closeTimer = null;

  function setOpen(open) {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (open) {
      drawer.hidden = false;
      document.body.classList.add('menu-open');
      trigger.setAttribute('aria-expanded', 'true');
      window.requestAnimationFrame(function () {
        drawer.classList.add('is-open');
        closeBtn.focus();
      });
    } else {
      drawer.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      trigger.setAttribute('aria-expanded', 'false');
      var done = function () {
        closeTimer = null;
        if (!drawer.classList.contains('is-open')) drawer.hidden = true;
      };
      if (reduceMQ.matches) done();
      else closeTimer = window.setTimeout(done, 220);
      trigger.focus();
    }
  }

  trigger.setAttribute('aria-controls', 'sharedMobileMenu');
  trigger.setAttribute('aria-expanded', 'false');

  trigger.addEventListener('click', function (e) {
    if (window.innerWidth <= 1080) {
      e.preventDefault();
      setOpen(true);
    }
  });

  closeBtn.addEventListener('click', function () {
    setOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (drawer.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === 'Tab') {
      var focusables = drawer.querySelectorAll('a[href], button:not([disabled])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* Auto-close drawer cleanly if user rotates/resizes to desktop */
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1080 && !drawer.hidden) {
      drawer.classList.remove('is-open');
      drawer.hidden = true;
      document.body.classList.remove('menu-open');
      trigger.setAttribute('aria-expanded', 'false');
    }
  }, { passive: true });
})();
