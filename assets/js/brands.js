/* Brands page: spotlight on cards, counting stats & GPU click sparks. Plain JS. */
(function () {
  'use strict';

  var motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduced = motionMq.matches;
  var countCleanups = [];
  var rectResetters = [];
  var sparks = null;

  function handleMotionChange(e) {
    reduced = e.matches;
    if (reduced) {
      countCleanups.forEach(function (fn) { fn(); });
      document.querySelectorAll('.bcard').forEach(function (card) {
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      });
      if (sparks) sparks.innerHTML = '';
    }
  }

  if (typeof motionMq.addEventListener === 'function') {
    motionMq.addEventListener('change', handleMotionChange);
  } else if (typeof motionMq.addListener === 'function') {
    motionMq.addListener(handleMotionChange);
  }

  function invalidateRects() {
    rectResetters.forEach(function (fn) { fn(); });
  }
  window.addEventListener('scroll', invalidateRects, { passive: true });
  window.addEventListener('resize', invalidateRects, { passive: true });

  /* ---------- Spotlight: gold radial glow follows pointer (fine hover only) ---------- */
  document.querySelectorAll('.bcard').forEach(function (card) {
    var rect = null;
    var frame = 0;
    var x = 0;
    var y = 0;

    rectResetters.push(function () { rect = null; });

    card.addEventListener('pointerenter', function () {
      if (reduced || !fineMq.matches) return;
      rect = card.getBoundingClientRect();
    }, { passive: true });

    card.addEventListener('pointermove', function (e) {
      if (reduced || !fineMq.matches) return;
      if (!rect) rect = card.getBoundingClientRect();
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        if (reduced) return;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
      });
    }, { passive: true });

    card.addEventListener('pointerleave', function () {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      rect = null;
      card.style.removeProperty('--mx');
      card.style.removeProperty('--my');
    }, { passive: true });
  });

  /* ---------- Count up: preserve initial text until entering view (no 0 flash) ---------- */
  document.querySelectorAll('.br-stats dd').forEach(function (el) {
    var raw = (el.textContent || '').trim();
    var m = raw.match(/^([\d,]+)(.*)$/);
    if (!m) return;
    var end = parseInt(m[1].replace(/,/g, ''), 10);
    var tail = m[2] || '';
    if (!end || reduced) return;

    var rafId = 0;
    var finish = function () {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      el.textContent = raw;
    };
    countCleanups.push(finish);

    if (!window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      if (reduced) {
        el.textContent = raw;
        return;
      }
      var t0 = performance.now();
      var duration = 1100;
      function step(now) {
        if (reduced) {
          finish();
          return;
        }
        var p = Math.min((now - t0) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var value = Math.round(end * eased);
        el.textContent = (end >= 1000 ? value.toLocaleString('en-IN') : value) + tail;
        if (p < 1) rafId = requestAnimationFrame(step);
        else {
          rafId = 0;
          el.textContent = raw;
        }
      }
      rafId = requestAnimationFrame(step);
    }, { threshold: 0.5 });
    io.observe(el);
  });

  /* ---------- Click sparks: GPU-only translate3d WAAPI burst ---------- */
  sparks = document.createElement('div');
  sparks.className = 'br-sparks';
  sparks.setAttribute('aria-hidden', 'true');
  document.body.appendChild(sparks);

  document.addEventListener('pointerdown', function (e) {
    if (reduced || !fineMq.matches || e.button !== 0) return;
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('i');
      if (typeof s.animate !== 'function') break;
      var ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.5;
      var dist = 18 + Math.random() * 20;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist;
      s.style.left = e.clientX + 'px';
      s.style.top = e.clientY + 'px';
      sparks.appendChild(s);
      var anim = s.animate([
        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
        { transform: 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0) scale(0.2)', opacity: 0 }
      ], {
        duration: 460 + Math.random() * 160,
        easing: 'cubic-bezier(.2,.7,.2,1)',
        fill: 'forwards'
      });
      (function (node) {
        anim.onfinish = function () { node.remove(); };
        anim.oncancel = function () { node.remove(); };
      })(s);
    }
  }, { passive: true });
})();
